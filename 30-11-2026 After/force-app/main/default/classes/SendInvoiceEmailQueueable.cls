/*
public class SendInvoiceEmailQueueable implements Queueable, Database.AllowsCallouts {

    private List<Id> invoiceIds;

    public SendInvoiceEmailQueueable(List<Id> invoiceIds) {
        this.invoiceIds = invoiceIds;
    }

    public void execute(QueueableContext context) {

        System.debug('🚀 Queueable Started');

        // ───────────────── FETCH INVOICES ─────────────────
        List<Accounting_Invoices_Expenses__c> invoices = [
            SELECT Id, Name, Amazon_URL__c, Participant__c,
                   Company__r.Organization__r.Email__c,SIL_PDF_Url__c,
                   Company__r.Organization__r.Name
            FROM Accounting_Invoices_Expenses__c
            WHERE Id IN :invoiceIds
        ];

        System.debug('📦 Invoices fetched: ' + invoices.size());

        // ───────────────── COLLECT PARTICIPANTS ─────────────────
        Set<Id> participantIds = new Set<Id>();

        for (Accounting_Invoices_Expenses__c inv : invoices) {
            if (inv.Participant__c != null) {
                participantIds.add(inv.Participant__c);
                
            }
        }

        // ───────────────── FETCH CLIENTS ─────────────────
        Map<Id, Client__c> clientMap = new Map<Id, Client__c>(
            [SELECT Id, Name__c, Email__c FROM Client__c WHERE Id IN :participantIds]
        );

        System.debug('👤 Clients fetched: ' + clientMap.size());

        // ───────────────── FETCH ORG WIDE EMAIL ─────────────────
        OrgWideEmailAddress owe;

        List<OrgWideEmailAddress> oweList = [
            SELECT Id 
            FROM OrgWideEmailAddress 
           
            LIMIT 1
        ];

        if (!oweList.isEmpty()) {
            owe = oweList[0];
        }

        System.debug('🏢 OrgWideEmail loaded: ' + (owe != null));

        // ───────────────── STEP 1: DOWNLOAD PDFs ─────────────────
        Map<Id, Blob> pdfMap = new Map<Id, Blob>();

        for (Accounting_Invoices_Expenses__c inv : invoices) {

            if (String.isBlank(inv.SIL_PDF_Url__c)) {
                System.debug('⚠️ No URL for invoice: ' + inv.Id);
                continue;
            }

            try {
                HttpRequest req = new HttpRequest();
                req.setEndpoint(inv.SIL_PDF_Url__c);
                req.setMethod('GET');
                req.setTimeout(60000);

                HttpResponse res = new Http().send(req);

                if (res.getStatusCode() == 200) {
                    pdfMap.put(inv.Id, res.getBodyAsBlob());
                } else {
                    System.debug('❌ PDF failed: ' + inv.Id + ' Status: ' + res.getStatusCode());
                }

            } catch (Exception e) {
                System.debug('❌ Callout error: ' + inv.Id + ' → ' + e.getMessage());
            }
        }

        System.debug('📄 PDF downloaded count: ' + pdfMap.size());

        // ───────────────── STEP 2: BUILD EMAILS ─────────────────
        List<Messaging.SingleEmailMessage> emails = new List<Messaging.SingleEmailMessage>();

        for (Accounting_Invoices_Expenses__c inv : invoices) {

            System.debug('➡️ Processing Invoice: ' + inv.Id);

            Client__c client = clientMap.get(inv.Participant__c);

            if (client == null) {
                System.debug('❌ Skipped: No client');
                continue;
            }

            if (String.isBlank(client.Email__c)) {
                System.debug('❌ Skipped: No client email');
                continue;
            }

            // ── Get Email Content ──
            Map<String, String> emailData =
                RosterInvoicesHandler.getEmailBodyServiceInvoice(inv.Id);

            if (emailData == null) {
                System.debug('❌ Skipped: Email data null');
                continue;
            }

            String subject = emailData.get('subject');
            String body = emailData.get('body');

            if (String.isBlank(subject) || String.isBlank(body)) {
                System.debug('❌ Skipped: Subject/Body empty');
                continue;
            }

            // ── Fix Name Placeholder ──
            if (body.contains('Dear <b></b>')) {
                body = body.replace('Dear <b></b>', 'Dear <b>' + client.Name__c + '</b>');
            }

            // ── Create Email ──
            Messaging.SingleEmailMessage email = new Messaging.SingleEmailMessage();

            email.setToAddresses(new List<String>{ client.Email__c });
            email.setSubject(subject);
            email.setHtmlBody(body);

            // ── Set Org Wide Email (SAFE) ──
            if (owe != null) {
                email.setOrgWideEmailAddressId(owe.Id);
            } else {
                System.debug('⚠️ OrgWideEmail not found, sending with default');
            }

            // ── Attach PDF (Optional) ──
            Blob pdfBlob = pdfMap.get(inv.Id);

            if (pdfBlob != null) {
                Messaging.EmailFileAttachment attachment = new Messaging.EmailFileAttachment();
                attachment.setFileName(inv.Name + '.pdf');
                attachment.setBody(pdfBlob);
                attachment.setContentType('application/pdf');

                email.setFileAttachments(new List<Messaging.EmailFileAttachment>{ attachment });

                System.debug('✅ PDF attached');
            } else {
                System.debug('⚠️ Sending WITHOUT PDF');
            }

            emails.add(email);
        }

        System.debug('📧 Final Email Count: ' + emails.size());

        // ───────────────── STEP 3: SEND EMAILS ─────────────────
        if (!emails.isEmpty()) {

            Messaging.SendEmailResult[] results = Messaging.sendEmail(emails);

            for (Integer i = 0; i < results.size(); i++) {
                if (results[i].isSuccess()) {
                    System.debug('✅ Email sent for index ' + i);
                } else {
                    System.debug('❌ Email failed: ' + results[i].getErrors()[0].getMessage());
                }
            }

        } else {
            System.debug('❌ No emails to send');
        }

        System.debug('🏁 Queueable Finished');
    }
}
*/
public class SendInvoiceEmailQueueable implements Queueable, Database.AllowsCallouts {

    private List<Id> invoiceIds;

    public SendInvoiceEmailQueueable(List<Id> invoiceIds) {
        this.invoiceIds = invoiceIds;
    }

    public void execute(QueueableContext context) {

        System.debug('🚀 Invoice Email Queueable Started');

        // =========================================
        // 1. IDENTIFY INVOICE TYPES
        // =========================================

        Set<Id> standardInvoiceIds = new Set<Id>();
        Set<Id> xeroInvoiceIds = new Set<Id>();

        for (Id invoiceId : invoiceIds) {

            if (invoiceId.getSObjectType() ==
                Accounting_Invoices_Expenses__c.SObjectType) {

                standardInvoiceIds.add(invoiceId);

            } else if (invoiceId.getSObjectType() ==
                Xero_or_Myob_Invoice__c.SObjectType) {

                xeroInvoiceIds.add(invoiceId);
            }
        }

        // =========================================
        // 2. FETCH STANDARD INVOICES
        // =========================================

        List<Accounting_Invoices_Expenses__c> standardInvoices =
            new List<Accounting_Invoices_Expenses__c>();

        if (!standardInvoiceIds.isEmpty()) {

            standardInvoices = [
                SELECT Id, Name, Invoice_No__c, Invoice_Date__c,
                       Total_Amount__c, Participant__c,
                       SIL_PDF_Url__c
                FROM Accounting_Invoices_Expenses__c
                WHERE Id IN :standardInvoiceIds
            ];
        }

        // =========================================
        // 3. FETCH XERO / MYOB INVOICES
        // =========================================

        List<Xero_or_Myob_Invoice__c> xeroInvoices =
            new List<Xero_or_Myob_Invoice__c>();

        if (!xeroInvoiceIds.isEmpty()) {

            xeroInvoices = [
                SELECT Id, Name, Invoice_No__c, Invoice_Date__c,
                       Total_Amount__c, Participant__c,
                       Amazon_URL__c
                FROM Xero_or_Myob_Invoice__c
                WHERE Id IN :xeroInvoiceIds
            ];
        }

        System.debug('Standard Invoice Count: ' + standardInvoices.size());
        System.debug('Xero/MYOB Invoice Count: ' + xeroInvoices.size());

        // =========================================
        // 4. COLLECT PARTICIPANTS
        // =========================================

        Set<Id> participantIds = new Set<Id>();

        for (Accounting_Invoices_Expenses__c inv : standardInvoices) {
            if (inv.Participant__c != null) {
                participantIds.add(inv.Participant__c);
            }
        }

        for (Xero_or_Myob_Invoice__c inv : xeroInvoices) {
            if (inv.Participant__c != null) {
                participantIds.add(inv.Participant__c);
            }
        }

        // =========================================
        // 5. FETCH PARTICIPANT + ORGANISATION DETAILS
        // =========================================

        Map<Id, Client__c> clientMap = new Map<Id, Client__c>();

        if (!participantIds.isEmpty()) {

            clientMap = new Map<Id, Client__c>([
                SELECT Id, Name__c, Email__c,
                       Facility__c,
                       Facility__r.Organisation__c,
                       Facility__r.Organisation__r.Name,
                       Facility__r.Organisation__r.Email__c,
                       Facility__r.Organisation__r.Bank__c,
                       Facility__r.Organisation__r.Account_Name__c,
                       Facility__r.Organisation__r.BSB__c,
                       Facility__r.Organisation__r.Account_Number__c
                FROM Client__c
                WHERE Id IN :participantIds
            ]);
        }

        // =========================================
        // 6. BUILD BULK EMAIL PAYLOAD
        // =========================================

        List<Object> bulkEmails = new List<Object>();

        // -----------------------------------------
        // STANDARD ACCOUNTING INVOICES
        // -----------------------------------------

        for (Accounting_Invoices_Expenses__c inv : standardInvoices) {

            Client__c client = clientMap.get(inv.Participant__c);

            if (client == null) {
                System.debug('⚠️ Client not found: ' + inv.Id);
                continue;
            }

            if (String.isBlank(client.Email__c)) {
                System.debug('⚠️ Client email missing: ' + client.Id);
                continue;
            }

            Organisation__c orgObj =
                client.Facility__r != null
                ? client.Facility__r.Organisation__r
                : null;

            if (orgObj == null) {
                System.debug('⚠️ Organisation not found: ' + inv.Id);
                continue;
            }

            String invoiceName =
                inv.Invoice_No__c != null
                ? inv.Invoice_No__c
                : inv.Name;

            String invoiceDate =
                inv.Invoice_Date__c != null
                ? inv.Invoice_Date__c.format()
                : '';

            Decimal amount =
                inv.Total_Amount__c != null
                ? inv.Total_Amount__c
                : 0;

            String subject =
                'Invoice ' + invoiceName +
                ' generated on ' + invoiceDate;

            // =====================================
            // DYNAMIC EMAIL BODY
            // =====================================

            String body =
                'Dear <b>' + client.Name__c + '</b>,<br/><br/>' +

                'Please find the invoice details below, issued by ' +
                '<b>' + orgObj.Name + '</b>.<br/><br/>' +

                '<b>Invoice Details:</b><br/>' +

                '<b>Invoice Number:</b> ' +
                invoiceName + '<br/>' +

                '<b>Date Issued:</b> ' +
                invoiceDate + '<br/>' +

                '<b>Total Amount:</b> $' +
                String.valueOf(amount.setScale(2)) + '<br/><br/>' +

                '<b>Payment Details:</b><br/>' +

                '<b>Bank Name:</b> ' +
                (orgObj.Bank__c != null ? orgObj.Bank__c : '') + '<br/>' +

                '<b>Account Name:</b> ' +
                (orgObj.Account_Name__c != null
                    ? orgObj.Account_Name__c : '') + '<br/>' +

                '<b>BSB:</b> ' +
                (orgObj.BSB__c != null ? orgObj.BSB__c : '') + '<br/>' +

                '<b>Account Number:</b> ' +
                (orgObj.Account_Number__c != null
                    ? orgObj.Account_Number__c : '') + '<br/><br/>' +

                'Kindly process the payment.<br/><br/>' +

                'Regards,<br/>' +
                orgObj.Name;

            // =====================================
            // EMAIL PAYLOAD
            // =====================================

            Map<String, Object> emailPayload =
                new Map<String, Object>();

            emailPayload.put(
                'fromEmail',
                orgObj.Email__c
            );

            emailPayload.put(
                'toEmail',
                new List<String>{ client.Email__c }
            );

            emailPayload.put(
                'subject',
                subject
            );

            emailPayload.put(
                'body',
                body
            );

            // AWS PDF URL AS ATTACHMENT
            List<String> attachments = new List<String>();

            if (!String.isBlank(inv.SIL_PDF_Url__c)) {

                attachments.add(inv.SIL_PDF_Url__c);
            }

            if (!attachments.isEmpty()) {

                emailPayload.put(
                    'attachment',
                    attachments
                );
            }

            bulkEmails.add(emailPayload);
        }

        // -----------------------------------------
        // XERO / MYOB INVOICES
        // -----------------------------------------

        for (Xero_or_Myob_Invoice__c inv : xeroInvoices) {

            Client__c client = clientMap.get(inv.Participant__c);

            if (client == null) {
                System.debug('⚠️ Client not found: ' + inv.Id);
                continue;
            }

            if (String.isBlank(client.Email__c)) {
                System.debug('⚠️ Client email missing: ' + client.Id);
                continue;
            }

            Organisation__c orgObj =
                client.Facility__r != null
                ? client.Facility__r.Organisation__r
                : null;

            if (orgObj == null) {
                System.debug('⚠️ Organisation not found: ' + inv.Id);
                continue;
            }

            String invoiceName =
                inv.Invoice_No__c != null
                ? inv.Invoice_No__c
                : inv.Name;

            String invoiceDate =
                inv.Invoice_Date__c != null
                ? inv.Invoice_Date__c.format()
                : '';

            Decimal amount =
                inv.Total_Amount__c != null
                ? inv.Total_Amount__c
                : 0;

            String subject =
                'Invoice ' + invoiceName +
                ' generated on ' + invoiceDate;

            // =====================================
            // DYNAMIC EMAIL BODY
            // =====================================

            String body =
                'Dear <b>' + client.Name__c + '</b>,<br/><br/>' +

                'Please find the invoice details below, issued by ' +
                '<b>' + orgObj.Name + '</b>.<br/><br/>' +

                '<b>Invoice Details:</b><br/>' +

                '<b>Invoice Number:</b> ' +
                invoiceName + '<br/>' +

                '<b>Date Issued:</b> ' +
                invoiceDate + '<br/>' +

                '<b>Total Amount:</b> $' +
                String.valueOf(amount.setScale(2)) + '<br/><br/>' +

                '<b>Payment Details:</b><br/>' +

                '<b>Bank Name:</b> ' +
                (orgObj.Bank__c != null ? orgObj.Bank__c : '') + '<br/>' +

                '<b>Account Name:</b> ' +
                (orgObj.Account_Name__c != null
                    ? orgObj.Account_Name__c : '') + '<br/>' +

                '<b>BSB:</b> ' +
                (orgObj.BSB__c != null ? orgObj.BSB__c : '') + '<br/>' +

                '<b>Account Number:</b> ' +
                (orgObj.Account_Number__c != null
                    ? orgObj.Account_Number__c : '') + '<br/><br/>' +

                'Kindly process the payment.<br/><br/>' +

                'Regards,<br/>' +
                orgObj.Name;

            // =====================================
            // EMAIL PAYLOAD
            // =====================================

            Map<String, Object> emailPayload =
                new Map<String, Object>();

            emailPayload.put(
                'fromEmail',
                orgObj.Email__c
            );

            emailPayload.put(
                'toEmail',
                new List<String>{ client.Email__c }
            );

            emailPayload.put(
                'subject',
                subject
            );

            emailPayload.put(
                'body',
                body
            );

            // AWS PDF URL AS ATTACHMENT
            List<String> attachments = new List<String>();

            if (!String.isBlank(inv.Amazon_URL__c)) {

                attachments.add(inv.Amazon_URL__c);
            }

            if (!attachments.isEmpty()) {

                emailPayload.put(
                    'attachment',
                    attachments
                );
            }

            bulkEmails.add(emailPayload);
        }

        // =========================================
        // 7. SEND BULK EMAIL THROUGH AWS RELAY
        // =========================================

        if (!bulkEmails.isEmpty()) {
 			Id jobId ;
           if (!Test.isRunningTest()) {
              jobId = System.enqueueJob(new EmailRelayQueueable(bulkEmails));
                System.debug('✅ Bulk Invoice Email Relay Queued: ' + jobId);
            }

            System.debug(
                '✅ Bulk Invoice Email Relay Queued: ' + jobId
            );

        } else {

            System.debug(
                '⚠️ No invoice emails generated'
            );
        }

        System.debug('🏁 Invoice Email Queueable Finished');
    }
}
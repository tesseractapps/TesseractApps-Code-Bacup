// public class SILInvoiceBatch implements Database.Batchable<SObject>, Database.AllowsCallouts,Database.Stateful {
    
//     private static final String AWS_ENDPOINT = System.Label.SILEndPointURL;
//     public List<Id> invoiceIds = new List<Id>();
//     public List<String> errorLogs = new List<String>();
//     public Database.QueryLocator start(Database.BatchableContext bc) {
//         System.debug('🚀 BATCH START METHOD');
//         return Database.getQueryLocator([
//             SELECT Id, Name, Organisation__c,Address__Street__s,Address__City__s,Address__PostalCode__s,Address__StateCode__s,   
//             Organisation__r.Name,
//             Organisation__r.ABN__c,
//             Organisation__r.Email__c,
//             Organisation__r.Contact_No__c,
//             Organisation__r.Logo__c,
//             Organisation__r.Accounting_Services__c,Organisation__r.Bank__c,Organisation__r.BSB__c,Organisation__r.Account_Number__c,Organisation__r.Account_Name__c
//             FROM Facility__c
//         ]);
//     }
    
//     public void execute(Database.BatchableContext bc, List<Facility__c> scope) {
        
//         System.debug('🚀 BATCH EXECUTE STARTED');
        
//         if (scope.isEmpty()) {
//             System.debug('❌ Scope empty');
//             return;
//         }
        
//         String ENV = System.Label.Environment_Label;
//         String generatedAt = DateTime.now().formatGmt('yyyy-MM-dd\'T\'HH:mm:ss\'Z\'');
        
//         Set<Id> facilityIds = new Set<Id>();
//         for (Facility__c f : scope) facilityIds.add(f.Id);
        
//         System.debug('📌 Facilities Count: ' + facilityIds.size());
        
//         Map<Id, Id> facilityToCompanyMap = new Map<Id, Id>();
//         for (Company__c comp : [
//             SELECT Id, Facility__c FROM Company__c WHERE Facility__c IN :facilityIds
//         ]) {
//             facilityToCompanyMap.put(comp.Facility__c, comp.Id);
//         }
        
//         List<Client__c> participants = [
//             SELECT Id, Name__c, NDIS_Participant_ID__c, Facility__c,Address__Street__s,Address__City__s,Address__PostalCode__s,Address__StateCode__s,Date_Of_Birth__c
//             FROM Client__c
//             WHERE Id IN (SELECT Participant__c FROM Participant_Facility__c WHERE Facility__c = :facilityIds AND Active__c = true ) AND Status__c = true
//         ];
        
//         System.debug('👥 Participants Count: ' + participants.size());
        
//         Map<Id, List<Client__c>> facParMap = new Map<Id, List<Client__c>>();
//         Set<Id> participantIds = new Set<Id>();
        
//         for (Client__c p : participants) {
//             participantIds.add(p.Id);
//             if (!facParMap.containsKey(p.Facility__c)) {
//                 facParMap.put(p.Facility__c, new List<Client__c>());
//             }
//             facParMap.get(p.Facility__c).add(p);
//         }
        
//         List<SIL__c> silRecords = [
//             SELECT Id, SIL_To_Participant__c,
//             ServiceType__c, Plan_Type__c,
//             Amount__c, InvoiceAmount__c, Remaining_Amount__c,
//             Last_Invoice_Date__c, InvoiceDay__c, Frequency__c,
//             StartDate__c, EndDate__c,
//             Entity_Name__c, Entity_Profile__r.Accounting_Ledger_Items__c,Spent_Amount__c,
//             (SELECT SupportItem_Name__c, SupportItem_Number__c
//              FROM SIL_Items__r WHERE Status__c = true)
//             FROM SIL__c
//             WHERE SIL_To_Participant__c IN :participantIds
//             AND Status__c = 'Active'
//         ];
        
//         System.debug('📄 SIL Records Count: ' + silRecords.size());
        
//         Map<Id, List<SIL__c>> parSILMap = new Map<Id, List<SIL__c>>();
//         Map<Id, SIL__c> silMap = new Map<Id, SIL__c>();
        
//         for (SIL__c sil : silRecords) {
//             silMap.put(sil.Id, sil);
//             if (!parSILMap.containsKey(sil.SIL_To_Participant__c)) {
//                 parSILMap.put(sil.SIL_To_Participant__c, new List<SIL__c>());
//             }
//             parSILMap.get(sil.SIL_To_Participant__c).add(sil);
//         }
        
//         List<Accounting_Invoices_Expenses__c> invoiceList = new List<Accounting_Invoices_Expenses__c>();
//         Map<Id, Accounting_Invoices_Expenses__c> silToInvoiceMap = new Map<Id, Accounting_Invoices_Expenses__c>();
        
//         Map<Id, Map<String, Object>> orgMap = new Map<Id, Map<String, Object>>();
        
//         for (Facility__c fac : scope) {
            
//             List<Client__c> facPars = facParMap.get(fac.Id);
//             if (facPars == null) continue;
            
//             List<Object> participantList = new List<Object>();
            
//             for (Client__c par : facPars) {
                
//                 List<SIL__c> sils = parSILMap.get(par.Id);
//                 if (sils == null) continue;
                
//                 List<Object> serviceList = new List<Object>();
                
//                 for (SIL__c sil : sils) {
                    
//                     if (!shouldGenerateInvoice(sil)) {
//                         System.debug('⛔ Skipping SIL: ' + sil.Id);
//                         continue;
//                     }
                    
//                     System.debug('✅ Processing SIL: ' + sil.Id);
                    
//                     List<Object> itemList = new List<Object>();
//                     for (SIL_Items__c item : sil.SIL_Items__r) {
//                         itemList.add(new Map<String, Object>{
//                             'supportItemNumber' => item.SupportItem_Number__c,
//                                 'description' => item.SupportItem_Name__c
//                                 });
//                     }
                    
//                     if (itemList.isEmpty()) continue;
                    
//                     Accounting_Invoices_Expenses__c inv = new Accounting_Invoices_Expenses__c(
//                         Invoice_Date__c = Date.today(),
//                         Status__c = 'Issued',
//                         Company__c = facilityToCompanyMap.get(fac.Id),
//                         Entity_Type__c = 'Invoice',
//                         GST__c = 0,
//                         Total_Amount__c = sil.InvoiceAmount__c,
//                         Sub_Total__c = sil.InvoiceAmount__c,
//                         Participant__c = par.Id,
//                         Is_Sill_Invoice__c = true,
//                         Services_Id_List__c = sil.Id
//                     );
                    
//                     invoiceList.add(inv);
//                     silToInvoiceMap.put(sil.Id, inv);
                    
//                     serviceList.add(new Map<String, Object>{
//                         'serviceId' => sil.Id,
//                             'serviceType' => sil.ServiceType__c,
//                             'planType' => sil.Plan_Type__c,
//                             'amount' => sil.Amount__c,
//                             'invoiceAmount' => sil.InvoiceAmount__c,
//                             'startDate' => sil.StartDate__c != null ? sil.StartDate__c.format() : null,
//                                 'endDate' => sil.EndDate__c != null ? sil.EndDate__c.format() : null,
//                                     'items' => itemList
//                                     });
//                 }
                
//                 if (!serviceList.isEmpty()) {
//                     participantList.add(new Map<String, Object>{
//                         'participantId' => par.Id,
//                             'name' => par.Name__c,
//                             'ndisNumber' => par.NDIS_Participant_ID__c,
//                             'services' => serviceList,
//                             'address' =>
//                             (par.Address__Street__s != null ? par.Address__Street__s + ', ' : '') +
//                             (par.Address__City__s != null ? par.Address__City__s + ', ' : '') +
//                             (par.Address__StateCode__s != null ? par.Address__StateCode__s + ' ' : '') +
//                             (par.Address__PostalCode__s != null ? par.Address__PostalCode__s : '')
                            
                            
//                             });
//                 }
//             }
            
//             if (!participantList.isEmpty()) {
                
//                 if (!orgMap.containsKey(fac.Organisation__c)) {
                    
//                     orgMap.put(fac.Organisation__c, new Map<String, Object>{
//                         'organisationId'   => fac.Organisation__c,
//                             'organisationName' => fac.Organisation__r.Name,
//                             'abn'              => fac.Organisation__r.ABN__c,
//                             'Street'           =>  fac.Address__Street__s,
//                             'cityandpostal'    => fac.Address__City__s +' '+ fac.Address__StateCode__s+','+ fac.Address__PostalCode__s,
                            
//                             'email'            => fac.Organisation__r.Email__c,
//                             'phone'            => fac.Organisation__r.Contact_No__c,
//                             'logoUrl'          => fac.Organisation__r.Logo__c,
//                             'BSB'              => fac.Organisation__r.BSB__c,
//                             'Accountname'      => fac.Organisation__r.Account_Name__c,  
//                             'Accountnumber'   => fac.Organisation__r.Account_Number__c,
//                             'Bank'            => fac.Organisation__r.Bank__c,
                            
//                             'facilities'       => new List<Object>()
//                             });
//                 }
                
//                 ((List<Object>)orgMap.get(fac.Organisation__c).get('facilities')).add(
//                     new Map<String, Object>{
//                         'facilityId'   => fac.Id,
//                             'facilityName' => fac.Name,
//                             'participants' => participantList 
                            
//                             }
//                 );
//             }
//         }
        
//         if (orgMap.isEmpty()) {
//             System.debug('❌ No data to send to AWS');
//             return;
//         }
        
//         String jsonBody = JSON.serialize(new Map<String, Object>{
//             'env' => ENV,
//                 'generatedAt' => generatedAt,
//                 'organisations' => orgMap.values()
//                 });
        
//         System.debug('📦 PAYLOAD: ' + JSON.serializePretty(orgMap));
        
//         String boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
        
//         String body =
//             '--' + boundary + '\r\n' +
//             'Content-Disposition: form-data; name="file"; filename="payload.json"\r\n' +
//             'Content-Type: application/json\r\n\r\n' +
//             jsonBody + '\r\n' +
//             '--' + boundary + '--';
        
//         HttpRequest req = new HttpRequest();
//         req.setEndpoint(AWS_ENDPOINT);
//         req.setMethod('POST');
//         req.setHeader('Content-Type', 'multipart/form-data; boundary=' + boundary);
//         req.setBodyAsBlob(Blob.valueOf(body));
//         req.setTimeout(120000);
        
//         System.debug('🌐 Sending request to AWS...');
        
//         //HttpResponse res = new Http().send(req);
//         HttpResponse res;
//         try {
//             res = new Http().send(req);
//         } catch (Exception e) {
//             String msg = 'AWS Callout Failed: ' + e.getMessage();
//             System.debug('❌ ' + msg);
//             errorLogs.add(msg);
//             return; // stop this chunk safely
//         }
//         System.debug('🌐 AWS STATUS: ' + res.getStatusCode());
//         System.debug('🌐 AWS RESPONSE: ' + res.getBody());
//         if (res.getStatusCode() != 200) {
//             String msg = 'AWS Bad Response: ' + res.getStatusCode() + ' | Body: ' + res.getBody();
//             System.debug('❌ ' + msg);
//             errorLogs.add(msg);
//             return; // stop further processing
//         }
//         Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(res.getBody());
//         List<Object> results = (List<Object>) responseMap.get('results');
        
//         List<SIL__c> silToUpdate = new List<SIL__c>();
        
//         if (results != null) {
//             for (Object resObj : results) {
//                 Map<String, Object> resMap = (Map<String, Object>) resObj;
                
//                 for (Object facObj : (List<Object>) resMap.get('facilities')) {
//                     for (Object parObj : (List<Object>) ((Map<String, Object>) facObj).get('participants')) {
//                         for (Object servObj : (List<Object>) ((Map<String, Object>) parObj).get('services')) {
                            
//                             Map<String, Object> servMap = (Map<String, Object>) servObj;
                            
//                             Id silId = (Id)((String)servMap.get('serviceId'));
//                             String invoiceNo = (String) servMap.get('invoiceNumber');
//                             String url = (String) servMap.get('pdf_url');
                            
//                             System.debug('🧾 Mapping Invoice for SIL: ' + silId);
                            
//                             if (silToInvoiceMap.containsKey(silId)) {
                                
//                                 Accounting_Invoices_Expenses__c inv = silToInvoiceMap.get(silId);
//                                 inv.Invoice_No__c = invoiceNo;
//                                 //  inv.Amazon_URL__c = url;
//                                 inv.SIL_PDF_Url__c =url;
//                                 SIL__c sil = silMap.get(silId);
                                
//                                 Decimal previousSpent = sil.Spent_Amount__c != null ? sil.Spent_Amount__c : 0;
                                
//                                 // 🚫 Prevent overbilling (extra safety)
//                                 if (previousSpent + sil.InvoiceAmount__c > sil.Amount__c) {
//                                     System.debug('⛔ Skipping due to over-consumption: ' + sil.Id);
//                                     continue;
//                                 }
                                
//                                 // ✅ Update spent
//                                 Decimal newSpent = previousSpent + sil.InvoiceAmount__c;
//                                 sil.Spent_Amount__c = newSpent;
                                
//                                 // ✅ Derive remaining (DO NOT decrement)
//                                 sil.Remaining_Amount__c = sil.Amount__c - newSpent;
                                
//                                 // ✅ Update last invoice date
//                                 sil.Last_Invoice_Date__c = Date.today();
                                
//                                 // ✅ Close record if fully consumed
//                                 if (sil.Remaining_Amount__c <= 0) {
//                                     sil.Status__c = 'Inactive';
//                                 }
                                
//                                 silToUpdate.add(sil);
                                
//                                 System.debug('💰 Updated Remaining: ' + sil.Remaining_Amount__c);
//                             }
//                         }
//                     }
//                 }
//             }
//         }
        
//         if (!invoiceList.isEmpty()) {
//             // insert invoiceList;
//             Database.SaveResult[] InVresults = Database.insert(invoiceList, false);
//             for (Integer i = 0; i < InVresults.size(); i++) {
//                 if (!InVresults[i].isSuccess()) {
//                     for (Database.Error err : InVresults[i].getErrors()) {
//                         String msg = 'Invoice Insert Failed | Record: ' + invoiceList[i] + ' | Error: ' + err.getMessage();
//                         System.debug('❌ ' + msg);
//                         errorLogs.add(msg);
//                     }
//                 }
//             }
//             // ─────────────────────────────────────────────
//             // CREATE JOURNAL ENTRIES AFTER INVOICE INSERT
//             // ─────────────────────────────────────────────
            
//             List<Accounting_Journal_Entry__c> journalEntriesToInsert = new List<Accounting_Journal_Entry__c>();
            
//             for (Id silId : silToInvoiceMap.keySet()) {
                
//                 Accounting_Invoices_Expenses__c inv = silToInvoiceMap.get(silId);
//                 SIL__c sil = silMap.get(silId);
                
//                 if (inv == null || sil == null || sil.SIL_Items__r == null) continue;
                
//                 Integer sno = 1;
                
//                 for (SIL_Items__c item : sil.SIL_Items__r) {
                    
//                     Accounting_Journal_Entry__c journal = new Accounting_Journal_Entry__c(
//                         Tax_Amount__c = 0,
//                         Total_Amount__c = 0,
//                         Sub_Total__c = 0,
//                         Description__c = item.SupportItem_Name__c,
//                         Entry_Type__c = 'Sales',
//                         Entity_Profile_Name__c = sil.Entity_Name__c,
//                         Line_Items__c = item.SupportItem_Number__c,
//                         Unit_Price__c = 0,
//                         Quantity__c = 0,
//                         Tax__c = 0,
//                         Sl_no__c = sno,
//                         Invoice_Date__c = sil.StartDate__c,
//                         Company__c = inv.Company__c,
//                         Amount__c = 0,
//                         Tax_Inclusive__c = true,
//                         Accounting_Ledger_Items__c = sil.Entity_Profile__r.Accounting_Ledger_Items__c,
//                         Row_Unique_ID__c =
//                         String.valueOf(DateTime.now().getTime()).right(10) +
//                         String.valueOf(Math.abs(Crypto.getRandomInteger())).right(10),
//                         Accounting_Invoices_Expenses__c = inv.Id
//                     );
                    
//                     journalEntriesToInsert.add(journal);
//                     sno++;
//                 }
//             }
            
//             // INSERT JOURNALS
//             if (!journalEntriesToInsert.isEmpty()) {
//                 insert journalEntriesToInsert;
//                 System.debug('✅ Journal Entries Inserted: ' + journalEntriesToInsert.size());
//             }
//             // List<Id> invoiceIds = new List<Id>();
            
//             //for (Accounting_Invoices_Expenses__c inv : invoiceList) {
//              //   invoiceIds.add(inv.Id);
//             //}
//             for (Integer i = 0; i < InVresults.size(); i++) {
//     if (InVresults[i].isSuccess()) {
//         invoiceIds.add(invoiceList[i].Id);
//     }
// }
 
//             System.debug('✅ Invoices Inserted: ' + invoiceList.size());
//         }
        
//         if (!silToUpdate.isEmpty()) {
//             //update silToUpdate;
//             Database.SaveResult[] updateResults = Database.update(silToUpdate, false);
//             for (Integer i = 0; i < updateResults.size(); i++) {
//                 if (!updateResults[i].isSuccess()) {
//                     for (Database.Error err : updateResults[i].getErrors()) {
//                         String msg = 'SIL Update Failed | Record: ' + silToUpdate[i].Id + ' | Error: ' + err.getMessage();
//                         System.debug('❌ ' + msg);
//                         errorLogs.add(msg);
//                     }
//                 }
//             }
//             System.debug('✅ SIL Updated: ' + silToUpdate.size());
//         }
        
//         System.debug('🏁 BATCH EXECUTION COMPLETED');
//     }
    
//     public void finish(Database.BatchableContext bc) {
        
//         System.debug('🏁 BATCH FINISH METHOD');
//         System.debug('📧 Total invoices to email: ' + invoiceIds.size());
//         if (!errorLogs.isEmpty()) {
            
//             String body = 'Batch Completed with Errors\n\n';
//             body += 'Total Failures: ' + errorLogs.size() + '\n\n';
            
//             for (String err : errorLogs) {
//                 body += err + '\n';
//             }
            
//             Messaging.SingleEmailMessage mail = new Messaging.SingleEmailMessage();
//             mail.setToAddresses(new List<String>{'pasalapudi.manendrasai@tesseractapps.com'}); // update
//             mail.setSubject('🚨 SIL Invoice Batch Failures');
//             mail.setPlainTextBody(body);
            
//             Messaging.sendEmail(new List<Messaging.SingleEmailMessage>{mail});
            
//             System.debug('📧 Failure email sent');
//         }
//         if (!invoiceIds.isEmpty()) {
//             System.enqueueJob(new SendInvoiceEmailQueueable(invoiceIds));
//             System.debug('🚀 Queueable triggered ONCE');
//         } else {
//             System.debug('❌ No invoices to send');
//         }
//     }
    
//     private Boolean shouldGenerateInvoice(SIL__c sil) {
        
//         Date today = Date.today();
        
//         if (sil.Remaining_Amount__c == null || sil.InvoiceAmount__c == null) return false;
//         if (sil.Remaining_Amount__c <= 0) return false;
//         if (sil.Remaining_Amount__c < sil.InvoiceAmount__c) return false;
        
//         if (today < sil.StartDate__c || today > sil.EndDate__c) return false;
        
//         if (sil.Frequency__c == 'Monthly') {
//             if (sil.Last_Invoice_Date__c != null &&
//                 today < sil.Last_Invoice_Date__c.addMonths(1)) return false;
//         } else {
//             String todayDay = System.now().format('EEEE');
//             if (todayDay != sil.InvoiceDay__c) return false;
            
//             Integer gap = sil.Frequency__c == 'Weekly' ? 7 : 14;
//             if (sil.Last_Invoice_Date__c != null &&
//                 sil.Last_Invoice_Date__c.daysBetween(today) < gap) return false;
//         }
        
//         return true;
//     }
// }


public class SILInvoiceBatch implements Database.Batchable<SObject>, Database.AllowsCallouts, Database.Stateful {

    private static final String AWS_ENDPOINT = System.Label.SILEndPointURL;
    private static final String ACTIVE_STATUS   = 'Active';
    private static final String INACTIVE_STATUS = 'In Active';
     private static final String InvoiceStatus = 'Resume';

    public List<Id> invoiceIds = new List<Id>();
    public List<String> errorLogs = new List<String>();

    public Database.QueryLocator start(Database.BatchableContext bc) {
        System.debug('🚀 BATCH START METHOD');
        return Database.getQueryLocator([
            SELECT Id, Name, Organisation__c, Address__Street__s, Address__City__s,
                   Address__PostalCode__s, Address__StateCode__s,
                   Organisation__r.Name,
                   Organisation__r.ABN__c,
                   Organisation__r.Email__c,
                   Organisation__r.Contact_No__c,
                   Organisation__r.Logo__c,
                   Organisation__r.Accounting_Services__c,
                   Organisation__r.Bank__c,
                   Organisation__r.BSB__c,
                   Organisation__r.Account_Number__c,
                   Organisation__r.Account_Name__c
            FROM Facility__c
        ]);
    }

    public void execute(Database.BatchableContext bc, List<Facility__c> scope) {

        System.debug('🚀 BATCH EXECUTE STARTED');

        if (scope.isEmpty()) {
            System.debug('❌ Scope empty');
            return;
        }

        String ENV = System.Label.Environment_Label;
        String generatedAt = DateTime.now().formatGmt('yyyy-MM-dd\'T\'HH:mm:ss\'Z\'');

        Set<Id> facilityIds = new Set<Id>();
        for (Facility__c f : scope) facilityIds.add(f.Id);

        Map<Id, Id> facilityToCompanyMap = new Map<Id, Id>();
        for (Company__c comp : [
            SELECT Id, Facility__c FROM Company__c WHERE Facility__c IN :facilityIds
        ]) {
            facilityToCompanyMap.put(comp.Facility__c, comp.Id);
        }

        List<Client__c> participants = [
            SELECT Id, Name__c, NDIS_Participant_ID__c, Facility__c,
                   Address__Street__s, Address__City__s, Address__PostalCode__s,
                   Address__StateCode__s, Date_Of_Birth__c
            FROM Client__c
            WHERE Id IN (
                SELECT Participant__c FROM Participant_Facility__c
                WHERE Facility__c IN :facilityIds AND Active__c = true
            )
            AND Status__c = true
        ];

        Map<Id, List<Client__c>> facParMap = new Map<Id, List<Client__c>>();
        Set<Id> participantIds = new Set<Id>();

        for (Client__c p : participants) {
            participantIds.add(p.Id);
            if (!facParMap.containsKey(p.Facility__c)) {
                facParMap.put(p.Facility__c, new List<Client__c>());
            }
            facParMap.get(p.Facility__c).add(p);
        }

        // ─────────────────────────────────────────────
        // SIL funds now live in Funds_Tracker__c
        // ─────────────────────────────────────────────
        List<Funds_Tracker__c> silRecords = [
            SELECT Id, Client__c, Registration_Group__c, Plan_Type__c,Original_Spent_Amount__c,
                   Amount_approved__c, Opening_Spent_Amount__c, Spent_Amt__c, Available_Funds__c,
                   Invoice_Amount__c, Invoice_Day__c, Frequency__c, Last_Invoice_Date__c,
                   Approved_Date__c, Expiry_Date__c, Status__c,  Xero_Entity__c, 
                   Entity_Profile__r.Name__c,
                   Entity_Profile__r.First_Name__c,
                   Entity_Profile__r.Last_Name__c,
                   Entity_Profile__r.Accounting_Ledger_Items__c,
                   (SELECT Id, Edited_Catelog_Name__c,
                           NDIS_Support_Catalogue__r.Support_Item_Name__c,
                           NDIS_Support_Catalogue__r.Support_Item_Number__c
                    FROM ClientFundTrackers__r)
            FROM Funds_Tracker__c
            WHERE Is_SIL__c = true
              AND Status__c = :ACTIVE_STATUS
              AND Client__c IN :participantIds AND Invoice_Processing__c = :InvoiceStatus
        ];

        System.debug('📄 SIL fund count: ' + silRecords.size());

        Map<Id, List<Funds_Tracker__c>> parSILMap = new Map<Id, List<Funds_Tracker__c>>();
        Map<Id, Funds_Tracker__c> silMap = new Map<Id, Funds_Tracker__c>();

        for (Funds_Tracker__c sil : silRecords) {
            silMap.put(sil.Id, sil);
            if (!parSILMap.containsKey(sil.Client__c)) {
                parSILMap.put(sil.Client__c, new List<Funds_Tracker__c>());
            }
            parSILMap.get(sil.Client__c).add(sil);
        }

        Map<Id, Accounting_Invoices_Expenses__c> silToInvoiceMap = new Map<Id, Accounting_Invoices_Expenses__c>();
        Map<Id, Map<String, Object>> orgMap = new Map<Id, Map<String, Object>>();

        for (Facility__c fac : scope) {

            List<Client__c> facPars = facParMap.get(fac.Id);
            if (facPars == null) continue;

            List<Object> participantList = new List<Object>();

            for (Client__c par : facPars) {

                List<Funds_Tracker__c> sils = parSILMap.get(par.Id);
                if (sils == null) continue;

                List<Object> serviceList = new List<Object>();

                for (Funds_Tracker__c sil : sils) {

                 if (!shouldGenerateInvoice(sil)) {
                   System.debug('⛔ Skipping SIL fund: ' + sil.Id);
                      continue;
                   }

                    List<Object> itemList = new List<Object>();
                    for (ClientFundTrackerJN__c item : sil.ClientFundTrackers__r) {
                        if (item.NDIS_Support_Catalogue__r == null) continue;
                        itemList.add(new Map<String, Object>{
                            'supportItemNumber' => item.NDIS_Support_Catalogue__r.Support_Item_Number__c,
                            'description'       => getItemName(item)
                        });
                    }

                    if (itemList.isEmpty()) continue;

                    Accounting_Invoices_Expenses__c inv = new Accounting_Invoices_Expenses__c(
                        Invoice_Date__c     = Date.today(),
                        Status__c           = 'Issued',
                        Company__c          = facilityToCompanyMap.get(fac.Id),
                        Entity_Type__c      = 'Invoice',
                        GST__c              = 0,
                        Total_Amount__c     = sil.Invoice_Amount__c,
                        Sub_Total__c        = sil.Invoice_Amount__c,
                        Participant__c      = par.Id,
                        Is_Sill_Invoice__c  = true,
                        Services_Id_List__c = sil.Id
                    );

                    silToInvoiceMap.put(sil.Id, inv);

                    serviceList.add(new Map<String, Object>{
                        'serviceId'     => sil.Id,
                        'serviceType'   => sil.Registration_Group__c,
                        'planType'      => sil.Plan_Type__c,
                        'amount'        => sil.Amount_approved__c,
                        'invoiceAmount' => sil.Invoice_Amount__c,
                        'startDate'     => sil.Approved_Date__c != null ? sil.Approved_Date__c.format() : null,
                        'endDate'       => sil.Expiry_Date__c != null ? sil.Expiry_Date__c.format() : null,
                        'items'         => itemList
                    });
                }

                if (!serviceList.isEmpty()) {
                    participantList.add(new Map<String, Object>{
                        'participantId' => par.Id,
                        'name'          => par.Name__c,
                        'ndisNumber'    => par.NDIS_Participant_ID__c,
                        'services'      => serviceList,
                        'address'       =>
                            (par.Address__Street__s != null ? par.Address__Street__s + ', ' : '') +
                            (par.Address__City__s != null ? par.Address__City__s + ', ' : '') +
                            (par.Address__StateCode__s != null ? par.Address__StateCode__s + ' ' : '') +
                            (par.Address__PostalCode__s != null ? par.Address__PostalCode__s : '')
                    });
                }
            }

            if (!participantList.isEmpty()) {

                if (!orgMap.containsKey(fac.Organisation__c)) {
                    orgMap.put(fac.Organisation__c, new Map<String, Object>{
                        'organisationId'   => fac.Organisation__c,
                        'organisationName' => fac.Organisation__r.Name,
                        'abn'              => fac.Organisation__r.ABN__c,
                        'Street'           => fac.Address__Street__s,
                        'cityandpostal'    => fac.Address__City__s + ' ' + fac.Address__StateCode__s + ',' + fac.Address__PostalCode__s,
                        'email'            => fac.Organisation__r.Email__c,
                        'phone'            => fac.Organisation__r.Contact_No__c,
                        'logoUrl'          => fac.Organisation__r.Logo__c,
                        'BSB'              => fac.Organisation__r.BSB__c,
                        'Accountname'      => fac.Organisation__r.Account_Name__c,
                        'Accountnumber'    => fac.Organisation__r.Account_Number__c,
                        'Bank'             => fac.Organisation__r.Bank__c,
                        'facilities'       => new List<Object>()
                    });
                }

                ((List<Object>) orgMap.get(fac.Organisation__c).get('facilities')).add(
                    new Map<String, Object>{
                        'facilityId'   => fac.Id,
                        'facilityName' => fac.Name,
                        'participants' => participantList
                    }
                );
            }
        }

        if (orgMap.isEmpty()) {
            System.debug('❌ No data to send to AWS');
            return;
        }

        String jsonBody = JSON.serialize(new Map<String, Object>{
            'env'           => ENV,
            'generatedAt'   => generatedAt,
            'organisations' => orgMap.values()
        });

        System.debug('📦 PAYLOAD: ' + JSON.serializePretty(orgMap));

        String boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';

        String body =
            '--' + boundary + '\r\n' +
            'Content-Disposition: form-data; name="file"; filename="payload.json"\r\n' +
            'Content-Type: application/json\r\n\r\n' +
            jsonBody + '\r\n' +
            '--' + boundary + '--';

        HttpRequest req = new HttpRequest();
        req.setEndpoint(AWS_ENDPOINT);
        req.setMethod('POST');
        req.setHeader('Content-Type', 'multipart/form-data; boundary=' + boundary);
        req.setBodyAsBlob(Blob.valueOf(body));
        req.setTimeout(120000);

        HttpResponse res;
        try {
            res = new Http().send(req);
        } catch (Exception e) {
            String msg = 'AWS Callout Failed: ' + e.getMessage();
            System.debug('❌ ' + msg);
            errorLogs.add(msg);
            return;
        }

        System.debug('🌐 AWS STATUS: ' + res.getStatusCode());
        System.debug('🌐 AWS RESPONSE: ' + res.getBody());

        if (res.getStatusCode() != 200) {
            String msg = 'AWS Bad Response: ' + res.getStatusCode() + ' | Body: ' + res.getBody();
            System.debug('❌ ' + msg);
            errorLogs.add(msg);
            return;
        }

        Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(res.getBody());
        List<Object> results = (List<Object>) responseMap.get('results');

        // ─────────────────────────────────────────────
        // 1. Collect AWS results per SIL fund
        // ─────────────────────────────────────────────
        Map<Id, Map<String, Object>> awsBySil = new Map<Id, Map<String, Object>>();

        if (results != null) {
            for (Object resObj : results) {
                Map<String, Object> resMap = (Map<String, Object>) resObj;
                List<Object> facs = (List<Object>) resMap.get('facilities');
                if (facs == null) continue;

                for (Object facObj : facs) {
                    List<Object> pars = (List<Object>) ((Map<String, Object>) facObj).get('participants');
                    if (pars == null) continue;

                    for (Object parObj : pars) {
                        List<Object> servs = (List<Object>) ((Map<String, Object>) parObj).get('services');
                        if (servs == null) continue;

                        for (Object servObj : servs) {
                            Map<String, Object> servMap = (Map<String, Object>) servObj;
                            awsBySil.put((Id) ((String) servMap.get('serviceId')), servMap);
                        }
                    }
                }
            }
        }

        // ─────────────────────────────────────────────
        // 2. Decide which SILs get an invoice
        // ─────────────────────────────────────────────
               // ─────────────────────────────────────────────
        // 3. Decide which SILs get an invoice & Split paths
        // ─────────────────────────────────────────────
        List<Accounting_Invoices_Expenses__c> invoicesToInsert = new List<Accounting_Invoices_Expenses__c>();
        List<Id> silIdsForInvoices = new List<Id>();   

        // NEW: Lists for Xero
        List<Xero_or_Myob_Invoice__c> xeroInvoicesToInsert = new List<Xero_or_Myob_Invoice__c>();
        List<Id> silIdsForXeroInvoices = new List<Id>();

        for (Id silId : silToInvoiceMap.keySet()) {
            Map<String, Object> aws = awsBySil.get(silId);
            Funds_Tracker__c sil = silMap.get(silId);
            Accounting_Invoices_Expenses__c inv = silToInvoiceMap.get(silId);

            if (aws == null) {
                errorLogs.add('No AWS result for SIL fund ' + silId);
                continue;
            }

            Decimal opening = sil.Opening_Spent_Amount__c != null ? sil.Opening_Spent_Amount__c : 0;
            Decimal spent   = sil.Spent_Amt__c != null ? sil.Spent_Amt__c : 0;

            if (opening + spent + sil.Invoice_Amount__c > sil.Amount_approved__c) {
                errorLogs.add('Skipped (over-consumption) SIL fund ' + silId
                    + ' | AWS invoice ' + (String) aws.get('invoiceNumber'));
                continue;
            }
            
            String pdfUrl = (String) aws.get('pdf_url');
            System.debug('📄 Extracted PDF URL: ' + pdfUrl);
            String invNo = (String) aws.get('invoiceNumber');

            // Find the Facility for this SIL to check Accounting Service
            Facility__c currentFac;
            for (Facility__c f : scope) {
                if (facParMap.containsKey(f.Id)) {
                    for(Client__c p : facParMap.get(f.Id)) {
                        if(p.Id == sil.Client__c) { currentFac = f; break; }
                    }
                }
                if(currentFac != null) break;
            }

            // ─────────────────────────────────────────────
            // THE EITHER / OR SPLIT
            // ─────────────────────────────────────────────
            if (currentFac != null && currentFac.Organisation__r.Accounting_Services__c == 'Xero') {
                // Create Xero Invoice (Not inserted yet)
                Xero_or_Myob_Invoice__c xInv = new Xero_or_Myob_Invoice__c(
                    Invoice_Date__c     = Date.today(),
                    Status__c           = 'Issued',
                    Participant__c      = sil.Client__c,
                    GST__c				=0,
                 //   Services_Id_List__c = sil.Id,
                    Invoice_Source__c   = 'Xero',
                    Invoice_No__c       = invNo,
                    Amazon_URL__c       = pdfUrl,
                    Sub_Total__c        = sil.Invoice_Amount__c,
                    Total_Amount__c     = sil.Invoice_Amount__c,
                    IS_SIL_Invoice__c 	=true,
                    Xero_Entity__c      = sil.Xero_Entity__c 
                );
                xeroInvoicesToInsert.add(xInv);
                silIdsForXeroInvoices.add(silId);
            } else {
                // Update existing standard invoice
                inv.Invoice_No__c  = invNo;
                inv.SIL_PDF_Url__c = pdfUrl;
                invoicesToInsert.add(inv);
                silIdsForInvoices.add(silId);
            }
        }

        // ─────────────────────────────────────────────
        // 4. Insert records; only successes drive fund updates + journals
        // ─────────────────────────────────────────────
        List<Funds_Tracker__c> silToUpdate = new List<Funds_Tracker__c>();
        Set<Id> successSilIds = new Set<Id>();

        // --- A. PROCESS STANDARD INVOICES ---
        if (!invoicesToInsert.isEmpty()) {
            Database.SaveResult[] invResults = Database.insert(invoicesToInsert, false);

            for (Integer i = 0; i < invResults.size(); i++) {
                Id silId = silIdsForInvoices[i];
                Accounting_Invoices_Expenses__c inv = invoicesToInsert[i];

                if (!invResults[i].isSuccess()) {
                    for (Database.Error err : invResults[i].getErrors()) {
                        errorLogs.add('Invoice Insert Failed | SIL fund: ' + silId
                            + ' | AWS invoice: ' + inv.Invoice_No__c
                            + ' | Error: ' + err.getMessage());
                    }
                    continue;   
                }

                successSilIds.add(silId);
                invoiceIds.add(inv.Id);

                Funds_Tracker__c sil = silMap.get(silId);
                Decimal opening = sil.Opening_Spent_Amount__c != null ? sil.Opening_Spent_Amount__c : 0;
                Decimal previousSpent = sil.Spent_Amt__c != null ? sil.Spent_Amt__c : 0;
                Decimal newSpent = previousSpent + sil.Invoice_Amount__c;
                Decimal newAvailable = sil.Amount_approved__c - opening - newSpent;

                sil.Spent_Amt__c = newSpent;
                sil.Original_Spent_Amount__c = (sil.Original_Spent_Amount__c != null ? sil.Original_Spent_Amount__c : 0) + sil.Invoice_Amount__c;
                sil.Last_Invoice_Date__c = Date.today();
                if (newAvailable <= 0) {
                    sil.Status__c = INACTIVE_STATUS;
                }
                silToUpdate.add(sil);
            }
        }

        // --- B. PROCESS XERO INVOICES & CHILD ENTRIES ---
        if (!xeroInvoicesToInsert.isEmpty()) {
            Database.SaveResult[] xInvResults = Database.insert(xeroInvoicesToInsert, false);
            List<Xero_Invoice_Entries__c> xeroEntriesToInsert = new List<Xero_Invoice_Entries__c>(); // Child object

            for (Integer i = 0; i < xInvResults.size(); i++) {
                Id silId = silIdsForXeroInvoices[i];
                Xero_or_Myob_Invoice__c xInv = xeroInvoicesToInsert[i];

                if (!xInvResults[i].isSuccess()) {
                    for (Database.Error err : xInvResults[i].getErrors()) {
                        errorLogs.add('Xero Invoice Insert Failed | SIL fund: ' + silId
                            + ' | AWS invoice: ' + xInv.Invoice_No__c
                            + ' | Error: ' + err.getMessage());
                    }
                    continue;   
                }

                successSilIds.add(silId);
                invoiceIds.add(xInv.Id);

                Funds_Tracker__c sil = silMap.get(silId);
                Decimal opening = sil.Opening_Spent_Amount__c != null ? sil.Opening_Spent_Amount__c : 0;
                Decimal previousSpent = sil.Spent_Amt__c != null ? sil.Spent_Amt__c : 0;
                Decimal newSpent = previousSpent + sil.Invoice_Amount__c;
                Decimal newAvailable = sil.Amount_approved__c - opening - newSpent;

                sil.Spent_Amt__c = newSpent;
                sil.Original_Spent_Amount__c = (sil.Original_Spent_Amount__c != null ? sil.Original_Spent_Amount__c : 0) + sil.Invoice_Amount__c;
              
                sil.Last_Invoice_Date__c = Date.today();
                if (newAvailable <= 0) {
                    sil.Status__c = INACTIVE_STATUS;
                }
                silToUpdate.add(sil);

                // Create Child Records (Xero Invoice Entries)
                Integer sno = 1;
                for (ClientFundTrackerJN__c item : sil.ClientFundTrackers__r) {
                    if (item.NDIS_Support_Catalogue__r == null) continue;

                    xeroEntriesToInsert.add(new Xero_Invoice_Entries__c(
                        // Lookup to parent Xero Invoice (Adjust API name)
                        Xero_or_Myob_Invoice__c = xInv.Id, 
                        
                        // Mapped from your screenshot
                        Description__c          = getItemName(item),
                        Line_Items__c           = item.NDIS_Support_Catalogue__r.Support_Item_Number__c,
                        Quantity__c             = 1,
                        Unit_Price__c           = 1, // You may need to divide this per item if required
                        Sub_Total__c            = sil.Invoice_Amount__c,
                        Total_Amount__c         = sil.Invoice_Amount__c,
                        Sl_no__c                = sno,
                        Invoice_Date__c         = Date.today(),
                        Service_Date__c         = sil.Approved_Date__c,
                        Invoice_No__c           = xInv.Invoice_No__c,
                        Tax_Inclusive__c        = false
                     
                    ));
                    sno++;
                }
            }

            if (!xeroEntriesToInsert.isEmpty()) {
                Database.insert(xeroEntriesToInsert, false);
            }
        }

        // ─────────────────────────────────────────────
        // 5. Journal entries: standard successful invoices only
        // ─────────────────────────────────────────────
        List<Accounting_Journal_Entry__c> journalEntriesToInsert = new List<Accounting_Journal_Entry__c>();

        for (Id silId : successSilIds) {
            Accounting_Invoices_Expenses__c inv = silToInvoiceMap.get(silId);
            Funds_Tracker__c sil = silMap.get(silId);
            
            // If `inv` is null, it means this SIL was handled by Xero and skipped the standard map.
            // This safely skips creating standard Journal Entries for Xero invoices.
            if (inv == null || inv.Id == null || sil == null || sil.ClientFundTrackers__r == null) continue;

            String entityName = getEntityName(sil);
            Integer sno = 1;

            for (ClientFundTrackerJN__c item : sil.ClientFundTrackers__r) {
                if (item.NDIS_Support_Catalogue__r == null) continue;

                journalEntriesToInsert.add(new Accounting_Journal_Entry__c(
                    Tax_Amount__c = 0,
                    Total_Amount__c = 0,
                    Sub_Total__c = 0,
                    Description__c = getItemName(item),
                    Entry_Type__c = 'Sales',
                    Entity_Profile_Name__c = entityName,
                    Line_Items__c = item.NDIS_Support_Catalogue__r.Support_Item_Number__c,
                    Unit_Price__c = 0,
                    Quantity__c = 0,
                    Tax__c = 0,
                    Sl_no__c = sno,
                    Invoice_Date__c = sil.Approved_Date__c,
                    Company__c = inv.Company__c,
                    Amount__c = 0,
                    Tax_Inclusive__c = true,
                    Accounting_Ledger_Items__c = sil.Entity_Profile__r != null
                        ? sil.Entity_Profile__r.Accounting_Ledger_Items__c : null,
                    Row_Unique_ID__c =
                        String.valueOf(DateTime.now().getTime()).right(10) +
                        String.valueOf(Math.abs(Crypto.getRandomInteger())).right(10),
                    Accounting_Invoices_Expenses__c = inv.Id
                ));
                sno++;
            }
        }

        if (!journalEntriesToInsert.isEmpty()) {
            Database.SaveResult[] jResults = Database.insert(journalEntriesToInsert, false);
            for (Integer i = 0; i < jResults.size(); i++) {
                if (!jResults[i].isSuccess()) {
                    for (Database.Error err : jResults[i].getErrors()) {
                        errorLogs.add('Journal Insert Failed | Invoice: '
                            + journalEntriesToInsert[i].Accounting_Invoices_Expenses__c
                            + ' | Error: ' + err.getMessage());
                    }
                }
            }
        }

        // ─────────────────────────────────────────────
        // 6. Update the SIL funds
        // ─────────────────────────────────────────────
        if (!silToUpdate.isEmpty()) {
            Database.SaveResult[] updateResults = Database.update(silToUpdate, false);
            for (Integer i = 0; i < updateResults.size(); i++) {
                if (!updateResults[i].isSuccess()) {
                    for (Database.Error err : updateResults[i].getErrors()) {
                        errorLogs.add('SIL Fund Update Failed | Record: ' + silToUpdate[i].Id
                            + ' | Error: ' + err.getMessage());
                    }
                }
            }
        }

        System.debug('🏁 BATCH EXECUTION COMPLETED');
    }

    public void finish(Database.BatchableContext bc) {

        System.debug('🏁 BATCH FINISH METHOD');
        System.debug('📧 Total invoices to email: ' + invoiceIds.size());

        if (!errorLogs.isEmpty()) {
            String body = 'Batch Completed with Errors\n\n';
            body += 'Total Failures: ' + errorLogs.size() + '\n\n';
            for (String err : errorLogs) {
                body += err + '\n';
            }

            Messaging.SingleEmailMessage mail = new Messaging.SingleEmailMessage();
            mail.setToAddresses(new List<String>{'pasalapudi.manendrasai@tesseractapps.com'}); // update
            mail.setSubject('🚨 SIL Invoice Batch Failures');
            mail.setPlainTextBody(body);
            Messaging.sendEmail(new List<Messaging.SingleEmailMessage>{mail});
        }

        if (!invoiceIds.isEmpty()) {
            System.enqueueJob(new SendInvoiceEmailQueueable(invoiceIds));
        } else {
            System.debug('❌ No invoices to send');
        }
    }

    private static String getItemName(ClientFundTrackerJN__c item) {
        if (!String.isBlank(item.Edited_Catelog_Name__c)) {
            return item.Edited_Catelog_Name__c;
        }
        return item.NDIS_Support_Catalogue__r != null
            ? item.NDIS_Support_Catalogue__r.Support_Item_Name__c : null;
    }

    private static String getEntityName(Funds_Tracker__c sil) {
        if (sil.Entity_Profile__r == null) return null;
        String full = ((sil.Entity_Profile__r.First_Name__c != null ? sil.Entity_Profile__r.First_Name__c : '') + ' ' +
                       (sil.Entity_Profile__r.Last_Name__c != null ? sil.Entity_Profile__r.Last_Name__c : '')).trim();
        return String.isBlank(full) ? sil.Entity_Profile__r.Name__c : full;
    }

    private Boolean shouldGenerateInvoice(Funds_Tracker__c sil) {

        Date today = Date.today();

        if (sil.Invoice_Amount__c == null || sil.Invoice_Amount__c <= 0) return false;
        if (sil.Amount_approved__c == null) return false;

        Decimal opening   = sil.Opening_Spent_Amount__c != null ? sil.Opening_Spent_Amount__c : 0;
        Decimal spent     = sil.Spent_Amt__c != null ? sil.Spent_Amt__c : 0;
        Decimal remaining = sil.Amount_approved__c - opening - spent;

        if (remaining <= 0) return false;
        if (remaining < sil.Invoice_Amount__c) return false;

        if (sil.Approved_Date__c != null && today < sil.Approved_Date__c) return false;
        if (sil.Expiry_Date__c   != null && today > sil.Expiry_Date__c)   return false;

        if (sil.Frequency__c == 'Monthly') {
            if (sil.Last_Invoice_Date__c != null &&
                today < sil.Last_Invoice_Date__c.addMonths(1)) return false;
        } else {
            String todayDay = System.now().format('EEEE');
            if (todayDay != sil.Invoice_Day__c) return false;

            Integer gap = sil.Frequency__c == 'Weekly' ? 7 : 14;
            if (sil.Last_Invoice_Date__c != null &&
                sil.Last_Invoice_Date__c.daysBetween(today) < gap) return false;
        }

        return true;
    }

    
      /*     private Boolean shouldGenerateInvoice(Funds_Tracker__c sil) {

        Date today = Date.today();

        if (sil.Invoice_Amount__c == null || sil.Invoice_Amount__c <= 0) return false;
        if (sil.Amount_approved__c == null) return false;

        Decimal opening   = sil.Opening_Spent_Amount__c != null ? sil.Opening_Spent_Amount__c : 0;
        Decimal spent     = sil.Spent_Amt__c != null ? sil.Spent_Amt__c : 0;
        Decimal remaining = sil.Amount_approved__c - opening - spent;

        if (remaining <= 0) return false;
        if (remaining < sil.Invoice_Amount__c) return false;

        if (sil.Approved_Date__c != null && today < sil.Approved_Date__c) return false;
        if (sil.Expiry_Date__c   != null && today > sil.Expiry_Date__c)   return false;

        // ==============================================================
        // 🚨 TESTING BYPASS: Bypasses the frequency logic
        // ==============================================================
        Boolean isTesting = true; 

        if (!isTesting) {
            if (sil.Frequency__c == 'Monthly') {
                if (sil.Last_Invoice_Date__c != null &&
                    today < sil.Last_Invoice_Date__c.addMonths(1)) return false;
            } else {
                String todayDay = System.now().format('EEEE');
                if (todayDay != sil.Invoice_Day__c) return false;

                Integer gap = sil.Frequency__c == 'Weekly' ? 7 : 14;
                if (sil.Last_Invoice_Date__c != null &&
                    sil.Last_Invoice_Date__c.daysBetween(today) < gap) return false;
            }
        }

        return true;
    }*/
}
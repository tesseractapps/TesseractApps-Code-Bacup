@IsTest
public class SendInvoiceEmailQueueableTest {

    @TestSetup
    static void setupData() {
        // 1. BASE DATA VIA FACTORY
        TestDataFactory.createBaseData();

        Client__c   client   = [SELECT Id, Email__c, Facility__c FROM Client__c LIMIT 1];
        Facility__c facility = [SELECT Id, Organisation__c FROM Facility__c LIMIT 1];

        // Ensure client has an email for the happy path
        client.Status__c = true;
        if (String.isBlank(client.Email__c)) client.Email__c = 'client@test.com';
        update client;

        // Ensure Org has fields required for the email body
        Organisation__c org = [
            SELECT Id, Name, Email__c, Bank__c, Account_Name__c, BSB__c, Account_Number__c
            FROM Organisation__c
            WHERE Id = :facility.Organisation__c
            LIMIT 1
        ];
        if (String.isBlank(org.Email__c))          org.Email__c          = 'org@test.com';
        if (String.isBlank(org.Bank__c))           org.Bank__c           = 'Test Bank';
        if (String.isBlank(org.Account_Name__c))   org.Account_Name__c   = 'Test Account';
        if (String.isBlank(org.BSB__c))            org.BSB__c            = '123-456';
        if (String.isBlank(org.Account_Number__c)) org.Account_Number__c = '12345678';
        update org;

        // Create Company
        Company__c company = new Company__c(Facility__c = facility.Id);
        insert company;

        // Create Standard Invoice
        insert new Accounting_Invoices_Expenses__c(
            Invoice_No__c   = 'INV-001',
            Invoice_Date__c = Date.today(),
            Total_Amount__c = 1000,
            Participant__c  = client.Id,
            Company__c      = company.Id,
            SIL_PDF_Url__c  = 'https://test.com/file.pdf'
        );

        // Create Xero/Myob Invoice
        insert new Xero_or_Myob_Invoice__c(
            Invoice_No__c   = 'XERO-001',
            Invoice_Date__c = Date.today(),
            Total_Amount__c = 500,
            Participant__c  = client.Id,
            Amazon_URL__c   = 'https://test.com/xero.pdf'
        );
    }

    @IsTest
    static void testStandardInvoiceExecution() {
        Test.setMock(HttpCalloutMock.class, new MockCallout());
        Id invId = [SELECT Id FROM Accounting_Invoices_Expenses__c LIMIT 1].Id;

        Test.startTest();
        System.enqueueJob(new SendInvoiceEmailQueueable(new List<Id>{ invId }));
        Test.stopTest();
    }

    @IsTest
    static void testXeroInvoiceExecution() {
        Test.setMock(HttpCalloutMock.class, new MockCallout());
        Id xeroId = [SELECT Id FROM Xero_or_Myob_Invoice__c LIMIT 1].Id;

        Test.startTest();
        System.enqueueJob(new SendInvoiceEmailQueueable(new List<Id>{ xeroId }));
        Test.stopTest();
    }

    @IsTest
    static void testNoEmailScenario() {
        Client__c client = [SELECT Id, Email__c FROM Client__c LIMIT 1];
        client.Email__c = null;
        update client;

        Test.setMock(HttpCalloutMock.class, new MockCallout());
        Id invId = [SELECT Id FROM Accounting_Invoices_Expenses__c LIMIT 1].Id;

        Test.startTest();
        System.enqueueJob(new SendInvoiceEmailQueueable(new List<Id>{ invId }));
        Test.stopTest();
    }

    @IsTest
    static void testNoPdfScenario() {
        Accounting_Invoices_Expenses__c inv = [SELECT Id, SIL_PDF_Url__c FROM Accounting_Invoices_Expenses__c LIMIT 1];
        inv.SIL_PDF_Url__c = null;
        update inv;

        Test.setMock(HttpCalloutMock.class, new MockCallout());

        Test.startTest();
        System.enqueueJob(new SendInvoiceEmailQueueable(new List<Id>{ inv.Id }));
        Test.stopTest();
    }

    @IsTest
    static void testNoClientScenario() {
        delete [SELECT Id FROM Client__c LIMIT 1];

        Test.setMock(HttpCalloutMock.class, new MockCallout());
        Id invId = [SELECT Id FROM Accounting_Invoices_Expenses__c LIMIT 1].Id;

        Test.startTest();
        System.enqueueJob(new SendInvoiceEmailQueueable(new List<Id>{ invId }));
        Test.stopTest();
    }

    @IsTest
    static void testPdfCalloutFailure() {
        Test.setMock(HttpCalloutMock.class, new MockCalloutFailure());
        Id invId = [SELECT Id FROM Accounting_Invoices_Expenses__c LIMIT 1].Id;

        Test.startTest();
        System.enqueueJob(new SendInvoiceEmailQueueable(new List<Id>{ invId }));
        Test.stopTest();
    }

    // ─────────────────────────────────────────
    // MOCKS
    // ─────────────────────────────────────────
    private class MockCallout implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setStatusCode(200);
            res.setBody('Dummy PDF');
            return res;
        }
    }

    private class MockCalloutFailure implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setStatusCode(500);
            res.setBody('Server Error');
            return res;
        }
    }
}
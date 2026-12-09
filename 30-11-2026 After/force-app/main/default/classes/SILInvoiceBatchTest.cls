@IsTest
private class SILInvoiceBatchTest {

    // Cached so that buildFund() queries only once per test
    private static Id cachedClientId;
    private static Id cachedEntityId;
    private static Object cachedRegistrationGroup;

    @TestSetup
    static void setupTestData() {
        TestDataFactory.createBaseData();

        Facility__c facility = [SELECT Id, Organisation__c FROM Facility__c LIMIT 1];
        System.assertNotEquals(null, facility.Organisation__c,
            'TestDataFactory must link the Facility to an Organisation');

        // Link participant to facility
        Client__c client = [SELECT Id FROM Client__c LIMIT 1];
        client.Facility__c = facility.Id;
        client.Status__c = true;
        update client;

        List<Participant_Facility__c> links = [
            SELECT Id, Active__c FROM Participant_Facility__c
            WHERE Participant__c = :client.Id AND Facility__c = :facility.Id
        ];
        if (links.isEmpty()) {
            insert new Participant_Facility__c(
                Participant__c = client.Id,
                Facility__c = facility.Id,
                Active__c = true
            );
        } else {
            for (Participant_Facility__c link : links) link.Active__c = true;
            update links;
        }

        List<Company__c> companies = [SELECT Id FROM Company__c WHERE Facility__c = :facility.Id];
        if (companies.isEmpty()) {
            Company__c company = new Company__c(Facility__c = facility.Id);
            insert company;
            companies.add(company);
        }

        insert new Entity_Profile__c(
            Name = 'Test Entity',
            First_Name__c = 'Test',
            Last_Name__c = 'Entity',
            Company__c = companies[0].Id
        );
    }

    // ───────────── Positive scenarios ─────────────

    @IsTest
    static void testStandardInvoice() {
        Funds_Tracker__c monthly = buildFund('Monthly');
        Funds_Tracker__c weekly = buildFund('Weekly');
        Funds_Tracker__c fortnightly = buildFund('Fortnightly');
        // This one uses up all funds, so it should become inactive
        fortnightly.Amount_approved__c = 1000;

        List<Funds_Tracker__c> funds = new List<Funds_Tracker__c>{ monthly, weekly, fortnightly };
        insert funds;
        addItems(funds);
        setAccountingService(null);

        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AwsMock(200, idsOf(funds), 'INV-001'));
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assertEquals(3, [SELECT COUNT() FROM Accounting_Invoices_Expenses__c
                                WHERE Is_Sill_Invoice__c = true],
                            'Errors: ' + batch.errorLogs);
        System.assertEquals(3, batch.invoiceIds.size());
        System.assertEquals('In Active',
            [SELECT Status__c FROM Funds_Tracker__c WHERE Id = :fortnightly.Id].Status__c);
        System.assertEquals(1000,
            [SELECT Spent_Amt__c FROM Funds_Tracker__c WHERE Id = :monthly.Id].Spent_Amt__c);
    }

    @IsTest
    static void testXeroInvoice() {
        Funds_Tracker__c monthly = buildFund('Monthly');
        Funds_Tracker__c finalFund = buildFund('Monthly');
        finalFund.Amount_approved__c = 1000;

        List<Funds_Tracker__c> funds = new List<Funds_Tracker__c>{ monthly, finalFund };
        insert funds;
        addItems(funds);
        setAccountingService('Xero');

        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AwsMock(200, idsOf(funds), 'INV-XERO'));
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assertEquals(2, [SELECT COUNT() FROM Xero_or_Myob_Invoice__c
                                WHERE IS_SIL_Invoice__c = true],
                            'Errors: ' + batch.errorLogs);
        System.assertEquals(2, batch.invoiceIds.size());
        System.assertEquals('In Active',
            [SELECT Status__c FROM Funds_Tracker__c WHERE Id = :finalFund.Id].Status__c);
    }

    // ───────────── Eligibility rules ─────────────

    @IsTest
    static void testIneligibleAmounts() {
        Funds_Tracker__c noAmount = buildFund('Monthly');
        noAmount.Invoice_Amount__c = null;

        Funds_Tracker__c noApproved = buildFund('Monthly');
        noApproved.Amount_approved__c = null;

        Funds_Tracker__c nothingLeft = buildFund('Monthly');
        nothingLeft.Spent_Amt__c = 5000;

        Funds_Tracker__c notEnough = buildFund('Monthly');
        notEnough.Spent_Amt__c = 4500;

        assertSkipped(new List<Funds_Tracker__c>{ noAmount, noApproved, nothingLeft, notEnough });
    }

    @IsTest
    static void testIneligibleDates() {
        Date today = Date.today();

        Funds_Tracker__c notStarted = buildFund('Monthly');
        notStarted.Approved_Date__c = today.addDays(5);
        notStarted.Expiry_Date__c = today.addDays(30);

        Funds_Tracker__c expired = buildFund('Monthly');
        expired.Approved_Date__c = today.addDays(-30);
        expired.Expiry_Date__c = today.addDays(-1);

        Funds_Tracker__c invoicedThisMonth = buildFund('Monthly');
        invoicedThisMonth.Last_Invoice_Date__c = today;

        assertSkipped(new List<Funds_Tracker__c>{ notStarted, expired, invoicedThisMonth });
    }

    @IsTest
    static void testIneligibleFrequency() {
        Date today = Date.today();

        Funds_Tracker__c wrongDay = buildFund('Weekly');
        wrongDay.Invoice_Day__c = Datetime.now().addDays(1).format('EEEE');

        Funds_Tracker__c weeklyTooSoon = buildFund('Weekly');
        weeklyTooSoon.Last_Invoice_Date__c = today.addDays(-2);

        Funds_Tracker__c fortnightTooSoon = buildFund('Fortnightly');
        fortnightTooSoon.Last_Invoice_Date__c = today.addDays(-7);

        assertSkipped(new List<Funds_Tracker__c>{ wrongDay, weeklyTooSoon, fortnightTooSoon });
    }

    @IsTest
    static void testFundWithoutItems() {
        Funds_Tracker__c fund = buildFund('Monthly');
        insert fund;

        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assert(batch.invoiceIds.isEmpty());
    }

    @IsTest
    static void testEmptyScope() {
        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        batch.execute(null, new List<Facility__c>());
        Test.stopTest();

        System.assert(batch.errorLogs.isEmpty());
    }

    // ───────────── Error scenarios ─────────────

    @IsTest
    static void testBadResponse() {
        List<Funds_Tracker__c> funds = createValidFund();
        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AwsMock(500, idsOf(funds), 'INV-ERR'));
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assertEquals(1, batch.errorLogs.size());
        System.assert(batch.errorLogs[0].startsWith('AWS Bad Response'));
    }

    @IsTest
    static void testCalloutException() {
        createValidFund();
        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new FailingMock());
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assertEquals(1, batch.errorLogs.size());
        System.assert(batch.errorLogs[0].startsWith('AWS Callout Failed'));
    }

    @IsTest
    static void testNoAwsResult() {
        createValidFund();
        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AwsMock(200, new List<Id>(), 'INV-NONE'));
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assertEquals(1, batch.errorLogs.size());
        System.assert(batch.errorLogs[0].startsWith('No AWS result'));
    }

    @IsTest
    static void testStandardInsertFailure() {
        List<Funds_Tracker__c> funds = createValidFund();
        setAccountingService(null);
        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        // Over-long invoice number forces the insert to fail
        Test.setMock(HttpCalloutMock.class,
            new AwsMock(200, idsOf(funds), 'X'.repeat(300)));
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assert(!batch.errorLogs.isEmpty(), 'Expected an insert failure');
        System.assert(batch.invoiceIds.isEmpty());
    }

    @IsTest
    static void testXeroInsertFailure() {
        List<Funds_Tracker__c> funds = createValidFund();
        setAccountingService('Xero');
        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        Test.setMock(HttpCalloutMock.class,
            new AwsMock(200, idsOf(funds), 'X'.repeat(300)));
        batch.execute(null, getScope(batch));
        Test.stopTest();

        System.assert(!batch.errorLogs.isEmpty(), 'Expected an insert failure');
        System.assert(batch.invoiceIds.isEmpty());
    }

    // ───────────── Finish method ─────────────

    @IsTest
    static void testFinishWithErrorsAndNoInvoices() {
        SILInvoiceBatch batch = new SILInvoiceBatch();
        batch.errorLogs.add('Sample error');

        Test.startTest();
        batch.finish(null);
        Integer emails = Limits.getEmailInvocations();
        Test.stopTest();

        System.assertEquals(1, emails);
    }

    @IsTest
    static void testFinishWithInvoices() {
        SILInvoiceBatch batch = new SILInvoiceBatch();
        // Non-invoice Id: covers the enqueue without sending a real invoice
        batch.invoiceIds.add([SELECT Id FROM Facility__c LIMIT 1].Id);

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AwsMock(200, new List<Id>(), 'INV-FIN'));
        batch.finish(null);
        Integer jobs = Limits.getQueueableJobs();
        Test.stopTest();

        System.assertEquals(1, jobs);
    }

    // ───────────── Helpers ─────────────

    private static Funds_Tracker__c buildFund(String frequency) {
        if (cachedClientId == null) {
            cachedClientId = [SELECT Id FROM Client__c LIMIT 1].Id;
            cachedEntityId = [SELECT Id FROM Entity_Profile__c LIMIT 1].Id;
            cachedRegistrationGroup = getRegistrationGroup();
        }

        Funds_Tracker__c fund = new Funds_Tracker__c(
            Client__c = cachedClientId,
            Entity_Profile__c = cachedEntityId,
            Is_SIL__c = true,
            Status__c = 'Active',
            Invoice_Processing__c = 'Resume',
            Amount_approved__c = 5000,
            Opening_Spent_Amount__c = 0,
            Spent_Amt__c = 0,
            Invoice_Amount__c = 1000,
            Frequency__c = frequency,
            Invoice_Day__c = Datetime.now().format('EEEE'),
            Approved_Date__c = Date.today().addDays(-60),
            Expiry_Date__c = Date.today().addDays(60),
            Last_Invoice_Date__c = Date.today().addMonths(-2)
        );
        fund.put('Registration_Group__c', cachedRegistrationGroup);
        return fund;
    }

    // Returns a valid value for the required field, whatever its type
    private static Object getRegistrationGroup() {
        Schema.DescribeFieldResult field =
            Funds_Tracker__c.Registration_Group__c.getDescribe();

        if (field.getType() == Schema.DisplayType.Picklist ||
            field.getType() == Schema.DisplayType.MultiPicklist) {
            return field.getPicklistValues()[0].getValue();
        }

        if (field.getType() == Schema.DisplayType.Reference) {
            Schema.SObjectType parentType = field.getReferenceTo()[0];
            List<SObject> existing = Database.query(
                'SELECT Id FROM ' + parentType.getDescribe().getName() + ' LIMIT 1');
            if (!existing.isEmpty()) return existing[0].Id;

            SObject parent = parentType.newSObject();
            Schema.SObjectField nameField = parentType.getDescribe().fields.getMap().get('Name');
            if (nameField.getDescribe().isCreateable()) {
                parent.put('Name', 'Test Group');
            }
            insert parent;
            return parent.Id;
        }

        return 'Test Group'.left(field.getLength());
    }

    // Inserts the funds, runs the batch and checks that no invoice is created
    private static void assertSkipped(List<Funds_Tracker__c> funds) {
        // Partial insert: a validation rule may block some of these scenarios
        Database.insert(funds, false);
        List<Funds_Tracker__c> saved = new List<Funds_Tracker__c>();
        for (Funds_Tracker__c fund : funds) {
            if (fund.Id != null) saved.add(fund);
        }
        addItems(saved);

        SILInvoiceBatch batch = new SILInvoiceBatch();

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AwsMock(200, idsOf(saved), 'INV-SKIP'));
        batch.execute(null, getScope(batch));
        // Asserted before stopTest so it uses the fresh query limit
        System.assert(batch.invoiceIds.isEmpty(), 'No invoice expected');
        Test.stopTest();
    }

    private static List<Funds_Tracker__c> createValidFund() {
        List<Funds_Tracker__c> funds = new List<Funds_Tracker__c>{ buildFund('Monthly') };
        insert funds;
        addItems(funds);
        return funds;
    }

    // Adds two support items per fund (with and without an edited name)
    private static void addItems(List<Funds_Tracker__c> funds) {
        // Find the junction's lookup field from the child relationship name
        Schema.SObjectField parentField;
        for (Schema.ChildRelationship rel :
                Funds_Tracker__c.SObjectType.getDescribe().getChildRelationships()) {
            if (rel.getRelationshipName() == 'ClientFundTrackers__r') {
                parentField = rel.getField();
                break;
            }
        }
        System.assertNotEquals(null, parentField, 'ClientFundTrackers__r not found');

        Schema.SObjectType catalogueType = ClientFundTrackerJN__c.NDIS_Support_Catalogue__c
            .getDescribe().getReferenceTo()[0];
        SObject catalogue = catalogueType.newSObject();
        Schema.SObjectField nameField = catalogueType.getDescribe().fields.getMap().get('Name');
        if (nameField.getDescribe().isCreateable()) {
            catalogue.put('Name', 'Test Catalogue');
        }
        catalogue.put('Support_Item_Name__c', 'Test Item');
        catalogue.put('Support_Item_Number__c', 'ITEM001');
        insert catalogue;

        List<ClientFundTrackerJN__c> items = new List<ClientFundTrackerJN__c>();
        for (Funds_Tracker__c fund : funds) {
            for (String editedName : new List<String>{ 'Edited Item', null }) {
                ClientFundTrackerJN__c item = new ClientFundTrackerJN__c(
                    Participant__c = fund.Client__c,
                    NDIS_Support_Catalogue__c = catalogue.Id,
                    Edited_Catelog_Name__c = editedName
                );
                item.put(parentField, fund.Id);
                items.add(item);
            }
        }
        insert items;
    }

    // Updates the Organisation without hard-coding its object name
    private static void setAccountingService(String service) {
        Id orgId = [SELECT Organisation__c FROM Facility__c
                    WHERE Organisation__c != null LIMIT 1].Organisation__c;
        SObject org = orgId.getSObjectType().newSObject(orgId);
        org.put('Accounting_Services__c', service);
        update org;
    }

    private static List<Facility__c> getScope(SILInvoiceBatch batch) {
        // Runs start() and returns the same fields the batch uses
        return (List<Facility__c>) Database.query(batch.start(null).getQuery());
    }

    private static List<Id> idsOf(List<Funds_Tracker__c> funds) {
        return new List<Id>(new Map<Id, Funds_Tracker__c>(funds).keySet());
    }

    // ───────────── Mocks ─────────────

    private class AwsMock implements HttpCalloutMock {
        private Integer statusCode;
        private List<Id> fundIds;
        private String invoiceNo;

        AwsMock(Integer statusCode, List<Id> fundIds, String invoiceNo) {
            this.statusCode = statusCode;
            this.fundIds = fundIds;
            this.invoiceNo = invoiceNo;
        }

        public HttpResponse respond(HttpRequest req) {
            List<Object> services = new List<Object>();
            for (Id fundId : fundIds) {
                services.add(new Map<String, Object>{
                    'serviceId' => fundId,
                    'invoiceNumber' => invoiceNo,
                    'pdf_url' => 'https://test.com/file.pdf'
                });
            }
            Map<String, Object> body = new Map<String, Object>{
                'results' => new List<Object>{
                    new Map<String, Object>{
                        'facilities' => new List<Object>{
                            new Map<String, Object>{
                                'participants' => new List<Object>{
                                    new Map<String, Object>{ 'services' => services }
                                }
                            }
                        }
                    }
                }
            };

            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            res.setStatusCode(statusCode);
            res.setBody(JSON.serialize(body));
            return res;
        }
    }

    private class FailingMock implements HttpCalloutMock {
        public HttpResponse respond(HttpRequest req) {
            CalloutException error = new CalloutException();
            error.setMessage('Simulated timeout');
            throw error;
        }
    }
}
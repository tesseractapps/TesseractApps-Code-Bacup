@IsTest
private class MobileOnDemandShiftGetAPITest {

    // ============================================================
    // CORE TEST DATA CREATION (Copied from your helper)
    // ============================================================
    private static void createAllData() {
        Organisation__c testOrg = new Organisation__c();
        testOrg.Name = 'Ashfield Consultants';
        testOrg.ABN__c = '11234567891';
        testOrg.ACN__c = '878787878';
        testOrg.Contact_No__c = '6132899740';
        testOrg.RCTI__c = 'RCTI1';
        testOrg.Email__c = 'dsfdsfsd@gmail.com';
        testOrg.Bank__c = 'Bank Test';
        testOrg.BSB__c = 'BSB Test';
        testOrg.Account_Name__c = 'Test Account';
        testOrg.Account_Number__c = '1111111111';
        testOrg.Description__c = 'test Desc';
        testOrg.Address_Latest__Street__s = '101';
        testOrg.Address_Latest__City__s = 'Himas Waterhen';
        testOrg.Address_Latest__PostalCode__s = '2060';
        testOrg.Address_Latest__CountryCode__s = 'AU';
        testOrg.Address_Latest__StateCode__s = 'NSW';
        testOrg.NDIS_Provider__c = '12341234565';
        testOrg.BMSI_Identifier__c = 'TEST BMSI';
        testOrg.SoftwareId__c = 'jhdfn18328';
        testOrg.Branch_code__c = 'BS123';
        testOrg.Contact_Name__c = 'Test Contact';
        testOrg.User_Type__c = 'NDIS Org Admin';
        testOrg.Week_Start_Day__c = 'Monday';
        testOrg.Roles__c = 'Admin;AIN';
        insert testOrg;
        
        Profile prof = [SELECT Id FROM Profile WHERE Name LIKE '%Admin%' LIMIT 1];
        
        User testUser = new User(
            Alias = 'praveen',
            Email = 'manualtesting.20294637@hotmail.com',
            EmailEncodingKey = 'UTF-8',
            LastName = 'StaffOne209463',
            LanguageLocaleKey = 'en_US',
            LocaleSidKey = 'en_US',
            ProfileId = prof.Id,
            TimeZoneSidKey = 'America/New_York',
            UserName = 'manualtesting.20294637@hotmail.com',
            User_Type__c = 'NDIS Org Admin',
            Organization_Name__c = 'Ashfield Consultants'
        );
        insert testUser;
        
        System.runAs(testUser) {
            Facility__c testFacility = new Facility__c();
            testFacility.Name = 'Ashfield Consultants';
            testFacility.Address__City__s = 'Crace';
            testFacility.Address__Street__s = '8 Keewong Street';
            testFacility.Address__StateCode__s = 'ACT';
            testFacility.Address__PostalCode__s = '2911';
            testFacility.Address__CountryCode__s = 'AU';
            testFacility.Email__c = 'testonefacility@gmail.com';
            testFacility.Status__c = true;
            testFacility.Organisation__c = testOrg.Id;
            testFacility.ABN__c = '12345678901';
            testFacility.Phone__c = '12323432';
            testFacility.Type_of_Service__c = 'Ndis';
            insert testFacility;
            
            Staff__c testStaff = new Staff__c();
            testStaff.Last_Name__c = 'Test staff';
            testStaff.Name = 'praveen1';
            testStaff.Name__c = 'abcd';
            testStaff.Contact_Number__c = '56789908743';
            testStaff.Email_Address__c = 'manualtesting.20294637@hotmail.com';
            testStaff.Facility__c = testFacility.Id;
            testStaff.Address__Street__s = '8 Keewong Street';
            testStaff.Address__City__s = 'Crace';
            testStaff.Address__StateCode__s = 'ACT';
            testStaff.Address__PostalCode__s = '2911';
            testStaff.Emergency_Phone_Number__c = '45678766675';
            testStaff.Primary_Contact_Name__c = 'Praveen';
            testStaff.Primary_Contact_Number__c = '9908458298';
            testStaff.Make_Primary_as_Approver__c = true;
            testStaff.Primary_Contact_Email__c = 'praveenshesham.sp@gmail.com';
            testStaff.Secondary_Contact_Name__c = 'maheswari';
            testStaff.Secondary_Contact_Email__c = 'maheswari.adabala@gmail.com';
            testStaff.Make_Secondary_as_Approver__c = false;
            testStaff.Secondary_Contact_Number__c = '99084582958';
            testStaff.Emp_exit_date__c = Date.newInstance(2028, 01, 05);
            testStaff.Emp_Start_Date__c = Date.newInstance(2023, 02, 01);
            testStaff.Payee_ETP_Payment_Date__c = Date.newInstance(2025, 02, 04);
            testStaff.Date_Of_Birth__c = Date.newInstance(2001, 02, 04);
            testStaff.role__c = 'Admin';
            testStaff.Residency_Type__c = 'Australian';
            testStaff.Expiry_Date__c = Date.newInstance(2025, 02, 19);
            testStaff.Type__c = 'Visa Status';
            testStaff.Working_Hours_Rate__c = 50;
            testStaff.Final_Overall_Rate__c = 150;
            testStaff.Saturday_Hourly_Rate__c = 130;
            testStaff.Sunday_Hourly_Rate__c = 50;
            testStaff.Status__c = true;
            testStaff.Restrict_Set_Hours__c = false;
            testStaff.Set_Hours__c = 40;
            testStaff.Paid_Break__c = false;
            insert testStaff;
            
            StaffRole__c sr = new StaffRole__c(
                StaffRole_To_Staff__c = testStaff.Id,
                Facility__c = testFacility.Id,
                RoleName__c = 'Admin',
                Active__c = true,
                Hourly_Rate__c = 50
            );
            insert sr;
            
            insert new Staff_Facility__c(
                Staff__c = testStaff.Id,
                Facility__c = testFacility.Id,
                Active__c = true
            );
            
            Client__c cli = new Client__c();
            cli.First_Name__c = 'Test';
            cli.Last_Name__c = 'Participant2948';
            cli.Gendar__c = 'Male';
            cli.Date_Of_Birth__c = Date.newInstance(1991, 2, 17);
            cli.Address__Street__s = '8 Keewong Street';
            cli.Address__City__s = 'Crace';
            cli.Address__StateCode__s = 'ACT';
            cli.Address__PostalCode__s = '2911';
            cli.Contact_Number__c = '4331237651';
            cli.Facility__c = testFacility.Id;
            insert cli;
            
            insert new Participant_Facility__c(
                Facility__c = testFacility.Id,
                Participant__c = cli.Id,
                Active__c = true
            );

            // Create the Add_Shift
            Direction__c dire = new Direction__c();
            dire.Name = 'Test Directions';
            insert dire;
            
            Add_Shift__c testAddShift = new Add_Shift__c();
            testAddShift.Break__c = '30';
            testAddShift.Do_you_want_to_set_this_a_recurring_shif__c = true;
            testAddShift.Start_Date__c = Date.today(); // Use today to match query filter
            testAddShift.End_Date__c = Date.today();
            testAddShift.Direction__c = dire.Id;
            testAddShift.Role__c = 'Admin';
            testAddShift.Get_Facility__c = true;
            testAddShift.Quantity__c = 5;
            testAddShift.Start_Time__c = Time.newInstance(03, 30, 00, 00);
            testAddShift.End_Time__c = Time.newInstance(05, 00, 00, 00);
            testAddShift.Facility__c = testFacility.Id;
            testAddShift.Status__c = 'Draft';
            testAddShift.Start_time_picklist__c = '3:30 am';
            testAddShift.End_time_picklist__c = '5:00 am';
            testAddShift.Location__StateCode__s = 'ACT';
            testAddShift.Location__CountryCode__s = 'AU';
            testAddShift.Location__PostalCode__s = '2911';
            testAddShift.Is_EOI__c = true;
            testAddShift.EOI_staff__c = testStaff.Id;
            testAddShift.Shift_Type__c = 'General';
            testAddShift.Group_Shifts__c = true;
            insert testAddShift;

            // Create the ShiftWithStaff
            ShiftWithStaff__c testShift = new ShiftWithStaff__c();
            testShift.Add_Shift__c = testAddShift.Id;
            testShift.Attendence__c = true;
            testShift.Comments__c = 'test comments';
            testShift.Staff__c = testStaff.Id;
            testShift.Role__c = 'Admin';
            testShift.Status__c = 'Accepted';
            testShift.Start_Date__c = Date.today();
            testShift.Shift_Start_Time__c = testAddShift.Start_Time__c;
            testShift.Shift_End_Date__c = Date.today();
            testShift.Shift_End_Time__c = testAddShift.End_Time__c;
            testShift.On_Demand_Shift__c = true;
            testShift.Shift_Facility__c = testFacility.Id;
            testShift.Shift_Address__Street__s = '123 Main St';
            testShift.Shift_Address__City__s = 'Sydney';
            testShift.Shift_Address__StateCode__s = 'NSW';
            testShift.Shift_Address__PostalCode__s = '2000';
            testShift.Shift_Address__CountryCode__s = 'AU';
            insert testShift;

            // Create related Service
            insert new Services_and_Support_Plan__c(
                Client__c = cli.Id,
                ShiftwithStaff__c = testShift.Id,
                Status__c = 'Not Yet Invoiced',
                Un_Assigned_Service__c = false,
                Date_of_Service__c = Date.today(),
                Qty__c = 1,
                Services__c = 'On Demand Service'
            );

            // Create related Activity
            insert new ShiftWithStaff_Activity__c(
                ShiftwithStaff__c = testShift.Id,
                Notes__c = 'Test Activity Note'
            );
        }
    }

    private static User getStaffUser() {
        return [SELECT Id FROM User WHERE Email = 'manualtesting.20294637@hotmail.com' LIMIT 1];
    }

    // ============================================================
    // TESTS
    // ============================================================

    @isTest
    static void testGetOnDemandShifts_Success() {
        Test.startTest();
        createAllData();
        Test.stopTest();

        System.runAs(getStaffUser()) {
            RestContext.request = new RestRequest();
            RestContext.request.params.put('date', String.valueOf(Date.today()));

            MobileOnDemandShiftGetAPI.ShiftResponse res = 
                MobileOnDemandShiftGetAPI.getOnDemandShifts();
        }
    }

    @isTest
    static void testGetOnDemandShifts_InvalidDate() {
        Test.startTest();
        createAllData();
        Test.stopTest();

        System.runAs(getStaffUser()) {
            RestContext.request = new RestRequest();
            RestContext.request.params.put('date', 'INVALID-DATE-STRING');

            MobileOnDemandShiftGetAPI.ShiftResponse res = 
                MobileOnDemandShiftGetAPI.getOnDemandShifts();
        }
    }

    @isTest
    static void testGetOnDemandShifts_MissingDate() {
        Test.startTest();
        createAllData();
        Test.stopTest();

        System.runAs(getStaffUser()) {
            RestContext.request = new RestRequest();
            // Do not set the date parameter

            MobileOnDemandShiftGetAPI.ShiftResponse res = 
                MobileOnDemandShiftGetAPI.getOnDemandShifts();
        }
    }

    @isTest
    static void testGetOnDemandShifts_NoStaff() {
        Test.startTest();
        createAllData();
        Test.stopTest();

        Profile prof = [SELECT Id FROM Profile WHERE Name LIKE '%Admin%' LIMIT 1];
        User noMatchUser = new User(
            Alias = 'nomatch',
            Email = 'nomatch.user@test.com',
            EmailEncodingKey = 'UTF-8',
            LastName = 'NoMatch',
            LanguageLocaleKey = 'en_US',
            LocaleSidKey = 'en_US',
            ProfileId = prof.Id,
            TimeZoneSidKey = 'America/New_York',
            UserName = 'nomatch.user' + System.currentTimeMillis() + '@test.com',
            User_Type__c = 'NDIS Org Admin',
            Organization_Name__c = 'Ashfield Consultants'
        );
        insert noMatchUser;

        System.runAs(noMatchUser) {
            RestContext.request = new RestRequest();
            RestContext.request.params.put('date', String.valueOf(Date.today()));

            MobileOnDemandShiftGetAPI.ShiftResponse res = 
                MobileOnDemandShiftGetAPI.getOnDemandShifts();
        }
    }

    @isTest
    static void testGetOnDemandShifts_NoShiftsFound() {
        Test.startTest();
        createAllData();
        Test.stopTest();

        System.runAs(getStaffUser()) {
            RestContext.request = new RestRequest();
            // Use a future date that has no shifts
            RestContext.request.params.put('date', String.valueOf(Date.today().addDays(10)));

            MobileOnDemandShiftGetAPI.ShiftResponse res = 
                MobileOnDemandShiftGetAPI.getOnDemandShifts();
        }
    }
}
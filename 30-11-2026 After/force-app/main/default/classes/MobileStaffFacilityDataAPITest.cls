@IsTest
private class MobileStaffFacilityDataAPITest {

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
        }
    }

    private static User getStaffUser() {
        return [SELECT Id FROM User WHERE Email = 'manualtesting.20294637@hotmail.com' LIMIT 1];
    }

    private static Id getFacilityId() {
        return [SELECT Id FROM Facility__c WHERE Name = 'Ashfield Consultants' LIMIT 1].Id;
    }

    private static void insertShiftTypes(Id facilityId) {
        insert new List<Shift_Type__c>{
            new Shift_Type__c(Name = 'Morning Shift', Shift_Type__c = 'Afternoon', Start_Time__c = Time.newInstance(7, 0, 0, 0), End_Time__c = Time.newInstance(15, 0, 0, 0), Active__c = true, Facility__c = facilityId),
            new Shift_Type__c(Name = 'Night Shift', Shift_Type__c = 'Night', Start_Time__c = Time.newInstance(22, 0, 0, 0), End_Time__c = Time.newInstance(6, 0, 0, 0), Active__c = true, Facility__c = facilityId),
            new Shift_Type__c(Name = 'Custom Shift', Shift_Type__c = 'Custom', Start_Time__c = Time.newInstance(13, 0, 0, 0), End_Time__c = Time.newInstance(21, 0, 0, 0), Active__c = true, Facility__c = facilityId)
        };
    }

    // ============================================================
    // GET TESTS
    // ============================================================
    @isTest
    static void testGetStaffFacilityData_Success() {
        Test.startTest();
        createAllData();
        Test.stopTest();

        System.runAs(getStaffUser()) {
            MobileStaffFacilityDataAPI.ResponseWrapper res =
                MobileStaffFacilityDataAPI.getStaffFacilityData();
        }
    }

    // ============================================================
    // POST TESTS
    // ============================================================
    
    @isTest
    static void testCreateOnDemandShift_SamplePayload_Coverage() {
        Test.startTest();
        createAllData();
        Id facId = getFacilityId();
        insertShiftTypes(facId);
        Test.stopTest();

        System.runAs(getStaffUser()) {
            Id clientId = [
                SELECT Id FROM Client__c
                WHERE Facility__c = :facId
                LIMIT 1
            ].Id;

            Map<String, Object> payload = new Map<String, Object>{
                'facilityId' => facId,
                'addressSource' => 'New',
                'startTime' => '05:00 PM',
                'startDate' => String.valueOf(Date.today().addDays(3)),
                'participantId' => clientId,
                'shiftNotes' => 'On demand shift created from mobile app.',
                'street' => '123 Main Street',
                'city' => 'Sydney',
                'state' => 'NSW',
                'postcode' => '2000',
                'latitude' => -33.8688,
                'longitude' => 151.2093,
                'role' => 'Admin'
            };

            RestContext.request = new RestRequest();
            RestContext.request.requestBody = Blob.valueOf(JSON.serialize(payload));

            MobileStaffFacilityDataAPI.ShiftResponse res = 
                MobileStaffFacilityDataAPI.createOnDemandShift();
        }
    }

    @isTest
    static void testCreateOnDemandShift_FullShift_WithEndTime() {
        Test.startTest();
        createAllData();
        Id facId = getFacilityId();
        insertShiftTypes(facId);
        Test.stopTest();

        System.runAs(getStaffUser()) {
            Id clientId = [
                SELECT Id FROM Client__c
                WHERE Facility__c = :facId
                LIMIT 1
            ].Id;

            MobileStaffFacilityDataAPI.ShiftRequest req = new MobileStaffFacilityDataAPI.ShiftRequest();
            req.facilityId = facId;
            req.addressSource = 'New';
            req.startTime = '22:00';
            req.endTime = '06:00'; // Overnight shift
            req.participantId = clientId;
            req.street = '12 New St';
            req.city = 'Sydney';
            req.state = 'NSW';
            req.postcode = '2000';
            req.startDate = Date.today().addDays(2);
            req.latitude = -33.86;
            req.longitude = 151.20;
            req.shiftNotes = 'Overnight test';
            req.role = 'Admin';

            RestContext.request = new RestRequest();
            RestContext.request.requestBody = Blob.valueOf(JSON.serialize(req));

            MobileStaffFacilityDataAPI.ShiftResponse res =
                MobileStaffFacilityDataAPI.createOnDemandShift();
        }
    }

    // ============================================================
    // PATCH TESTS (Specifically designed to cover null End Time)
    // ============================================================
    
    @isTest
    static void testUpdateOnDemandShift_Day_CoverNullEndTime() {
        Test.startTest();
        createAllData();
        Id facId = getFacilityId();
        insertShiftTypes(facId);
        Test.stopTest();

        System.runAs(getStaffUser()) {
            // 1. Create a shift WITHOUT an end time so Shift_End_Time__c is null
            MobileStaffFacilityDataAPI.ShiftRequest req = new MobileStaffFacilityDataAPI.ShiftRequest();
            req.facilityId = facId;
            req.addressSource = 'Facility';
            req.startTime = '07:00';
            req.startDate = Date.today().addDays(1);
            req.role = 'Admin';

            RestContext.request = new RestRequest();
            RestContext.request.requestBody = Blob.valueOf(JSON.serialize(req));

            MobileStaffFacilityDataAPI.ShiftResponse createRes =
                MobileStaffFacilityDataAPI.createOnDemandShift();

            // 2. Patch it with a day shift end time
            Map<String, Object> patchBody = new Map<String, Object>{
                'shiftId' => createRes.shiftWithStaffId,
                'endTime' => '15:00',
                'endDate' => String.valueOf(Date.today().addDays(1))
            };

            RestContext.request = new RestRequest();
            RestContext.request.requestBody = Blob.valueOf(JSON.serialize(patchBody));

            MobileStaffFacilityDataAPI.ShiftResponse res =
                MobileStaffFacilityDataAPI.updateOnDemandShift();
        }
    }

    @isTest
    static void testUpdateOnDemandShift_Night_CoverNightShiftLogic() {
        Test.startTest();
        createAllData();
        Id facId = getFacilityId();
        insertShiftTypes(facId);
        Test.stopTest();

        System.runAs(getStaffUser()) {
            // 1. Create an open overnight shift (start 22:00, no end time)
            MobileStaffFacilityDataAPI.ShiftRequest req = new MobileStaffFacilityDataAPI.ShiftRequest();
            req.facilityId = facId;
            req.addressSource = 'Facility';
            req.startTime = '22:00';
            req.startDate = Date.today().addDays(1);
            req.role = 'Admin';

            RestContext.request = new RestRequest();
            RestContext.request.requestBody = Blob.valueOf(JSON.serialize(req));

            MobileStaffFacilityDataAPI.ShiftResponse createRes =
                MobileStaffFacilityDataAPI.createOnDemandShift();

            // 2. Patch it with an end time < 12:00 to trigger the Night Shift reassignment block
            Map<String, Object> patchBody = new Map<String, Object>{
                'shiftId' => createRes.shiftWithStaffId,
                'endTime' => '06:00',
                'endDate' => String.valueOf(Date.today().addDays(2))
            };

            RestContext.request = new RestRequest();
            RestContext.request.requestBody = Blob.valueOf(JSON.serialize(patchBody));

            MobileStaffFacilityDataAPI.ShiftResponse res =
                MobileStaffFacilityDataAPI.updateOnDemandShift();
        }
    }

    // ============================================================
    // UTILS
    // ============================================================
    @isTest
    static void testCalculateShiftEndDate() {
        Date d = Date.today();
        Test.startTest();
        MobileStaffFacilityDataAPI.calculateShiftEndDate(d, Time.newInstance(8, 0, 0, 0), Time.newInstance(16, 0, 0, 0), 'Day', 'Morning');
        MobileStaffFacilityDataAPI.calculateShiftEndDate(d, Time.newInstance(22, 0, 0, 0), Time.newInstance(6, 0, 0, 0), 'Night', 'Night Shift');
        MobileStaffFacilityDataAPI.calculateShiftEndDate(d, Time.newInstance(23, 0, 0, 0), Time.newInstance(2, 0, 0, 0), 'Custom', 'Late');
        Test.stopTest();
    }
}
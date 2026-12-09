@RestResource(urlMapping='/mobileOnDemandShifts/*')
global with sharing class MobileOnDemandShiftGetAPI {

    // =========================================================
    // RESPONSE WRAPPERS
    // =========================================================

    global class ShiftResponse {
        public Boolean success;
        public String message;
        public Id staffId;
        public Date filterDate;
        public List<DateShiftGroup> shiftsByDate =
            new List<DateShiftGroup>();
    }

    global class DateShiftGroup {
        public Date shiftDate;
        public List<OnDemandShiftWrapper> shifts =
            new List<OnDemandShiftWrapper>();
    }

    global class OnDemandShiftWrapper {
        public Id shiftWithStaffId;
        public Id addShiftId;

        public Date startDate;
        public Date endDate;
        public Time startTime;
        public Time endTime;
        public Decimal duration;
        public string dispalyTime;

        public String status;
        public String shiftName;
        public String shiftType;
        public String Role;

        // Address
        public String addressType;
        public String FacilityId;
        public String FacilityName;
        public String street;
        public String city;
        public String state;
        public String postcode;
        public String country;
        public Decimal latitude;
        public Decimal longitude;

        // Participant names
        public List<String> participantNames =
            new List<String>();

        // Related services
        public List<ServiceWrapper> services =
            new List<ServiceWrapper>();

        // Related activity notes
        public List<String> activityNotes =
            new List<String>();
    }

    global class ServiceWrapper {
        public Id serviceId;
        public Id participantId;
        public String participantName;
        public String serviceName;
        public String serviceStatus;
        public Date serviceDate;
        public Time serviceStartTime;
        public Time serviceEndTime;
        public Decimal quantity;
        public Decimal amount;
    }

    // =========================================================
    // GET ON-DEMAND SHIFTS FOR LOGGED-IN STAFF
    // URL: /services/apexrest/mobileOnDemandShifts/?date=2026-10-09
    // =========================================================

    @HttpGet
    global static ShiftResponse getOnDemandShifts() {

        ShiftResponse response = new ShiftResponse();
        response.success = false;

        try {

            // 1. Read and validate the date parameter
            String dateParam =
                RestContext.request.params.get('date');

            if (String.isBlank(dateParam)) {
                response.message =
                    'Date parameter is required. Use YYYY-MM-DD.';
                return response;
            }

            Date filterDate;

            try {
                filterDate = Date.valueOf(dateParam);
            } catch (Exception dateError) {
                response.message =
                    'Invalid date format. Use YYYY-MM-DD.';
                return response;
            }

            response.filterDate = filterDate;

            // 2. Find the logged-in staff record
            String loggedInEmail = UserInfo.getUserEmail();

            List<Staff__c> staffRecords = [
                SELECT Id, Name, Email_Address__c
                FROM Staff__c
                WHERE Email_Address__c = :loggedInEmail
                AND Status__c = true
                LIMIT 1
            ];

            if (staffRecords.isEmpty()) {
                response.message =
                    'No active Staff record found for the logged-in user.';
                return response;
            }

            Staff__c loggedStaff = staffRecords[0];
            response.staffId = loggedStaff.Id;

            // 3. Query shifts for this staff member and date
            List<ShiftwithStaff__c> shiftRecords = [
                SELECT
                    Id,
                    Add_Shift__c,
                    Staff__c,Role__c,
                    Shift_Facility__c, Shift_Facility__r.Name,
                    Shift_Category__c,
                    Shift_Name__c,
                    Shift_Start_Time__c,
                    Shift_End_Time__c,
                    Start_Date__c,
                    Shift_End_Date__c,
                    Shift_Calculated_Duration__c,
                    Type_of_Address__c,
                    Status__c,
                   Shift_Start_End_Time__c,
                    Shift_Address__Street__s,
                    Shift_Address__City__s,
                    Shift_Address__StateCode__s,
                    Shift_Address__PostalCode__s,
                    Shift_Address__CountryCode__s,
                    Shift_Address__Latitude__s,
                    Shift_Address__Longitude__s,
                    On_Demand_Shift__c,
                    CreatedDate
                FROM ShiftwithStaff__c
                WHERE Staff__c = :loggedStaff.Id
                AND On_Demand_Shift__c = true
                AND Start_Date__c = :filterDate
                ORDER BY Start_Date__c DESC, CreatedDate DESC
            ];

            if (shiftRecords.isEmpty()) {
                response.success = true;
                response.message =
                    'No On-Demand shifts found for the selected date.';
                return response;
            }

            // 4. Collect ShiftWithStaff IDs
            Set<Id> shiftIds = new Set<Id>();

            for (ShiftwithStaff__c shift : shiftRecords) {
                shiftIds.add(shift.Id);
            }

            // 5. Query related services and participant names
            Map<Id, List<Services_and_Support_Plan__c>> servicesMap =
                new Map<Id, List<Services_and_Support_Plan__c>>();

            for (Services_and_Support_Plan__c service : [
                SELECT
                    Id,
                    ShiftwithStaff__c,
                    Client__c,
                    Client__r.Name,
                    Services__c,
                    Status__c,
                    Date_of_Service__c,
                    Start_Time_24_Format__c,
                    End_Time_24_Format__c,
                    Qty__c,
                    Amount__c
                FROM Services_and_Support_Plan__c
                WHERE ShiftwithStaff__c IN :shiftIds
                ORDER BY Date_of_Service__c DESC
            ]) {

                Id shiftId = service.ShiftwithStaff__c;

                if (!servicesMap.containsKey(shiftId)) {
                    servicesMap.put(
                        shiftId,
                        new List<Services_and_Support_Plan__c>()
                    );
                }

                servicesMap.get(shiftId).add(service);
            }

            // 6. Query related activity notes
            Map<Id, List<ShiftWithStaff_Activity__c>> activitiesMap =
                new Map<Id, List<ShiftWithStaff_Activity__c>>();

            for (ShiftWithStaff_Activity__c activity : [
                SELECT
                    Id,
                    ShiftwithStaff__c,
                    Notes__c,
                    CreatedDate
                FROM ShiftWithStaff_Activity__c
                WHERE ShiftwithStaff__c IN :shiftIds
                ORDER BY CreatedDate DESC
            ]) {

                Id shiftId = activity.ShiftwithStaff__c;

                if (!activitiesMap.containsKey(shiftId)) {
                    activitiesMap.put(
                        shiftId,
                        new List<ShiftWithStaff_Activity__c>()
                    );
                }

                activitiesMap.get(shiftId).add(activity);
            }

            // 7. Group shifts by start date
            Map<String, DateShiftGroup> dateGroupMap =
                new Map<String, DateShiftGroup>();

            for (ShiftwithStaff__c shift : shiftRecords) {

                String dateKey = shift.Start_Date__c == null
                    ? 'NO_DATE'
                    : String.valueOf(shift.Start_Date__c);

                if (!dateGroupMap.containsKey(dateKey)) {
                    DateShiftGroup dateGroup = new DateShiftGroup();
                    dateGroup.shiftDate = shift.Start_Date__c;

                    dateGroupMap.put(dateKey, dateGroup);
                    response.shiftsByDate.add(dateGroup);
                }

                // 8. Populate the simplified shift wrapper
                OnDemandShiftWrapper shiftWrapper =
                    new OnDemandShiftWrapper();

                shiftWrapper.shiftWithStaffId = shift.Id;
                shiftWrapper.addShiftId = shift.Add_Shift__c;

                shiftWrapper.startDate = shift.Start_Date__c;
                shiftWrapper.endDate = shift.Shift_End_Date__c;
                shiftWrapper.startTime = shift.Shift_Start_Time__c;
                shiftWrapper.endTime = shift.Shift_End_Time__c;
                shiftWrapper.duration =
                    shift.Shift_Calculated_Duration__c;
                 shiftWrapper.dispalyTime =
                    shift.Shift_Start_End_Time__c;
                shiftWrapper.FacilityId=shift.Shift_Facility__c;
                   shiftWrapper.FacilityName=shift.Shift_Facility__r.Name;
                shiftWrapper.status = shift.Status__c;
                shiftWrapper.shiftName = shift.Shift_Name__c;
                shiftWrapper.shiftType = shift.Shift_Category__c;
                 shiftWrapper.role = shift.Role__c;

                // Address
                shiftWrapper.addressType = shift.Type_of_Address__c;
                shiftWrapper.street = shift.Shift_Address__Street__s;
                shiftWrapper.city = shift.Shift_Address__City__s;
                shiftWrapper.state = shift.Shift_Address__StateCode__s;
                shiftWrapper.postcode =
                    shift.Shift_Address__PostalCode__s;
                shiftWrapper.country =
                    shift.Shift_Address__CountryCode__s;
                shiftWrapper.latitude =
                    shift.Shift_Address__Latitude__s;
                shiftWrapper.longitude =
                    shift.Shift_Address__Longitude__s;

                // 9. Populate services and participant names
                if (servicesMap.containsKey(shift.Id)) {

                    for (Services_and_Support_Plan__c service :
                         servicesMap.get(shift.Id)) {

                        ServiceWrapper serviceWrapper =
                            new ServiceWrapper();

                        serviceWrapper.serviceId = service.Id;
                        serviceWrapper.participantId = service.Client__c;
                        serviceWrapper.serviceName = service.Services__c;
                        serviceWrapper.serviceStatus = service.Status__c;
                        serviceWrapper.serviceDate =
                            service.Date_of_Service__c;
                        serviceWrapper.serviceStartTime =
                            service.Start_Time_24_Format__c;
                        serviceWrapper.serviceEndTime =
                            service.End_Time_24_Format__c;
                        serviceWrapper.quantity = service.Qty__c;
                        serviceWrapper.amount = service.Amount__c;

                        if (service.Client__r != null) {
                            serviceWrapper.participantName =
                                service.Client__r.Name;

                            if (
                                String.isNotBlank(
                                    serviceWrapper.participantName
                                ) &&
                                !shiftWrapper.participantNames.contains(
                                    serviceWrapper.participantName
                                )
                            ) {
                                shiftWrapper.participantNames.add(
                                    serviceWrapper.participantName
                                );
                            }
                        }

                        shiftWrapper.services.add(serviceWrapper);
                    }
                }

                // 10. Populate activity notes
                if (activitiesMap.containsKey(shift.Id)) {

                    for (ShiftWithStaff_Activity__c activity :
                         activitiesMap.get(shift.Id)) {

                        if (String.isNotBlank(activity.Notes__c)) {
                            shiftWrapper.activityNotes.add(
                                activity.Notes__c
                            );
                        }
                    }
                }

                // 11. Add shift to its date group
                dateGroupMap.get(dateKey).shifts.add(shiftWrapper);
            }

            response.success = true;
            response.message =
                'On-Demand shifts retrieved successfully.';

        } catch (Exception e) {

            response.success = false;
            response.message =
                'Error retrieving On-Demand shifts: ' + e.getMessage();

            System.debug(
                'MobileOnDemandShiftGetAPI error: ' +
                e.getStackTraceString()
            );
        }

        return response;
    }
}
@RestResource(urlMapping='/mobileStaffFacilityData/*')
global without sharing class MobileStaffFacilityDataAPI {

    // ============================================================
    // RESPONSE WRAPPER
    // ============================================================

    global class ResponseWrapper {
        public Boolean success;
        public String message;
        public Id staffId;

        public List<FacilityWrapper> facilities;
        public List<RoleWrapper> roles;
        public List<ParticipantWrapper> participants;

        public ResponseWrapper() {
            success = false;
            message = '';
            facilities = new List<FacilityWrapper>();
            roles = new List<RoleWrapper>();
            participants = new List<ParticipantWrapper>();
        }
    }


    // ============================================================
    // FACILITY WRAPPER
    // ============================================================

    global class FacilityWrapper {
        public Id staffFacilityId;
        public Id facilityId;
        public String facilityName;
        public String street;
        public String city;
        public String stateCode;
        public String countryCode;
        public String postalCode;

        public FacilityWrapper() {
        }
    }


    // ============================================================
    // ROLE WRAPPER
    // ============================================================

    global class RoleWrapper {
        public Id roleId;
        public String roleName;

        public Id facilityId;
        public String facilityName;

        public Id staffId;
        public RoleWrapper() {
        }
    }


    // ============================================================
    // PARTICIPANT WRAPPER
    // ============================================================

    global class ParticipantWrapper {
        public Id participantId;
        public String participantName;
        public String street;
        public String city;
        public String stateCode;
        public String countryCode;
        public String postalCode;

        // A participant can belong to multiple facilities.
        public List<ParticipantFacilityWrapper> facilities;

        public ParticipantWrapper() {
            facilities = new List<ParticipantFacilityWrapper>();
        }
    }


    // ============================================================
    // PARTICIPANT FACILITY WRAPPER
    // ============================================================

    global class ParticipantFacilityWrapper {
        public Id participantFacilityId;
        public Id facilityId;
        public String facilityName;

        public ParticipantFacilityWrapper() {
        }
    }
    
    
       global class ShiftRequest {

           public String facilityId;
           public String addressSource;  
           public String shiftName;
           public String shiftType;  
           public String startTime;
           public String endTime;
           public String participantId;
           public String street;
           public String city;
           public String state;
           public String postcode;
           public Date startDate;
           public Date endDate;
           public Decimal latitude;
           public Decimal longitude;
           public String shiftNotes;
           public String role;
    }


    // ============================================================
    // RESPONSE
    // ============================================================

    global class ShiftResponse {

        public Boolean success;
        public String message;

        public Id staffId;
        public Id addShiftId;
        public Id shiftWithStaffId;
        public Id serviceId;

        public Date startDate;
        public Date endDate;
        public Decimal duration;

        public ShiftResponse() {
            success = false;
        }
    }



    // ============================================================
    // GET API
    // ============================================================

    @HttpGet
    global static ResponseWrapper getStaffFacilityData() {

        ResponseWrapper response = new ResponseWrapper();

        try {

            // ----------------------------------------------------
            // 1. GET LOGGED-IN USER
            // ----------------------------------------------------

            String userEmail = UserInfo.getUserEmail();

            if (String.isBlank(userEmail)) {
                response.message = 'Logged-in user email is not available.';
                return response;
            }


            // ----------------------------------------------------
            // 2. GET STAFF
            // ----------------------------------------------------

            List<Staff__c> staffList = [
                SELECT Id, Name, Email_Address__c,Status__c, ( SELECT Id, Facility__c, Facility__r.Name,Facility__r.Status__c,Staff__c, Active__c FROM Staff_Facilities__r  WHERE Active__c = true ORDER BY Facility__r.Name),(SELECT Id, RoleName__c, Facility__c, Facility__r.Name,Afternoon_Shift_Hourly_Rate__c, Hourly_Rate__c, Night_Shift_Hourly_Rate__c, Public_Holiday_Hourly_Rate__c,Saturday_Hourly_Rate__c,Sleepover_Allowance__c, Sunday_Hourly_Rate__c, Classification_Level__c, Active__c, Type_of_Job__c,Category_Type__c, Classification_Pay_Point__c FROM StaffRoles__r WHERE Active__c = true ORDER BY RoleName__c ASC)
                FROM Staff__c WHERE Email_Address__c = :userEmail AND Status__c = true LIMIT 1 ];
                if (staffList.isEmpty()) {
                    response.message = 'Staff record not found for logged-in user.';
                    return response;
                }

            Staff__c staff = staffList[0];
            response.staffId = staff.Id;

            Set<Id> facilityIds = new Set<Id>();
            for (Staff_Facility__c staffFacility : staff.Staff_Facilities__r) {

                if (staffFacility.Facility__c != null) {
                    facilityIds.add(staffFacility.Facility__c);
                }
            }

            if (!facilityIds.isEmpty()) {

                List<Facility__c> facilities = [SELECT Id, Name,  Status__c, Address__Street__s, Address__City__s,  Address__StateCode__s, Address__CountryCode__s,  Address__PostalCode__s FROM Facility__c WHERE Id IN :facilityIds  AND Status__c = true ORDER BY Name ];

                // Map Facility Id → Facility record
                Map<Id, Facility__c> facilityMap = new Map<Id, Facility__c>(facilities);


                // Create facility response using Staff_Facility
                // because we also need StaffFacility Id.

                for (Staff_Facility__c staffFacility : staff.Staff_Facilities__r) {

                    if (staffFacility.Facility__c == null) {
                        continue;
                    }

                    Facility__c facility =facilityMap.get(staffFacility.Facility__c);

                    if (facility == null) {
                        continue;
                    }

                    FacilityWrapper facilityWrapper = new FacilityWrapper();

                    facilityWrapper.staffFacilityId = staffFacility.Facility__c;

                    facilityWrapper.facilityId =facility.Id;

                    facilityWrapper.facilityName =facility.Name;

                    facilityWrapper.street = facility.Address__Street__s;

                    facilityWrapper.city =facility.Address__City__s;

                    facilityWrapper.stateCode = facility.Address__StateCode__s;

                    facilityWrapper.countryCode =facility.Address__CountryCode__s;

                    facilityWrapper.postalCode =facility.Address__PostalCode__s;


                    response.facilities.add(facilityWrapper);
                }
            }


            // ----------------------------------------------------
            // 5. ROLES
            // ----------------------------------------------------
            //
            // Roles are deliberately NOT inside facilities.
            //
            // Each role contains its own Facility Id and
            // Facility Name.
            // ----------------------------------------------------

            for (StaffRole__c role : staff.StaffRoles__r) {

                if (role.Facility__c == null) {
                    continue;
                }

                // Only return roles for the staff's active facilities.
                if (!facilityIds.contains(role.Facility__c)) {
                    continue;
                }

                RoleWrapper roleWrapper = new RoleWrapper();

                roleWrapper.roleId = role.Id;

                roleWrapper.roleName = role.RoleName__c;

                roleWrapper.facilityId =role.Facility__c;

                roleWrapper.facilityName = role.Facility__r != null? role.Facility__r.Name: null;

                roleWrapper.staffId =staff.Id;
                response.roles.add(roleWrapper);
            }


            // ----------------------------------------------------
            // 6. GET PARTICIPANTS THROUGH FACILITIES
            // ----------------------------------------------------
            //
            // Participant can belong to multiple facilities.
            //
            // Therefore:
            //
            // Staff Facility
            //       ↓
            // Facility
            //       ↓
            // Participant_Facilities__r
            //       ↓
            // Client__c
            //
          

            if (!facilityIds.isEmpty()) {

                List<Participant_Facility__c> participantFacilities = [
                    SELECT Id, Facility__c, Participant__c,  Facility__r.Name, Participant__r.Display_Nickname__c, Participant__r.Id,  Participant__r.Participant_UID__c,  Participant__r.Name__c, Participant__r.First_Name__c,  Participant__r.Last_Name__c,  Participant__r.Picture__c, Participant__r.Status__c,  Participant__r.Contact_Number__c, Participant__r.Primary_Email_ID__c, Participant__r.Address__Street__s, Participant__r.Address__City__s, Participant__r.Address__StateCode__s, Participant__r.Address__CountryCode__s,  Participant__r.Address__PostalCode__s

                    FROM Participant_Facility__c  WHERE Facility__c IN :facilityIds AND Active__c = true AND Participant__r.Status__c =true ORDER BY Participant__r.Name__c ];


                // ------------------------------------------------
                // Map Participant Id → Participant Wrapper
                //
                // This prevents duplicate participants when the
                // same participant belongs to multiple facilities.
                // ------------------------------------------------

                Map<Id, ParticipantWrapper> participantMap = new Map<Id, ParticipantWrapper>();


                for ( Participant_Facility__c participantFacility: participantFacilities) {

                    if (participantFacility.Participant__c == null) {
                        continue;
                    }


                    Client__c participant = participantFacility.Participant__r;

                    if (participant == null) {
                        continue;
                    }


                    ParticipantWrapper participantWrapper =  participantMap.get( participant.Id);


                    // --------------------------------------------
                    // First time seeing participant
                    // --------------------------------------------

                    if (participantWrapper == null) {

                        participantWrapper = new ParticipantWrapper();

                        participantWrapper.participantId = participant.Id;

                        participantWrapper.participantName = participant.Display_Nickname__c;
                        // Address
                        participantWrapper.street =participant.Address__Street__s;

                        participantWrapper.city = participant.Address__City__s;

                        participantWrapper.stateCode = participant.Address__StateCode__s;

                        participantWrapper.countryCode = participant.Address__CountryCode__s;

                        participantWrapper.postalCode = participant.Address__PostalCode__s;


                        participantMap.put( participant.Id, participantWrapper);
                    }


                    // --------------------------------------------
                    // Add participant's facility
                    // --------------------------------------------

                    Boolean facilityAlreadyAdded = false;

                    for ( ParticipantFacilityWrapper existingFacility : participantWrapper.facilities) {

                        if ( existingFacility.facilityId == participantFacility.Facility__c) {
                            facilityAlreadyAdded = true;
                            break;
                        }
                    }


                    if (!facilityAlreadyAdded) {

                        ParticipantFacilityWrapper participantFacilityWrapper = new ParticipantFacilityWrapper();

                        participantFacilityWrapper.participantFacilityId =participantFacility.Id;

                        participantFacilityWrapper.facilityId = participantFacility.Facility__c;

                        participantFacilityWrapper.facilityName =participantFacility.Facility__r != null ? participantFacility.Facility__r.Name: null;
                        participantWrapper.facilities.add(participantFacilityWrapper);
                    }
                }


                response.participants = new List<ParticipantWrapper>( participantMap.values() );
            }


            // ----------------------------------------------------
            // 7. SUCCESS
            // ----------------------------------------------------

            response.success = true;
            response.message = 'Staff facility data retrieved successfully.';

            return response;

        }
        catch (Exception e) {

            response.success = false;
            response.message =
                'Error retrieving staff facility data: ' +
                e.getMessage();

            return response;
        }
    }
    
    

    // ============================================================
    // GET LOGGED-IN STAFF
    // ============================================================

    public static Staff__c getLoggedInStaff() {

        String userEmail = UserInfo.getUserEmail();

        if (String.isBlank(userEmail)) {
            throw new AuraHandledException(
                'Logged-in user email is not available.'
            );
        }

        List<Staff__c> staffList = [
            SELECT Id,
                   Name,
                   Email_Address__c,
                   Status__c,Paid_Break__c
            FROM Staff__c
            WHERE Email_Address__c = :userEmail
            AND Status__c = true
            LIMIT 1
        ];

        if (staffList.isEmpty()) {
            throw new AuraHandledException(
                'Active staff record was not found for the logged-in user.'
            );
        }

        return staffList[0];
    }
    // ============================================================
    // CALCULATE END DATE
    //
    // Sleepover / Night / Custom can cross midnight.
    // ============================================================

       public static Date calculateShiftEndDate( Date startDate,Time startTime, Time endTime, String shiftType, String shiftName) {
        // No end time or no shift type → no end date
        if (endTime == null || String.isBlank(shiftType)) {
            return null;
        }
    
        Date endDate = startDate;
    
        String typeValue =shiftType == null ? '' : shiftType.trim().toLowerCase();
    
        String nameValue =shiftName == null ? '' : shiftName.trim().toLowerCase();
    
        Boolean overnightType = typeValue == 'night' ||typeValue == 'custom' || nameValue == 'night';
    
        Integer startMinutes =startTime.hour() * 60 + startTime.minute();
    
        Integer endMinutes =endTime.hour() * 60 + endTime.minute();
    
        if (overnightType && endMinutes < startMinutes) {
            endDate = startDate.addDays(1);
        }
        else if (endMinutes < startMinutes) {
            endDate = startDate.addDays(1);
        }
    
        return endDate;
    }



    // ============================================================
    // POST
    // ============================================================

    @HttpPost
    global static ShiftResponse createOnDemandShift() {

        ShiftResponse response =
            new ShiftResponse();

        try {

            // ====================================================
            // 1. READ REQUEST
            // ====================================================

            RestRequest request = RestContext.request;
            String requestBody = request.requestBody == null ? null : request.requestBody.toString();
            Object parsedBody = JSON.deserializeUntyped(requestBody);
            
            System.debug('Request Body (Pretty JSON):\n' + JSON.serializePretty(parsedBody));
            if (String.isBlank(requestBody)) {
                response.message = 'Request body is required.';
                return response;
            }
            ShiftRequest payload =(ShiftRequest) JSON.deserialize(requestBody, ShiftRequest.class);
            if (payload == null) {  
                response.message = 'Invalid request body.';
                return response;
            }
            Id facilityId= Id.valueOf(payload.facilityId);
            system.debug('facility=>'+facilityId);

            if (String.isBlank(payload.startTime)) {
                response.message =  'Start time is required.';
                return response;
            }

            Staff__c loggedStaff =  getLoggedInStaff();
            response.staffId = loggedStaff.Id;
             Time startTime ;
            Time endTime ;
           
            if (String.isNotBlank(payload.startTime)) {
                startTime = AddShiftHandler.getTimeIn24HrFormat(payload.startTime);
            }
            
            if (String.isNotBlank(payload.endTime)) {
                endTime = AddShiftHandler.getTimeIn24HrFormat(payload.endTime);
            }
                       
                        // ====================================================
            // 10. CALCULATE DURATION
            // ====================================================
        
            // ====================================================
            // 11. START / END DATE
            // ====================================================

            Date startDate =payload.startDate;
			Date endDate= null;
            response.startDate = startDate;
            // ====================================================
            // 12. SHIFT ADDRESS
            // ====================================================
            String addressSource = payload.addressSource.trim();      
            String shiftTypeValue = null;
            Id shiftTypeId = null;
            String ShiftName='';
            
           if (startTime != null) {
            
                // Query active shift types for the selected facility
                List<Shift_Type__c> shiftTypes = [
                    SELECT Id, Name, Shift_Type__c, Start_Time__c, End_Time__c,
                           Active__c, Facility__c
                    FROM Shift_Type__c
                    WHERE Facility__c = :facilityId
                    AND Active__c = true AND Shift_Type__c !='Custom'
                    ORDER BY CreatedDate ASC
                ];
               system.debug('shiftTypes=>'+shiftTypes);
            
                if (!shiftTypes.isEmpty()) {
            
                    Integer startMinutes = (startTime.hour() * 60) + startTime.minute();
                      system.debug('startMinutes=>'+startMinutes);
            
                    Shift_Type__c matchedShiftType = null;
                    Integer smallestTimeDifference = 1441;
                    
                    for (Shift_Type__c shiftTypeRec : shiftTypes) {
                    
                        if (shiftTypeRec.Start_Time__c == null) {
                            continue;
                        }
                    
                        Integer typeStartMinutes =
                            (shiftTypeRec.Start_Time__c.hour() * 60) +
                            shiftTypeRec.Start_Time__c.minute();
                    
                        // Compare only the shift-type start time with the requested start time.
                        Integer timeDifference = Math.abs(startMinutes - typeStartMinutes);
                    
                        // Handle the difference across midnight.
                        timeDifference = Math.min(
                            timeDifference,
                            1440 - timeDifference
                        );
                    
                        System.debug(
                            'Shift Type: ' + shiftTypeRec.Name +
                            ', Start Time Difference: ' + timeDifference
                        );
                    
                        if (timeDifference < smallestTimeDifference) {
                            smallestTimeDifference = timeDifference;
                            matchedShiftType = shiftTypeRec;
                        }
                    }
            		system.debug('matchedShiftType=>'+matchedShiftType);
                    // Use matching record; otherwise use the first record
                    if (matchedShiftType != null) {
                        shiftTypeId = matchedShiftType.Id;
                        ShiftName = matchedShiftType.Name;
                        shiftTypeValue = matchedShiftType.Shift_Type__c;
                    } else {
                        shiftTypeId = shiftTypes[0].Id;
                        ShiftName = shiftTypes[0].Name;
                        shiftTypeValue = shiftTypes[0].Shift_Type__c;
                    }
                }
            }
        	system.debug('shiftTypeId=>'+shiftTypeId);
            system.debug('shiftTypeValue=>'+shiftTypeValue);
             system.debug('ShiftName=>'+ShiftName);
            
            response.startDate = startDate;
            
            // Only calculate End Date when mobile did not provide it
           if ( endDate == null && String.isNotBlank(payload.startTime) && String.isNotBlank(payload.endTime)) {
            	
                endDate = calculateShiftEndDate( startDate, startTime, endTime, shiftTypeValue,ShiftName );
            }
            Decimal rawDuration = 0;
            
            if (startTime != null && endTime != null &&
                startDate != null && endDate != null) {
                    rawDuration = AddShiftHandler.getDuartion(
                        startTime, endTime, startDate, endDate
                    );
                }
          
      

          
            
            Boolean isPaidBreak = loggedStaff.Paid_Break__c == true;
            
            Decimal breakHours = 0;
            
            if (rawDuration > 5 && !isPaidBreak) {
                breakHours = 0.5;
            }
            
            // Final duration after break deduction
            Decimal duration = rawDuration - breakHours;  
            response.endDate = endDate;
            response.duration = duration;

	     // Determine the shift's day name
            String dayName = startDate != null ? DateTime.newInstance( startDate, Time.newInstance(0, 0, 0, 0)).format('EEEE')  : null;
            
			          
            Add_Shift__c addShift =new Add_Shift__c();
	
            addShift.Facility__c =facilityId;
            addShift.Start_Date__c = startDate;
            addShift.End_Date__c =endDate;
            addShift.Start_Time__c =startTime;
            addShift.End_Time__c =endTime;
            addShift.Shift_Type__c =shiftTypeValue;
            addShift.Shift_Name__c = shiftTypeId;
            addShift.Duration__c = duration;
            addShift.Break__c = breakHours > 0 ? '30' : '0';
            addShift.On_Demand_Shift__c = true;
            addShift.Quantity__c = 1;
          
            addShift.Day_Name__c = dayName;
            Boolean hasAddress = addressSource == 'New';
            addShift.Location__Street__s = hasAddress ? payload.street : null;   
            addShift.Location__City__s = hasAddress ? payload.city : null; 
            addShift.Location__StateCode__s = hasAddress ? payload.state : null;
            addShift.Location__PostalCode__s =hasAddress ? payload.postcode : null;
            addShift.Location__CountryCode__s = 'AU';
            addShift.Location__Latitude__s =hasAddress ? payload.latitude : null;
            addShift.Location__Longitude__s =hasAddress ? payload.longitude : null;
             addShift.Address_Not_Applicable__c= hasAddress ?false:true;
             addShift.Get_Facility__c= hasAddress ?true:false;
            addShift.Role__c=payload.role;
            addShift.Status__c='Create Shift';
         
            insert addShift;
            response.addShiftId =addShift.Id;

			
            StaffRole__c roleRec;
            
            // Get the matching StaffRole for logged-in staff and selected facility
            List<StaffRole__c> roleRecords = [  SELECT Id,
                       StaffRole_To_Staff__c,
                       Facility__c,
                       Hourly_Rate__c,
                       Afternoon_Shift_Hourly_Rate__c,
                       Night_Shift_Hourly_Rate__c,
                       Saturday_Hourly_Rate__c,
                       Sunday_Hourly_Rate__c,
                       Public_Holiday_Hourly_Rate__c,
                       Sleepover_Allowance__c
                FROM StaffRole__c
                WHERE StaffRole_To_Staff__c = :loggedStaff.Id
                AND Facility__c = :facilityId AND RoleName__c=:payload.role
                LIMIT 1
            ];
            
            if (!roleRecords.isEmpty()) {
                roleRec = roleRecords[0];
            }
            
            // Determine organisation state
            Boolean isHoliday = false;
            
            User currentUser = [
                SELECT Id, Organization_Name__c
                FROM User
                WHERE Id = :UserInfo.getUserId()
                LIMIT 1
            ];

            String organisationName = currentUser.Organization_Name__c;
            String senderEmailAddress;
            List<Organisation__c> orgRecords;
            
            if (String.isNotBlank(organisationName)) {
               orgRecords = [SELECT Id, Name,Address__c, Email__c FROM Organisation__c WHERE Name = :organisationName LIMIT 1 ];
                                                      
                if (!orgRecords.isEmpty()) {
                    senderEmailAddress = orgRecords[0].Email__c;
                    organisationName = orgRecords[0].Name;
                }
           }

                       
            if (!orgRecords.isEmpty() && String.isNotBlank(orgRecords[0].Address__c)) {
            
                Map<String, String> stateMap = new Map<String, String>{
                    'NSW' => 'New South Wales',
                    'VIC' => 'Victoria',
                    'QLD' => 'Queensland',
                    'SA'  => 'South Australia',
                    'WA'  => 'Western Australia',
                    'TAS' => 'Tasmania',
                    'ACT' => 'Australian Capital Territory',
                    'NT'  => 'Northern Territory'
                };
            
                List<String> addressParts = orgRecords[0].Address__c.split(',');
            
                if (addressParts.size() >= 3) {
                    List<String> stateParts =
                        addressParts[2].trim().split(' ');
            
                    if (!stateParts.isEmpty()) {
                        String stateCode = stateParts[0].trim();
                        String stateName = stateMap.get(stateCode);
            
                        if (String.isNotBlank(stateName) && startDate != null) {
                            List<Public_Holiday__c> holidays = [
                                SELECT Id, Name, Date__c, State__c, Holiday_Name__c
                                FROM Public_Holiday__c
                                WHERE Date__c = :startDate
                                AND State__c INCLUDES (:stateName)
                                LIMIT 1
                            ];
            
                            isHoliday = !holidays.isEmpty();
                        }
                    }
                }
            }
            
       
            // Use your existing calculateHourlyRate method
            Decimal hourlyRate = CustomShiftsValidations.calculateHourlyRate(
                loggedStaff,
                roleRec,
                shiftTypeValue,
                dayName,
                isHoliday
            );
            
            System.debug('Holiday: ' + isHoliday);
            System.debug('Shift type: ' + shiftTypeValue);
            System.debug('Calculated hourly rate: ' + hourlyRate);



            // ====================================================
            // 14. CREATE SHIFT WITH STAFF
            // ====================================================

            ShiftWithStaff__c shiftWithStaff = new ShiftWithStaff__c();


            shiftWithStaff.Add_Shift__c = addShift.Id;
            shiftWithStaff.Staff__c =loggedStaff.Id;
            shiftWithStaff.Shift_Facility__c = facilityId;
            shiftWithStaff.Shift_Category__c =shiftTypeValue;
            shiftWithStaff.Shift_Name__c =shiftTypeId;
            shiftWithStaff.Shift_Start_Time__c = startTime;
            shiftWithStaff.Log_In_Date_Time__c= startTime;
             shiftWithStaff.Log_Out_Date_Time__c= endTime;
            shiftWithStaff.Shift_End_Time__c = endTime;
            shiftWithStaff.Start_Date__c =startDate;
            shiftWithStaff.Shift_End_Date__c =endDate;
            shiftWithStaff.Staff_Paid_Break__c = isPaidBreak;
            shiftWithStaff.Shift_Calculated_Duration__c = duration;
            shiftWithStaff.Shift_Break__c = breakHours;
            shiftWithStaff.Type_of_Address__c =hasAddress ?'New' :'N/A';
            shiftWithStaff.Attendence__c = false;
            shiftWithStaff.Un_Assigned_Shift__c = false;
            shiftWithStaff.Status__c = 'Pending';
            shiftWithStaff.Shift_Address__Street__s = hasAddress ? payload.street : null;
            shiftWithStaff.Shift_Address__City__s = hasAddress ? payload.city : null;
            shiftWithStaff.Shift_Address__StateCode__s =hasAddress ? payload.state : null;
            shiftWithStaff.Shift_Address__PostalCode__s = hasAddress ? payload.postcode : null;
            shiftWithStaff.Shift_Address__CountryCode__s = 'AU';
            shiftWithStaff.Shift_Address__Latitude__s = hasAddress ? payload.latitude : null;
            shiftWithStaff.Shift_Address__Longitude__s = hasAddress ? payload.longitude : null;
            shiftWithStaff.Address_Not_Applicable__c= hasAddress ?false:true;
            shiftWithStaff.On_Demand_Shift__c = true;
            shiftWithStaff.Shift_Geo_Location__c=  hasAddress ?'Enabled':'Disabled';
            shiftWithStaff.Role__c=payload.role;
             shiftWithStaff.Shift_Day_Name__c = dayName;
             shiftWithStaff.Staff_Final_Hourly_Rate__c = hourlyRate;
            
              insert shiftWithStaff;

            response.shiftWithStaffId =shiftWithStaff.Id;
            
            if (!String.isBlank(payload.shiftNotes)) {
                ShiftWithStaff_Activity__c activity = new ShiftWithStaff_Activity__c();
                activity.ShiftwithStaff__c =shiftWithStaff.Id;    
                activity.Notes__c = payload.shiftNotes;
                
               insert activity;
            }

            // ====================================================
            // 15. CREATE SERVICE ONLY WHEN PARTICIPANT EXISTS
            // ====================================================
          if (String.isNotBlank(payload.participantId)) {

                Services_and_Support_Plan__c service =new Services_and_Support_Plan__c();
                service.ShiftwithStaff__c =shiftWithStaff.Id;
                service.Client__c =payload.participantId;service.Service_Users__c =loggedStaff.Id;
                service.Date_of_Service__c = startDate;
                service.Start_Time_24_Format__c =startTime;
                service.End_Time_24_Format__c = endTime;
                service.Status__c = 'Not Yet Invoiced';
                service.Un_Assigned_Service__c =false;
                service.On_Demand_Shift__c =true;
                service.Qty__c=0;
                service.Services__c='On Demand Service';
                  insert service;

                response.serviceId =service.Id;
            }

			   createRosterManagerTasksAndEmails(shiftWithStaff.Id,orgRecords,currentUser);
            // ====================================================
            // 16. SUCCESS
            // ====================================================

            response.success =true;
            response.message =payload.participantId != null ? 'On Demand shift and service created successfully.': 'On Demand shift created successfully. No participant service was created.';


            return response;

        }
        catch (Exception e) {
            response.success = false;
            response.message ='Error creating On Demand shift: ' + e.getMessage();

            return response;
        }
    }
    
   
    @HttpPatch
    global static ShiftResponse updateOnDemandShift() {

        ShiftResponse response = new ShiftResponse();

        try {
            RestRequest request = RestContext.request;

            Map<String, Object> payload = (Map<String, Object>)
                JSON.deserializeUntyped(request.requestBody.toString());

            // Read request parameters
            String shiftIdValue = (String) payload.get('shiftId');
            String endTimeValue = (String) payload.get('endTime');
            String endDateValue = (String) payload.get('endDate');

            Id shiftId = Id.valueOf(shiftIdValue);  Time endTime = AddShiftHandler.getTimeIn24HrFormat(endTimeValue);Date endDate = Date.valueOf(endDateValue);  List<ShiftWithStaff__c> shifts = [ SELECT Id, Staff__c, Shift_End_Time__c, Add_Shift__c, Start_Date__c, Shift_Start_Time__c, Shift_Calculated_Duration__c, Staff_Paid_Break__c, Shift_Break__c, On_Demand_Shift__c, Shift_Facility__c, Shift_Category__c, Shift_Name__c  FROM ShiftWithStaff__c WHERE Id = :shiftId AND On_Demand_Shift__c = true LIMIT 1 ];ShiftWithStaff__c shiftRecord = shifts[0];Staff__c loggedStaff = getLoggedInStaff();Boolean isNightShift = shiftRecord.Shift_Start_Time__c != null &&endTime != null && shiftRecord.Shift_Start_Time__c.hour() >= 12 && endTime.hour() < 12;

            Id nightShiftTypeId = null;
            String nightShiftTypeValue = null;

            if (isNightShift) {

                // Add one day to end date
                endDate = shiftRecord.Start_Date__c.addDays(1);

                Id facilityId = shiftRecord.Shift_Facility__c;

                List<Shift_Type__c> shiftTypes = [SELECT Id, Name, Shift_Type__c, Start_Time__c,End_Time__c, Active__c, Facility__c FROM Shift_Type__c WHERE Facility__c = :facilityId AND Active__c = true AND Shift_Type__c != 'Custom' ORDER BY CreatedDate ASC  ];

                for (Shift_Type__c shiftTypeRec : shiftTypes) {

                    if (shiftTypeRec.Shift_Type__c == 'Night') {

                        nightShiftTypeId = shiftTypeRec.Id;
                        nightShiftTypeValue = shiftTypeRec.Shift_Type__c;

                        // Update child shift values
                        shiftRecord.Shift_Category__c = nightShiftTypeValue;
                        shiftRecord.Shift_Name__c = nightShiftTypeId;

                        break;
                    }
                }
            }

            // ====================================================
            // CALCULATE DURATION BEFORE BREAK DEDUCTION
            // ====================================================

            Decimal rawDuration = AddShiftHandler.getDuartion(
                shiftRecord.Shift_Start_Time__c,
                endTime,
                shiftRecord.Start_Date__c,
                endDate
            );

            // Use the paid-break setting stored on the shift
            Boolean isPaidBreak = shiftRecord.Staff_Paid_Break__c == true;

            Decimal breakHours = 0;

            if (rawDuration > 5 && !isPaidBreak) {
                breakHours = 0.5;
            }

            // Final duration after break deduction
            Decimal duration = rawDuration - breakHours;

            System.debug('shiftRecord.Shift_End_Time__c=>' + shiftRecord.Shift_End_Time__c);
            System.debug('isNightShift=>' + isNightShift);
            System.debug('Updated endDate=>' + endDate);

            // ====================================================
            // UPDATE SHIFT WITH STAFF
            // ====================================================

            if (shiftRecord.Shift_End_Time__c == null) {
                shiftRecord.Shift_End_Time__c = endTime;
                shiftRecord.Shift_End_Date__c = endDate;
                shiftRecord.Shift_Break__c = breakHours;
                shiftRecord.Shift_Calculated_Duration__c = duration;
            }

            shiftRecord.Log_Out_Date_Time__c = endTime;

            update shiftRecord;

            // ====================================================
            // UPDATE PARENT ADD SHIFT
            // SINGLE DML - INCLUDING NIGHT SHIFT CHANGES
            // ====================================================

            if (shiftRecord.Add_Shift__c != null) {

                Add_Shift__c parentShift = new Add_Shift__c(
                    Id = shiftRecord.Add_Shift__c,
                    End_Time__c = endTime,
                    End_Date__c = endDate,
                    Duration__c = duration,
                    Break__c = breakHours > 0 ? '30' : '0'
                );

                // Assign Night shift details when applicable
                if (isNightShift && nightShiftTypeId != null) {
                    parentShift.Shift_Type__c = nightShiftTypeValue;
                    parentShift.Shift_Name__c = nightShiftTypeId;
                }

                update parentShift;
            }

            // ====================================================
            // UPDATE SERVICES
            // ====================================================

            List<Services_and_Support_Plan__c> services = [
                SELECT Id, Start_Time_24_Format__c, End_Time_24_Format__c
                FROM Services_and_Support_Plan__c
                WHERE ShiftwithStaff__c = :shiftRecord.Id
            ];

            for (Services_and_Support_Plan__c service : services) {
                service.Start_Time_24_Format__c = shiftRecord.Shift_Start_Time__c;
                service.End_Time_24_Format__c = endTime;
            }

            if (!services.isEmpty()) {
                update services;
            }

            // ====================================================
            // SUCCESS RESPONSE
            // ====================================================

            response.success = true;
            response.shiftWithStaffId = shiftRecord.Id;
            response.addShiftId = shiftRecord.Add_Shift__c;
            response.startDate = shiftRecord.Start_Date__c;
            response.endDate = endDate;
            response.duration = duration;
            response.staffId = shiftRecord.Staff__c;
            response.message = 'On Demand shift end time and end date updated successfully.';

            return response;

        } catch (Exception e) {

            response.success = false;
            response.message = 'Error updating On Demand shift: ' + e.getMessage();

            System.debug(
                LoggingLevel.ERROR,
                'Update On Demand Shift Error: ' + e.getStackTraceString()
            );

            return response;
        }
    }

    
    
    
public static void createRosterManagerTasksAndEmails(Id shiftId,List<Organisation__c> orgRecords,User currentUser) {
    if (shiftId == null) {
        return;
    }

    // 1. Get the On-Demand Shift details
    List<ShiftWithStaff__c> shiftRecords = [
        SELECT Id, Staff__c, Staff__r.Name, Shift_Facility__c, Role__c, Start_Date__c,  Shift_End_Date__c,Start_time_Formula__c,Shift_Start_Time__c,Shift_End_Time__c,End_time_formula__c,Shift_Calculated_Duration__c,On_Demand_Shift__c,Type_of_Address__c, Shift_Address__Street__s,Shift_Address__City__s, Shift_Address__StateCode__s, Shift_Address__PostalCode__s
        FROM ShiftWithStaff__c
        WHERE Id = :shiftId
          AND On_Demand_Shift__c = true
        LIMIT 1
    ];

    if (shiftRecords.isEmpty()) {
        return;
    }
    

    String organisationName = currentUser.Organization_Name__c;
    String senderEmailAddress;

      if (!orgRecords.isEmpty()) {
            senderEmailAddress = orgRecords[0].Email__c;
            organisationName = orgRecords[0].Name;
        }
  

    ShiftWithStaff__c shiftRecord = shiftRecords[0];

    if (shiftRecord.Shift_Facility__c == null) {
        return;
    }

    // 2. Get participant name, if a participant service exists
    String participantName = 'N/A';

    List<Services_and_Support_Plan__c> serviceRecords = [ SELECT Id, Participant_Name__c, Client__r.Name
        FROM Services_and_Support_Plan__c
        WHERE ShiftwithStaff__c = :shiftId
          AND Un_Assigned_Service__c = false  ORDER BY CreatedDate ASC LIMIT 1 ];

    if (!serviceRecords.isEmpty()) {
        Services_and_Support_Plan__c serviceRecord =
            serviceRecords[0];

        if (String.isNotBlank(serviceRecord.Participant_Name__c)) {
            participantName = serviceRecord.Participant_Name__c;
        } else if (serviceRecord.Client__r != null) {
            participantName = serviceRecord.Client__r.Name;
        }
    }

    // 3. Get shift notes
    String staffNotes = 'No notes provided';

    List<ShiftWithStaff_Activity__c> activityRecords = [
        SELECT Id, Notes__c
        FROM ShiftWithStaff_Activity__c
        WHERE ShiftwithStaff__c = :shiftId
        ORDER BY CreatedDate DESC
        LIMIT 1
    ];

    if (!activityRecords.isEmpty() &&
        String.isNotBlank(activityRecords[0].Notes__c)) {
        staffNotes = activityRecords[0].Notes__c;
    }

    // 4. Format shift details
    String staffMemberName = shiftRecord.Staff__r != null ? shiftRecord.Staff__r.Name : 'N/A';

    String staffRole = String.isBlank(shiftRecord.Role__c) ? 'N/A': shiftRecord.Role__c;

   String shiftDate = shiftRecord.Start_Date__c != null ? Datetime.newInstance( shiftRecord.Start_Date__c, Time.newInstance(0, 0, 0, 0) ).format('dd/MM/yyyy')  : 'N/A';

    String startTime = shiftRecord.Start_time_Formula__c != null? String.valueOf(shiftRecord.Start_time_Formula__c) : 'N/A';

    String endTime = shiftRecord.End_time_formula__c != null? String.valueOf(shiftRecord.End_time_formula__c): 'N/A';

    String totalHours = shiftRecord.Shift_Calculated_Duration__c != null? String.valueOf(shiftRecord.Shift_Calculated_Duration__c) : '0';

    List<String> addressParts = new List<String>();

    if (String.isNotBlank(shiftRecord.Shift_Address__Street__s)) {
        addressParts.add(shiftRecord.Shift_Address__Street__s);
    }
    if (String.isNotBlank(shiftRecord.Shift_Address__City__s)) {
        addressParts.add(shiftRecord.Shift_Address__City__s);
    }
    if (String.isNotBlank(shiftRecord.Shift_Address__StateCode__s)) {
        addressParts.add(shiftRecord.Shift_Address__StateCode__s);
    }
    if (String.isNotBlank(shiftRecord.Shift_Address__PostalCode__s)) {
        addressParts.add(shiftRecord.Shift_Address__PostalCode__s);
    }

    String shiftLocation = addressParts.isEmpty() ? 'N/A' : String.join(addressParts, ', ');

    // 5. Query Roster Manager users associated with this facility
   // 1. Query Roster Managers and Roster Coordinators
List<User> rosterManagers = [
    SELECT Id, Name, Email, User_Type__c
    FROM User
    WHERE IsActive = true
      AND User_Type__c IN ('Roster Coordinator', 'Roster Manager')
      AND Id IN (
          SELECT User__c
          FROM Facility_Association__c
          WHERE Facility__c = :shiftRecord.Shift_Facility__c
            AND User__c != null
      )
];

// 2. Query Organisation Admins without facility association check
        List<User> organisationAdmins = new List<User>();
        
        if (String.isNotBlank(organisationName)) {
            organisationAdmins = [
                SELECT Id, Name, Email, User_Type__c
                FROM User
                WHERE IsActive = true
                  AND User_Type__c = 'NDIS Org Admin'
                  AND Organization_Name__c = :organisationName
            ];
        }
        
        // 3. Combine users and prevent duplicates
        Map<Id, User> recipientsById = new Map<Id, User>();
        
        for (User manager : rosterManagers) {
            recipientsById.put(manager.Id, manager);
        }
        
        for (User admin : organisationAdmins) {
            recipientsById.put(admin.Id, admin);
        }
 
    // 5.1 Combine Roster Managers, Roster Coordinators,
    // and Organisation Admins into one recipient list
    List<User> taskRecipients = recipientsById.values();
    
    // 5.2 Collect email addresses for ALL recipients
    Set<String> managerEmails = new Set<String>();
    
    for (User recipient : taskRecipients) {
        if (String.isNotBlank(recipient.Email)) {
            managerEmails.add(recipient.Email.trim().toLowerCase());
        }
    }
    
    // 5.3 Map Staff records by email to get the Roster Manager's
    // or Organisation Admin's Staff name
    Map<String, Staff__c> staffByEmail = new Map<String, Staff__c>();
    
    if (!managerEmails.isEmpty()) {
        for (Staff__c staffRecord : [
            SELECT Id,Name, NameToDisplay__c, Email_Address__c,Display_Nickname__c
            FROM Staff__c
            WHERE Email_Address__c IN :managerEmails
        ]) {
            if (String.isNotBlank(staffRecord.Email_Address__c)) {
                staffByEmail.put(
                    staffRecord.Email_Address__c.trim().toLowerCase(),
                    staffRecord
                );
            }
        }
    }
    
    // 6. Build tasks, emails and notifications in bulk
    List<Task> tasksToInsert = new List<Task>();
    List<Map<String, Object>> bulkEmails =
        new List<Map<String, Object>>();
    List<My_Notification__c> notifications =
        new List<My_Notification__c>();
    
    for (User recipient : taskRecipients) {
        
        String recipientEmail = String.isBlank(recipient.Email)
            ? null
            : recipient.Email.trim().toLowerCase();
        
        Staff__c recipientStaff = recipientEmail != null
            ? staffByEmail.get(recipientEmail)
            : null;
        
        // Prefer the Staff name; fall back to Salesforce User name
        String recipientName = recipientStaff != null
            ? recipientStaff.Display_Nickname__c
            : recipient.Name;
        
        String subject =
            'New On-Demand Shift Requires Review - ' +
            staffMemberName + ' - ' + participantName;
        
               
        String body =
            'Hi ' + recipientName + ',<br/><br/>' +
        
            'A new On-Demand Shift has been submitted by <b>' +
            staffMemberName +
            '</b> and requires your review.<br/><br/>' +
        
            '<b>Shift Details:</b><br/><br/>' +
        
            '<b>Staff Member:</b> ' + staffMemberName + '<br/>' +
            '<b>Role:</b> ' + staffRole + '<br/>' +
            '<b>Participant:</b> ' + participantName + '<br/>' +
            '<b>Date:</b> ' + shiftDate + '<br/>' +
            '<b>Start Time:</b> ' + startTime + '<br/>' +
            '<b>End Time:</b> ' + endTime + '<br/>' +
            '<b>Worked Hours:</b> ' + totalHours + '<br/>' +
            '<b>Notes:</b> ' + staffNotes + '<br/>' +
            '<b>Location:</b> ' + shiftLocation + '<br/><br/>' +
        
            'Please review the submission in Roster Manager ' +
            'and select the appropriate action.<br/><br/>' +
        
            'Thanks and Regards,<br/>' +
            organisationName;

        
        // 7. Create Task assigned to the Salesforce User
        tasksToInsert.add(new Task(
            OwnerId = recipient.Id,
            WhatId = shiftId,
            Subject = 'New On-Demand Shift',
            Description = 'New On-Demand Shift',
            Status = 'New',
            Priority = 'Normal',
            ActivityDate = System.Today() + 7,
            Bank_Request_Reference__c=shiftId
        ));
        
        // 8. Add email payload
        if (String.isNotBlank(recipient.Email)) {
            Map<String, Object> emailPayload =
                new Map<String, Object>();
            
            emailPayload.put('fromEmail', senderEmailAddress);
            emailPayload.put(
                'toEmail',
                new List<String>{ recipient.Email }
            );
            emailPayload.put('subject', subject);
            emailPayload.put('body', body);
            
            bulkEmails.add(emailPayload);
        }
        
        // 9. Create notification using Salesforce User ID
       String notificationMessage = staffMemberName + ' has submitted an On-Demand Shift';
        
        if (String.isNotBlank(participantName) &&
            participantName != 'N/A') {
            notificationMessage += ' for ' + participantName;
        }
        
        notificationMessage += ' on ' + shiftDate + ' from ' + startTime + ' – ' + endTime + '. Please review and take action.';
        
        notifications.add(new My_Notification__c(
            User__c = recipient.Id,
            Subject__c = 'On-Demand Shift Requires Review',
            Description__c = notificationMessage,
            Shift_Id__c =shiftId
        ));
    }
    
    // 10. Insert all tasks
    if (!tasksToInsert.isEmpty()) {
        insert tasksToInsert;
    }
    
    // 11. Insert all notifications
    if (!notifications.isEmpty()) {
        insert notifications;
    }

    // 12. Send emails using your existing email relay
    if (!bulkEmails.isEmpty()) {
        System.enqueueJob(new EmailRelayQueueable(bulkEmails));
    }



  
}

        
}
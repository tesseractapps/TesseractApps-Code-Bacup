public with sharing class AddShiftStaffView {
    @AuraEnabled(cacheable=true)
    public static List<RosterRoleWrapper> getStaffData(List<String> roles,Date startDate,Date endDate,List<String> facIdlist,String orgID,string weekDataJson,string name,
                                                      List<String> shiftTypeList, list<string> statusList, Long refreshKey ) {
        List<RosterRoleWrapper> rostersDataRoleWise = new List<RosterRoleWrapper>();
      
        // Debugging passed parameters
       
        System.debug('Start Date: ' + startDate);
        System.debug('End Date: ' + endDate);
        System.debug('Facility IDs: ' + facIdlist);
        System.debug('Organization ID: ' + orgID);
        Integer numberOfDays = startDate.daysBetween(endDate) + 1;
        System.debug('Number of Days: ' + numberOfDays);

        String state = [SELECT Id,Address_Latest__StateCode__s FROM Organisation__c WHERE id = :orgID LIMIT 1].Address_Latest__StateCode__s;
        List<Public_Holiday__c> holidayList=LeaveController.getHolidayCount(startDate, endDate, AddShiftHandler.getStateFullForm(state));
        List<Shift_Type__c> shiftTypeAndTimings=[SELECT Id, Name,Facility__c, Start_Time__c, End_Time__c, Shift_Type__c,Colour__c  FROM Shift_Type__c WHERE Facility__c IN :facIdlist];  
         
          Map<Id, Map<String, String>> shiftTimeMap = new Map<Id, Map<String, String>>();

               for (Shift_Type__c sh : shiftTypeAndTimings) {
                    if (!shiftTimeMap.containsKey(sh.Facility__c)) {
                        shiftTimeMap.put(sh.Facility__c, new Map<String, String>());
                    }
                   /*  String cssStyle = 'border-left: 6px solid ' + sh.Colour__c +
                                      '; background-color: ' + sh.Colour__c + '20; color: ' +sh.Colour__c +
                                      '; border-radius: 6px;'; */
                    String cssStyle =
    'border-left: 6px solid ' + sh.Colour__c +
    '; background-color: ' + sh.Colour__c + '20 !important;' +
    ' color: ' + sh.Colour__c +
    '; border-radius: 6px;';
                    shiftTimeMap.get(sh.Facility__c).put(sh.Id, cssStyle);
			}
           System.debug('shiftTimeMap ' +shiftTimeMap);             
         System.debug('holiday list ' + holidayList);
        Map<Date, String> holidayMap = new Map<Date, String>();
        set<Id> StaffIdList= new set<Id>();
        for (Public_Holiday__c holiday : holidayList) {
            holidayMap.put(holiday.Date__c, holiday.Holiday_Name__c);
        }
         System.debug('Roles passed to Apex: after all  ' + roles);
        // Fetch staff members for all roles
        List<Staff__c> staffMembers = StaffController.StaffsRolesWiseList(orgId, facIdlist, roles,name);
        System.debug('Staff members '+staffMembers.size());
        
        // MODIFIED: Create a single combined role wrapper instead of multiple role-based wrappers
        RosterRoleWrapper combinedRoleWrapper = new RosterRoleWrapper();
       combinedRoleWrapper.roleName = (roles != null && roles.size() > 0) ? roles[0] : 'All';
        combinedRoleWrapper.isExpanded = true;
        combinedRoleWrapper.arrowcode = '\u2B9F';
        combinedRoleWrapper.weekData = (List<WeekDataWrapper>) JSON.deserialize(weekDataJson, List<WeekDataWrapper>.class);
       combinedRoleWrapper.firstcellwidth=numberOfDays ==14 ?'width:' + 11 + '%;max-width: 100%; overflow: hidden;  box-sizing: border-box;':'width:' + 13 + '%; max-width: 100%; overflow: hidden;  box-sizing: border-box;';
    //    combinedRoleWrapper.firstcellwidth=numberOfDays ==14 ?'width:' + 10.8 + '%;max-width: 100%; overflow: hidden;  box-sizing: border-box;':'width:' + 13 + '%; max-width: 100%; overflow: hidden;  box-sizing: border-box;';
        combinedRoleWrapper.staffData = new List<StaffShiftWrapper>();
        
        // Initialize maps to track daily totals for combined role
        Map<Integer, Decimal> combinedDailyQuantity = new Map<Integer, Decimal>();
        Map<Integer, Decimal> combinedDailyUnAllocated = new Map<Integer, Decimal>();
        for (Integer i = 0; i < numberOfDays; i++) {
            combinedDailyQuantity.put(i, 0);
            combinedDailyUnAllocated.put(i, 0);
        }
        
        Map <String ,list<Services_and_Support_Plan__c>> servicesByrole= new Map<string,list<Services_and_Support_Plan__c>>();                                                 
           System.debug('rOLES '+ roles);
        // MODIFIED: Process staff members using child roles and add directly to combined wrapper
        for (Staff__c staff : staffMembers) {
            // Check if staff has child StaffRole__c records with required roles
            Boolean hasRequiredRole = false;
           // StaffIdList.add(staff.Id);
            // Assuming staff.StaffRoles__r contains the child StaffRole__c records
            // Adjust the relationship name as per your schema
            if (staff.StaffRoles__r != null && !staff.StaffRoles__r.isEmpty()) {
                for (StaffRole__c staffRole : staff.StaffRoles__r) {
                System.debug('staffRole.RoleName__c ' +staffRole.RoleName__c);

                    if (staffRole.Active__c == true && roles.contains(staffRole.RoleName__c)) {
                        hasRequiredRole = true;
                        break;
                    }
                }
            }
            
            if (hasRequiredRole) {
              StaffIdList.add(staff.Id);
                
                // Create staff wrapper and add directly to combined wrapper
                StaffShiftWrapper staffWrapper = createStaffWrapper(staff, startDate, holidayMap, numberOfDays);
                combinedRoleWrapper.staffData.add(staffWrapper);
            }
        }
        
        List<Add_Shift__c> addShiftList=AddShiftController.allocationList(roles, string.valueof(startDate), string.valueof(endDate), facIdlist);
        
        // Fetch shifts for the given roles and date range
        String baseQuery = 'SELECT Id, Shift_UID__c, Staff__c, Date__c, Add_Shift__c, Add_Shift__r.Quantity__c,Add_Shift__r.Facility_Name__c,Add_Shift__r.Shift_Notes__c,Role_formula__c ,Type_of_shift__c,Add_Shift__r.Facility__c,Shift_Facility__c,Shift_Facility__r.Name, ' +
            'Add_Shift__r.Un_Allocated__c, Add_Shift__r.Location__Street__s,Add_Shift__r.Location__City__s, Add_Shift__r.Role__c,RefId__c,Add_Shift__r.Shift_Name__c,Role__c,SignIn_Notes__c,Address_Not_Applicable__c, ' +
            'Staff__r.Email_Address__c, Staff__r.Name__c, Staff__r.Last_Name__c,Staff_Final_Hourly_Rate__c,Split_Shift_RefId__c,New_Split_Shift__c,Shift_Name__c,Broken_Shift__c,Group_Shifts__c,add_shift__r.Group_Shifts__c, ' +
            'Add_Shift__r.Shift_Start_End_Time__c, Status__c, Split_Shifts__c, Shiftcolor__c,Shift_Start_End_Time__c,Shift_Address__Street__s,Shift_Address__City__s,Shift_Address__StateCode__s,Shift_Address__PostalCode__s, ' +
            'Split_Shift_Color__c, Split_Shift_Height__c, Index__c, Shift_Wage__c, Duration__c,Shift_Created_Wage__c,Variance_Wage__c,Broken_Extended_Wage__c,Over_Time_Tier_One_Wage__c,Over_Time_Tier_Two_Wage__c, ' +
            'On_Demand_Shift__c, Add_Shift__r.On_Demand_Shift__c, On_Demand_Shift_Assigned__c, Add_Shift__r.On_Demand_Shift_Assigned__c, ' +
            '(SELECT Id, Client__c,Client__r.Name__c,Client__r.Display_Nickname__c, Client__r.First_Name__c, Client__r.Last_Name__c,Status__c,Resource_Name__c,Service_Type_Name__c,Description__c,GST__c, ' +
            'Client__r.Picture__c,Lineitem__c,Date_of_Service__c,Amount__c,Available_Fund__c,Unit_Price__c,Qty__c FROM Services_and_Support_Plans__r), ' +
            'Do_you_want_to_set_this_Recurring_Roster__c ' +
             'FROM ShiftWithStaff__c WHERE Staff__c != null AND  ( (Attendence__c = false AND On_Demand_Shift__c = true) OR (Attendence__c = true AND Un_Assigned_Shift__c = false) OR (Attendence__c = false AND Status__c = \'Draft\'))';                                            
        
        // Add Date filter dynamically
        if (startDate != null && endDate != null) {
            baseQuery += ' AND Date__c >= :startDate AND Date__c <= :endDate';
        }
         if (!shiftTypeList.isEmpty()) {
            baseQuery += ' AND Type_of_shift__c IN :shiftTypeList';
        } 
         if (!statusList.isEmpty()) {
            baseQuery += ' AND Status__c IN :statusList';
        } 
        /*  if (!facIdlist.isEmpty()) {
            baseQuery += ' AND Add_Shift__r.Facility__c IN :facIdlist'; 
        } */ 
        if (!facIdlist.isEmpty()) {
    baseQuery += ' AND ('
              + '(Shift_Facility__c IN :facIdlist) '
              + 'OR '
              + '(Shift_Facility__c = NULL AND Add_Shift__r.Facility__c IN :facIdlist)'
              + ')';
}
                                                        
        // Add Staff ID filter dynamically
        if (!StaffIdList.isEmpty()) {
            baseQuery += ' AND Staff__c IN :StaffIdList';
        }
        
        // Append ordering clause
        baseQuery += ' ORDER BY Add_Shift__r.Role__c, Staff__c, Date__c, createdDate, Index__c ASC';
            System.debug('StaffIdList: ' + StaffIdList);
            System.debug('startDate: ' + startDate);
            System.debug('endDate: ' + endDate); 
            System.debug('shiftTypeList: ' + shiftTypeList);
            System.debug('statusList: ' + statusList);
            System.debug('Final Query: ' + baseQuery);
        
        // Execute the dynamic query
        List<ShiftWithStaff__c> shifts = Database.query(baseQuery);
       
                System.debug('Fetched Shifts: ' + shifts);
        Set<Id> groupAddShiftIds = new Set<Id>();

        for(ShiftWithStaff__c s : shifts){

            if(s.Add_Shift__r.Group_Shifts__c){

                groupAddShiftIds.add(s.Add_Shift__c);

            }

        }

        List<ShiftWithStaff__c> groupShiftChildren = [ SELECT Id, Add_Shift__c, Staff__c, Staff__r.Name, Staff__r.Display_Nickname__c, Staff__r.Picture__c,
                ( SELECT Id, Client__c, Client__r.Display_Nickname__c,Client__r.Picture__c FROM Services_and_Support_Plans__r ) FROM ShiftWithStaff__c WHERE Add_Shift__c IN :groupAddShiftIds
        ];
        Map<Id,List<ShiftWithStaff__c>> groupShiftMap= new Map<Id,List<ShiftWithStaff__c>>();
        for(ShiftWithStaff__c s : groupShiftChildren){
            if(!groupShiftMap.containsKey(s.Add_Shift__c)){
                groupShiftMap.put( s.Add_Shift__c, new List<ShiftWithStaff__c>() );
            }
            groupShiftMap.get(s.Add_Shift__c).add(s);
        }

        map<id,decimal> staffHours= new map<id,decimal>();
        map<id,decimal> staffEarnedWages= new map<id,Decimal>();
        // Map shifts to their respective staff members
        Map<Id, List<ShiftWithStaff__c>> staffShiftsMap = new Map<Id, List<ShiftWithStaff__c>>();
        for (ShiftWithStaff__c shift : shifts) {
            if (!staffShiftsMap.containsKey(shift.Staff__c)) {
                staffShiftsMap.put(shift.Staff__c, new List<ShiftWithStaff__c>());
                staffHours.put(shift.Staff__c,0);
              //  staffEarnedWages.put(shift.Staff__c,0);
            }
            staffShiftsMap.get(shift.Staff__c).add(shift);
            staffHours.put(shift.Staff__c, staffHours.get(shift.Staff__c) +(shift.Duration__c != null ? shift.Duration__c : 0));
         //   staffEarnedWages.put(shift.Staff__c,staffEarnedWages.get(shift.Staff__c) +(shift.Shift_Wage__c != null ? shift.Shift_Wage__c : 0));
            
        }
        
        // MODIFIED: Update daily quantities for combined role
        for (Add_Shift__c shift : addShiftList) {
            
           if (shift.On_Demand_Shift_Assigned__c == false && shift.On_Demand_Shift__c == true) {
                continue;
            }
            if (roles.contains(shift.Role__c)) {
                Integer dayIndex = startDate.daysBetween(shift.Start_Date__c);
                if (dayIndex >= 0 && dayIndex < 7) {
                    combinedDailyQuantity.put(dayIndex, combinedDailyQuantity.get(dayIndex) + (shift.Quantity__c != null ? shift.Quantity__c : 0));
                    combinedDailyUnAllocated.put(dayIndex, combinedDailyUnAllocated.get(dayIndex) + (shift.Un_Allocated__c != null ? shift.Un_Allocated__c : 0));
                }
            }
        } 
        
        // MODIFIED: Update week data for combined wrapper
        for (Integer i = 0; i < numberOfDays; i++) {
            Date currentDate = startDate.addDays(i);
            Boolean isToday = currentDate == Date.today();
            String todayLabel = isToday ? 'Today' : 'NotToday';
            WeekDataWrapper weekData = combinedRoleWrapper.weekData[i];
            weekData.quantity = combinedDailyQuantity.get(i);
            weekData.unallocated = combinedDailyUnAllocated.get(i);
            weekData.todayLabel = todayLabel;
            if (holidayMap.containsKey(currentDate)) {
                weekData.isHoliday = true;
                weekData.holidayColor = 'day-cells holiday';
                weekData.holidayName = holidayMap.get(currentDate);
            } else {
                weekData.isHoliday = false;
                weekData.holidayColor = isToday ? 'day-cells Today' : 'day-cells NotToday';
                weekData.holidayName = null;
            } 
        }
        
        // MODIFIED: Process shifts for all staff in combined wrapper
        for (StaffShiftWrapper staffWrapper : combinedRoleWrapper.staffData) {
           // staffWrapper.wages = staffEarnedWages.get(staffWrapper.staffId) > 0 ? staffEarnedWages.get(staffWrapper.staffId) : 0;
            staffWrapper.completedHours = staffHours.get(staffWrapper.staffId) > 0 ? staffHours.get(staffWrapper.staffId) : 0;
            Decimal roleWiseWages = 0;
            Decimal earnedMoney = 0;
            Map<String, List<ShiftWrapper>> refIdShiftsMap = new Map<String, List<ShiftWrapper>>();

            if (staffShiftsMap.containsKey(staffWrapper.staffId)) {
                for (ShiftWithStaff__c shift : staffShiftsMap.get(staffWrapper.staffId)) {
                    String shiftRole = !String.isBlank(shift.Role__c) ? shift.Role__c : shift.Add_Shift__r.Role__c;
                    
                    // MODIFIED: Check if shift role matches any of the required roles
                      if (roles.contains(shiftRole)) { 
                        Integer dayIndex = startDate.daysBetween(shift.Date__c);
                        if (dayIndex >= 0 && dayIndex < numberOfDays) {
                            ShiftsByDayWrapper dayWrapper = staffWrapper.shiftsByDay[dayIndex];
                            string refId = shift.Split_Shift_RefId__c;
                            if(refId != null){
                                if (!refIdShiftsMap.containsKey(refId)) {
                                    refIdShiftsMap.put(refId, new List<ShiftWrapper>());
                                }
                            } 
                            Decimal baseWage =(shift.Status__c == 'Completed' || shift.Status__c == 'Cancelled') ? (shift.Shift_Wage__c != null ? shift.Shift_Wage__c : 0): (shift.Shift_Created_Wage__c != null ? shift.Shift_Created_Wage__c : 0);

                            Decimal variance = shift.Variance_Wage__c != null ? shift.Variance_Wage__c : 0;
                            Decimal brokenExtended = shift.Broken_Extended_Wage__c != null ? shift.Broken_Extended_Wage__c : 0;
                            Decimal overtime1 = shift.Over_Time_Tier_One_Wage__c != null ? shift.Over_Time_Tier_One_Wage__c : 0;
                            Decimal overtime2 = shift.Over_Time_Tier_Two_Wage__c != null ? shift.Over_Time_Tier_Two_Wage__c : 0;

                            roleWiseWages += baseWage + variance + brokenExtended + overtime1 + overtime2; 
                                                
                            ShiftWrapper shiftWrapper = new ShiftWrapper() ;
                            shiftWrapper.Id = shift.Id;
                            shiftWrapper.ShiftAddress= shift.Address_Not_Applicable__c == true ? 'N/A': (  (shift.Shift_Address__Street__s != null? shift.Shift_Address__Street__s: shift.Add_Shift__r.Location__Street__s) + ', ' + (shift.Shift_Address__City__s != null? shift.Shift_Address__City__s: shift.Add_Shift__r.Location__City__s));
                            shiftWrapper.ShiftStreet = shift.Address_Not_Applicable__c ==true ?'N/A':shift.Shift_Address__Street__s !=null ? shift.Shift_Address__Street__s : shift.Add_Shift__r.Location__Street__s;
                            shiftWrapper.ShiftCity =shift.Address_Not_Applicable__c ==true ?'N/A': shift.Shift_Address__City__s !=null ? shift.Shift_Address__City__s : shift.Add_Shift__r.Location__City__s;
                          //  shiftWrapper.Facility = shift.Add_Shift__r.Facility_Name__c;
                             shiftWrapper.Facility = (shift.Shift_Facility__c != null) ? shift.Shift_Facility__r.Name: shift.Add_Shift__r.Facility_Name__c;
                            shiftWrapper.Notes = shift.SignIn_Notes__c !=null?shift.SignIn_Notes__c:  shift.Add_Shift__r.Shift_Notes__c;
                            shiftWrapper.ShiftTime = shift.Shift_Start_End_Time__c;
                            shiftWrapper.status = 'status-dot ' + shift.Status__c;
                            shiftWrapper.uiStatus = shift.Status__c == 'InProgress' ? 'In Progress' : shift.Status__c;
                            shiftWrapper.AddAhiftId = shift.Add_Shift__c;
                            shiftWrapper.refID = shift.RefId__c;
                            shiftWrapper.originalColor = shift.Shiftcolor__c;
                            shiftWrapper.splitShiftRefId = shift.Split_Shift_RefId__c;
                             shiftWrapper.shiftRoleName=shiftRole;
                            Id facilityId = (shift.Shift_Facility__c != null)? shift.Shift_Facility__c: shift.Add_Shift__r.Facility__c;
                            shiftWrapper.facilityId = facilityId;
                            shiftWrapper.computedClass = 'icon-item';

                            System.debug('facilityId: ' + facilityId);
                            System.debug('facilityId ' + facilityId);
                            String shiftName = shift.Shift_Name__c != null ? shift.Shift_Name__c : shift.Add_Shift__r.Shift_Name__c;
                            System.debug('shiftName ' + shiftName);
                            
                            if (shiftTimeMap.containsKey(facilityId) && shiftTimeMap.get(facilityId).containsKey(shiftName)) {
                                shiftWrapper.originalColor = shiftTimeMap.get(facilityId).get(shiftName);
                            } else {
                                shiftWrapper.originalColor = 'border-left: 6px solid #D35701; background-color: #D3570120;color:#D35701;  border-radius: 6px;';
                            }
                            
                            shiftWrapper.shiftType = shift.Type_of_shift__c;
                            shiftWrapper.shiftRate = shift.Staff_Final_Hourly_Rate__c;
                            shiftWrapper.isRecurring = shift.Do_you_want_to_set_this_Recurring_Roster__c;
                            shiftWrapper.showSplitIcon = shift.New_Split_Shift__c;
                            shiftWrapper.isOnDemandShift = shift.On_Demand_Shift__c == true || (shift.Add_Shift__r != null && shift.Add_Shift__r.On_Demand_Shift__c == true);
                            shiftWrapper.isOnDemandShiftAssigned = shift.On_Demand_Shift_Assigned__c == true || (shift.Add_Shift__r != null && shift.Add_Shift__r.On_Demand_Shift_Assigned__c == true);                            Set<Id> uniqueStaffIds = new Set<Id>();
                            Set<Id> uniqueParticipantIds = new Set<Id>();
                            shiftWrapper.showGroupShiftIcon = shift.add_shift__r.Group_Shifts__c;
                            if(
                                    shiftWrapper.showGroupShiftIcon &&
                                    groupShiftMap.containsKey(shift.Add_Shift__c)
                                ){

                                    GroupShiftWrapper groupData = new GroupShiftWrapper();

                                    groupData.staffList =new List<GroupStaffWrapper>();

                                    groupData.participantList =new List<GroupParticipantWrapper>();

                                    Set<Id> participantIds = new Set<Id>();

                                    for( ShiftWithStaff__c child :groupShiftMap.get(shift.Add_Shift__c)
                                      ){

                                        GroupStaffWrapper staff = new GroupStaffWrapper();
                                        uniqueStaffIds.add(child.Staff__c);
                                        staff.staffId = child.Staff__c;
                                        staff.staffName = child.Staff__r.Name;
                                        staff.displayName =child.Staff__r.Display_Nickname__c;
                                        staff.picture =child.Staff__r.Picture__c;

                                        groupData.staffList.add(staff);

                                        for( Services_and_Support_Plan__c s :child.Services_and_Support_Plans__r ){

                                            if(!participantIds.contains(s.Client__c)){

                                                participantIds.add(s.Client__c);

                                                GroupParticipantWrapper p = new GroupParticipantWrapper();
                                                uniqueParticipantIds.add(s.Client__c);
                                                p.participantId = s.Client__c;
                                                p.participantName =s.Client__r.Display_Nickname__c;
                                                p.picture = s.Client__r.Picture__c;
                                                groupData.participantList.add(p);

                                            }

                                        }

                                    }

                                    groupData.totalStaff = uniqueStaffIds.size();
                                    groupData.totalParticipants = uniqueParticipantIds.size();

                                    groupData.ratio =String.valueOf(groupData.totalStaff) +':' +String.valueOf(groupData.totalParticipants);

                                    shiftWrapper.groupShiftData = groupData;
                                     shiftWrapper.groupShiftRatio=groupData.ratio;
                                }
                            shiftWrapper.showBrokenShiftIcon = shift.Broken_Shift__c;


                            
                            if(shift.Services_and_Support_Plans__r.size() > 0){
                                for(Services_and_Support_Plan__c ssp: shift.Services_and_Support_Plans__r){
                                    // MODIFIED: Store services by role if still needed
                                    if (!servicesByrole.containsKey(shiftRole)) {
                                        servicesByrole.put(shiftRole, new List<Services_and_Support_Plan__c>());
                                    }
                                    servicesByrole.get(shiftRole).add(ssp);
                                    shiftWrapper.participantName = ssp.Client__r.Display_Nickname__c;
                                    shiftWrapper.participantImage = ssp.Client__r.Picture__c;
                                    shiftWrapper.serviceName = ssp.Service_Type_Name__c;
                                }
                            }
                            
                            shiftWrapper.isSplitShift = shift.New_Split_Shift__c ==true ? shift.New_Split_Shift__c :shift.Broken_Shift__c ==true ?shift.Broken_Shift__c :false;
                            shiftWrapper.splitShiftColor = shift.Split_Shift_Color__c;
                            shiftWrapper.spliShiftHeight = shift.Split_Shift_Height__c;
                            
                            if(shift.New_Split_Shift__c == true || shift.Broken_Shift__c ==true){
                                shiftWrapper.isSpliFirstRecord = shift.Index__c == 0 ? true : false;
                                shiftWrapper.SplitShiftUi = 'split-pos-' + shift.Status__c;
                            } else {
                                shiftWrapper.isFirstRecordType = dayWrapper.shifts.isEmpty() ? true : false;
                            }
                            
                            Integer shiftCount = dayWrapper.shifts.size();
                            shiftWrapper.isSecondRecord = shiftCount == 1;
                            shiftWrapper.isThirdRecord = shiftCount == 2;
                            shiftWrapper.isFourthRecord = shiftCount == 3;
                            
                            if(shiftWrapper.isSplitShift == true){
                                dayWrapper.splitShifts.add(shiftWrapper);
                            }
                            
                            if (!dayWrapper.splitShifts.isEmpty()) {
                                Decimal totalHeight = 57;
                                Decimal individualHeight = totalHeight / dayWrapper.splitShifts.size();
                                
                                for (ShiftWrapper sw : dayWrapper.splitShifts) {
                                    sw.inLineHeight = 'cursor: pointer; position:relative; left:-10px; height:' + individualHeight.setScale(1, RoundingMode.HALF_UP) + 'px;';
                                }
                                // Riyaz Changes
                                // for (ShiftWrapper sw : dayWrapper.splitShifts) {
                                //     sw.inLineHeight = numberOfDays == 7 ? 'cursor: pointer; position:relative; left:-10px; height:' + individualHeight.setScale(1, RoundingMode.HALF_UP) + 'px;': 'cursor: pointer; position:relative; left:-10px';
                                // }
                            }
                            
                            if (
                                // Case 1: Broken OR Split → only index 0
                                ((shift.Broken_Shift__c || shift.New_Split_Shift__c) && shift.Index__c == 0)

                                // Case 2: Normal shift → allow all
                                || (!shift.Broken_Shift__c && !shift.New_Split_Shift__c)
                            ) {
                                dayWrapper.newUIGroupOfShifts.add(shiftWrapper);
                            }
                            
                            if (!dayWrapper.newUIGroupOfShifts.isEmpty()) {
                                Integer shiftCountPerDay = dayWrapper.newUIGroupOfShifts.size();
                                Decimal totalAvailableHeight = 100 - ((shiftCountPerDay - 1) * 1);
                                Decimal individualPercent = totalAvailableHeight / shiftCountPerDay;
                                
                                Integer fontSize;
                                if (shiftCountPerDay == 1) {
                                    fontSize = 16;
                                } else if (shiftCountPerDay == 2) {
                                    fontSize = 13;
                                } else if (shiftCountPerDay == 3) {
                                    fontSize = 14;
                                } else {
                                    fontSize = 12;
                                }
                               /*  if (numberOfDays==14) {
                                    fontSize = 9;
                                } */
                                
                                for (ShiftWrapper sw : dayWrapper.newUIGroupOfShifts) {
                                    sw.inLineHeight = sw.originalColor + 
                                        'cursor: pointer; position:relative; margin-bottom:1%; height:' + 
                                        individualPercent.setScale(2, RoundingMode.HALF_UP) + '%; font-size:' + fontSize + 'px;';
                                }
                                // Riyaz Changes
                                // for (ShiftWrapper sw : dayWrapper.newUIGroupOfShifts) {
                                //     sw.inLineHeight = numberOfDays == 7 ? sw.originalColor + 
                                //         'cursor: pointer; position:relative; margin-bottom:1%; height:' + 
                                //         individualPercent.setScale(2, RoundingMode.HALF_UP) + '%; font-size:' + fontSize + 'px;': sw.originalColor + 
                                //         'cursor: pointer; position:relative; margin-bottom:1%; font-size:' + fontSize + 'px;' ;
                                // }
                            }
                            
                            if(refId != null){
                                refIdShiftsMap.get(refId).add(shiftWrapper);
                            }
                            
                            dayWrapper.shifts.add(shiftWrapper);
                            dayWrapper.hasMultipleShifts = dayWrapper.shifts.size() > 1;
                            dayWrapper.shiftsLength = dayWrapper.newUIGroupOfShifts.size();
                            dayWrapper.ShiftColor = shift.New_Split_Shift__c != true ? shift.Shiftcolor__c : '';
                            dayWrapper.isRecurring = shift.Do_you_want_to_set_this_Recurring_Roster__c;
                            dayWrapper.isSingleGroupRecord = dayWrapper.shiftsLength == 1;
                            dayWrapper.isTwoGroupOfShifts = dayWrapper.shiftsLength == 2;
                            dayWrapper.isThreeGroupOfShifts = dayWrapper.shiftsLength == 3;
                            dayWrapper.isFourGroupOfShifts = dayWrapper.shiftsLength == 4;
                            
                            dayWrapper.splitShiftLength = dayWrapper.splitShifts.size();
                            dayWrapper.isSplitSingleGroupRecord = dayWrapper.splitShiftLength == 1;
                            dayWrapper.isSplitTwoGroupOfShifts = dayWrapper.splitShiftLength == 2;
                            dayWrapper.isSplitThreeGroupOfShifts = dayWrapper.splitShiftLength == 3;
                            dayWrapper.isSplitFourGroupOfShifts = dayWrapper.splitShiftLength == 4;
                        }
                      } 
                     staffWrapper.wages = roleWiseWages;
                }
            }
            
            List<RefIdShiftGroupWrapper> shiftsByRefId = new List<RefIdShiftGroupWrapper>();
            if (!refIdShiftsMap.isEmpty()) {
                for (String refId : refIdShiftsMap.keySet()) {
                    RefIdShiftGroupWrapper refGroup = new RefIdShiftGroupWrapper();
                    refGroup.refId = refId;
                    refGroup.shifts = refIdShiftsMap.get(refId);
                    refGroup.isSplitSingleGroupRecord = refGroup.shifts.size() == 1;
                    refGroup.isSplitTwoGroupOfShifts = refGroup.shifts.size() == 2;
                    refGroup.isSplitThreeGroupOfShifts = refGroup.shifts.size() == 3;
                    refGroup.isSplitFourGroupOfShifts = refGroup.shifts.size() == 4;
                    shiftsByRefId.add(refGroup);
                }
            }

            staffWrapper.shiftsByRefId = shiftsByRefId;
            List<ShiftsByDayWrapper> filteredShiftsByDay = new List<ShiftsByDayWrapper>();
            for (ShiftsByDayWrapper dayWrapper : staffWrapper.shiftsByDay) {
                if (dayWrapper.isVisible != false) {
                    filteredShiftsByDay.add(dayWrapper);
                }
            }
            staffWrapper.shiftsByDay = filteredShiftsByDay;
        }

        // MODIFIED: Add only the combined wrapper to the result list
        rostersDataRoleWise.add(combinedRoleWrapper);
        
        return rostersDataRoleWise;
    }

    // Helper method to create staff wrapper
    private static StaffShiftWrapper createStaffWrapper(Staff__c staff, Date startDate, Map<Date, String> holidayMap, Integer numberOfDays) {
        StaffShiftWrapper staffWrapper = new StaffShiftWrapper();
        staffWrapper.staffId = staff.Id;
        staffWrapper.firstName = staff.Name;
        staffWrapper.profileUrl = staff.picture__c != null ? staff.picture__c : '';
        staffWrapper.lastName = staff.Last_Name__c;
        staffWrapper.wages = 0;
        staffWrapper.disPlayName = staff.Display_Nickname__c;
        staffWrapper.completedHours = 0;
        staffWrapper.SCR = staff.SCR__c != null ? staff.SCR__c.setScale(2, RoundingMode.HALF_UP) : 0.0.setScale(2, RoundingMode.HALF_UP);
        Decimal setHours = staff.Set_Hours__c != null ? staff.Set_Hours__c : 0;
        staffWrapper.setHours = numberOfDays == 7 ? setHours : setHours * 2;
        List<String> facilityIds = new List<String>();
            if (staff.Staff_Facilities__r != null) {
                for (Staff_Facility__c sf : staff.Staff_Facilities__r) {
                    if (sf.Facility__c != null) {
                        facilityIds.add(sf.Facility__c);
                    }
                }
            }

            // Comma separated
        staffWrapper.facilityIdValue = String.join(facilityIds, ',');
        List<String> roleFacilityList = new List<String>();

        if (staff.StaffRoles__r != null) {
            for (StaffRole__c sr : staff.StaffRoles__r) {
                if (sr.RoleName__c != null && sr.Facility__c != null) {
                    roleFacilityList.add(sr.RoleName__c + '-' + sr.Facility__c);
                }
            }
        }

        // Final string
        staffWrapper.roleFacility = String.join(roleFacilityList, ',');
        staffWrapper.isExpanded = false;
        staffWrapper.restrictSetHours = staff.Restrict_Set_Hours__c;
       // staffWrapper.ClassAndLevel = staff.Class_and_Paypont__c;
       if (staff.StaffRoles__r != null && !staff.StaffRoles__r.isEmpty()) {

            StaffRole__c sr = staff.StaffRoles__r[0];

            String levelRaw = sr.Classification_Level__c;
            String payPointRaw = sr.Classification_Pay_Point__c;

            String level = extractNumber(levelRaw);
            String payPoint = extractNumber(payPointRaw);

            if (!String.isBlank(level) && !String.isBlank(payPoint)) {
                staffWrapper.ClassAndLevel = level + '.' + payPoint;
            } else {
                staffWrapper.ClassAndLevel = '0';
            }

        } else {
            staffWrapper.ClassAndLevel = '0';
        }
        staffWrapper.staffWidth=numberOfDays ==14 ?'width:' + 11 + '%; padding: 0%;':'width:' + 13 + '%; padding: 0%;';
        // staffWrapper.staffWidth=numberOfDays ==14 ?'width:' + 12 + '%; padding: 0%;':'width:' + 15 + '%; padding: 0%;';
        staffWrapper.shiftsByDay = new List<ShiftsByDayWrapper>();
        
        Integer consecutiveLeaveCount = 0;
        Integer leaveStartIndex = -1;
        
        // Step 1: Populate all 7 days for the week into shiftsByDay
        for (Integer i = 0; i < numberOfDays; i++) {
            Date currentDate = startDate.addDays(i);
            ShiftsByDayWrapper dayWrapper = new ShiftsByDayWrapper();
           // dayWrapper.day = 'Day ' + i;
           dayWrapper.day = getDayLabel(currentDate);
            dayWrapper.Shiftdate = currentDate;
            dayWrapper.isMerged = false;
            dayWrapper.rowSpan = 1;
            Decimal tdWidth = (100.0 / numberOfDays).setScale(2, RoundingMode.HALF_UP);
            dayWrapper.TdWidth = Integer.valueOf(tdWidth);
           dayWrapper.TdWidth = 7;
           // dayWrapper.inlineStyle = 'width:7%; padding: 0%;';
           dayWrapper.inlineStyle = ' padding: 0%;'; 
        //    dayWrapper.inlineStyle = 'width:' + tdWidth + '%; padding: 0%;'; 
            
            if (holidayMap.containsKey(currentDate)) {
                dayWrapper.isHoliday = true;
                dayWrapper.holidayName = holidayMap.get(currentDate);
            } else {
                dayWrapper.isHoliday = false;
                dayWrapper.holidayName = null;
            }
            
            // Check for leaves
            for (Leave__c leave : staff.Leaves__r) {
                if (leave.From__c <= currentDate && leave.To__c >= currentDate) {
                    dayWrapper.isLeave = true;
                    dayWrapper.leaveType = leave.Type_of_Leave__c;
                    if (leaveStartIndex == -1) {
                        leaveStartIndex = i;
                    }
                    consecutiveLeaveCount++;
                    break;
                }
            }
            
            dayWrapper.shifts = new List<ShiftWrapper>();
            dayWrapper.splitShifts = new List<ShiftWrapper>();
            dayWrapper.newUIGroupOfShifts = new List<ShiftWrapper>();
            staffWrapper.shiftsByDay.add(dayWrapper);
        }
        
        // Step 2: Merge consecutive leave days
        if (leaveStartIndex != -1) {
            staffWrapper.shiftsByDay[leaveStartIndex].isMerged = true;
            staffWrapper.shiftsByDay[leaveStartIndex].rowSpan = consecutiveLeaveCount;
            staffWrapper.shiftsByDay[leaveStartIndex].isVisible = true;
            Decimal mergedTdWidth = (100.0 / numberOfDays * consecutiveLeaveCount).setScale(2, RoundingMode.HALF_UP);
            staffWrapper.shiftsByDay[leaveStartIndex].TdWidth = Integer.valueOf(mergedTdWidth);
            // staffWrapper.shiftsByDay[leaveStartIndex].inlineStyle = 'width:' + String.valueOf(consecutiveLeaveCount * 12) + '%; padding: 0%;';
            staffWrapper.shiftsByDay[leaveStartIndex].inlineStyle = '%; padding: 0%;';
            
            for (Integer j = leaveStartIndex + 1; j < leaveStartIndex + consecutiveLeaveCount; j++) {
                if (j < staffWrapper.shiftsByDay.size()) {
                    staffWrapper.shiftsByDay[j].isMerged = false;
                    staffWrapper.shiftsByDay[j].rowSpan = 0;
                    staffWrapper.shiftsByDay[j].isVisible = false;
                    staffWrapper.shiftsByDay[j].TdWidth = 0;
                    staffWrapper.shiftsByDay[j].inlineStyle = 'display:none;';
                }
            }
        }
        
        return staffWrapper;
    }

    // Wrapper classes
    public class RosterRoleWrapper {
        @AuraEnabled public String roleName;
        @AuraEnabled public Boolean isExpanded;
        @AuraEnabled public string  arrowcode;
        @AuraEnabled public List<WeekDataWrapper> weekData;
        @AuraEnabled public List<StaffShiftWrapper> staffData;
        @AuraEnabled public list<Services_and_Support_Plan__c> ServicesByRole;
        @AuraEnabled public string  firstcellwidth;
    }
    
    public class WeekDataWrapper {
        @AuraEnabled public String day;
        @AuraEnabled public String weekDays; // Placeholder; define as per requirement
        @AuraEnabled  public Decimal quantity;
        @AuraEnabled public Decimal unallocated;
        @AuraEnabled public boolean isHoliday;
        @AuraEnabled public String holidayName;
        @AuraEnabled  public string holidayColor;
        @AuraEnabled public string todayLabel;
        @AuraEnabled public string UiFormattedDate;
    }
    
    public class StaffShiftWrapper {
        @AuraEnabled public String staffId;
        @AuraEnabled public String firstName;
        @AuraEnabled public String lastName;
        @AuraEnabled public Decimal wages=0;
        @AuraEnabled  public Boolean isExpanded;
        @AuraEnabled public Decimal completedHours=0;
        @AuraEnabled public string profileUrl;
        @AuraEnabled public string disPlayName;
        @AuraEnabled public Decimal setHours;
        @AuraEnabled public string facilityIdValue;
        @AuraEnabled public String roleFacility; // e.g. Admin-xxxx, Nurse-yyyy
        @AuraEnabled public Decimal SCR;
        @AuraEnabled public string  ClassAndLevel;
        @AuraEnabled public List<ShiftsByDayWrapper> shiftsByDay;
        @AuraEnabled public Boolean restrictSetHours;
        @AuraEnabled public List<RefIdShiftGroupWrapper> shiftsByRefId;
        @AuraEnabled public string staffWidth; 
    }
    public class RefIdShiftGroupWrapper {
        @AuraEnabled public String refId;
        @AuraEnabled public List<ShiftWrapper> shifts;
        @AuraEnabled public boolean isSplitSingleGroupRecord;
        @AuraEnabled public boolean isSplitTwoGroupOfShifts;
        @AuraEnabled public boolean isSplitThreeGroupOfShifts;
        @AuraEnabled public boolean isSplitFourGroupOfShifts;
      
   }
    
    public class ShiftsByDayWrapper {
        @AuraEnabled  public String day;
        @AuraEnabled public Date Shiftdate;
        @AuraEnabled public string ShiftDateFormat;
        @AuraEnabled  public List<ShiftWrapper> shifts;
        @AuraEnabled  public List<ShiftWrapper> splitShifts;
        @AuraEnabled  public List<ShiftWrapper> newUIGroupOfShifts;
        @AuraEnabled public Boolean hasMultipleShifts;
        @AuraEnabled  public boolean isHoliday ;
        @AuraEnabled public string holidayName;
        @AuraEnabled public boolean  isLeave;
        @AuraEnabled public string leaveType;
        @AuraEnabled public boolean isMerged;
        @AuraEnabled public integer rowSpan;
        @AuraEnabled public integer TdWidth;
        @AuraEnabled public string inlineStyle;
        @AuraEnabled public boolean isVisible=true;
        @AuraEnabled public integer shiftsLength=0;
        @AuraEnabled public string ShiftColor;
        @AuraEnabled public boolean isRecurring=false;
       @AuraEnabled public boolean isSingleGroupRecord;
        @AuraEnabled public boolean isTwoGroupOfShifts;
        @AuraEnabled public boolean isThreeGroupOfShifts;
        @AuraEnabled public boolean isFourGroupOfShifts;
        
        @AuraEnabled public integer splitShiftLength=0;
        @AuraEnabled public boolean isSplitSingleGroupRecord;
        @AuraEnabled public boolean isSplitTwoGroupOfShifts;
        @AuraEnabled public boolean isSplitThreeGroupOfShifts;
        @AuraEnabled public boolean isSplitFourGroupOfShifts;
      
    }
    
    public class ShiftWrapper {
        @AuraEnabled public String Id;
        @AuraEnabled  public String ShiftStreet;
        @AuraEnabled  public String ShiftCity;
        @AuraEnabled public String ShiftAddress;
        @AuraEnabled  public string ShiftTime;
        @AuraEnabled  public string status;
        @AuraEnabled  public string Facility;
        @AuraEnabled  public string Notes;
        @AuraEnabled  public string AddAhiftId; 
        @AuraEnabled  public string participantName;
        @AuraEnabled public  string participantImage;
        @AuraEnabled public boolean isFirstRecordType ;
        @AuraEnabled public boolean isSplitShift=false;
        @AuraEnabled public string splitShiftColor;
        @AuraEnabled public string spliShiftHeight;
        @AuraEnabled public boolean isSpliFirstRecord; 
        @AuraEnabled public string SplitShiftUi; 
        @AuraEnabled public boolean isSecondRecord ;
        @AuraEnabled public boolean isThirdRecord ;
        @AuraEnabled public boolean isFourthRecord ;
        @AuraEnabled public string uiStatus ;
        @AuraEnabled public string refID;
        @AuraEnabled public boolean isRecurring;
        @AuraEnabled public string inLineHeight;
        @AuraEnabled public string inLineColor;
        @AuraEnabled public string originalColor;
        @AuraEnabled public string shiftType;
        @AuraEnabled public string serviceName;
        @AuraEnabled public Decimal   shiftRate;
        @AuraEnabled public String splitShiftRefId; 
        @AuraEnabled public String shiftRoleName;
        @AuraEnabled public String facilityId;
        @AuraEnabled public boolean showSplitIcon;
        @AuraEnabled public boolean showGroupShiftIcon;
        @AuraEnabled public boolean showBrokenShiftIcon;
        @AuraEnabled public string computedClass;
        @AuraEnabled public GroupShiftWrapper groupShiftData;
        @AuraEnabled public string groupShiftRatio;
        @AuraEnabled public boolean isOnDemandShift;
        @AuraEnabled public boolean isOnDemandShiftAssigned;
    }

    public class GroupShiftWrapper{

        @AuraEnabled public Integer totalStaff;
        @AuraEnabled public Integer totalParticipants;
        @AuraEnabled public String ratio;      // 2:4

        @AuraEnabled public List<GroupStaffWrapper> staffList;
        @AuraEnabled public List<GroupParticipantWrapper> participantList;

}

public class GroupStaffWrapper{

    @AuraEnabled public Id staffId;
    @AuraEnabled public String staffName;
    @AuraEnabled public String displayName;
    @AuraEnabled public String picture;

}

public class GroupParticipantWrapper{

    @AuraEnabled public Id participantId;
    @AuraEnabled public String participantName;
    @AuraEnabled public String picture;

}
    public static String extractNumber(String input) {
        if (String.isBlank(input)) return null;

        // Extract first number found in string
        Pattern p = Pattern.compile('\\d+');
        Matcher m = p.matcher(input);

        if (m.find()) {
            return m.group(); // returns first numeric match
        }

        return null;
}
     @AuraEnabled
        public static void deleterecurShifts(String refId, String recurDate, List<String> recuringShiftsToDelete){

            List<Date> parsedDates = new List<Date>();

            for(String d : recuringShiftsToDelete){
                if(String.isNotBlank(d)){
                    parsedDates.add(Date.valueOf(d));
                }
            }
           System.debug('refId ' + refId);
            System.debug('parsedDates => ' + parsedDates);

            List<ShiftWithStaff__c> recurShifts = [
                  SELECT Id,Add_Shift__c,
                   Shift_Cancel_Reason__c,staff__r.Email_Address__c,Staff__r.Display_Nickname__c,Start_time_Formula__c,End_time_formula__c,Start_Date__c,Date__c,
                   Shift_Cancelled_by__c,Staff__r.Organization_Full_Name__c, Bill_Participant__c, Shift_Cancel_Payment__c,  Shift_Cancel_Notes__c,  Status__c,Notified__c,

                   (SELECT Id, Status__c,Client__r.Email__c,Client__r.Display_Nickname__c  FROM Services_and_Support_Plans__r)    FROM ShiftwithStaff__c
                WHERE RefId__c = :refId
                AND Date__c IN :parsedDates AND Status__c IN ('Draft','Accepted')
                ORDER BY Date__c ASC
            ];

            System.debug('Matched records => ' + recurShifts);
            Set<Id> addShiftIds = new Set<Id>();

           List<ShiftwithStaff__c> shiftsForNotification = new List<ShiftwithStaff__c>();

            for(ShiftwithStaff__c s : recurShifts){
                if(s.Status__c != 'Draft' && s.Notified__c ==true){
                    shiftsForNotification.add(s);
                }

                 if (s.Add_Shift__c != null) {
                        addShiftIds.add(s.Add_Shift__c);
                    }
            }
            markParentShiftsAsDeleted(new List<Id>(addShiftIds));

            if(!shiftsForNotification.isEmpty()){
                Date lastDate = shiftsForNotification[shiftsForNotification.size()-1].Date__c;

                AddShiftController.updateShiftCancellationNotifications( shiftsForNotification, true,lastDate );
            }

            delete recurShifts;

           
        }

    @AuraEnabled
    public static void deleteShiftNotification(string shiftId){
              ShiftwithStaff__c sh = [
            SELECT Id,Add_Shift__c,
                   Shift_Cancel_Reason__c,staff__r.Email_Address__c,Staff__r.Display_Nickname__c,Start_time_Formula__c,End_time_formula__c,Start_Date__c,
                   Shift_Cancelled_by__c,Staff__r.Organization_Full_Name__c,Notified__c,
                   Bill_Participant__c,
                   Shift_Cancel_Payment__c,
                   Shift_Cancel_Notes__c,
                   Status__c,

                   (SELECT Id, Status__c,Client__r.Email__c,Client__r.Display_Nickname__c
                    FROM Services_and_Support_Plans__r)   // <-- child relationship
            FROM ShiftwithStaff__c
            WHERE Id = :shiftId
            LIMIT 1
        ];

            if (sh.Add_Shift__c != null) {
            markParentShiftsAsDeleted(new List<Id>{ sh.Add_Shift__c });
            }

            List<ShiftwithStaff__c> notifyList = new List<ShiftwithStaff__c>();
            notifyList.add(sh);
            Date lastDate=Date.newInstance(2025, 01, 01);

         if(sh.Status__c != 'Draft' && sh.Notified__c==true){
            AddShiftController.updateShiftCancellationNotifications(notifyList, false, lastDate);
        }
    }

    @AuraEnabled
    public static List<String> getRecurringShiftDates(String refId) {

        List<String> dateList = new List<String>();

        if(String.isBlank(refId)){
            return dateList;
        }

        List<ShiftwithStaff__c> shifts = [
            SELECT Date__c
            FROM ShiftwithStaff__c
            WHERE RefId__c = :refId
            ORDER BY Date__c ASC
        ];

        for(ShiftwithStaff__c s : shifts){
            if(s.Date__c != null){
                // return ISO format yyyy-MM-dd
                dateList.add(String.valueOf(s.Date__c));
            }
        }

        System.debug('Recurring Dates Returned => ' + dateList);

        return dateList;
    }


@AuraEnabled
public static void updateRecurringShiftChecklist(
    String refId,
    List<String> recuringShiftsToDelete,
    String checklistJson,
    String deletedChecklistJson
){

    System.debug('refId => ' + refId);
    System.debug('recuringShiftsToDelete => ' + recuringShiftsToDelete);
    System.debug('checklistJson => ' + checklistJson);

    // ---------------------------------------------------
    // Parse Dates
    // ---------------------------------------------------
    List<Date> parsedDates = new List<Date>();

    for(String d : recuringShiftsToDelete){
        if(String.isNotBlank(d)){
            parsedDates.add(Date.valueOf(d));
        }
    }

    // ---------------------------------------------------
    // Deserialize checklist wrapper
    // ---------------------------------------------------
    List<checkListWrapper> checklistList =
        (List<checkListWrapper>)JSON.deserialize(
            checklistJson,
            List<checkListWrapper>.class
        );

    List<checkListWrapper> deletedChecklistList =
        (List<checkListWrapper>)JSON.deserialize(
            deletedChecklistJson,
            List<checkListWrapper>.class
        );

    System.debug('Parsed checklistList => ' + checklistList);
    System.debug('Deleted checklist wrapper => ' + deletedChecklistList);

    // ---------------------------------------------------
    // Query recurring shifts
    // ---------------------------------------------------
    List<ShiftWithStaff__c> recurShifts = [
        SELECT Id,
               (SELECT Id,
                       Description__c,
                       Mandatory__c,
                       Created_By_Static_Data__c
                FROM Add_Shift_Checklists__r)
        FROM ShiftWithStaff__c
        WHERE RefId__c = :refId
        AND Date__c IN :parsedDates
        ORDER BY Date__c ASC
    ];

    System.debug('Matched recurShifts => ' + recurShifts);

    if(recurShifts.isEmpty()){
        return;
    }

    // ---------------------------------------------------
    // DELETE LOGIC
    // ---------------------------------------------------
    Set<String> deletedKeySet = new Set<String>();

    for(checkListWrapper wrap : deletedChecklistList){

        String key =
            wrap.description + '|' + String.valueOf(wrap.mandatory);

        deletedKeySet.add(key);

        System.debug('Delete Key From UI => ' + key);
    }

    if(!deletedKeySet.isEmpty()){

        List<Add_Shift_Checklist__c> checklistToDelete = [
            SELECT Id, Description__c, Mandatory__c
            FROM Add_Shift_Checklist__c
            WHERE ShiftWithStaff__r.RefId__c = :refId
            AND ShiftWithStaff__r.Date__c IN :parsedDates
        ];

        List<Add_Shift_Checklist__c> finalDeleteList =
            new List<Add_Shift_Checklist__c>();

        for(Add_Shift_Checklist__c cl : checklistToDelete){

            String key =
                cl.Description__c + '|' + String.valueOf(cl.Mandatory__c);

            if(deletedKeySet.contains(key)){
                finalDeleteList.add(cl);
                System.debug('Deleting recurring checklist => ' + key);
            }
        }

        if(!finalDeleteList.isEmpty()){
            delete finalDeleteList;
        }
    }

    // ===================================================
    // EXISTING UPSERT LOGIC (UNCHANGED)
    // ===================================================

    Set<Id> usedChecklistIds = new Set<Id>();

    List<Add_Shift_Checklist__c> checklistToUpsert =
        new List<Add_Shift_Checklist__c>();

    for(ShiftWithStaff__c shiftRec : recurShifts){

        Map<Id, Add_Shift_Checklist__c> existingMap =
            new Map<Id, Add_Shift_Checklist__c>();

        Map<String, Add_Shift_Checklist__c> existingDescMap =
            new Map<String, Add_Shift_Checklist__c>();

        for(Add_Shift_Checklist__c cl : shiftRec.Add_Shift_Checklists__r){

            existingMap.put(cl.Id, cl);
            existingDescMap.put(cl.Description__c, cl);
        }

        for(checkListWrapper item : checklistList){

            Add_Shift_Checklist__c checklist =
                new Add_Shift_Checklist__c();

            Boolean existsByDesc =
                existingDescMap.containsKey(item.description);

            if(
                String.isNotBlank(item.checkListId) &&
                existingMap.containsKey(item.checkListId) &&
                !usedChecklistIds.contains(item.checkListId)
            ){
                checklist.Id = item.checkListId;
                usedChecklistIds.add(item.checkListId);
            }
            else if(existsByDesc){

                Add_Shift_Checklist__c existing =
                    existingDescMap.get(item.description);

                checklist.Id = existing.Id;
            }

            checklist.Description__c = item.description;
            checklist.Mandatory__c = item.mandatory;
            checklist.Created_By_Static_Data__c =
                item.isCreatedFromStatic;

            checklist.ShiftWithStaff__c = shiftRec.Id;

            checklistToUpsert.add(checklist);
        }
    }

    System.debug('Checklist records to upsert => ' + checklistToUpsert);

    if(!checklistToUpsert.isEmpty()){
        upsert checklistToUpsert;
    }
}

@AuraEnabled
public static void markParentShiftsAsDeleted(List<Id> addShiftIds) {
    if (addShiftIds == null || addShiftIds.isEmpty()) {
        return;
    }

    List<Add_Shift__c> parentShifts = [
        SELECT Id, Is_Deleted__c
        FROM Add_Shift__c
        WHERE Id IN :addShiftIds
    ];

    for (Add_Shift__c shift : parentShifts) {
        shift.Is_Deleted__c = true;
    }

    if (!parentShifts.isEmpty()) {
        update parentShifts;
    }
}







public class checkListWrapper{
    public String description;
    public Boolean mandatory;
    public String checkListId;
    public Boolean isCreatedFromStatic;
}

  public class DayInfo {
        @AuraEnabled public Date StratDate;
        @AuraEnabled public string dayValue;
        @AuraEnabled public Boolean isHoliday;
    }

    @AuraEnabled(cacheable=true)
    public static List<DayInfo> getDayDetails(Date startDate, Date endDate, String orgId) {

        System.debug('===== METHOD START =====');
        System.debug('INPUT startDate: ' + startDate + ' endDate: ' + endDate);
        System.debug('INPUT orgId: ' + orgId);

        // Convert String to Id
        Id orgIdConverted = (Id) orgId;

        String state = [
            SELECT Address_Latest__StateCode__s
            FROM Organisation__c
            WHERE Id = :orgIdConverted
            LIMIT 1
        ].Address_Latest__StateCode__s;

        System.debug('STATE FROM ORG: ' + state);
        List<Public_Holiday__c> holidayList=LeaveController.getHolidayCount(startDate, endDate, AddShiftHandler.getStateFullForm(state));

        System.debug('HOLIDAY LIST SIZE: ' + holidayList.size());

        for (Public_Holiday__c h : holidayList) {
            System.debug('HOLIDAY RECORD -> Date: ' + h.Date__c + ' | State: ' + h.State__c);
        }

        // Convert to Set
        Set<Date> holidaySet = new Set<Date>();
        for (Public_Holiday__c h : holidayList) {
            holidaySet.add(h.Date__c);
        }

        System.debug('HOLIDAY SET: ' + holidaySet);

        List<DayInfo> result = new List<DayInfo>();
        Date currentDate = startDate;

        // Fixed reference Sunday (DO NOT CHANGE)
        Date referenceSunday = Date.newInstance(1900, 1, 7);

        while (currentDate <= endDate) {

            System.debug('---------------------------');
            System.debug('Checking Date: ' + currentDate);

            // Correct day calculation (stable)
            Integer apexDay = Math.mod(referenceSunday.daysBetween(currentDate), 7) + 1;
            System.debug('apexDay (1=Sun, 7=Sat): ' + apexDay);

            String customDayValue;

           if (apexDay == 7) {          // Saturday
                customDayValue = 'Day 5';
            } else if (apexDay == 1) {   // Sunday
                customDayValue = 'Day 6';
            } else {
                customDayValue = 'Day ' + String.valueOf(apexDay - 2);
            }

            System.debug('customDayValue: ' + customDayValue);

            Boolean isHoliday = holidaySet.contains(currentDate);
            System.debug('Is Holiday? ' + isHoliday);

            // Extra deep debug (important if still false)
            if (!isHoliday) {
                for (Date d : holidaySet) {
                    System.debug('Comparing with holiday date: ' + d + ' == ' + currentDate + ' ? ' + (d == currentDate));
                }
            }

            DayInfo info = new DayInfo();
            info.StratDate = currentDate;
            info.dayValue = customDayValue;
            info.isHoliday = isHoliday;

            result.add(info);

            currentDate = currentDate.addDays(1);
        }

        System.debug('===== METHOD END =====');
        return result;
    }

    public static String getDayLabel(Date inputDate) {
        // Fixed reference Sunday
        Date referenceSunday = Date.newInstance(1900, 1, 7);

        // 1 = Sunday, 7 = Saturday
        Integer apexDay = Math.mod(referenceSunday.daysBetween(inputDate), 7) + 1;

        if (apexDay == 7) {          // Saturday
            return 'Day 5';
        } else if (apexDay == 1) {   // Sunday
            return 'Day 6';
        } else {
            return 'Day ' + String.valueOf(apexDay - 2);
        }
}

@AuraEnabled
public static void deleteShiftServices(List<Id> serviceIds) {

    if(serviceIds == null || serviceIds.isEmpty()){
        return;
    }

    List<Services_and_Support_Plan__c> servicesToDelete =
        [
            SELECT Id
            FROM Services_and_Support_Plan__c
            WHERE Id IN :serviceIds
        ];

    if(!servicesToDelete.isEmpty()){
        delete servicesToDelete;
    }
}

@AuraEnabled
public static void deleteShifts(List<String> shiftWithStaffIds) {

    List<ShiftWithStaff__c> shifts = [
        SELECT Id
        FROM ShiftWithStaff__c
        WHERE Id IN :shiftWithStaffIds
    ];

    delete shifts;
}


    

}
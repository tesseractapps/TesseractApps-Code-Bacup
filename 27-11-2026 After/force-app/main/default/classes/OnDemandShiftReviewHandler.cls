public without sharing class OnDemandShiftReviewHandler {

    public class ReviewResult {
        @AuraEnabled public Boolean success;
        @AuraEnabled public String message;
        @AuraEnabled public Integer tasksUpdated;
        @AuraEnabled public Boolean emailQueued;
    }
   @AuraEnabled 
    public static ReviewResult processReview(
        Id shiftWithStaffId, String decision, String rejectionReason,String reviewerComment) {
        ReviewResult result = new ReviewResult();
        result.success = false;
        result.tasksUpdated = 0;
        result.emailQueued = false;

        if (shiftWithStaffId == null) {
            result.message = 'Shift ID is required.';
            return result;
        }

        
     
        try {
            // 1. Get shift and staff details
            List<ShiftWithStaff__c> shifts = [
                SELECT Id, Staff__c, Staff__r.Name, Staff__r.Email_Address__c,  Shift_Facility__c,Start_time_Formula__c,End_time_formula__c,
                       Role__c, Start_Date__c, Shift_Start_Time__c, Shift_End_Time__c, Shift_End_Date__c,Shift_Calculated_Duration__c
                FROM ShiftWithStaff__c  WHERE Id = :shiftWithStaffId AND On_Demand_Shift__c = true  LIMIT 1  ];

            if (shifts.isEmpty()) {
                result.message = 'On-Demand Shift was not found.';
                return result;
            }

            ShiftWithStaff__c shiftRecord = shifts[0];

        
            String staffName = shiftRecord.Staff__r.Name;
            String staffEmail = shiftRecord.Staff__r.Email_Address__c;


            // 2. Get participant
            String participantName = 'N/A';

            List<Services_and_Support_Plan__c> services = [
                SELECT Id, Participant_Name__c, Client__r.Name
                FROM Services_and_Support_Plan__c
                WHERE ShiftwithStaff__c = :shiftWithStaffId
                  AND Un_Assigned_Service__c = false
                ORDER BY CreatedDate ASC
                LIMIT 1
            ];

            if (!services.isEmpty()) {
                if (String.isNotBlank( services[0].Participant_Name__c )) {
                    participantName = services[0].Participant_Name__c;
                } else if (services[0].Client__r != null) {
                    participantName = services[0].Client__r.Name;
                }
            }

            // 3. Get organisation name and sender email
            User currentUser = [ SELECT Id, Name, Organization_Name__c FROM User
                WHERE Id = :UserInfo.getUserId()
                LIMIT 1
            ];

            String organisationName = currentUser.Organization_Name__c;
            String senderEmailAddress;

            if (String.isNotBlank(organisationName)) {
                List<Organisation__c> organisations = [
                    SELECT Id, Name, Email__c
                    FROM Organisation__c
                    WHERE Name = :organisationName
                    LIMIT 1
                ];

                if (!organisations.isEmpty()) {
                    organisationName = organisations[0].Name;
                    senderEmailAddress = organisations[0].Email__c;
                }
            }
            if (decision.equalsIgnoreCase('Reject')) {
                shiftRecord.Status__c = 'Declined';
                shiftRecord.On_Demand_Rejection__c = rejectionReason;
                shiftRecord.On_Demand_Reject_Comments__c = reviewerComment;
                update shiftRecord;
            }


            // 5. Update all Tasks related to this shift
            List<Task> relatedTasks = [
                SELECT Id, Status, Description
                FROM Task
                WHERE Bank_Request_Reference__c = :shiftWithStaffId
            ];

            for (Task taskRecord : relatedTasks) {
                taskRecord.Status = 'Completed';

                String reviewDetails =
                    '\n\nReview Decision: ' + decision +
                    '\nReviewer: ' + currentUser.Name +
                    '\nReview Date: ' + String.valueOf(Date.today());

                if (decision.equalsIgnoreCase('Reject')) {
                    reviewDetails +=
                        '\nRejection Reason: ' + rejectionReason;
                }

                if (String.isNotBlank(reviewerComment)) {
                    reviewDetails +=
                        '\nReviewer Comments: ' + reviewerComment;


                }

                taskRecord.Approver_Comments__c =  (taskRecord.Description == null  ? '' : taskRecord.Description) + reviewDetails;
            }

            if (!relatedTasks.isEmpty()) {
                update relatedTasks;
            }

            // 6. Build email subject and HTML body
          String shiftDate = shiftRecord.Start_Date__c != null ? Datetime.newInstance( shiftRecord.Start_Date__c,Time.newInstance(0, 0, 0, 0) ).format('dd/MM/yyyy') : 'N/A';

            String startTime = shiftRecord.Start_time_Formula__c != null ? String.valueOf(shiftRecord.Start_time_Formula__c) : 'N/A';

            String endTime = shiftRecord.End_time_formula__c != null ? String.valueOf(shiftRecord.End_time_formula__c) : 'N/A';

            String staffRole = String.isNotBlank(shiftRecord.Role__c)? shiftRecord.Role__c: 'N/A';

            String reviewerName = currentUser.Name;
            String subject;
            String body;

            if (decision.equalsIgnoreCase('Reject')) {

                subject ='On-Demand Shift Request Rejected: ' + shiftDate;

                body =
                    'Hi ' + staffName + ',<br/><br/>' +
                    'Your On-Demand Shift request has been reviewed ' +
                    'and rejected by ' + reviewerName + '.<br/><br/>' +

                    '<b>Shift Details:</b><br/>' +
                    'Participant: ' + participantName + '<br/>' +
                    'Date: ' + shiftDate + '<br/>' +
                    'Start Time: ' + startTime + '<br/>' +
                    'End Time: ' + endTime + '<br/>' +
                    'Role: ' + staffRole + '<br/>' +
                    'Reason for Rejection: ' + rejectionReason + '<br/>' +
                    'Additional Comments: ' +
                    (String.isBlank(reviewerComment) ? 'N/A' : reviewerComment) + '<br/><br/>' +

                    'Please review the information above. If the shift ' +
                    'was submitted incorrectly and needs to be recorded ' +
                    'again, please submit a new On-Demand Shift request ' +
                    'with the correct details.<br/><br/>' +

                    'Regards,<br/>' + organisationName;

            } else {

                subject =
                    'On-Demand Shift Request Approved: ' + shiftDate;

                body =
                    'Hi ' + staffName + ',<br/><br/>' +
                    'Your On-Demand Shift request has been reviewed ' +
                    'and approved by ' + reviewerName + '.<br/><br/>' +

                    '<b>Shift Details:</b><br/>' +
                    'Participant: ' + participantName + '<br/>' +
                    'Date: ' + shiftDate + '<br/>' +
                    'Start Time: ' + startTime + '<br/>' +
                    'End Time: ' + endTime + '<br/>' +
                    'Role: ' + staffRole + '<br/>' +
                    'Worked Hours: ' +
                    String.valueOf(
                        shiftRecord.Shift_Calculated_Duration__c
                    ) + '<br/>' + 
                    'Reviewer Comments: ' + (String.isBlank(reviewerComment) ? 'N/A'  : reviewerComment) + '<br/><br/>' +

                    'Regards,<br/>' + organisationName;
            }

            // 7. Create notification for the staff's Salesforce User
            // Assumes the Salesforce User email matches Staff email.
            List<User> staffUsers = [
                SELECT Id
                FROM User
                WHERE IsActive = true
                  AND Email = :staffEmail
                LIMIT 1
            ];

           if (!staffUsers.isEmpty()) {
                    String notificationAction = decision.equalsIgnoreCase('Reject')
                        ? 'declined'
                        : 'approved';
                
                    String notificationDate = shiftRecord.Start_Date__c != null
                        ? Datetime.newInstance(
                            shiftRecord.Start_Date__c,
                            Time.newInstance(0, 0, 0, 0)
                          ).format('dd/MM/yyyy')
                        : 'N/A';
                
                    insert new My_Notification__c(
                        User__c = staffUsers[0].Id,
                        Subject__c = subject,
                       Description__c = 'Your On-Demand Shift request has been ' + notificationAction + ' on ' + notificationDate );
                }
            // 8. Queue email using the existing email relay
            List<Map<String, Object>> bulkEmails =
                new List<Map<String, Object>>();

            Map<String, Object> emailPayload =
                new Map<String, Object>();

            emailPayload.put('fromEmail', senderEmailAddress);
            emailPayload.put(
                'toEmail',
                new List<String>{ staffEmail }
            );
            emailPayload.put('subject', subject);
            emailPayload.put('body', body);

            bulkEmails.add(emailPayload);
            system.debug('Sending Email');

            System.enqueueJob(
                new EmailRelayQueueable(bulkEmails)
            );

            result.success = true;
            result.tasksUpdated = relatedTasks.size();
            result.emailQueued = true;
            result.message =
                'Shift ' + decision.toLowerCase() +
                ' successfully. Related tasks updated and email queued.';

           return result;

        } catch (Exception e) {
            system.debug('catch  blokc caalled');

            result.success = false;
            result.message =
                'Error processing On-Demand Shift review: ' +
                e.getMessage();

            System.debug(
                LoggingLevel.ERROR,
                'On-Demand review error: ' + e.getStackTraceString()
            );

            return result;
        }
    }
}
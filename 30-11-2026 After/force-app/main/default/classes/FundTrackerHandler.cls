public class FundTrackerHandler {

    public void PreventDuplicateFunds(List<Funds_Tracker__c> NewFunds) {

        Set<Id> clientIds = new Set<Id>();
        Set<String> groupNames = new Set<String>();

        for (Funds_Tracker__c funds : NewFunds) {
            if (funds.Client__c != null &&
                !String.isBlank(funds.Registration_Group__c)) {

                clientIds.add(funds.Client__c);
                groupNames.add(funds.Registration_Group__c);
            }
        }

        if (!clientIds.isEmpty() && !groupNames.isEmpty()) {

            List<Funds_Tracker__c> fundList = [
                SELECT Id, Registration_Group__c, Client__c,
                       Is_SIL__c, Status__c
                FROM Funds_Tracker__c
                WHERE Client__c IN :clientIds
                AND Registration_Group__c IN :groupNames
                AND Status__c = 'Active'
            ];

            Map<String, Funds_Tracker__c> fundMap =
                new Map<String, Funds_Tracker__c>();

            for (Funds_Tracker__c fun : fundList) {

                String uniqueKey =
                    fun.Client__c + '_' +
                    fun.Registration_Group__c + '_' +
                    String.valueOf(fun.Is_SIL__c);

                fundMap.put(uniqueKey, fun);
            }

            for (Funds_Tracker__c fund : NewFunds) {

                if (fund.Client__c == null ||  String.isBlank(fund.Registration_Group__c)) {                 continue;
                }

                String uniqueFund =
                    fund.Client__c + '_' +
                    fund.Registration_Group__c + '_' +
                    String.valueOf(fund.Is_SIL__c);

                if (fundMap.containsKey(uniqueFund)) {                   fund.addError('Active fund already exists for this Participant, Registration Group and Fund Type.');
                }
            }
        }
    }
}
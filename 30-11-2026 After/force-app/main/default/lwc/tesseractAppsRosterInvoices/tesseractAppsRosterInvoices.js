import { LightningElement,wire,api,track } from 'lwc';
import fetchFacilitiess from '@salesforce/apex/ClientSearchController.fetchFacilitiess';
//import getCompanyAndAccountData from '@salesforce/apex/RosterInvoicesHandler.getCompanyAndAccountData';
import getCompanyAndAccountData1 from '@salesforce/apex/RosterInvoicesHandler.getCompanyAndAccountData1';
import UpdateDataFromInvoice from '@salesforce/apex/AccountingModuleController.UpdateDataFromInvoice';
import getBulkServicesHandler from '@salesforce/apex/RosterInvoicesHandler.getBulkServicesHandler';
import serviceSupportList from '@salesforce/apex/RosterInvoicesHandler.serviceSupportList';
import My_Resource from "@salesforce/resourceUrl/myResource";
import autoTable from '@salesforce/resourceUrl/autotable'
import Loading_Logo from '@salesforce/resourceUrl/Loading_Logo';
import robotoFont from '@salesforce/resourceUrl/Roboto';
import { loadScript } from "lightning/platformResourceLoader";
import jsPDF from '@salesforce/resourceUrl/jspdf';
import organizationDetailsForRoster from '@salesforce/apex/InvoiceHandler.organizationDetailsForRoster';
import uploadFile from '@salesforce/apex/AWSS3FileUploadController.uploadFile';
import {ShowToastEvent} from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getAccountingInvoiceById from '@salesforce/apex/InvoiceHandler.getAccountingInvoiceById';
import { deleteRecord } from 'lightning/uiRecordApi';
import getCurrentLoggedUserInfo from '@salesforce/apex/UserAccessController.getCurrentLoggedUserInfo';
import updateQty from '@salesforce/apex/RosterInvoicesHandler.updateQty';
import cancelInvoiceApex from '@salesforce/apex/RosterInvoicesHandler.cancelInvoiceById';
import getShiftStaffDetails from '@salesforce/apex/RosterInvoicesHandler.getReimbursementsByShiftStaffIds';
import getEmailBodyServiceInvoice from '@salesforce/apex/RosterInvoicesHandler.getEmailBodyServiceInvoice';
import sendEmail from '@salesforce/apex/RosterInvoicesHandler.sendEmailforServiceInvoice';
//import getEmailBodyICT from '@salesforce/apex/InvoiceHandler.getEmailBodyICT';
import getentityEmailForInvoices from '@salesforce/apex/AccountingChartController.getentityEmailForInvoices';
import createUpdateXeroInvoice from '@salesforce/apex/RosterInvoicesHandler.createUpdateXeroInvoice';
import getAccountingInvoiceByIdXero from '@salesforce/apex/RosterInvoicesHandler.getAccountingInvoiceByIdXero';
//import getBulkServicesHandlerForXero from '@salesforce/apex/RosterInvoicesHandler.getBulkServicesHandlerForXero';
import createInvoiceInXero from '@salesforce/apex/XeroIntegrationController.createOrUpdateXeroInvoice';
import processInoviceStatus from '@salesforce/apex/XeroIntegrationController.processInoviceStatus';
import getentityEmailForXeroInvoices from '@salesforce/apex/RosterInvoicesHandler.getentityEmailForXeroInvoices';
import getMyobAuthLink from '@salesforce/apex/MyobIntegrationController.getMyobAuthLink';
import exchangeMyobCodeForToken from '@salesforce/apex/MyobIntegrationController.exchangeMyobCodeForToken';
import getMyobCompanyFiles  from '@salesforce/apex/MyobIntegrationController.getMyobCompanyFiles';
import getCompanyFileDetails  from '@salesforce/apex/MyobIntegrationController.getCompanyFileDetails';
import createMyobInvoice  from '@salesforce/apex/MyobIntegrationController.createMyobInvoice';
import getMyobInvoicesfromMYOB from '@salesforce/apex/MyobIntegrationController.getMyobInvoicesfromMYOB';
import getParticipantFacilityMap  from '@salesforce/apex/RosterInvoicesHandler.getParticipantFacilityMap';
//import updateFundTrackerWithEntity from '@salesforce/apex/FacilityController.updateFundTrackerWithEntity';
import sendBulkServiceInvoiceEmails
    from '@salesforce/apex/RosterInvoicesHandler.sendBulkServiceInvoiceEmails';
//import fetchEntity from "@salesforce/apex/RosterInvoicesHandler.fetchEntity";
import getClientFunds from "@salesforce/apex/ServiceSupportPlanHandler.getClientFunds";
import getStaffsByOrg from "@salesforce/apex/StaffController.getStaffsByOrg";
import getCatalogueData from "@salesforce/apex/CatalogueDataHandler.getCatalogueData";
import saveServiceSupportPlans  from '@salesforce/apex/RosterInvoicesHandler.saveServiceSupportPlans';
import getPlanTypeOptions from '@salesforce/apex/RosterInvoicesHandler.getPlanTypeOptions';
import exportInvoicesCSV from '@salesforce/apex/RosterInvoicesHandler.exportInvoicesCSV';
import fetchEntity from "@salesforce/apex/RosterInvoicesHandler.fetchEntity";
import fetchCompanyByFacility from "@salesforce/apex/RosterInvoicesHandler.fetchCompanyByFacility";
import fetchEntityList from '@salesforce/apex/XeroIntegrationController.fetchEntityList';
import updateEntityApex from '@salesforce/apex/RosterInvoicesHandler.updateEntity';
import checkEntityInvoice from '@salesforce/apex/RosterInvoicesHandler.checkEntityInvoice';
//import getServiceFundTrackerEntities from '@salesforce/apex/RosterInvoicesHandler.getServiceFundTrackerEntities';
import updateServiceEntity from '@salesforce/apex/RosterInvoicesHandler.updateServiceEntity';
import updateInvoiceStatus from '@salesforce/apex/RosterInvoicesHandler.updateInvoiceStatus';
//import InvoiceFormats from "@salesforce/resourceUrl/InvoiceFormats";
import InvoiceNewFormats from "@salesforce/resourceUrl/InvoiceNewFormats";
import updateOrgInvoiceFormat from "@salesforce/apex/OrgDetails.updateOrgInvoiceFormat"
import getXeroAccounts from '@salesforce/apex/XeroIntegrationController.getXeroAccounts';
import getServiceRatiosByServiceIds from '@salesforce/apex/groupShiftsServiceTypesAndItemsHandler.getServiceRatiosByServiceIds';
import createDuplicateInvoiceById from '@salesforce/apex/InvoiceHandler.createDuplicateInvoiceById';

 function extractServiceDetails(description) {
    const text = description || '';

    const dateTimeRegex =
        /\s*\bon\s+(\d{1,2}\/\d{1,2}\/\d{4})\s+from\s+(\d{1,2}:\d{2}\s*(?:AM|PM))\s+to\s+(\d{1,2}:\d{2}\s*(?:AM|PM))/i;

    const match = text.match(dateTimeRegex);

    if (!match) {
        return {
            description: text.trim(),
            serviceDate: '-',
            serviceTime: '-'
        };
    }

    return {
        description: text.replace(match[0], '').trim(),
        serviceDate: match[1],
        serviceTime: `${match[2]} - ${match[3]}`
    };
}

export default class TesseractAppsRosterInvoices extends LightningElement {
    @track startDate;
    @track endDate;
    @api orgid;
    @api faclist;
    @api rolelist;
    @api get isEdit() { return false; }
    @api get currentStep() { return ""; }
    @api currentTabSlug() { return ""; }
    @api selectTab(slug) {}
    @api startEdit() {}
    @api setStep(step) {}
    @api openPopup(slug) {}    
    @track servicesfromparent=[];
    @track accList=[];
    @track isPageSizeManuallySet = false;
    @track records = []; //All records available in the data table
    @track columns = []; //columns information available in the data table
    @track totalRecords = 0; //Total no.of records
    @track pageSize; //No.of records to be displayed per page
    @track totalPages; //Total no.of pages
    @track pageNumber = 1; //Pa
    @track error;
    @track disableBool = true;
    @track ParticipantOptions=[];
    @track serviceParticipant='';
    @track participantCheckBox=false;
    @track partcipantServicesMap= new Map();
    @track selectedRecordMap = new Map();
    @track salesEntryList = []; 
    @track invRecords=[];
    @track accountNo;
    @track bsb;
    @track bank;
    @track accountName;
    @track base64string;
    @track jsPDFInitialized = false;
    @track isShowSpinner1 = false;
    @track salesEntry = {
  
    };
    @track bulkServices = [];
    wiredBulkServicesResult;
    wiredBulkServicesResultForXero;
    @track partcipantIdList = [];
    @track currentUrl;
    @track isModalOpen = false;
    @track amountarrey = {
        subTotal: 0,
        taxAmount: 0,
        totalAmount: 0
    };
    @track orgName;
    @track orgLogo;
   @track isInvoiceflag=true;
    @track showProgressBar = false;
    @track progressValue = 0;
    @track searchKey='' ;
    @track isShowSpinner=false;
     
    get bDisableFirst() {
        return this.pageNumber == 1;
    }
    get bDisableLast() {
        return this.pageNumber == this.totalPages;
    }
    @track isPageSizeBulkManuallySet = false;
    @track recordsBulk = []; //All records available in the data table
    @track columnsBulk = []; //columns information available in the data table
    @track totalRecordsBulk = 0; //Total no.of records
    @track pageSizeBulk; //No.of records to be displayed per page
    @track totalPagesBulk; //Total no.of pages
    @track pageNumberBulk = 1;
    @track noDataErrorMessage;
    get bDisableFirstBulk() {
        return this.pageNumberBulk == 1;
    }
    get bDisableLastBulk() {
        return this.pageNumberBulk == this.totalPagesBulk;
    }
    @track ServiceWarningMessage=false;
    @track participantServiceDeleteInfo={};
    @track isModalRelate = true;
    @track statusService='';
    @track serviceStatusOption=[{label:'Pending Invoices',value:'Not Yet Invoiced'},{label:'Invoice Generated',value:'Invoice Generated'}];
    @track noRecordsFlag = true;
    @track noRecordsInvoiceFlag=true;
    @track facilityPreferredName;
    @track participantPreferredName;
    @track oldQuantityValue=0;
    @track pendingInvoices = 0;
    @track generatedInvoices = 0;
    @track overdueInvoices = 0;
    @track totalAmount = 0;
    @track totalAmounttask = true;
    @track overdueInvoicestask = false;
    @track generatedInvoicestask = false;
    @track pendingInvoicestask = false;
    @track generatedflag = false;
    @track pendingflag = false;
    @track totalvalueflag = true;
    @track issuedRecords = [];    // only Issued
    @track cancelledRecords = []; // only Cancelled
    @track issuedPageList = [];      // visible subset for pagination
    @track isPageSizeIssuedManuallySet = false;
    @track issuedPageSize = 10;
    @track issuedPageNumber = 1;
    @track issuedTotal = 0;
    @track issuedTotalPages = 0;
    @track cancelledRecords = [];    // full Cancelled records
    @track cancelledPageList = [];   // visible subset for pagination
    @track isPageSizeCancelledManuallySet = false;
    @track cancelledPageSize = 10;
    @track cancelledPageNumber = 1;
    @track cancelledTotal = 0;
    @track cancelledTotalPages = 0;
    @track shiftWithStaffIds;
    @track isReimbursementModalOpen = false;
    @track selectedRecord;
    @track generateInvoicepopup = false;
    @track tilesflag = false;
    //@track accountingService = 'Tesseract System';  
    @track accountingService;  
    @track accountingServiceflag = false;
    @track createCompanyFlag = false;
    @track createServiceEntityFlag=false;
    @track isFromManageInvoice=false;
    @track createCompanyFacilityId;
    @track selectedEntity = '';

    @track EntityNameOptions = [];
    //@track selectedCardType = 'Customer';
    @track EntityNameValue;
    @track filteredServiceTypeOptions = [];
    @track AddServiceStaffOptions=[];
    @track AddServiceStaffValue;
    @track AddServiceStartDate;
    @track serviceTypeName;
    @track isAddNewService=false;
    @track isEntityDisabled=false;
    @track serviceTypeId;
    @track serviceQuantity;
   
    @track startTime = null;
    @track startTime24 = null;
    @track startTimeDisplay = '';
    @track startTimeSelectedHour = null;
    @track startTimeSelectedMinute = null;
    @track startTimeAMPM = null;
    @track endTime = null;
    @track endTime24 = null;
    @track endTimeDisplay = '';
    @track endTimeSelectedHour = null;
    @track endTimeSelectedMinute = null;
    @track endTimeAMPM = null;
    companyByParticipantMap = {};
    availableFunds=0;
    @track NdisServiceGroupName = false;
    @track ndisflag = false;
    @track otherThanNdis = false;
    @track Miscellaneous = false;
    @track serviceGroupName = [];
    @track paginationVisible = false;
    @track isPageSize3ManuallySet = true;
    resizeObserver;
    @track records3 = [];  
    @track totalRecords3 = 0; 
    @track pageSize3 = 5; 
    @track pageNumber3 = 1;
    @track totalPages3 = 0;
    @track recordsToDisplay3 = []; 
    @track stateValue;
    @track serviceParticipantOptions=[];
    @track isEntityFromAddService=false;
    @track allServiceRows = [];
    @track addServicePaginationVisible= false;
    //@track addServiceVisible = false;
    @track showNoFundsModal=false;
    @track showCreateFundsFlag=false;
    @track participantType;
    @track typeOfService;
    @track individualFlag = false;
    @track companyFlag = false;
    @track xeroResponseforInvoiceStatus = [];
    @track myobResponseforInvoiceStatus = [];
    @track entityServicesMap= new Map();
    @track groupedEntities= [];
    @track refreshTimestamp;
    @track refreshTimestamp1;
    @track orgInvoiceDueDays;
    @track showXeroAccountModal = false;
    @track xeroAccounts = [];
    @track selectedXeroAccountId = null;
    @track currentInvoiceIdForXero = null;
    @track isLoadingAccounts = false;
    @track xeroAccountSearch = '';
    @track selectedInvoiceType = '';
    @track serviceStartDate;
    @track serviceEndDate;

    @track sectionIcons = {
        staffDetails: '\u2B9F', 
        Addressdetails: '\u2B9C',
        EmploymentDetails: '\u2B9C',
        InvoiceDetails: '\u2B9F',
        TaxationDetails: '\u2B9F',
        PreTaxDeduction: '\u2B9C',
        PostTaxDeduction: '\u2B9C',
        EmergencyDetails: '\u2B9F',
        BankDetails: '\u2B9F',
        SuperannuationDetails: '\u2B9F', 
        Leaves: '\u2B9C',
        ApproversDetails: '\u2B9C',
        staffDocumentation: '\u2B9C', 

        staffDetails1: '\u2B9F', 
        Addressdetails1: '\u2B9C',
        EmploymentDetails1: '\u2B9C',
        InvoiceDetails1: '\u2B9F',
        TaxationDetails1: '\u2B9F',
        PreTaxDeduction1: '\u2B9C',
        PostTaxDeduction1: '\u2B9C',
        EmergencyDetails1: '\u2B9F',
        BankDetails1: '\u2B9F',
        SuperannuationDetails1: '\u2B9F', 
        Leaves1: '\u2B9C',
        ApproversDetails1: '\u2B9C',
        staffDocumentation1: '\u2B9C',
    };

    @track sectionFlags = {
        staffDetails: true,
        Addressdetails: false,
        EmploymentDetails: false,
        InvoiceDetails: true,
        TaxationDetails: true,
        PreTaxDeduction: false,
        PostTaxDeduction: false,
        EmergencyDetails: true,
        BankDetails: true,
        SuperannuationDetails: true,
        Leaves: false,
        ApproversDetails: false,
        staffDocumentation: false,

        staffDetails1: true,
        Addressdetails1: false,
        EmploymentDetails1: false,
        InvoiceDetails1: true,
        TaxationDetails1: true,
        PreTaxDeduction1: false,
        PostTaxDeduction1: false,
        EmergencyDetails1: true,
        BankDetails1: true,
        SuperannuationDetails1: true,
        Leaves1: false,
        ApproversDetails1: false,
        staffDocumentation1: false,
    };
        //manendra added for sorting 
    @track tableSortState = {
        pendingServices: {
            field: '',
            direction: 'asc',
            icons: {
                Resource_Name__c: '',
                participantFullName: '',
                Support_Item_Name__c: '',
                serviceEntityName: '',
                ServiceDate: '',
                Qty__c: '',
                reimbursementQty: '',
                reimbursementAmount: '',
                unitprice: '',
                // GST__c: '',
                participantInvoiceAmount: '',
                uistatus: '',
                shiftStatus:''
            }
        },
        totalServices: {
            field: '',
            direction: 'asc',
            icons: {
                Resource_Name__c: '',
                participantFullName: '',
                Support_Item_Name__c: '',
                serviceEntityName: '',
                ServiceDate: '',
                Qty__c: '',
                reimbursementQty: '',
                reimbursementAmount: '',
                unitprice: '',
                //GST__c: '',
                participantInvoiceAmount: '',
                uistatus: '',
                shiftStatus:''
            }
        },
    totalInvoices: {
        field: '',
        direction: 'asc',
        icons: {
            invoiceNo: '',
            fileReference: '',
            invoiceEntityName: '',
            entityLedgerItem: '',
            invoiceDate: '',
            GST__c: '',
            Total_Amount__c: '',
            Status__c: '',
            xeroInvoiceStatus: '',
            invoiceType: ''
        }
    },

    issuedInvoices: {
        field: '',
        direction: 'asc',
        icons: {
            invoiceNo: '',
            fileReference: '',
            invoiceEntityName: '',
            entityLedgerItem: '',
            invoiceDate: '',
            GST__c: '',
            Total_Amount__c: '',
            Status__c: '',
            xeroInvoiceStatus: '',
            invoiceType: ''
        }
    },

    cancelledInvoices: {
        field: '',
        direction: 'asc',
        icons: {
            invoiceNo: '',
            fileReference: '',
            invoiceEntityName: '',
            entityLedgerItem: '',
            invoiceDate: '',
            GST__c: '',
            Total_Amount__c: '',
            Status__c: '',
            xeroInvoiceStatus: '',
            invoiceType: ''
        }
    }

    };

    @track statusOptions = [
        { label: 'Draft', value: 'Draft'},
        { label: 'Issued', value: 'Issued'},
        { label: 'Paid', value: 'Paid' },
        { label: 'Unpaid', value: 'Unpaid' }
    ];
    get isAccounting() {
        return this.accountingService === 'Tesseract System';
    }
    get ndisTableClass() {
        return this.ndisflag
            ? 'ndis-table'
            : 'ndis-table no-ndis';
    }
    get isAdhocInvoice() {
        return this.selectedInvoiceType === 'Ad-hoc';
    }
    //manendra start
    @track servicesPlanType = '';
    @track invoicePlanType = '';
    @track planTypeOptions = [];
    selectedInvoiceIds = [];
    @track invoicePartcipantIdList = [];
    @track entityOptions = [];

@track isRosterCoordinator = false;

    showExportCSV = false;
    connectedCallback() {

        this.loadCurrentUserRole();
        console.log('Invoice connectedCallback called');
         this.refreshTimestamp = Date.now();
          this.refreshTimestamp1 = Date.now();
     //   console.log('org Id '+this.orgid);
        console.log('faclist in manage invoice connectedCallback '+JSON.stringify(this.faclist));
     //   console.log('rolelist '+JSON.stringify(this.rolelist));
     
 
        /*  var today = new Date(new Date().getFullYear(), new Date().getMonth(), 2);
        this.startDate =  today.toISOString().slice(0, 10); // e.g., 2025-04-01
        var last = new Date(new Date().getFullYear(), new Date().getMonth()+1, 1);
        this.endDate = last.toISOString().slice(0, 10);   // e.g., 
       */
        const today = new Date();

        // Start: July 1 of current year
        // const startOfFY = new Date(today.getFullYear(), 6, 1);   // month index 6 = July
        // this.startDate = this.formatDate(startOfFY);

        // // End: June 30 of next year
        // const endOfFY = new Date(today.getFullYear() + 1, 5, 30); // month index 5 = June
        // this.endDate = this.formatDate(endOfFY);

        // console.log('📅 Start Date (FY): ' + this.startDate);
        // console.log('📅 End Date (FY): ' + this.endDate);

        // 🔴 Determine FY start year
        const fyStartYear =
            today.getMonth() >= 6        // July = 6
                ? today.getFullYear()    // On/after July → same year
                : today.getFullYear() - 1; // Before July → previous year

        // Start: July 1
        const startOfFY = new Date(fyStartYear, 6, 1);

        // End: June 30 (next year)
        const endOfFY = new Date(fyStartYear + 1, 5, 30);

        this.startDate = this.formatDate(startOfFY);
        this.endDate = this.formatDate(today);

        console.log('📅 Start Date (FY):', this.startDate);
        console.log('📅 End Date (FY):', this.endDate);


        this.participantPreferredName = localStorage.getItem("defaultParticipantPreferredName") || "Participant";
        this.facilityPreferredName = localStorage.getItem("defaultFacilityPreferredName") || "Facility";
        console.log('this.facilityPreferredName : ', this.facilityPreferredName);
        this.staffPreferredName = localStorage.getItem("defaultStaffPreferredName") || "Staff";
        this.accountingService = localStorage.getItem("orgAccountingServices")
        console.log('this.accountingService in connectedCallback : ',this.accountingService);
        // if (this.accountingService === 'Tesseract System') {
        //     this.addServiceVisible = true;
        // } else  {
        //     this.addServiceVisible = false;
        // }
        console.log('startdate'+this.startDate);
        console.log('enddate'+this.endDate);
        console.log('orgid'+this.orgid);
        this.statusService=['Not Yet Invoiced','Cancelled'];
        this.pageNumber = 1;
        console.log('servicesfromparent '+JSON.stringify(this.servicesfromparent));
        this.handleLinkParticipants();
       // this.accList=[];
       // this.records=[];
        if (this.servicesfromparent) {
            // console.log('data in serviceSupportList:', JSON.stringify(data));
             //this.records = data;
             this.servicePAginationHelper(this.servicesfromparent);
            
         } else if (error) {
             this.records = [];
             this.error = error;
         }
         organizationDetailsForRoster().then(response => {
             console.log('calling response raja', JSON.stringify(response));
             this.bank = response.listofPriceBook.Bank__c;
             this.accountNo = response.listofPriceBook.Account_Number__c;
             this.accountName = response.listofPriceBook.Account_Name__c;
             //this.facilityPreferredName = response.listofPriceBook.Facility_Preferred_Name_Formula__c;
             //this.participantPreferredName = response.listofPriceBook.Participant_Preferred_Name_Formula__c; 
             this.selectedFormat = response.listofPriceBook.Invoice_Format__c;  
             console.log('this.selectedFormat',this.selectedFormat); 
             this.formats = this.formats.map(format => ({
                ...format,
                isDefault: format.id === this.selectedFormat
            }));        
             this.bsb = response.listofPriceBook.BSB__c;
             this.orgName=response.listofPriceBook.Name;
             this.orgLogo= response.bolbdata
             this.accountingService = response.listofPriceBook.Accounting_Services__c;
             this.orgInvoiceDueDays = response.listofPriceBook.Invoice_Due__c;
             console.log('this.accountingService >>>>>>>', this.accountingService);
             console.log('this.orgInvoiceDueDays >>>>>>>', this.orgInvoiceDueDays);
             if (this.accountingService === 'Xero') {
                this.accountingServiceflag = true;

                console.log('this.accountingService in connectedCallback >>>>> : ',
                    this.accountingService
                );

                processInoviceStatus()
                    .then(result => {

                        console.log('📦 Raw Apex Result:', result);

                        if (!result) {
                            console.warn('⚠️ Empty response from Apex');
                            return;
                        }

                        try {

                            const parsed = JSON.parse(result);

                            console.log(
                                '✅ Xero Apex Response (Formatted):',
                                JSON.stringify(parsed, null, 2)
                            );

                            this.xeroResponseforInvoiceStatus = parsed;

                        } catch (e) {

                            console.error('❌ Response is not valid JSON:', result);
                        }
                    })
                    .catch(error => {

                        console.error('❌ Xero Apex Error:', error);

                    });
            }
            if (this.accountingService === 'MYOB') {

                const urlParams = new URLSearchParams(window.location.search);
                    const code = urlParams.get('code');
                    this.businessId = urlParams.get('businessId');

                    // ✅ Debug logs
                    console.log('🔹 Full URL:', window.location.href);
                    console.log('🔹 Query String:', window.location.search);
                    console.log('🔹 Parsed Params:', urlParams.toString());

                    console.log('🔹 OAuth Code:', code);
                    console.log('🔹 Business ID:', this.businessId);

                    // Optional — log origin & path (very useful for OAuth debugging)
                    console.log('🔹 Origin:', window.location.origin);
                    console.log('🔹 Path:', window.location.pathname);

                    if (!this.businessId) {
                        console.log('❌ businessId is NULL at initial load');
                    } else {
                        console.log('✅ businessId:', this.businessId);
                    }

                    console.log('🔹 businessId:', this.businessId);
                    console.log('🔹 [Step 1.1] URL params parsed:', urlParams.toString());
                    console.log('🔹 [Step 1.2] Code from URL:', code);
                    console.log('🔹 [Step 1.3] window.location.origin:', window.location.origin);
                    console.log('🔹 [Step 1.4] window.location.href:', window.location.href);

                // ---------------------------------------------------
                // ⭐ Run MYOB exchange when redirect code detected
                // ---------------------------------------------------
                if (code) {
                        console.log('🔵 Running token exchange flow for MYOB...');
                        console.log('🔹Code from URL setTimeout:', code);
                        this.exchangeCodeAndCloseTab(code);
                }

                setTimeout(() => {
                    const savedToken = sessionStorage.getItem('myobAccessToken');
                    const savedCompanyFileUri = sessionStorage.getItem('companyFileUri');
                    const savedRefresh = sessionStorage.getItem("myobRefreshToken");

                    console.log("📦 Retrieved MYOB Token:", savedToken);
                    console.log("📦 Retrieved MYOB Refresh:", savedRefresh);
                    console.log("📦 Retrieved MYOB Company File URI:", savedCompanyFileUri);

                    // 3a — Validate Token + CompanyFileUri
                    if (!savedToken || !savedCompanyFileUri ||
                        savedToken === 'undefined' || savedCompanyFileUri === 'undefined') {

                        console.log("🔵 Missing MYOB token or companyFileUri — calling loadAuthLink()");
                        this.loadAuthLink();
                        this.showProgressBar = false;
                        return;
                    }

                    // ✅ ELSE → Fetch MYOB Invoices
                    console.log("✅ Token & CompanyFileUri present — fetching invoices...");

                    this.getMYOBInvoices(savedToken, savedRefresh, savedCompanyFileUri);
                }, 3000);
            }
             /* this.desc = response.li=tofPriceBook.Description__c; */
            console.log('this.accountingService in organizationDetails : ',this.accountingService);
       this.cacheBuster = this.cacheBuster + 1;
         });
        // if (this.accountingService === 'Tesseract System') {
        //     refreshApex(this.wiredBulkServicesResult);
        // } else if (this.accountingService === 'Xero') {
        //      refreshApex(this.wiredBulkServicesResultForXero);
        // }
        // refreshApex(this.wiredResult);
        refreshApex(this.wiredBulkServicesResult);
        getPlanTypeOptions()
    .then(result => {
        this.planTypeOptions = [{ label: 'All', value: '' }];

        result.forEach(item => {
            this.planTypeOptions.push({
                label: item,
                value: item
            });
        });
    })
    .catch(error => {
        console.error('Error fetching Plan Types', error);
    });
    }


async loadCurrentUserRole() {
    try {
        const result = await getCurrentLoggedUserInfo();

        console.log('Current Logged User Info:', JSON.stringify(result));

        const userType = result?.User_Type__c;

        this.isRosterCoordinator =
            typeof userType === 'string' &&
            userType.trim().toLowerCase() === 'roster coordinator';

        console.log('Logged User Type:', userType);
        console.log('Is Roster Coordinator:', this.isRosterCoordinator);

    } catch (error) {
        console.error('Error fetching logged user type:', error);
        this.isRosterCoordinator = false;
    }
}

    async getMYOBInvoices(token, refreshToken, companyFileUri) {

        try {
            console.log('🚀 Fetching MYOB Invoices...');

            const response = await getMyobInvoicesfromMYOB({
                accessToken: token,
                refreshToken: refreshToken,
                companyFileUri: companyFileUri,
            });

            console.log('📥 Raw Apex Response:', response);

            // ✅ Parse JSON (because Apex returns String)
            const parsed = JSON.parse(response);

            console.log('📄 Parsed Response:', parsed);

            // ---------------------------------------
            // 🔹 Extract values
            // ---------------------------------------

            const invoices = parsed.invoices?.Items || [];
            const newAccessToken = parsed.access_token;
            const newRefreshToken = parsed.refresh_token;

            console.log('📄 Invoices:', invoices);
            console.log('🔑 New Access Token:', newAccessToken);
            console.log('🔁 New Refresh Token:', newRefreshToken);

            // ---------------------------------------
            // 🔹 Store updated tokens
            // ---------------------------------------

            if (newAccessToken) {
                sessionStorage.setItem('myobAccessToken', newAccessToken);
            }

            if (newRefreshToken) {
                sessionStorage.setItem('myobRefreshToken', newRefreshToken);
            }

            // ---------------------------------------
            // 🔹 Store invoices in UI
            // ---------------------------------------

            this.myobResponseforInvoiceStatus = invoices;
            console.log(
                'this.myobResponseforInvoiceStatus >>>>>\n',
                JSON.stringify(this.myobResponseforInvoiceStatus, null, 2)
            );

            // Optional
            if (!invoices.length) {
                console.warn('⚠️ No invoices found');
            }

        } catch (error) {
            console.error('❌ Error fetching MYOB invoices:', error);

            this.showToast?.(
                'Error',
                'Failed to fetch MYOB invoices',
                'error'
            );
        }
    }

    handlePlanTypeChange(event) {
        this.servicesPlanType  = event.detail.value;
        refreshApex(this.wiredResult);
    }
    handleInvoicePlanTypeChange(event){
        this.bulkServices = [];
        this.invoicePlanType = event.target.value;
         console.log('Invoice Plan Type Selected:', this.invoicePlanType);
        refreshApex(this.wiredBulkServicesResult);
    }
  //manendra end

    formatDate(date) {
        const year = date.getFullYear();
        const month = ('0' + (date.getMonth() + 1)).slice(-2);
        const day = ('0' + date.getDate()).slice(-2);
        return `${year}-${month}-${day}`;
    }


    @track data = [];

    wiredResult;
    debounceTimeout;
 
    cacheBuster = 0;

    constructor() {
        super();
        this.cacheBuster = Math.floor(Math.random() * 100000000); 
    }

    @wire(serviceSupportList, { 
        clientIds: '$partcipantIdList', 
        startDateStr: '$startDate', 
        endDateStr: '$endDate', 
        orgid: '$orgid',
        name: '$searchKey',
        status: '$statusService' ,
        accountingService: '$accountingService',
        cacheBuster: '$cacheBuster',
        planType: '$servicesPlanType',//manendra add plan type
        refreshKey: "$refreshTimestamp" 
    })
    wiredServiceList(result) {
       
        /* this.isShowSpinner = true; */
        this.wiredResult = result;
        console.log( 'serviceSupportList result >>>>', JSON.stringify(result, null, 2));

        if (!result.data && !result.error) {
            this.isShowSpinner = false;
            return;
        }
        if (result.error) {
            console.error('❌ Wire error:', result.error);
            this.isShowSpinner = false;
            return;
        }
        console.log('this.accountingService in the serviceSupportList >>>>>>', this.accountingService );

        if (result.data) {
            const serviceData = result.data;
            // ✅ No records at all → clear immediately
            if (!serviceData || serviceData.length === 0) {
                this.records = [];
                this.accList = [];
                this.totalRecords = 0;
                this.pendingInvoices = 0;
                this.noRecordsFlag = true;
                this.servicesfromparent = [];
                this.isShowSpinner = false;
                return;
            }
            let entityPromise;

            if (this.accountingService === 'Tesseract System') {

                entityPromise = this.loadEntityProfiles();

            } else if (
                this.accountingService === 'Xero' ||
                this.accountingService === 'MYOB'
            ) {

                entityPromise = this.loadXeroEntities();

            } else {

                entityPromise = Promise.resolve();
            }
            entityPromise
            .then(() => {

                console.log(
                    '✅ ENTITY OPTIONS READY:',
                    JSON.stringify(this.entityOptions)
                );

                console.log(
                    '✅ ENTITY OPTIONS COUNT:',
                    this.entityOptions?.length
                );
            const participantIdsValues = [
                ...new Set(serviceData.map(r => r.Client__c))
            ];

            getParticipantFacilityMap({ participantIds: participantIdsValues })
                .then(participantFacilityMap => {
                    let participantFilteredData = serviceData.filter(rec => {
                        const facilities = participantFacilityMap[rec.Client__c] || [];
                        // ✅ faclist can be string OR array
                        return facilities.some(facId =>
                            Array.isArray(this.faclist)
                                ? this.faclist.includes(facId)
                                : this.faclist === facId
                        );
                    });
                    let filterData = participantFilteredData.filter(rec => {
                        // const shiftFacility =
                        //     rec.ShiftwithStaff__r?.Shift_Facility__c ||
                        //     rec.ShiftwithStaff__r?.Add_Shift__r?.Facility__c;

                        // return Array.isArray(this.faclist)
                        //     ? this.faclist.includes(shiftFacility)
                        //     : this.faclist === shiftFacility;
                         if (rec.ShiftwithStaff__r) {

                            const shiftFacility =
                                rec.ShiftwithStaff__r?.Shift_Facility__c ||
                                rec.ShiftwithStaff__r?.Add_Shift__r?.Facility__c;

                            return Array.isArray(this.faclist)
                                ? this.faclist.includes(shiftFacility)
                                : this.faclist === shiftFacility;
                        }
                        return true;
                    });
                    // ✅ Facility filter returned nothing
                    if (filterData.length === 0) {
                        this.records = [];
                        this.accList = [];
                        this.totalRecords = 0;
                        this.pendingInvoices = 0;
                        this.noRecordsFlag = true;
                        this.servicesfromparent = [];
                        this.isShowSpinner = false;
                        return;
                    }
                    //this.servicesfromparent = filterData;
                    // const fundTrackerIds = [
                    //     ...new Set(
                    //         filterData
                    //             .map(rec => rec.Funds_Tracker__c)
                    //             .filter(id => id)
                    //     )
                    // ];
                    // const supportCatalogueIds = [
                    //     ...new Set(
                    //         filterData
                    //             .map(rec => rec.Service_Type__c)
                    //             .filter(id => id)
                    //     )
                    // ];
                    // console.log('fundTrackerIds => ', JSON.stringify(fundTrackerIds));
                    // console.log('supportCatalogueIds => ', JSON.stringify(supportCatalogueIds));

                    // getServiceFundTrackerEntities({
                    //     fundTrackerIds: fundTrackerIds,
                    //     supportCatalogueIds: supportCatalogueIds,
                    //     facilityId: this.faclist
                    // })
                    // .then(junctionRecords => {
                    //     console.log('junctionRecords => ', JSON.stringify(junctionRecords));
                    //     const junctionMap = {};

                    //     junctionRecords.forEach(rec => {
                    //         const key = rec.Funds_Tracker__c + '_' + rec.NDIS_Support_Catalogue__c;
                    //         junctionMap[key] = rec;
                    //         console.log('Junction Key => ', key, rec.Entity_Profile__c, rec.Xero_Entity__c);
                    //     });

                    //     this.servicesfromparent = filterData.map(service => {
                    //         const key = service.Funds_Tracker__c + '_' + service.Service_Type__c;
                    //         const junctionRec = junctionMap[key];
                    //         console.log('Service Key => ', key, junctionRec);

                    //         let entityId = '';
                    //         let serviceEntityName  = 'N/A';
                    //         if (this.accountingService === 'Tesseract System') {
                    //             entityId = junctionRec?.Entity_Profile__c || '';
                    //             serviceEntityName = junctionRec?.Entity_Profile__r?.Name__c
                    //                 ? junctionRec.Entity_Profile__r.Name__c
                    //                 : `${junctionRec?.Entity_Profile__r?.First_Name__c || ''} ${junctionRec?.Entity_Profile__r?.Last_Name__c || ''}`.trim() ||
                    //                    'N/A';
                    //         } else if ( this.accountingService === 'Xero' || this.accountingService === 'MYOB' )  {
                    //             this.accountingServiceflag = true;
                    //             entityId = junctionRec?.Xero_Entity__c ||'';
                    //             //serviceEntityName  = junctionRec?.Xero_Entity__r?.Name || '';
                    //             serviceEntityName =  `${junctionRec?.Xero_Entity__r?.First_Name__c || ''} ${junctionRec?.Xero_Entity__r?.Last_Name__c || ''}`.trim() || 'N/A';
                    //         }
                    //         console.log(
                    //             'Mapped Entity => ',
                    //             {
                    //                 serviceId: service.Id,
                    //                 fundTracker: service.Funds_Tracker__c,
                    //                 serviceType: service.Service_Type__c,
                    //                 junctionId: junctionRec?.Id,
                    //                 entityId: entityId,
                    //                 serviceEntityName : serviceEntityName 
                    //             }
                    //         );

                    //         return {
                    //             ...service,
                    //             entityProfileId: entityId,
                    //             serviceEntityName: serviceEntityName,
                    //             xeroContactId: junctionRec?.Xero_Entity__r?.Xero_Contact_Id__c || null
                    //         };
                    //     });
                    //     console.log('Final servicesfromparent => ', JSON.stringify(this.servicesfromparent));
                    //     this.shiftWithStaffIds = this.servicesfromparent
                    //         .filter(rec => rec.ShiftwithStaff__c)
                    //         .map(rec => rec.ShiftwithStaff__c);
                    //     this.fetchShiftStaffDetails();
                    // })
                    // .catch(error => {
                    //     console.error( 'getServiceFundTrackerEntities error => ', error );
                    //     this.shiftWithStaffIds = filterData
                    //         .filter(rec => rec.ShiftwithStaff__c)
                    //         .map(rec => rec.ShiftwithStaff__c);
                    //     this.fetchShiftStaffDetails();
                    // });
                    this.servicesfromparent = filterData.map(service => {

                        let entityId = '';
                        let serviceEntityName = 'N/A';
                        let xeroContactId = null;

                        if (this.accountingService === 'Tesseract System') {
                            this.accountingServiceflag = false;
                            entityId =service.Entity_Profile__c || '';
                            serviceEntityName =
                                service.Entity_Profile__r?.Name__c
                                ? service.Entity_Profile__r.Name__c
                                : `${service.Entity_Profile__r?.First_Name__c || ''} ${service.Entity_Profile__r?.Last_Name__c || ''}`.trim() || 'N/A';

                        }
                        else if (
                            this.accountingService === 'Xero' ||
                            this.accountingService === 'MYOB'
                        ) {

                            this.accountingServiceflag = true;
                            entityId =service.Xero_Entity__c || '';
                            serviceEntityName = `${service.Xero_Entity__r?.First_Name__c || ''} ${service.Xero_Entity__r?.Last_Name__c || ''}`.trim() || 'N/A';
                            xeroContactId = service.Xero_Entity__r?.Xero_Contact_Id__c || null;
                        }
                        let entityExists = true;

                        if (this.accountingService === 'Tesseract System') {
                            entityExists = this.entityOptions?.some(
                                option => String(option.value) === String(entityId)
                            ) || false;
                        }

                        return {

                            ...service,
                             // entityProfileId: entityId,
                            // serviceEntityName: serviceEntityName,
                            // xeroContactId: xeroContactId
                            entityProfileId: entityExists ? entityId : '',
                            xeroContactId: entityExists ? xeroContactId : null,
                            serviceEntityName: entityExists ? serviceEntityName : '',
                            isEntitySaving: this.entitySavingId === service.Id

                        };

                    });
                    console.log('Final servicesfromparent => ', JSON.stringify(this.servicesfromparent));
                    this.shiftWithStaffIds = this.servicesfromparent
                        .filter(rec => rec.ShiftwithStaff__c)
                        .map(rec => rec.ShiftwithStaff__c);
                    this.fetchShiftStaffDetails();
                        
                })
                .catch(error => {
                    console.error('❌ getParticipantFacilityMap error:', error);
                    this.records = [];
                    this.accList = [];
                    this.totalRecords = 0;
                    this.pendingInvoices = 0;
                    this.noRecordsFlag = true;
                    this.servicesfromparent = [];
                    this.isShowSpinner = false;
                });
            })
            .catch(error => {

                console.error(
                    '❌ Error loading entity options:',
                    error
                );

                this.entityOptions = [];

                // If entity loading fails, you can still continue
                // with your existing service processing.
            });
        }
    }
    fetchShiftStaffDetails() {
        console.log('🔹 Starting fetchShiftStaffDetails...');

        getShiftStaffDetails({ shiftStaffIds: this.shiftWithStaffIds })
            .then(apexResult => {
                console.log('✅ Apex data received:', JSON.stringify(apexResult));

                // 🔹 Create a map: ShiftwithStaff__c → [Apex records]
                const shiftMap = {};
                apexResult.forEach((shift, index) => {
                    console.log(`🔹 Apex record ${index + 1}: Id=${shift.Id}, ShiftwithStaff__c=${shift.ShiftwithStaff__c}`);

                    if (!shiftMap[shift.ShiftwithStaff__c]) {
                        shiftMap[shift.ShiftwithStaff__c] = [];
                    }
                    shiftMap[shift.ShiftwithStaff__c].push(shift);
                });
                console.log('🔹 Shift Map (grouped):', JSON.stringify(shiftMap));

                // 🔹 Tag wire records with *list* of Apex records
                const taggedServiceList = this.servicesfromparent.map((wireRec, idx) => {
                    console.log(`🔹 Wire record ${idx + 1}: Id=${wireRec.Id}, ShiftwithStaff__c=${wireRec.ShiftwithStaff__c}`);

                    const mappedShifts = shiftMap[wireRec.ShiftwithStaff__c] || [];
                    if (mappedShifts.length > 0) {
                        console.log(`   ✅ Found ${mappedShifts.length} matching Apex records`);
                    } else {
                        console.log('   ⚠️ No matching Apex records found for this wire record');
                    }
                    return {
                        ...wireRec,
                        shiftStaffRecords: mappedShifts   // ⬅️ notice plural
                    };
                });
                console.log('🔹 Tagged Service List (with arrays):', JSON.stringify(taggedServiceList));

                // 🔹 Optional: warn if no match found
                this.servicesfromparent.forEach((wireRec, idx) => {
                    if (!shiftMap[wireRec.ShiftwithStaff__c]) {
                        console.warn(`⚠️ Wire record ${wireRec.Id} has ShiftwithStaff__c=${wireRec.ShiftwithStaff__c} but no matching Apex records`);
                    }
                });
                // 🔹 Send enriched list for pagination/display
                this.servicePAginationHelper(taggedServiceList);
                this.isShowSpinner = false;
                console.log('🔹 fetchShiftStaffDetails finished.');
            })
            .catch(error => {
                console.error('❌ Error fetching shift staff details:', error);
                this.isShowSpinner = false;
            });
    }

    @wire(getBulkServicesHandler, { PartcipantIdList: '$invoicePartcipantIdList', sDate: '$startDate', eDate: '$endDate', orgid: '$orgid', name:'$searchKey', planType:'$invoicePlanType',  refreshKey: "$refreshTimestamp1"  })
    async  wiredBulkServices(result) {
        this.wiredBulkServicesResult = result;
        this.isShowSpinner1 = true;
        /* await this.delay(4000);
        await this.delay(2000); */
        console.log('📌 Current searchKey in  getBulkServicesHandler:', this.searchKey);
        // Wait until Xero data exists
        console.log('this.myobResponseforInvoiceStatus >>>>> iN wIRE',JSON.stringify(this.myobResponseforInvoiceStatus, null, 2));
        if (this.xeroResponseforInvoiceStatus) {
            console.log('⏳ Waiting 2 seconds before processing Xero response...');
            try {
                const data =
                    typeof this.xeroResponseforInvoiceStatus === 'string'
                        ? JSON.parse(this.xeroResponseforInvoiceStatus)
                        : this.xeroResponseforInvoiceStatus;

                console.log( '✅ Xero Apex Response in getBulkServicesHandler:',  JSON.stringify(data, null, 2));
            } catch (e) {
                console.error('❌ Invalid JSON:', this.xeroResponseforInvoiceStatus);
            }
        } else {
            console.warn('⚠️ Xero response not available yet');
        }
        if (this.myobResponseforInvoiceStatus) {
            try {
                const data =
                    typeof this.myobResponseforInvoiceStatus === 'string'
                        ? JSON.parse(this.myobResponseforInvoiceStatus)
                        : this.myobResponseforInvoiceStatus;

                console.log( '✅ MYOB Apex Response:',JSON.stringify(data, null, 2));
            } catch (e) {
                console.error('❌ Invalid MYOB JSON:', this.myobResponseforInvoiceStatus);
            }
        } else {
            console.warn('⚠️ MYOB response not available yet');
        }
        console.log('this.accountingService in getBulkServicesHandler : ',this.accountingService);
        
        if (result.data) {
            console.log('📌 Raw result.data  wiredBulkServices >>>', JSON.parse(JSON.stringify(result.data)));
            const serviceData = result.data;
            if (serviceData.length > 0) {
                // const adhocRecords = serviceData.filter(
                //     rec => rec.Is_Create_Manage_Invoice__c === true && !rec.Participant__c
                // );

                // const normalRecords = serviceData.filter(
                //     rec => !(rec.Is_Create_Manage_Invoice__c === true && !rec.Participant__c)
                // );

                // console.log('adhocRecords >>>', JSON.parse(JSON.stringify(adhocRecords)));
                // console.log('normalRecords count >>>', normalRecords.length);
                // const participantIdsValues = [
                // //   ...new Set(serviceData.map(r => r.Participant__c))
                // ...new Set(normalRecords.map(r => r.Participant__c))
                // ]; 
                const participantIdsValues = [
                    ...new Set(
                        serviceData
                            .filter(r => !(r.Is_Create_Manage_Invoice__c === true && !r.Participant__c))
                            .map(r => r.Participant__c)
                    )
                ];

                console.log('participantIds in bulk service ==>' +JSON.stringify(participantIdsValues));
                // if(participantIdsValues.length>0){
                //     getParticipantFacilityMap({participantIds: participantIdsValues}).then(participantFacilityMap=>{
                const participantLookupPromise = participantIdsValues.length > 0
                    ? getParticipantFacilityMap({ participantIds: participantIdsValues })
                    : Promise.resolve({});

                participantLookupPromise.then(participantFacilityMap => {
                    console.log('participantFacilityMap in bulk service ==>' +JSON.stringify(participantFacilityMap));
                    // let filterData = serviceData.filter(rec => {
                    //     const participantId = rec.Participant__c;
                    //     const facilities = participantFacilityMap[participantId] || [];
                    //     return facilities.some(facId => this.faclist.includes(facId));;
                    // });
                    // const filteredNormal = normalRecords.filter(rec => {
                    //     const participantId = rec.Participant__c;
                    //     const facilities = participantFacilityMap[participantId] || [];
                    //     return facilities.some(facId => this.faclist.includes(facId));
                    // });

                    // >>> NEW: filter Adhoc records directly by their own Facility__c field
                    // const filteredAdhoc = adhocRecords.filter(rec => {
                    //     return rec.Facility__c && this.faclist.includes(rec.Facility__c);
                    // });

                    // console.log('✅ After Facility Filter (normal) >>>', JSON.parse(JSON.stringify(filteredNormal)));
                    // console.log('✅ After Facility Filter (adhoc) >>>', JSON.parse(JSON.stringify(filteredAdhoc)));

                    //const filterData = [...filteredNormal, ...filteredAdhoc];
                    const filterData = serviceData.filter(rec => {
                        const isAdhoc = rec.Is_Create_Manage_Invoice__c === true && !rec.Participant__c;

                        if (isAdhoc) {
                            return rec.Facility__c && this.faclist.includes(rec.Facility__c);
                        } else {
                            const participantId = rec.Participant__c;
                            const facilities = participantFacilityMap[participantId] || [];
                            return facilities.some(facId => this.faclist.includes(facId));
                        }
                    });
                            
                    console.log('✅ After Facility Filter >>>', JSON.parse(JSON.stringify(filterData)));
                    console.log('this.accountingService in wiredBulkServices : ',this.accountingService);
                    // 🔹 Map records
                    let mappedRecords = filterData.map(invoice => {
                        console.log('🧾 Processing Invoice >>>', JSON.parse(JSON.stringify(invoice)));
                        console.log(
                            'DEBUG XERO INVOICE =>',
                            'Id=', invoice.Id,
                            'Name=', invoice.Name,
                            'Invoice_No__c=', invoice.Invoice_No__c,
                            'Is_Service_Invoice__c=', invoice.Is_Service_Invoice__c,
                            'Is_Sill_Invoice__c=', invoice.Is_Sill_Invoice__c
                        );
                        let fileReference = '';
                        let invoiceNo = '';
                        let invoiceType = '';
                        let entityName = 'N/A';
                        let xeroInvoiceId = null;
                        let addToXeroClass = '';
                        let addToXeroTitle = '';
                        let entityLedgerItem = '';
                        let xeroInvoiceStatus = '';
                        let xeroContactId = '';

                        if (invoice.Is_Service_Invoice__c) {
                            //invoiceNo = invoice.Name;
                            if(this.accountingService==='Xero'){
                                invoiceNo = invoice.Invoice_No__c; 
                            } else{
                                invoiceNo = invoice.Name;
                            }
                            invoiceType = 'Service';
                        } else if (invoice.Is_Create_Manage_Invoice__c) { // >>> NEW - checked first, before the Service/SIL checks
                            if (this.accountingService === 'Xero') {
                                invoiceNo = invoice.Invoice_No__c;
                            } else {
                                invoiceNo = invoice.Name;
                            }
                            invoiceType = 'Ad-hoc';
                        } 
                        else if (invoice.Is_Sill_Invoice__c) {
                            invoiceNo = invoice.Invoice_No__c; 
                                invoiceType = 'SIL';
                        }
                        else if (invoice.Invoice_No__c) {
                            // Xero invoices — neither flag set
                           // invoiceNo = invoice.Name;
                            if(this.accountingService==='Xero'){
                                invoiceNo = invoice.Invoice_No__c; 
                            } else{
                                invoiceNo = invoice.Name;
                            }
                            invoiceType = 'Service';
                        }
                        if (invoice.Participant__r) {
                            //fileReference = invoice.Participant__r.Name__c ? invoice.Participant__r.Name__c : '';
                            fileReference = invoice.Participant__r && invoice.Participant__r.Name__c
                                            ? invoice.Participant__r.Name__c
                                            : '';
                            console.log('👤 Participant Name:', fileReference);
                            console.log(
                                'Participant data:',
                                JSON.stringify(invoice.Participant__r)
                                );

                        }
                        if (this.accountingService === 'Tesseract System') {
                            if (invoice.Accounting_Journal_Entry__r && invoice.Accounting_Journal_Entry__r.length > 0) {
                                const journalEntry = invoice.Accounting_Journal_Entry__r[0];
                                // entityName = journalEntry.Entity_Profile_Name__c ? journalEntry.Entity_Profile_Name__c : 'N/A';
                                    entityName =journalEntry && journalEntry.Entity_Profile_Name__c
                                        ? journalEntry.Entity_Profile_Name__c
                                        : 'N/A';
                                // entityLedgerItem=journalEntry.Accounting_Ledger_Items__r.Name ? journalEntry.Accounting_Ledger_Items__r.Name : 'N/A';
                                entityLedgerItem = journalEntry.Accounting_Ledger_Items__r
                                        ? journalEntry.Accounting_Ledger_Items__r.Name
                                        : 'N/A';
                                console.log('📒 Journal Entry Found:', JSON.parse(JSON.stringify(journalEntry)));
                                console.log('🏷️ Entity Name:', entityName);
                                    console.log('🏷️ entityLedgerItem :', entityLedgerItem);
                            }

                        } 
                        else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                            // ENTITY NAME
                            const entity = invoice.Xero_Entity__r;
                            entityName = entity
                                ? `${entity.First_Name__c || ''} ${entity.Last_Name__c || ''}`.trim()
                                : 'N/A';
                            xeroContactId = entity?.Xero_Contact_Id__c || '';
                            console.log('🆔 Xero Contact Id:', xeroContactId);
                            console.log('🏷️ Entity Name in Xero/MYOB:', entityName);
                             invoiceType =invoice.IS_SIL_Invoice__c ==true ?'SIL' :invoice.Is_Service_Invoice__c ==true  ?'Service' :'N/A' ;

                            // INVOICE ID
                            xeroInvoiceId = invoice.Xero_Innvoice_Id__c || null;

                            // NEW: COMMON STATUS LOOKUP (XERO + MYOB)
                            let invoiceStatus = '';
                            if (xeroInvoiceId) {
                                try {
                                    let responseData = null;
                                    // =======================================
                                    // 🔵 XERO
                                    // =======================================
                                    if (this.accountingService === 'Xero' && this.xeroResponseforInvoiceStatus) {
                                        responseData =
                                            typeof this.xeroResponseforInvoiceStatus === 'string'
                                                ? JSON.parse(this.xeroResponseforInvoiceStatus)
                                                : this.xeroResponseforInvoiceStatus;
                                        const invoices = responseData?.Invoices || [];
                                        const matched = invoices.find(
                                            inv => inv.InvoiceID === xeroInvoiceId
                                        );
                                        if (matched) {
                                            invoiceStatus = matched.Status;
                                        } else {
                                            console.warn(`⚠️ Xero Invoice not found: ${xeroInvoiceId}`);
                                        }
                                    }
                                    // =======================================
                                    // 🟣 MYOB
                                    // =======================================
                                    if (this.accountingService === 'MYOB' && this.myobResponseforInvoiceStatus) {
                                        responseData =
                                            typeof this.myobResponseforInvoiceStatus === 'string'
                                                ? JSON.parse(this.myobResponseforInvoiceStatus)
                                                : this.myobResponseforInvoiceStatus;

                                        let invoices = [];
                                        // ✅ HANDLE BOTH STRUCTURES
                                        if (Array.isArray(responseData)) {
                                            invoices = responseData;
                                        } else if (responseData?.invoices?.Items) {
                                            invoices = responseData.invoices.Items;
                                        }
                                        console.log('📦 MYOB Invoices Count:', invoices.length);
                                        const matched = invoices.find(
                                            inv => inv.UID === xeroInvoiceId
                                        );
                                        if (matched) {
                                            invoiceStatus = matched.Status;
                                            console.log('✅ MATCH FOUND:', matched);
                                        } else {
                                            console.warn(`⚠️ MYOB Invoice not found: ${xeroInvoiceId}`);
                                        }
                                    }
                                } catch (e) {
                                    console.error('❌ Failed to parse accounting response:', e);
                                }
                            }
                            // ASSIGN FINAL STATUS
                            xeroInvoiceStatus = invoiceStatus;

                            // BUTTON LOGIC (UNCHANGED)
                            if (xeroInvoiceId) {
                                addToXeroClass = 'disabled-xero';
                                if (this.accountingService === 'Xero') {
                                    addToXeroTitle = 'Already added to Xero';
                                }
                                if (this.accountingService === 'MYOB') {
                                    addToXeroTitle = 'Already added to MYOB';
                                    console.log('addToXeroTitle :', addToXeroTitle);
                                }

                            } else {
                                addToXeroClass = '';
                                if (this.accountingService === 'Xero') {
                                    addToXeroTitle = 'Send to Xero';
                                }
                                if (this.accountingService === 'MYOB') {
                                    addToXeroTitle = 'Send to MYOB';
                                    console.log('addToXeroTitle 11 :', addToXeroTitle);
                                }
                            }

                            // FINAL DEBUG LOG

                            console.log(
                                `Invoice ${invoice.Id}: ` +
                                `InvoiceId=${xeroInvoiceId}, ` +
                                `Status=${xeroInvoiceStatus}, ` +
                                `Class=${addToXeroClass}, ` +
                                `Title=${addToXeroTitle}`
                            );
                        }
                        console.log('🏷️ Entity Name :', entityName);
                       // const existing = this.recordsBulk.find(r => r.Id === invoice.Id);
                        let mapped = {
                            Id: invoice.Id,
                            Name: invoice.Name,
                            Status__c: invoice.Status__c,
                            GST__c: invoice.GST__c,
                            Total_Amount__c: parseFloat(invoice.Total_Amount__c).toFixed(2),
                            fileReference: fileReference || 'N/A',
                            invoiceNo: invoiceNo || '',
                            invoiceType:invoiceType || '',
                            invoiceNumber: invoice.Invoice_Number__c || '',
                            //amazonUrl: invoice.SIL_PDF_Url__c,
                            amazonUrl : invoice?.Amazon_URL__c?.trim() || invoice?.SIL_PDF_Url__c?.trim() || '',
                            invoiceDate: invoice.Invoice_Date__c
                                ? new Date(invoice.Invoice_Date__c).toLocaleDateString('en-GB')
                                : '',
                            invoiceEntityName: entityName || '',
                            //isChecked: existing ? existing.isChecked : false,
                            xeroContactId: xeroContactId || '',
                            entityLedgerItem:entityLedgerItem ||'Sales Income #1',
                            isCancelled: invoice.Status__c === 'Cancelled',
                            emailCount: invoice.Email_Count__c || '', 

                            showAddToXero:
                                invoice.Status__c === 'Cancelled' || this.accountingService !== 'Xero' || this.accountingService !== 'MYOB',

                            xeroInvoiceId: xeroInvoiceId || null,
                            xeroInvoiceStatus: xeroInvoiceStatus || '',
                            addToXeroClass: addToXeroClass || '',
                            isXeroInvoiceMissing: !xeroInvoiceId,

                            addToXeroTitle: addToXeroTitle,
                            // addToXeroTitle:
                            //     this.accountingService === 'Xero' || this.accountingService === 'MYOB'
                            //         ? `Already added to ${this.accountingService}`
                            //         : 'Send to Accounting System',
                        };

                        console.log('✅ Mapped Invoice:', mapped);
                            return mapped;
                        });
              
                    this.recordsBulk = mappedRecords;
                    console.log( '📦 All Mapped Records >>>', JSON.parse(JSON.stringify(this.recordsBulk)));

                    //this.issuedRecords = mappedRecords.filter(rec => rec.Status__c === 'Issued');
                    this.issuedRecords = mappedRecords.filter(
                        rec =>
                            rec.Status__c === 'Issued' ||
                            rec.Status__c === 'Paid' ||
                            rec.Status__c === 'Unpaid' 
                            //rec.Status__c === 'Draft'  
                            
                    );
                   
                    this.cancelledRecords = mappedRecords.filter(rec => rec.Status__c === 'Cancelled');
                    console.log('🟩 Issued Records >>>', this.issuedRecords);
                    console.log('🟥 Cancelled Records >>>', this.cancelledRecords);

                    // -------------------------------
                    // Bulk pagination
                    // -------------------------------
                    this.totalRecordsBulk = this.recordsBulk.length;
                    this.noRecordsInvoiceFlag = this.recordsBulk.length > 0 ? false : true;
                    this.pageSizeBulk = this.isPageSizeBulkManuallySet ? this.pageSizeBulk : (this.totalvalueflag ? 5 : 10);
                   // this.pageNumberBulk = 1;
                    this.totalAmount = this.recordsBulk.reduce((sum, rec) => sum + parseFloat(rec.Total_Amount__c), 0).toFixed(2);

                    console.log('📊 Bulk Pagination Init >>>', {
                        totalRecordsBulk: this.totalRecordsBulk,
                        pageSizeBulk: this.pageSizeBulk,
                        pageNumberBulk: this.pageNumberBulk,
                        totalAmount: this.totalAmount
                    });

                    this.paginationHelperBulk();

                    // -------------------------------
                    // Issued pagination init
                    // -------------------------------
                    this.issuedTotal = this.issuedRecords.length;
                    this.generatedInvoices = this.issuedRecords.length;
                    //this.issuedPageSize = 10;
                   // this.issuedPageNumber = 1;
                    this.issuedTotalPages = Math.ceil(this.issuedTotal / this.issuedPageSize) || 1;

                    console.log('📑 Issued Pagination Init >>>', {
                        issuedTotal: this.issuedTotal,
                        issuedPageSize: this.issuedPageSize,
                        issuedPageNumber: this.issuedPageNumber,
                        issuedTotalPages: this.issuedTotalPages
                    });

                    this.updateIssuedPagination();

                    // -------------------------------
                    // Cancelled pagination init
                    // -------------------------------
                    this.cancelledTotal = this.cancelledRecords.length;
                    this.overdueInvoices = this.cancelledRecords.length;
                    //this.cancelledPageSize = 10;
                   // this.cancelledPageNumber = 1;
                    this.cancelledTotalPages = Math.ceil(this.cancelledTotal / this.cancelledPageSize) || 1;

                    console.log('📑 Cancelled Pagination Init >>>', {
                        cancelledTotal: this.cancelledTotal,
                        cancelledPageSize: this.cancelledPageSize,
                        cancelledPageNumber: this.cancelledPageNumber,
                        cancelledTotalPages: this.cancelledTotalPages
                    });

                    this.updateCancelledPagination();
                    this.isShowSpinner = false;

                    console.log('✅ Final Issued Records:', this.issuedRecords);
                    console.log('✅ Final Cancelled Records:', this.cancelledRecords);
                })
            } else {
                // No participant IDs in returned data → clear all stale invoice rows
                this.recordsBulk          = [];
                this.bulkServices         = [];
                this.issuedRecords        = [];
                this.cancelledRecords     = [];
                this.issuedPageList       = [];
                this.cancelledPageList    = [];
                this.noRecordsInvoiceFlag = true;
                this.totalRecordsBulk     = 0;
                this.totalAmount          = 0;
                this.generatedInvoices    = 0;
                this.overdueInvoices      = 0;
                this.isShowSpinner1        = false;
                this.isShowSpinner       = false;
            }
            this.isShowSpinner1        = false;
            this.isShowSpinner       = false;
        } else if (result.error) {
            this.isShowSpinner1        = false;
            this.isShowSpinner       = false;
            console.error('❌ Error fetching bulk services:', result.error);
        }
       
    }
   
    //     renderedCallback() {

    //         console.log('checkJSPDFIntialized in renderedCallback:', this.jsPDFInitialized  );

    //         if (this.jsPDFInitialized) {
    //          return; // Prevent reloading scripts multiple times
    //      } 
    //      console.log('child  rendered call back called ')
    //        Promise.all([
    //          // loadScript(this, Dompurify),
            
    //            loadScript(this, jsPDF),
    //           loadScript(this, autoTable),
    //           //this line of code is for using custom font in jspdf because jspdf supports only few fonts like courier,times-roman and helvitica.
    //           //to use custom font we have downloaded the font from google which is .ttf converted ttf to js and upload in static resource.
    //           loadScript(this, robotoFont)
            
    //            ]).then(() => {   
    //              //  this.jsPDFInitialized = true;
    //              console.log('✅ jsPDF and ROBOTO font loaded');
    
    //              // ✅ Register the Roboto font manually
    //               if (window.jspdf && window.callAddFont) {
    //                  window.jspdf.jsPDF.API.events.push(['addFonts', window.callAddFont]);
    //                  console.log('✅ Roboto font registered via callAddFont');
    //              }  
    //              //manendra added for issue invoices pdf
    //     if (window.jspdf?.jsPDF && window.autoTable) {
    //         if (!window.jspdf.jsPDF.API.autoTable) {
    //             window.jspdf.jsPDF.API.autoTable = function(options) {
    //                 return window.autoTable(this, options);
    //             };

    //         }
    //         console.log('AUTO TABLE REGISTERED');
    //     }
    // //end
    //                  else {
    //                  console.warn('⚠️ callAddFont or jsPDF not available in window scope');
    //              }
    //             console.log('window.jspdf =>', window.jspdf);
    //             console.log('window.jspdf.jsPDF =>', window.jspdf?.jsPDF);
    //             console.log('window.jspdf.autoTable =>', window.jspdf?.autoTable);
    //             console.log('window.autoTable =>', window.autoTable);
    //          /*               // ✅ Register the autoTable plugin
    //             if (window.jspdf?.jsPDF && window.jspdf?.autoTable) {
    //                 window.jspdf.jsPDF.API.autoTable = window.jspdf.autoTable;
    //                 console.log('✅ autoTable registered with jsPDF');
    //             } else {
    //                 console.error('❌ autoTable plugin or jsPDF not properly loaded.');
    //             } */
    //             this.jsPDFInitialized = true;
    //              // Verify if font is registered
    //              const { jsPDF } = window.jspdf;
    //              const doc = new jsPDF();
    //              console.log('🧾 Available fonts:', doc.getFontList());  
    //             // console.log("JS loaded jsPDF");
    //            }).catch(error => {
    //             // console.error("Error " + error);
    //            });;
    //    }
    renderedCallback() {
        if (!this.resizeObserver) {
            this.resizeObserver = new ResizeObserver(() => {
                this.handleResize();
            });
            const containers = this.template.querySelectorAll('.table-container, .ndis-table-container');
            containers.forEach(container => {
                this.resizeObserver.observe(container);
            });
        } else {
            const containers = this.template.querySelectorAll('.table-container, .ndis-table-container');
            containers.forEach(container => {
                this.resizeObserver.observe(container);
            });
        }

        console.log('checkJSPDFIntialized in renderedCallback:', this.jsPDFInitialized);

        if (this.jsPDFInitialized) {
            return;
        }

        console.log('child rendered call back called');

        loadScript(this, jsPDF)
            .then(() => loadScript(this, autoTable))
            .then(() => loadScript(this, robotoFont))
            .then(() => {
                console.log('✅ jsPDF, autoTable and Roboto font loaded');

                // Register Roboto font
                if (window.jspdf && window.callAddFont) {
                    window.jspdf.jsPDF.API.events.push(['addFonts', window.callAddFont]);
                    console.log('✅ Roboto font registered via callAddFont');
                } else {
                    console.warn('⚠️ callAddFont or jsPDF not available in window scope');
                }

                // Register autoTable (jsPDF guaranteed loaded first now)
                if (window.jspdf?.jsPDF && window.autoTable) {
                    if (!window.jspdf.jsPDF.API.autoTable) {
                        window.jspdf.jsPDF.API.autoTable = function(options) {
                            return window.autoTable(this, options);
                        };
                    }
                    console.log('✅ autoTable registered');
                } else {
                    console.error('❌ window.autoTable not found after load');
                }

                this.jsPDFInitialized = true; // ✅ set ONCE, LAST

                console.log('window.jspdf =>', window.jspdf);
                console.log('window.autoTable =>', window.autoTable);

                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                console.log('🧾 Available fonts:', doc.getFontList());
            })
            .catch(error => {
                console.error('❌ Script load error:', error);
            });
    }

    disconnectedCallback() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
        }
    }

    handleResize() {
        this.setPageSizeByZoomAndScreen();
    }

    setPageSizeByZoomAndScreen() {
        setTimeout(() => {
            // 1. Pending / Total Value Services Table
            if (!this.isPageSizeManuallySet && !this.totalvalueflag) {
                this.calculateAndSetPageSize('.yourInvoiceTable', '.staff-table', (rows) => {
                    if (this.pageSize !== rows) {
                        this.pageSize = rows;
                        this.pageNumber = 1;
                        this.paginationHelper();
                    }
                });
            }

            // 2. Bulk Invoices Table (under totalvalueflag) - Sizing is fixed (no auto)

            // 3. Issued Invoices Table
            if (!this.isPageSizeIssuedManuallySet && this.generatedflag) {
                this.calculateAndSetPageSize('.issuedInvoiceTable', '.staff-table', (rows) => {
                    if (this.issuedPageSize !== rows) {
                        this.issuedPageSize = rows;
                        this.issuedPageNumber = 1;
                        this.updateIssuedPagination();
                    }
                });
            }

            // 4. Cancelled Invoices Table
            if (!this.isPageSizeCancelledManuallySet && this.cancelledflag) {
                this.calculateAndSizeTable('.cancelledInvoiceTable', '.staff-table', (rows) => {
                    if (this.cancelledPageSize !== rows) {
                        this.cancelledPageSize = rows;
                        this.cancelledPageNumber = 1;
                        this.updateCancelledPagination();
                    }
                });
            }

            // 5. NDIS Services Table (Add Service)
            if (!this.isPageSize3ManuallySet && this.NdisServiceGroupName) {
                this.calculateAndSetPageSize('.ndis-table-container', '.ndis-table', (rows) => {
                    if (this.pageSize3 !== rows) {
                        this.pageSize3 = rows;
                        this.pageNumber3 = 1;
                        this.paginationHelper3();
                    }
                });
            }
        }, 50);
    }

    calculateAndSizeTable(containerSelector, tableSelector, setSizeCallback) {
        this.calculateAndSetPageSize(containerSelector, tableSelector, setSizeCallback);
    }

    calculateAndSetPageSize(containerSelector, tableSelector, setSizeCallback) {
        const container = this.template.querySelector(containerSelector);
        if (container) {
            const containerHeight = container.getBoundingClientRect().height || container.offsetHeight || 400;
            const header = container.querySelector(tableSelector + ' thead');
            const headerHeight = header ? (header.getBoundingClientRect().height || header.offsetHeight) : 40;
            const availableHeight = containerHeight - headerHeight;
            
            let rowHeight = 40;
            const firstRow = container.querySelector(tableSelector + ' tbody tr');
            if (firstRow) {
                rowHeight = firstRow.getBoundingClientRect().height || firstRow.offsetHeight || 40;
            }
            
            let rows = Math.floor(availableHeight / rowHeight);
            if (rows < 1) {
                rows = 1;
            }
            
            setSizeCallback(rows);
        }
    }


    handleSearchInput(event) {
        let value = event.target.value;
        this.searchKey = value;
   
        console.log('searchKey '+value);
        console.log('📌 Current searchKey before refreshApex:', this.searchKey);/* 
        this.isShowSpinner=true; */
         setTimeout(() => {
            // if (this.accountingService === 'Tesseract System') {
            //     refreshApex(this.wiredBulkServicesResult);
            // } else if (this.accountingService === 'Xero') {
            //     refreshApex(this.wiredBulkServicesResultForXero);
            // }
            refreshApex(this.wiredBulkServicesResult);
            refreshApex(this.wiredResult);
        }, 3000); 
        // Wait 2 seconds after user stops typing
    }
    triggerRefresh() {
        clearTimeout(this.debounceTimeout);
        this.debounceTimeout = setTimeout(() => {
            
        }, 2000);
    }

    handleDateChange(event) {
        const field = event.target.name;
    
        if (field === 'start') {
            this.startDate = event.target.value;
        } else if (field === 'end') {
            this.endDate = event.target.value;
        }
        
     if (this.startDate && this.endDate) {
        const start = new Date(this.startDate);
        const end = new Date(this.endDate);

        if (start >= end) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Invalid Date Range',
                    message: 'Start date should be earlier than end date.',
                    variant: 'error'
                })
            );
            return; // ❌ stop execution
        }
      }
    
        console.log('startdate'+this.startDate);
        console.log('enddate'+this.endDate);

        refreshApex(this.wiredResult);
    }

    servicePAginationHelper(serviceList) {
        console.log('🔹 Entered servicePAginationHelper');
        try {
            console.log('✅ Incoming serviceList:', JSON.parse(JSON.stringify(serviceList)));
        } catch (err) {
            console.error('❌ Failed to stringify incoming serviceList:', err);
        }

        try {
            this.records = serviceList.map((item, index) => {
               // console.log(`\n🔹 Processing record ${index + 1} with Id=${item.Id}`);
                //console.log(`\n🔹 Processing record ${index + 1} with Status=${item.ShiftwithStaff__r.Status__c}`);
                 console.log(
                    `\n🔹 Processing record ${index + 1} with Status=${item.ShiftwithStaff__r?.Status__c || ''}`
                );
                // --- base fields ---
                const slno = index + 1;
                const participantFullName = item.Client__r?.Name__c || '';
                const ServiceDate = item.Date_of_Service__c
                    ? new Date(item.Date_of_Service__c).toLocaleDateString('en-GB')
                    : '';
                let amount = item.Amount__c != null ? parseFloat(item.Amount__c).toFixed(2) : '0.00';
                const serviceAmount = parseFloat(item.Amount__c || 0);
                const availableFunds = item.Available_Fund__c != null
                    ? parseFloat(item.Available_Fund__c).toFixed(2)
                    : '0.00';
                const unitprice = item.Edited_Unit_Price__c != null
                    ? parseFloat(item.Edited_Unit_Price__c).toFixed(2)
                    : (item.Unit_Price__c != null ? parseFloat(item.Unit_Price__c).toFixed(2) : '0.00');
                const Qty__c = item.Qty__c != null ? parseFloat(item.Qty__c).toFixed(2) : '0.00';
                let uistatus = item.Status__c === 'Not Yet Invoiced' ? 'Pending' : item.Status__c;
                  //let shiftStatus=item.ShiftwithStaff__r.Status__c =='InProgress' ? 'In Progress' : item.ShiftwithStaff__r.Status__c || '';
                let shiftStatus = item.ShiftwithStaff__r?.Status__c == 'InProgress' ? 'In Progress' : item.ShiftwithStaff__r?.Status__c || 'N/A';


                    let shiftStatusClass = 'shift-status-badge';

                    switch (shiftStatus) {
                        case 'Draft':
                            shiftStatusClass += ' status-draft';
                            break;

                        case 'Completed':
                            shiftStatusClass += ' status-completed';
                            break;

                        case 'In Progress':
                            shiftStatusClass += ' status-in-progress';
                            break;

                        case 'Accepted':
                            shiftStatusClass += ' status-accepted';
                            break;

                        case 'Cancelled':
                            shiftStatusClass += ' status-cancelled';
                            break;

                        default:
                            shiftStatusClass += ' status-default';
                            break;
                    }
                
                if (item.Status__c === 'Cancelled') {
                    const cancelLabel = item.Bill_Participant__c
                        ?  ' (Billable)'
                        : ' (Non-Billable)';

                    uistatus = uistatus + cancelLabel;
                    amount=item.Cancel_Payment__c != null ? parseFloat(item.Cancel_Payment__c).toFixed(2) : '0.00';
                }

                /*  const reimbursementAmount = parseFloat(item.Reimbrusment_Amount__c || 0);

               const participantInvoiceAmount = serviceAmount + reimbursementAmount; */

                let reimbursementAmount = 0;
                let reimbursementQty = 0;
                let reimbursementRate = 0;

                if (item.ParticipantReimbrusements__r && Array.isArray(item.ParticipantReimbrusements__r)) {

                    item.ParticipantReimbrusements__r.forEach(rec => {
                        reimbursementAmount += parseFloat(rec.Reimbrusement_Amount__c || 0);
                        reimbursementQty += parseFloat(rec.Reimbrusment_Quantity__c || 0);
                        reimbursementRate += parseFloat(rec.Reimbrusment_Rate__c || 0);
                    });
                }

                const participantInvoiceAmount = serviceAmount + reimbursementAmount;

                const totalReimbursementAmount = item.totalReimbursementAmount != null
                    ? parseFloat(item.totalReimbursementAmount).toFixed(2)
                    : '0.00';
                //const entityName = item.Funds_Tracker__r?.Entity_Profile__c || null;
                const fundsTrackerId = item.Funds_Tracker__c || null;
                //const xeroEntityName = item.Funds_Tracker__r?.Xero_Entity__c || null;
                console.log('fundsTrackerId IN servicePAginationHelper : ', fundsTrackerId);
                const isManualService = item.Manual_Service_in_Manage_Invoice__c || false;
                // const participantTitle = isManualService ? 'Created via Add Service' : participantFullName;
                const participantTitle = isManualService
                    ? 'This invoice is raised independently\nand is not generated from a shift.'
                    : participantFullName;
                const Resource_Name__c = item.Resource_Name__c?.trim() ? item.Resource_Name__c : item.Contractor_Name__c || '';
               
                // const serviceEntityName = item.serviceEntityName || '';
                // const entityProfileId = item.entityProfileId || null;
                // const entityExists = this.entityOptions?.some(
                //     option => option.value === item.entityProfileId
                // ) || false;
               let entityExists = true;

                if (this.accountingService === 'Tesseract System') {
                    entityExists = this.entityOptions?.some(
                        option => String(option.value) === String(item.entityProfileId)
                    ) || false;
                }

                const serviceEntityName = entityExists
                    ? (item.serviceEntityName || 'N/A')
                    : 'N/A';

                const entityProfileId = entityExists
                    ? (item.entityProfileId || null)
                    : null;


                // --- new aggregation logic ---
                let participantExtraAmount = 0;
                let hasPendingReimbursement = false;

                // 🟩 Case 1: multiple Apex records
                if (item.shiftStaffRecords && Array.isArray(item.shiftStaffRecords)) {
                    console.log(`   🔹 Found ${item.shiftStaffRecords.length} shiftStaffRecords`);

                    item.shiftStaffRecords.forEach((rec, idx) => {
                        console.log(`   🔸 shiftStaffRecords[${idx}] =>`, JSON.parse(JSON.stringify(rec)));

                        // Sum up participant-based mileage/service amounts
                        if (rec.Mileage_Bill__c === 'Participant') {
                            participantExtraAmount += parseFloat(rec.Mileage_Amount__c || 0);
                            console.log(`      ➕ Mileage_Amount__c: ${rec.Mileage_Amount__c}`);
                        }

                        if (rec.Service_Amount__c === 'Participant') {
                            participantExtraAmount += parseFloat(rec.Amount__c || 0);
                            console.log(`      ➕ Service Amount__c: ${rec.Amount__c}`);
                        }

                        // Detect pending reimbursement
                        if (rec.Approval_Status__c === 'Pending') {
                            hasPendingReimbursement = true;
                            console.log(`      ⚠️ Pending Approval found`);
                        }
                    });
                }

                // 🟨 Case 2: fallback single object (legacy)
                else if (item.shiftStaffRecord) {
                    console.log(`   🔹 Single shiftStaffRecord:`, JSON.parse(JSON.stringify(item.shiftStaffRecord)));

                    const rec = item.shiftStaffRecord;
                    if (rec.Mileage_Bill__c === 'Participant') {
                        participantExtraAmount += parseFloat(rec.Mileage_Amount__c || 0);
                        console.log(`      ➕ Mileage_Amount__c: ${rec.Mileage_Amount__c}`);
                    }

                    if (rec.Service_Amount__c === 'Participant') {
                        participantExtraAmount += parseFloat(rec.Amount__c || 0);
                        console.log(`      ➕ Service Amount__c: ${rec.Amount__c}`);
                    }

                    if (rec.Approval_Status__c === 'Pending') {
                        hasPendingReimbursement = true;
                        console.log(`      ⚠️ Pending Approval found`);
                    }
                }

                console.log(`   ✅ participantExtraAmount total: ${participantExtraAmount}`);
                console.log(`   ✅ hasPendingReimbursement: ${hasPendingReimbursement}`);

                return {
                    ...item,
                    slno,
                    participantFullName,
                    ServiceDate,
                    amount,
                    availableFunds,
                    unitprice,
                    Qty__c,
                    uistatus,
                    totalReimbursementAmount,
                    participantExtraAmount,   // 🔹 aggregated total
                    hasPendingReimbursement,  // 🔹 flag
                    isQtyChanged: false,
                    serviceEntityName,
                    entityProfileId,
                    fundsTrackerId,
                    isManualService,
                    participantTitle,
                    Resource_Name__c,
                    participantInvoiceAmount,
                    reimbursementAmount,
                    reimbursementQty,
                    reimbursementRate,
                    reimbursementList: item.ParticipantReimbrusements__r || [],
                    shiftStatus,
                    shiftStatusClass

                };
            });

            console.log('🔹 Finished mapping records');
            this.noRecordsFlag = this.records.length === 0;
            console.log(`📊 noRecordsFlag: ${this.noRecordsFlag}`);
            console.log('\n✅ Final this.records:', JSON.parse(JSON.stringify(this.records)));

        } catch (err) {
            console.error('❌ Error in servicePAginationHelper map():', err, err.stack);
        }

        // --- pagination setup ---
        this.pendingInvoices = this.records.length;
        this.totalRecords = serviceList.length;
        this.pageSize = this.isPageSizeManuallySet ? this.pageSize : (this.totalvalueflag ? 5 : 10);
        console.log(`📊 pendingInvoices: ${this.pendingInvoices}`);
        console.log(`📊 totalRecords: ${this.totalRecords}`);
        console.log(`📊 pageSize: ${this.pageSize}`);

        console.log('🔹 Calling paginationHelper()...');
        this.paginationHelper();
        console.log('✅ paginationHelper() call finished.');
    }

    handleLinkParticipants() {
        fetchFacilitiess({ cname: '', isTrue: false })
            .then(response => {
                console.log('participant response ' + JSON.stringify(response));

                this.ParticipantOptions = response
                    .filter(rec => {
                        return (
                            rec.Participant_Facilities__r &&
                            rec.Participant_Facilities__r.some(
                                pf => this.faclist.includes(pf.Facility__c)
                            )
                        );
                    })
                    .map(rec => {
                        let riskLevels = rec.Risk_Managements__r?.map(
                            risk => risk.Risk_Index__c
                        ) || [];

                        let riskStatus = "";

                        if (riskLevels.includes('Extreme')) {
                            riskStatus = 'Extreme';
                        } else if (riskLevels.includes('High')) {
                            riskStatus = 'High';
                        } else if (riskLevels.includes('Medium')) {
                            riskStatus = 'Medium';
                        }

                        return {
                            value: rec.Id,
                            label: rec.Name__c,
                            riskStatus: riskStatus
                        };
                    });

                console.log('participantOptions ' + JSON.stringify(this.ParticipantOptions));
            })
            .catch(error => {
                console.error(error);
            });
    }
    HandleBack() {
        this.dispatchEvent(new CustomEvent("rosterinvoicebackbutton"));
    }

    handleRecordsPerPage(event) {        
        const selectedValue = event.target.value;
        if (selectedValue === 'Auto') {
            this.isPageSizeManuallySet = false;
            this.setPageSizeByZoomAndScreen();
        } else {
            this.isPageSizeManuallySet = true;
            this.pageSize = parseInt(selectedValue, 10);
            this.pageNumber = 1;
            this.paginationHelper();
        }
    }

    previousPage() {
        this.pageNumber = this.pageNumber - 1;
        this.paginationHelper();
    }

    nextPage() {
        this.pageNumber = this.pageNumber + 1;
        this.paginationHelper();
    }

    firstPage() {
        this.pageNumber = 1;
        this.paginationHelper();
    }

    lastPage() {
        this.pageNumber = this.totalPages;
        this.paginationHelper();
    }
    @track isAllSelected = false;
    paginationHelper() {
        //manendra added for sorting the data based on the field and direction
        const state = this.tableSortState.pendingServices;
        if (state.field) {
            this.records = this.sortData(
                [...this.records],
                state.field,
                state.direction
            );
        }
        this.accList = [];
        console.log('this.records in paginationHelper:', JSON.stringify(this.records));
 
         //this.noRecordsFlag = !this.records || this.records.length === 0;
         console.log(`📊 noRecordsFlag before  in paginationHelper: ${this.noRecordsFlag}`);
            this.noRecordsFlag = this.records.length > 0 ? false : true;
            console.log(`📊 noRecordsFlag after  in paginationHelper: ${this.noRecordsFlag}`);
        // calculate total pages
        this.totalPages = Math.ceil(this.totalRecords / this.pageSize);
        // set page number 
        if (this.pageNumber <= 1) {
            this.pageNumber = 1;
        } else if (this.pageNumber >= this.totalPages) {
            this.pageNumber = this.totalPages;
        }
       // console.log('this.records in paginationHelper:', JSON.stringify(this.records));
        console.log('pageNumber>>>'+this.pageNumber);
        console.log('pageSize>>>'+this.pageSize);
        console.log('totalRecords>>>'+this.totalRecords);
        // set records to display on current page 
        for (let i = (this.pageNumber - 1) * this.pageSize; i < this.pageNumber * this.pageSize; i++) {
            if (i === this.totalRecords) {
                break;
            }
            //this.accList.push(this.records[i]);  
            this.accList.push({
                ...this.records[i]
            });          
        } 
        let AllServiceListMap = new Map();
    
        this.accList.forEach(rec => {
       
                const clientId = rec.Client__r?.Id;
                if (!AllServiceListMap.has(clientId)) {
                     AllServiceListMap.set(clientId, []);
                }
                 AllServiceListMap.get(clientId).push(rec);
          
        });
    
        const allKeys = Array.from(AllServiceListMap.keys());
        //console.log('Size of accList >>> ' + this.accList.length);
        //this.pendingInvoices = this.accList.length;
    
        // setTimeout(() => {
        //     console.log('setTimeout in paginationHelper ');
        //     const headerCheckbox = this.template.querySelector('thead lightning-input[type="checkbox"]');
        //     console.log('headerCheckbox in paginationHelper : ',headerCheckbox);
        //     if (headerCheckbox) {
        //         headerCheckbox.checked = false;
        //         console.log('headerCheckbox in paginationHelper if  : ',headerCheckbox.checked);
        //     }
        // }, 1000);
       // this.isAllSelected = false;
        this.isAllSelected =
            this.accList.length > 0 &&
            this.accList.every(acc => acc.isChecked);
        console.log(
            this.accList.map(r => ({
                Id: r.Id,
                isChecked: r.isChecked,
                showCreateCompanyIcon: r.showCreateCompanyIcon,
                isCompanyEntityMissing: r.isCompanyEntityMissing
            }))
        );
        //this.disableBool = true;
        const selectedRows = this.accList.filter(acc => acc.isChecked);

        if (selectedRows.length === 0) {
            this.disableBool = true;
        } else if (this.accountingService === 'Tesseract System') {
            this.disableBool = selectedRows.some(acc => !acc.isGenerateAllowed);
        } else {
            this.disableBool = false;
        }
        //console.log('')
        // this.accList = this.accList.map(acc => ({
        //     ...acc,
        //     isChecked: false
        // }));
    }

    // Helper: return a Set of selected statuses
    getSelectedStatusesSet() {
        return new Set(Array.from(this.selectedRecordMap.values()).map(v => v.status));
    }

    // Helper: check if any selected has Invoice Generated
    hasInvoiceGeneratedSelected() {
        return Array.from(this.selectedRecordMap.values()).some(v => v.status === 'Invoice Generated');
    }

    // Helper: allowed statuses (exact strings)
    isAllowedStatus(status) {
        return status === 'Not Yet Invoiced' || status === 'Cancelled';
    }

    // Helper: check the "all same and allowed" condition
    allSelectedStatusesAreSameAndAllowed() {
        const statuses = this.getSelectedStatusesSet(); // Set of status strings
        if (statuses.size === 0) return false; // nothing selected => invalid
        if (statuses.size > 1) return false;  // mixture of statuses => invalid
        const onlyStatus = Array.from(statuses)[0];
        return this.isAllowedStatus(onlyStatus);
    }
    isCancelledNonBillableStatusPair(status, billFlag) {
        console.log('status  '+status);
        console.log('billFlag  '+billFlag);
        return status === 'Cancelled' && billFlag === false;
    }


    /* -------------------------
    Checkbox change handler
    ------------------------- */
    isEntityExist= true;
    async  handleCheckboxChange(event) {
        const recordId = event.target.dataset.id;
        const status = event.target.dataset.status; // raw status coming from DOM
        const fundsTrackerId = event.target.dataset.fundstrackerid;
        const billRaw = event.target.dataset.bill;
        const bill = billRaw === 'true' || billRaw === true;
        const isChecked = event.target.checked;

        // ---- DEBUG LOGS (very explicit) ----
        console.log('--- handleCheckboxChange START ---');
        console.log('recordId:', recordId);
        console.log('raw status from dataset:', status);
        console.log('fundsTrackerId:', fundsTrackerId);
        console.log('raw bill value from dataset:', billRaw, '-> interpreted bill boolean:', bill);
        console.log('isChecked (user action):', isChecked);
        console.log('selectedRecordMap BEFORE change:', Array.from(this.selectedRecordMap.entries()));

        // Block selecting Cancelled + Non-Billable
        if (isChecked && status === 'Cancelled' && bill === false) {
            // revert checkbox in UI
            event.target.checked = false;
            // keep action disabled
            this.disableBool = true;
            // specific not-allowed toast
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Not Allowed',
                    message: 'Cancelled (Non-Billable) records cannot be selected.',
                    variant: 'warning',
                    mode: 'dismissable'
                })
            );
            console.log('Blocked: Cancelled + Non-Billable selection attempt. Exiting handler.');
            console.log('--- handleCheckboxChange END ---');
            return;
        }
        // Normal add/remove from map
        if (isChecked) {
            //this.selectedRecordMap.set(recordId, { status, fundsTrackerId, bill });
            const acc = this.accList.find(a => a.Id === recordId);
            this.selectedRecordMap.set(recordId, {
                status,
                fundsTrackerId,
                bill,
                clientId: acc?.Client__r?.Id // 🔥 NEW
            });
        } else {
            this.selectedRecordMap.delete(recordId);
        }
        // Update accList row checked state so UI reflects the change
        
        this.records = this.records.map(rec => rec.Id === recordId ? { ...rec, isChecked } : rec);
        this.accList = this.accList.map(acc => acc.Id === recordId ? { ...acc, isChecked } : acc);
       
        this.partcipantServicesMap = new Map();
        // group by clientId
        // this.accList.forEach(rec => {
        //     if (rec.isChecked === true) {
        //         const clientId = rec.Client__r?.Id;
        //         if (clientId) {
        //             if (!this.partcipantServicesMap.has(clientId)) {
        //                 this.partcipantServicesMap.set(clientId, []);
        //             }
        //             this.partcipantServicesMap.get(clientId).push(rec);
        //         }
        //     }
        // });
        this.selectedRecordMap.forEach(value => {
            const clientId = value.clientId;
            if (clientId) {
                if (!this.partcipantServicesMap.has(clientId)) {
                    this.partcipantServicesMap.set(clientId, []);
                }
                this.partcipantServicesMap.get(clientId).push(value);
            }
        });

        const allKeys = Array.from(this.partcipantServicesMap.keys());
        console.log('✅ All Client IDs (keys):', allKeys);
        // this.accList = this.accList.map(acc => ({
        //     ...acc,
        //     showCreateCompanyIcon: false
        // }));
        const currentPageIds = new Set(this.accList.map(r => r.Id));

        this.accList = this.accList.map(acc => ({
            ...acc,
            showCreateCompanyIcon: false,
            isCompanyEntityMissing: false,
            isGenerateAllowed: true
        }));

        this.records = this.records.map(rec =>
            currentPageIds.has(rec.Id)
                ? {
                    ...rec,
                    showCreateCompanyIcon: false,
                    isCompanyEntityMissing: false,
                    isGenerateAllowed: true
                }
                : rec
        );
        console.log('participantServicesMap :', Array.from(this.partcipantServicesMap.entries()));
        console.log('accList :', JSON.stringify(this.accList));
        console.log('selectedRecordMap :', Array.from(this.selectedRecordMap.entries()));
        if (allKeys.length > 0 && !this.accountingServiceflag) {
            await this.checkCompanyExist();
            const hasCompanyMissing = this.accList.some(
                acc => acc.isChecked === true && acc.showCreateCompanyIcon === true
            );

            // if (hasCompanyMissing) {
            //     console.log('⛔ Company missing');

            //     this.disableBool = true;
            //     this.isEntityExist = false; // 
            //     return; // ⛔ STOP – do NOT run entity check
            // }
        }

        /* =====================================================
        6️⃣ ENTITY CHECK (LOCAL) 🔴 NEW
        ===================================================== */
        const isEntityValid = this.checEntityExist();
        if (!isEntityValid) {
            return;
        }

        // Update joined status string
        this.checkStatus = Array.from(this.selectedRecordMap.values()).map(v => v.status).join(',');

        // ---- MORE DEBUG: show derived values used for final validation ----
        const statusesSet = this.getSelectedStatusesSet();
        console.log('selected statuses set:', Array.from(statusesSet));

        const hasInvoiceGenerated = this.hasInvoiceGeneratedSelected();
        console.log('hasInvoiceGeneratedSelected():', hasInvoiceGenerated);

        // NOTE: log each status and whether isAllowedStatus() thinks it's allowed
        Array.from(statusesSet).forEach(s => {
            console.log(`isAllowedStatus("${s}") =>`, this.isAllowedStatus(s));
        });

        const allSameAndAllowed = this.allSelectedStatusesAreSameAndAllowed();
        console.log('allSelectedStatusesAreSameAndAllowed():', allSameAndAllowed);
        const hasCompanyMissing = this.accList.some(
            acc => acc.showCreateCompanyIcon
        );

        if (hasCompanyMissing) {
            this.disableBool = true;
            console.log('Generate DISABLED: company missing');
        } else if (this.selectedRecordMap.size > 0 && !hasInvoiceGenerated && allSameAndAllowed) {   // If invalid, only show toast when user was trying to check a box
            this.disableBool = false;
            console.log('Selection VALID -> disableBool = false');
        } else {
            this.disableBool = true;
            console.log('Selection INVALID -> disableBool = true');

            // show invalid-selection toast only when user was checking (not unchecking)
            if (isChecked) {
                console.log('Will show Invalid Selection toast because user tried to check and final selection invalid.');
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Invalid Selection',
                        message: 'Please select records with the same status: either "Pending" or "Cancelled".',
                        variant: 'warning',
                        mode: 'dismissable'
                    })
                );
            } else {
                console.log('No toast: user was unchecking (no need to warn).');
            }
        }

        // Update header checkbox state
        this.isAllSelected = this.accList.length > 0 && this.accList.every(acc => acc.isChecked);

        console.log('selectedRecordMap AFTER change:', Array.from(this.selectedRecordMap.entries()));
        console.log('checkStatus:', this.checkStatus);
        console.log('disableBool final:', this.disableBool);
        console.log('--- handleCheckboxChange END ---');
    }

    async handleSelectAll(event) {
        const isChecked = event.target.checked;
        console.log('handleSelectAll -> isChecked:', isChecked);
        this.isAllSelected = isChecked;
        //  RESET map
        this.selectedRecordMap = new Map();
        if (isChecked) {
            //  Block Cancelled + Non-Billable (same rule as single checkbox)
            const hasCancelledNonBillable = this.accList.some(acc =>
                acc.Status__c === 'Cancelled' &&
                !(acc.Bill_Participant__c === true ||
                String(acc.Bill_Participant__c).toLowerCase() === 'true')
            );
            if (hasCancelledNonBillable) {
                this.disableBool = true;
                this.isAllSelected = false;
                event.target.checked = false;

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Not Allowed',
                        message: 'Cancelled (Non-Billable) records cannot be selected.',
                        variant: 'warning',
                        mode: 'dismissable'
                    })
                );
                return;
            }

            this.accList.forEach(acc => {
                this.selectedRecordMap.set(acc.Id, {
                    status: acc.Status__c,
                    fundsTrackerId: acc.fundsTrackerId,
                    bill: acc.Bill_Participant__c,
                    clientId: acc.Client__r?.Id // 🔥 REQUIRED
                });
            });
           
        }
         this.checkStatus = Array.from(this.selectedRecordMap.values())
            .map(v => v.status)
            .join(',');

        const hasInvoiceGenerated = this.hasInvoiceGeneratedSelected();
        const allSameAndAllowed = this.allSelectedStatusesAreSameAndAllowed();

        if (this.selectedRecordMap.size > 0 && !hasInvoiceGenerated && allSameAndAllowed) {
            this.disableBool = false;
        } else {
            this.disableBool = true;

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Invalid Selection',
                    message: 'Please select records with the same status: either "Pending" or "Cancelled".',
                    variant: 'warning',
                    mode: 'dismissable'
                })
            );
        }
        const currentPageIds = new Set(this.accList.map(acc => acc.Id));

        this.records = this.records.map(rec =>
            currentPageIds.has(rec.Id)
                ? { ...rec, isChecked }
                : rec
        );
        // Update UI checkboxes
        this.accList = this.accList.map(acc => ({
            ...acc,
            isChecked
        }));
        console.log('Selected Records Count:',this.accList.filter(acc => acc.isChecked).length);

        if (!isChecked) {
            const currentPageIds = new Set(this.accList.map(acc => acc.Id));

            this.records = this.records.map(rec =>
                currentPageIds.has(rec.Id)
                    ? { ...rec, isChecked: false }
                    : rec
            );

            this.accList = this.accList.map(acc => ({
                ...acc,
                showCreateCompanyIcon: false,   
               // matchedFacilityId: null, 
                //fundsTrackerId:  null ,
               // entityProfileId: null,
                //serviceEntityName: null,
                //accountItemId: null  
                 isChecked: false,     
            }));

            this.disableBool = true;            
            return;                            
        }
        
        //  SINGLE SOURCE OF VALIDATION
        //if (this.selectedRecordMap.size > 0) {
        if (this.accountingService === 'Tesseract System') {
            const currentPageIds = new Set(this.accList.map(r => r.Id));

            this.accList = this.accList.map(acc => ({
                ...acc,
                showCreateCompanyIcon: false,
                isCompanyEntityMissing: false,
                isGenerateAllowed: true
            }));

            this.records = this.records.map(rec =>
                currentPageIds.has(rec.Id)
                    ? {
                        ...rec,
                        showCreateCompanyIcon: false,
                        isCompanyEntityMissing: false,
                        isGenerateAllowed: true
                    }
                    : rec
            );
            if (isChecked && !this.disableBool ) {
                await this.checkCompanyExist();
            }
            const hasCompanyMissing = this.accList.some(
                acc => acc.isChecked && acc.showCreateCompanyIcon
            );

            if (hasCompanyMissing) {
                this.disableBool = true;
                this.isEntityExist = false; 
                return;
            }
        }

        const isEntityValid = this.checEntityExist();
        if (!isEntityValid) {
            return;
        }

        console.log(
            'selectedRecordMap (after selectAll):',
            Array.from(this.selectedRecordMap.entries())
        );
    }
    checEntityExist() {
        console.log('checEntityExist');
        // const hasPendingSync = this.accList.some(
        //     acc => acc.isChecked && acc.isUpdatingFundEntity === true
        // );
        //  if (hasPendingSync) {
        //     console.log('⏳ Entity sync in progress — skipping entity validation');
        //     this.isEntityExist = true;
        //     return true;
        // }
        
        const hasCompanyEntityMissing = this.accList.some(
            acc =>
                acc.isChecked &&
                acc.isCompanyEntityMissing === true
        );
         console.log(
            '🔎 Company entity missing check:',
            hasCompanyEntityMissing,
            this.accList
                .filter(a => a.isChecked)
                .map(a => ({
                    id: a.Id,
                    isCompanyEntityMissing: a.isCompanyEntityMissing
                }))
        );

        if (hasCompanyEntityMissing) {
            console.log('⛔ Entity missing');

            this.isEntityExist = false;
            this.disableBool = true;

            // Roster Coordinator
            if (this.isRosterCoordinator) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Action Required',
                        message: 'Please contact Roster Manager or the Org Admin.',
                        variant: 'error'
                    })
                );
            }

            // All other users
            else {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Entity details are missing.',
                        message: 'Please use the option shown in the Status column to create the entity.',
                        variant: 'error'
                    })
                );
            }

            return false;
        }

        this.isEntityExist = true;
        return true;
    }

    /*handleServiceStaffchange(event) {
        this.partcipantIdList = event.detail.value;
        setTimeout(() => {
            refreshApex(this.wiredResult);
        }, 2000); 
    
    } */
    handleServiceStaffchange(event) {
        const val = event.detail.value;
        const newList = Array.isArray(val) && val.length > 0 ? val : [];

        // If selection hasn't changed (user is just typing in search box),
        // return immediately — don't update @track property, don't trigger wire
        const selectionChanged =
            newList.length !== this.partcipantIdList.length ||
            newList.some(id => !this.partcipantIdList.includes(id));

        if (!selectionChanged) return;

        this.partcipantIdList = newList;
        this.pageNumber = 1;/* 
        this.isShowSpinner = true; */
        refreshApex(this.wiredResult);
    }
    handleInvoiceParticipantChange(event) {
        const val = event.detail.value;
        this.invoicePartcipantIdList = Array.isArray(val) && val.length > 0 ? val : [];

        // reset invoice pagination
        this.pageNumberBulk      = 1;
        this.issuedPageNumber    = 1;
        this.cancelledPageNumber = 1;

        setTimeout(() => {
            refreshApex(this.wiredBulkServicesResult);
        }, 500);
    }
    handleCheckBoxVisible(){

        this.participantCheckBox = !this.participantCheckBox;
    }

    tLogoUrl = `${Loading_Logo}/TLogo.png`;
    tImageUrl = `${Loading_Logo}/T.png`;

    get logoUrl() {
        return this.tLogoUrl;
    }

    get imageUrl() {
        return this.tImageUrl;
    }
    @track showGenerateInvoicePopup= false;
    // async handleGenerateInvoice() {
    //     this.isInvoiceflag = false;
    //     this.disableBool = false;
    //     this.showProgressBar = true;
    //     this.progressValue = 0;
    //     try {
    //         console.log('this.accountingService in handleGenerateInvoice: ',this.accountingService);
    //          this.showGenerateInvoicePopup = true;

    //         // Assuming `this.selectedInvoiceType` holds value: 'Xero' or 'Accounting'
    //         if (this.accountingService === 'Tesseract System') {
    //         await this.handleAccountingInvoiceGeneration();
    //         } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
    //            // await this.handleXeroInvoiceGeneration();
    //         }
    //     } catch (error) {
    //     console.error('❌ Error in handleGenerateInvoice:', error);
    //     // Optionally show error message to user
    //     } finally {
    //         // ✅ Always hide spinner
    //         this.showProgressBar = false;
    //     }
    // }
     async handleGenerateInvoice() {
        //.showProgressBar = true;
        this.isInvoiceflag = true;
        this.progressValue = 0;
        this.disableBool = false;
        this.getGroupedEntities();
        this.showGenerateInvoicePopup = true;
    }
    getGroupedEntities() {
        this.entityServicesMap = new Map();

        const currentPageMap = new Map(this.accList.map(acc => [acc.Id, acc]));
        const selectedRows = this.records
            .filter(rec => rec.isChecked)
            .map(rec => currentPageMap.get(rec.Id) || rec);

        console.log('Selected rows across all pages:', selectedRows.length);

         //this.accList.filter(rec => rec.isChecked)
            //.forEach(rec => {
        selectedRows.forEach(rec => {
       
            const entityId =  rec.entityProfileId || '';
            if (!this.entityServicesMap.has(entityId)) {
                this.entityServicesMap.set(entityId, {
                    entityId,
                    entityName: rec.serviceEntityName,
                    //entityLabel: `${rec.serviceEntityName} (Entity Name)`,
                    checked: true,
                    services: []
                });
            }
            this.entityServicesMap
                .get(entityId)
                .services
                .push({
                    ...rec,
                    checked: true
                });
            console.log(
                'Service accountItemId',
                rec.Id,
                rec.accountItemId
            );

        });
        console.log( 'Entity Map', this.entityServicesMap );

        this.groupedEntities = [];
        this.entityServicesMap.forEach(group => {
            let total = 0;
            group.services.forEach(service => {
                total += Number(service.participantInvoiceAmount || 0);
            });

            this.groupedEntities.push({
                entityId: group.entityId,
                entityName: group.entityName,
                //entityLabel: `${group.entityName} (Entity Name)`,
                checked: true,
                allSelected: true, 
                total,
                services: group.services
            });
        });
        console.log( 'groupedEntities',JSON.stringify(this.groupedEntities) );
    }
    
    async handleGenerateSelectedInvoices() {
        const selectedEntities =
            this.groupedEntities .filter(
                    entity => entity.checked
                )
                .map(entity => ({
                    ...entity,
                    services:
                        entity.services.filter(service =>
                                service.checked
                        )
                }))
                .filter(
                    entity =>
                        entity.services.length > 0
                );

        console.log( 'Selected Entities:', JSON.stringify(selectedEntities));
        this.showGenerateInvoicePopup =false;
        this.showProgressBar = true;
       
        try {
            console.log('this.accountingService in handleGenerateInvoice: ',this.accountingService);

 let invoiceEntities = selectedEntities;

        try {
            invoiceEntities =
                await this.appendRatiosToSelectedServices(
                    selectedEntities
                );

            console.log(
                'Services with ratios:',
                JSON.stringify(invoiceEntities)
            );
        } catch (ratioError) {
            // 🆕 NEW CHANGE - Ratio lookup failure must not
            // stop the existing invoice-generation process.
            console.error(
                'Error fetching service ratios:',
                ratioError
            );
        }

            // Assuming `this.selectedInvoiceType` holds value: 'Xero' or 'Accounting'
            if (this.accountingService === 'Tesseract System') {
                await this.handleAccountingInvoiceGeneration( invoiceEntities );
            } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
               // await this.handleXeroInvoiceGeneration();
               await this.handleXeroInvoiceGeneration(invoiceEntities);
            }
        } catch (error) {
            console.error('❌ Error in handleGenerateInvoice:', error);
              this.showProgressBar = false;
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Invoice Generation Failed',
                    message: 'An error occurred while generating the invoice.',
                    variant: 'error'
                })
            );
            // Optionally show error message to user
        } 
        //  finally {
        //     // ✅ Always hide spinner
        //     this.showProgressBar = false;
        // }
    }

/* async appendRatiosToSelectedServices(selectedEntities) {
    const serviceIds = [
        ...new Set(
            selectedEntities
                .flatMap(entity => entity.services)
                .map(service => service.Id)
                .filter(Boolean)
        )
    ];
    console.log('serviceIds NEW ',serviceIds);

    if (serviceIds.length === 0) {
        return selectedEntities;
    }

    const results = await getServiceRatiosByServiceIds({
        serviceIds
    });
     
       console.log('results ',results);

    const ratioByServiceId = new Map(
        (results || []).map(item => [
            item.serviceId,
            item.ratio
        ])
    );

    return selectedEntities.map(entity => ({
        ...entity,
        services: entity.services.map(service => {
            const ratio = ratioByServiceId.get(service.Id);

            if (!ratio) {
                return service;
            }

            // Avoid appending duplicate ratio lines.
            const description = (service.Description__c || '')
                .replace(/\r?\n?Ratio:.*$/m, '');

            return {
                ...service,
                Description__c:
                    `${description}\nRatio: ${ratio}`
            };
        })
    }));
} */



async appendRatiosToSelectedServices(selectedEntities) {
    const serviceIds = [
        ...new Set(
            selectedEntities
                .flatMap(entity => entity.services)
                .map(service => service.Id)
                .filter(Boolean)
        )
    ];

    console.log('serviceIds NEW ', serviceIds);

    if (serviceIds.length === 0) {
        return selectedEntities;
    }

    const results = await getServiceRatiosByServiceIds({
        serviceIds
    });

    console.log('results ', results);

    const ratioByServiceId = new Map(
        (results || []).map(item => [
            item.serviceId,
            item.ratio
        ])
    );

    return selectedEntities.map(entity => ({
        ...entity,
        services: entity.services.map(service => {
            const ratio = ratioByServiceId.get(service.Id);

            if (!ratio) {
                return service;
            }

            // Get staff name
            const staffName =
                service.Resource_Name__c?.trim() ||
                'N/A';

            // Remove existing Staff Name and Ratio lines
            const description = (service.Description__c || '')
                .split(/\r?\n/)
                .filter(line =>
                    !/^\s*Staff Name\s*:/i.test(line) &&
                    !/^\s*Ratio\s*:/i.test(line)
                )
                .join('\n')
                .trim();

            return {
                ...service,
                Description__c:
                    `${description}\nRatio : ${ratio}\nDelivered by : ${staffName}`
            };
        })
    }));
}

    async handleAccountingInvoiceGeneration(selectedEntities) {
        console.log( 'Selected Entities:', JSON.stringify(selectedEntities) );
        let totalInvoices = 0;
        // Count total participant invoices
        selectedEntities.forEach(entity => {
            const participantMap = new Map();
            entity.services.forEach(service => {
                const participantId = service.Client__r.Id;
                if (!participantMap.has(participantId)) {
                    participantMap.set(participantId,[]);
                }
                participantMap.get(participantId).push(service);
            });
            totalInvoices +=participantMap.size;
        });
        console.log('Total invoices:', totalInvoices);

        let invoiceIndex = 0;
        // LOOP ENTITY
        for (const entity of selectedEntities) {
            console.log( 'Processing Entity:', entity.entityName );

            const participantMap = new Map();
            entity.services.forEach(service => {
                const participantId = service.Client__r.Id;
                if (!participantMap.has(participantId)) {
                    participantMap.set(  participantId, [] );
                }
                participantMap.get(participantId).push(service);
            });
            console.log('Participants:', participantMap.size );
            const allParticipantKeys = Array.from(participantMap.keys());
            console.log( ' All Participant IDs for Entity:', entity.entityName,allParticipantKeys );
            // LOOP PARTICIPANTS
            
            for (const key of allParticipantKeys) {

                console.log('⏳ Processing participantId:', key);

                const companyId = this.companyByParticipantMap[key];
                if (!companyId) {
                    console.error(' Company missing for participant: ', key );
                    continue;
                }
                const participantServices = participantMap.get(key) || [];
                console.log( ' participantServices:', JSON.stringify(participantServices));

                const rawServiceDates = participantServices
                    .map(service => service.ServiceDate || service.Service_Date__c)
                    .filter(date => date);

                console.log('RAW Service Dates:', JSON.stringify(rawServiceDates));

                const serviceDates = rawServiceDates
                    .map(date => {
                        const [day, month, year] = date.split('/');
                        return new Date(Number(year), Number(month) - 1, Number(day));
                    })
                    .filter(date => !isNaN(date.getTime()))
                    .sort((a, b) => a - b);

                console.log('Sorted Service Dates:', serviceDates);

                this.serviceStartDate = serviceDates.length
                    ? `${serviceDates[0].getFullYear()}-${String(serviceDates[0].getMonth() + 1).padStart(2, '0')}-${String(serviceDates[0].getDate()).padStart(2, '0')}`
                    : '';

                this.serviceEndDate = serviceDates.length
                    ? `${serviceDates[serviceDates.length - 1].getFullYear()}-${String(serviceDates[serviceDates.length - 1].getMonth() + 1).padStart(2, '0')}-${String(serviceDates[serviceDates.length - 1].getDate()).padStart(2, '0')}`
                    : '';

                console.log('Service Start Date:', this.serviceStartDate);
                console.log('Service End Date:', this.serviceEndDate);

                 const missingAccountItem = participantServices.some(
                    service =>
                        service.accountItemId === null ||
                        service.accountItemId === undefined ||
                        service.accountItemId === ''
                );

                if (missingAccountItem) {

                    console.error(
                        'Account ItemId is missing for participant:',
                        key
                    );

                    this.showProgressBar = false;
                    this.progressValue = 0;

                    this.showToast(
                        'Error',
                         //'Please select the Account List from the dropdown in the Entity before generating the invoice.',
                        'Invoice could not be generated because the account configuration is incomplete. Please update the Account List in the entity from Accounting Settings and try again.',
                        'error'
                    );

                    return;
                }

                const invoiceDate = new Date();
                const dueDays = Number(this.orgInvoiceDueDays || 0);

                const dueDate = new Date(invoiceDate);
                dueDate.setDate(dueDate.getDate() + dueDays);

                const invoiceDateString = invoiceDate.toISOString().split('T')[0];
                const dueDateString = dueDate.toISOString().split('T')[0];

                console.log('Invoice Due Days:', dueDays);
                console.log('Invoice Date:', invoiceDateString);
                console.log('Calculated Due Date:', dueDateString);

                this.salesEntryList = [];
                this.salesEntry =this.emptyAccoutDetails();
                this.salesEntry = {
                    company: companyId,
                    entryType: 'Sales',
                    entityName:entity.entityName,
                    entityProfileId: entity.entityId,
                    InvoiceDate:invoiceDateString,
                    PostDate: null,
                    dueDate: dueDateString || null,
                    IncludeGST: 'Yes',
                    Status: 'Issued',
                    comments: '',
                    participantID: key,
                    ServicesList: '',
                    taxInclusive: true,
                    InvoiceNo: '',
                    serviceStartDate: this.serviceStartDate,
                    serviceEndDate:  this.serviceEndDate
                };

                // EXISTING SERVICE LOOP
                // console.log(
                //     'Invoice Service',
                //     service.Id,
                //     service.entityProfileId,
                //     service.accountItemId
                // );
                participantServices.forEach(service => {
                    this.addRow( service, {
                            Id:
                            service.accountItemId
                    });
                     console.log(
                        'Invoice Service',
                        service.Id,
                        service.entityProfileId,
                        service.accountItemId
                    );
                    if (service.ParticipantReimbrusements__r && Array.isArray(service.ParticipantReimbrusements__r) ) {
                        service.ParticipantReimbrusements__r.forEach(rec => {
                            if ( rec.Reimbrusement_Amount__c && rec.Reimbrusement_Amount__c > 0) {
                                const reimbursementRow = {
                                    Id: Date.now() + Math.floor(Math.random() * 1000),
                                    sno: this.salesEntryList.length + 1,
                                    Description__c:`Reimbursement - ${rec.Reimbrusment_Support_item__c}`,
                                    Quantity__c: rec.Reimbrusment_Quantity__c,
                                    UnitPrice__c: rec.Reimbrusment_Rate__c,
                                    Amount__c: rec.Reimbrusement_Amount__c,
                                    tax: '0%',
                                    taxvalue: '0%',
                                    accountItemId: service.accountItemId,
                                    subTotal: rec.Reimbrusement_Amount__c,
                                    taxAmount: 0,
                                    totalAmount:rec.Reimbrusement_Amount__c,
                                    lineItems:rec.Reimbrusment_line_item__c,
                                    isServiceCancel: false,
                                    cancelPayment: 0,
                                    // serviceDate:rec.Services_and_Support_Plan__r.Date_of_Service__c || ''
                                     serviceDate: rec?.Services_and_Support_Plan__r?.Date_of_Service__c ?? ''
                                };

                                this.salesEntryList = [...this.salesEntryList, reimbursementRow];
                            }
                        });
                    }
                });

                this.salesEntry.ServicesList = participantServices .map(s => s.Id ).join(',');
                this.recalculateTotals();
                console.log( 'SalesEntry:', JSON.stringify(this.salesEntry));
                console.log( 'SalesEntryList:',JSON.stringify(this.salesEntryList));
                console.log('Amount Array:', JSON.stringify(this.amountarrey));

                 const updateResult = await UpdateDataFromInvoice({
                    salesEntryJson: JSON.stringify(this.salesEntry),
                    salesEntryListJson: JSON.stringify(this.salesEntryList),
                    amountEntryJson: JSON.stringify(this.amountarrey),
                    isRFQ: false,
                    isParticipantInvoice: true
                });
                console.log('✅ UpdateDataFromInvoice result:', JSON.stringify(updateResult));

                const tempInvoiceId = updateResult.Id;
                console.log('Temporary Invoice ID:', tempInvoiceId);

                try {
                    // STEP 1: Fetch invoice from Apex
                    const response = await getAccountingInvoiceById({
                        invoiceId: tempInvoiceId
                    });

                    // STEP 2: Store invoice records
                    this.invRecords = response;

                    // STEP 3: Verify response
                    console.log( ' Invoice data for PDF:', JSON.stringify(this.invRecords) );

                    // STEP 4: Generate PDF
                    await this.generateBase64Data();
                    console.log('✅ PDF generation completed');

                } catch (error) {
                    console.error( '❌ Error while fetching invoice or generating PDF:', error );
                    this.showProgressBar = false;
                }
                invoiceIndex++;
                this.progressValue =
                    Math.round(
                        (invoiceIndex /
                            totalInvoices) *
                        100
                    );
            }
        }

        await this.sleep(1000);
        setTimeout(() => {
            this.refreshTimestamp = Date.now();
            this.refreshTimestamp1 = Date.now();
            refreshApex(this.wiredResult);
            refreshApex(this.wiredBulkServicesResult);
            this.isInvoiceflag = true;
            this.showProgressBar = false;
            this.progressValue = 0;
            this.disableBool = true;
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Invoice generated successfully.',
                    variant: 'success'
                })
            );
        }, totalInvoices * 500);
        

    }

    async handleXeroInvoiceGeneration(selectedEntities) {

        console.log('🚀 ===== handleXeroInvoiceGeneration STARTED =====');
        console.log('Selected Entities:', JSON.stringify(selectedEntities));

        if (!selectedEntities || selectedEntities.length === 0) {
            console.warn('⚠️ selectedEntities is empty or undefined. Exiting...');
            return;
        }

        let totalInvoices = 0;

        // Count total invoices
        selectedEntities.forEach(entity => {

            const participantMap = new Map();

            entity.services.forEach(service => {

                const participantId = service.Client__r.Id;

                if (!participantMap.has(participantId)) {
                    participantMap.set(participantId, []);
                }

                participantMap.get(participantId).push(service);

            });

            totalInvoices += participantMap.size;
        });

        let invoiceIndex = 0;
        // LOOP ENTITY
        for (const entity of selectedEntities) {
            console.log('Processing Entity:', entity.entityName);
            const participantMap = new Map();
            // if (!entity.entityId) {
            //     console.warn('⚠️ Entity Id missing:', entity.entityName);
            //     continue;
            // }
            if (!entity.services || entity.services.length === 0) {
                console.warn('⚠️ No services found for Entity:', entity.entityName);
                continue;
            }
            entity.services.forEach(service => {
                const participantId = service.Client__r.Id;
                if (!participantId) {
                    console.warn('Participant Id missing for service:', service.Id);
                    return;
                }
                if (!participantMap.has(participantId)) {
                    participantMap.set(participantId, []);
                }
                participantMap.get(participantId).push(service);
            });
            console.log( 'Participants inside entity:',  participantMap.size );
            const allParticipantKeys = Array.from(participantMap.keys());
            console.log( 'Participant Ids:',  allParticipantKeys);

             // LOOP PARTICIPANTS
            for (const key of allParticipantKeys) {
                console.log('Processing Participant:', key);
               
                const participantServices = participantMap.get(key) || [];
                if (participantServices.length === 0) {
                    console.warn('⚠️ No services found for Participant:', key);
                    continue;
                }
                console.log( 'participantServices:', JSON.stringify(participantServices));

                const rawServiceDates = participantServices
                    .map(service => service.ServiceDate || service.Service_Date__c)
                    .filter(date => date);

                console.log('RAW Service Dates:', JSON.stringify(rawServiceDates));

                const serviceDates = rawServiceDates
                    .map(date => {
                        const [day, month, year] = date.split('/');
                        return new Date(Number(year), Number(month) - 1, Number(day));
                    })
                    .filter(date => !isNaN(date.getTime()))
                    .sort((a, b) => a - b);

                console.log('Sorted Service Dates:', serviceDates);

                this.serviceStartDate = serviceDates.length
                    ? `${serviceDates[0].getFullYear()}-${String(serviceDates[0].getMonth() + 1).padStart(2, '0')}-${String(serviceDates[0].getDate()).padStart(2, '0')}`
                    : '';

                this.serviceEndDate = serviceDates.length
                    ? `${serviceDates[serviceDates.length - 1].getFullYear()}-${String(serviceDates[serviceDates.length - 1].getMonth() + 1).padStart(2, '0')}-${String(serviceDates[serviceDates.length - 1].getDate()).padStart(2, '0')}`
                    : '';

                console.log('Service Start Date:', this.serviceStartDate);
                console.log('Service End Date:', this.serviceEndDate);

                try {
                    const invoiceDate = new Date();
                    const dueDays = Number(this.orgInvoiceDueDays || 0);

                    const dueDate = new Date(invoiceDate);
                    dueDate.setDate(dueDate.getDate() + dueDays);

                    const invoiceDateString = invoiceDate.toISOString().split('T')[0];
                    const dueDateString = dueDate.toISOString().split('T')[0];

                    console.log('Invoice Due Days:', dueDays);
                    console.log('Invoice Date:', invoiceDateString);
                    console.log('Calculated Due Date:', dueDateString);

                    // Reset
                    this.xeroSalesEntryList = [];
                    this.xeroSalesEntry =this.xeroEmptyAccoutDetails();

                    this.xeroSalesEntry = {
                        entityName: entity.entityName ||'',
                        entityProfileId:entity.entityId || '',
                        InvoiceDate: invoiceDateString,
                        dueDate: dueDateString || null,
                        Status: 'Issued',
                        participantID: key,
                        ServicesList: '',
                        taxInclusive: false,
                        InvoiceNo: '',
                        serviceStartDate: this.serviceStartDate,
                        serviceEndDate:  this.serviceEndDate
                    };
                    console.log( 'xeroSalesEntry:',JSON.stringify(this.xeroSalesEntry) );
                    

                    // Add Service Rows
                   
                    /* participantServices.forEach(service => {
                        if (!service.Id) {
                            console.warn('⚠️ Service Id missing');
                            return;
                        }
                        console.log('Adding Service:', service.Id);
                        this.addRowForXero(service);
                    }); */

                    participantServices.forEach(service => {

                        if (!service.Id) {
                            return;
                        }

                        this.addRowForXero(service);

                        if (
                            service.ParticipantReimbrusements__r &&
                            Array.isArray(service.ParticipantReimbrusements__r)
                        ) {

                            service.ParticipantReimbrusements__r.forEach(rec => {

                                if ((rec.Reimbrusement_Amount__c || 0) <= 0) {
                                    return;
                                }

                                this.xeroSalesEntryList.push({

                                    Id: Date.now() + Math.floor(Math.random() * 1000),

                                    sno: this.xeroSalesEntryList.length + 1,

                                    Description__c:
                                        `Reimbursement - ${rec.Reimbrusment_Support_item__c}`,

                                    Quantity__c: rec.Reimbrusment_Quantity__c, 

                                    UnitPrice__c: rec.Reimbrusment_Rate__c,

                                    Amount__c: rec.Reimbrusment_Rate__c,

                                    subTotal: rec.Reimbrusement_Amount__c,

                                    tax: '0%',

                                    taxvalue: '0%',

                                    taxAmount: 0,

                                    totalAmount: rec.Reimbrusement_Amount__c,

                                    lineItems: rec.Reimbrusment_line_item__c,
                                    //serviceDate:rec.Services_and_Support_Plan__r.Date_of_Service__c || ''
                                    serviceDate: rec?.Services_and_Support_Plan__r?.Date_of_Service__c ?? ''
                                });

                            });

                        }

                    });



                    this.xeroSalesEntry.ServicesList = participantServices.map(s => s.Id).join(',');
                    console.log('📄 ServicesList:',this.xeroSalesEntry.ServicesList);
                    // Recalculate totals
                    this.recalculateTotalsForXero();

                    console.log('🧮 Totals recalculated');
                    console.log('🧾 xeroSalesEntry (final):', JSON.stringify(this.xeroSalesEntry));
                    console.log('📦 xeroSalesEntryList:',  JSON.stringify(this.xeroSalesEntryList));

                    console.log('📌 STEP 5: Sending to Apex createUpdateXeroInvoice...');

                    const updateResult = await createUpdateXeroInvoice({
                        salesEntryJson: JSON.stringify(this.xeroSalesEntry),
                        salesEntryListJson: JSON.stringify(this.xeroSalesEntryList),
                        amountEntryJson: JSON.stringify(this.amountarrey),
                        isParticipantInvoice: true
                    });

                    console.log('✅ Apex RESPONSE:', JSON.stringify(updateResult));

                    const tempInvoiceId = updateResult?.Id;

                    if (!tempInvoiceId) {
                        console.error('❌ No Invoice Id returned from Apex');
                        continue;
                    }

                    console.log('🆔 Temporary Invoice ID:', tempInvoiceId);

                    // FETCH INVOICE FOR PDF
                    console.log(' Fetching invoice for PDF...');

                    try {

                        const response =
                            await getAccountingInvoiceByIdXero({
                                invoiceId: tempInvoiceId
                            });

                        console.log('📄 Invoice Data Returned:',
                            JSON.stringify(response));

                        this.invRecords = response;
                        await this.generateBase64Data();

                    } catch (error) {
                        console.error('❌ Error fetching invoice:', error);
                    }

                    // PROGRESS BAR
                    invoiceIndex++;
                    this.progressValue = Math.round( (invoiceIndex / totalInvoices) * 100 );

                    console.log('Progress:', this.progressValue);
                } catch (error) {

                    console.error(`❌ ERROR processing participant ${key}:`, error);
                    //this.showProgressBar = false;
                }
                //  WAIT BEFORE NEXT
                console.log('⏸ Waiting 2 seconds...');
                await this.sleep(2000);
            }
        }
        // FINAL CLEANUP
        setTimeout(() => {
            console.log('🔄 FINAL CLEANUP STARTED');
            this.refreshTimestamp = Date.now();
            this.refreshTimestamp1 = Date.now();
            refreshApex(this.wiredBulkServicesResultForXero);
            refreshApex(this.wiredResult);

            this.isInvoiceflag = true;
            this.showProgressBar = false;
            this.progressValue = 0;
            this.disableBool = true;
            this.showGenerateInvoicePopup = false;
             this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Invoice generated successfully.',
                    variant: 'success'
                })
            );

            console.log('🎉 All participants processed successfully');
        }, totalInvoices * 3000);
        console.log('🏁 ===== handleXeroInvoiceGeneration COMPLETED =====');
    }

    // Helper sleep function
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

 

        async generateBase64Data() {

            console.log('=================================');
            console.log('Selected Invoice Format:', this.selectedFormat);
            console.log('=================================');

            switch (this.selectedFormat) {

                case 'format1':
                    await this.generateFormat1PDF();
                    break;

                case 'format2':
                    await this.generateFormat2PDF();
                    break;

                case 'format3':
                    await this.generateFormat3PDF();
                    break;

                case 'format4':
                    await this.generateFormat4PDF();
                    break;

                case 'format5':
                   await this.generateFormat5PDF();
                  
                    break;

                case 'format6':
                    await this.generateFormat6PDF();
                    break;

                case 'format7':
                  //  await this.generateFormat7PDF();
                   await this.generateFormat8PDF();
                    break;

                default:
                    console.warn(
                        'No invoice format selected. Using Format 1.'
                    );

                    await this.generateFormat1PDF();
                    break;
            }
        }


    async generateFormat1PDF() {    
            console.log('jspdfentered');
            const { jsPDF } = window.jspdf;
            // var doc = new jsPDF();
            var doc = new window.jspdf.jsPDF();
            const invoice = this.invRecords[0];
            console.log('INVOICE RECORDS'+JSON.stringify(invoice));
   
            //var statePostalWithoutCommas = this.invRecords[0].Company__r.Address__c.replace(/,/g, " ");
           
            // doc.addImage(this.orgLogo, 'PNG', 20, 5, 10, 10, );
       
            doc.setFont("Roboto-Bold", "bold");
            //doc.setFontSize(20);
            //doc.text("DRAFT INVOICE", 20,25 );
            // doc.setTextColor(0,102,255);
            doc.setTextColor(0,0,0);
            doc.setFontSize(12);
           
            let headerY = 15; 

            if (this.orgLogo) {
                try {

                    const maxWidth = 40;
                    const maxHeight = 20;

                    // Get original logo size
                    const imgProps = doc.getImageProperties(this.orgLogo);

                    let imgWidth = imgProps.width;
                    let imgHeight = imgProps.height;

                    // Calculate scale without stretching
                    const scale = Math.min(
                        maxWidth / imgWidth,
                        maxHeight / imgHeight
                    );

                    imgWidth = imgWidth * scale;
                    imgHeight = imgHeight * scale;


                    // Center logo inside 40x20 area
                    const logoX = 10 + (maxWidth - imgWidth) / 2;
                    const logoY = 5 + (maxHeight - imgHeight) / 2;


                    doc.addImage(
                        this.orgLogo,
                        'PNG',
                        logoX,       // X
                        logoY,       // Y
                        imgWidth,    // proportional width
                        imgHeight    // proportional height
                    );


                    headerY = 30;   // text starts below logo

                } catch (e) {

                    console.log('Org logo error:', e);

                }
            }

            doc.text(this.orgName.toUpperCase(), 10, headerY); 
            //console.log('orgname '+this.orgname);    
            console.log('616');
            if (this.accountingService === 'Tesseract System') {
                doc.setTextColor(0,0,0);
                doc.setFont("Roboto-Bold", "bold");
                doc.setFontSize(12);
                doc.text("ABN: "+ invoice.Company__r.ABN__c, 10, headerY + 5);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        
            
                doc.setFontSize(10);
                doc.text(invoice.Company__r.Address_Latest__Street__s+",", 10,headerY + 10 );
                doc.text(`${invoice.Company__r.Address_Latest__City__s} ${invoice.Company__r.Address_Latest__StateCode__s} ${invoice.Company__r.Address_Latest__PostalCode__s},`, 10, headerY + 15);
                // doc.text("Contact: "+(invoice.Company__r.Phone_Number__c || ''), 10, headerY + 20);
                doc.text("Contact: "+(invoice.Company__r.Phone_Number__c || ''), 10, headerY + 20);
            
            } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                doc.setTextColor(0,0,0);
                doc.setFont("Roboto-Bold", "bold");
                doc.setFontSize(12);
                doc.text("ABN: "+ invoice.Participant__r.Facility__r.ABN__c, 10, headerY + 5);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        
            
                doc.setFontSize(10);
                doc.text(invoice.Participant__r.Facility__r.Address__Street__s+",", 10,headerY + 10 );
                doc.text(`${invoice.Participant__r.Facility__r.Address__City__s} ${invoice.Participant__r.Facility__r.Address__StateCode__s} ${invoice.Participant__r.Facility__r.Address__PostalCode__s},`, 10, headerY + 15);
                //doc.text("Contact: "+(invoice.Participant__r.Facility__r.Phone__c || ''), 10, headerY + 20);
                doc.text("Contact: "+(invoice.Participant__r.Facility__r.Phone__c || ''), 10, headerY + 20);
            
            }
   
            
            let invoiceHeaderY = headerY; 
            // top  left side box start  
            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(12);
          // doc.text("Invoice Number", 150, 24);
            doc.text("TAX  INVOICE", 130, invoiceHeaderY);
            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(12);
            doc.text(invoice.Name, 130, invoiceHeaderY + 5);
   
       
            const oldDate = invoice.Invoice_Date__c || '';
            const arr = oldDate.split('-');
            const newDate = arr[2]+'/'+arr[1]+'/'+arr[0];      
            //doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);
            // doc.text("Date Issued: "+newDate, 129, invoiceHeaderY + 10);
            doc.text("Date Issued", 130, invoiceHeaderY + 10);
            doc.text(":", 155, invoiceHeaderY + 10);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(newDate, 176, invoiceHeaderY + 10, {
                align: "right"
            });
            //doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            //doc.setFontSize(10);

            const oldDueDate = invoice.Due_Date__c || '';
            const dueArr = oldDueDate.split('-');
            const newDueDate = dueArr[2]+'/'+dueArr[1]+'/'+dueArr[0];      
           // doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setFont("Roboto-Bold", "bold");
            //doc.setFontSize(10);
            //doc.text("Due Date: "+newDueDate, 129, invoiceHeaderY + 15);
            doc.text("Due Date", 130, invoiceHeaderY + 15);
            doc.text(":", 155, invoiceHeaderY + 15);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(newDueDate, 176, invoiceHeaderY + 15, {
                align: "right"
            });
            //doc.setFontSize(10);

            const oldServiceStartDate = invoice.Service_Start_Date__c || '';
            const startArr = oldServiceStartDate.split('-');
            const newServiceStartDate = oldServiceStartDate
                ? startArr[2] + '/' + startArr[1] + '/' + startArr[0]
                : '';

            const oldServiceEndDate = invoice.Service_End_Date__c || '';
            const endArr = oldServiceEndDate.split('-');
            const newServiceEndDate = oldServiceEndDate
                ? endArr[2] + '/' + endArr[1] + '/' + endArr[0]
                : '';

            const servicePeriod =
                newServiceStartDate && newServiceEndDate
                    ? newServiceStartDate + ' to ' + newServiceEndDate
                    :  '';

            //doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setFont("Roboto-Bold", "bold");
            doc.text("Service Period", 130, invoiceHeaderY + 20);
            doc.text(":", 155, invoiceHeaderY + 20);
            //doc.setFontSize(10);
            //doc.text("Service Period: " + servicePeriod, 129, invoiceHeaderY + 20);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(servicePeriod, 200, invoiceHeaderY + 20, {
                align: "right"
            });

            let fileReference='';
            console.log('fileReference  1 '+fileReference );
            console.log('invoice.Participant__r ==> '+invoice.Participant__r );
            if (invoice.Participant__r) {
                //  console.log('invoice.Participant__r ==> '+JSON.stringify(invoice.Participant__r ))
                //  fileReference = invoice.Participant__r.First_Name__c  +' '+ invoice.Participant__r.Last_Name__c ;
                fileReference = invoice.Participant__r.Name__c ? invoice.Participant__r.Name__c : '';
                 console.log('fileReference  1 '+fileReference );
              }
           
            // doc.text("TAX INVOICE To: "+fileReference , 10, 72);   

            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            let taxInvoiceY = headerY + 40;

            doc.text(
                "Tax Invoice To:",
                10,
                taxInvoiceY
            );

            let participantStartY = taxInvoiceY + 6;

            const participant = invoice.Participant__r || {};

            // ✅ Correct participant name
            const participantName = participant.Name__c || '';
            const participantDob = participant.Date_Of_Birth__c || '';
            const formattedParticipantDob = new Date(participantDob)
                .toLocaleDateString('en-GB');
            console.log('participantDob : ',formattedParticipantDob);


            // ✅ Address in ONE LINE (comma separated)
            const participantAddress = [
                participant.Address__Street__s,
                participant.Address__City__s,
                participant.Address__StateCode__s,
                participant.Address__PostalCode__s
            ] 
          //    const participantAddress = [
          //     participant?.Facility__r?.Address__Street__s,
          //     participant?.Facility__r?.Address__City__s,
          //     participant?.Facility__r?.Address__StateCode__s,
          //     participant?.Facility__r?.Address__PostalCode__s
          // ]
            .filter(Boolean)          // removes null / undefined
            .join(', ');              // joins with commas

            // ✅ NDIS number (safe)
            const participantNDIS = participant.NDIS_Participant_ID__c || '';

            // Font size same style as Payable To
            doc.setFontSize(10);

            // Participant Name
            doc.setFont("Roboto-Bold", "bold");
            doc.text("Name", 10, participantStartY);
            doc.text(":", 55, participantStartY);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantName, 58, participantStartY);

            // Participant Address (single line)
            doc.setFont("Roboto-Bold", "bold");
            doc.text("DOB", 10, participantStartY + 5);
            doc.text(":", 55, participantStartY + 5);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(formattedParticipantDob, 58, participantStartY + 5, {
                maxWidth: 130   // keeps it clean on page
            });

            doc.setFont("Roboto-Bold", "bold");
            doc.text("Address", 10, participantStartY + 10);
            doc.text(":", 55, participantStartY + 10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantAddress, 58, participantStartY + 10, {
                maxWidth: 130   // keeps it clean on page
            });


     
            if (participantNDIS) {
                doc.setFont("Roboto-Bold", "bold");
                doc.text("NDIS Number", 10, participantStartY + 15);
                doc.text(":", 55, participantStartY + 15);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(participantNDIS, 58, participantStartY + 15);
            }

            // ✅ IMPORTANT: push table BELOW participant section
            let participantEndY = participantStartY + 21;



           
            function addFooter(doc) {
                let pageHeight = doc.internal.pageSize.height; // Get page height
                let footerY = pageHeight; // Footer position
        
                // Draw footer line
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.2);
                doc.line(0, footerY - 12, 210, footerY - 12);
        
                // Footer text
                doc.setFontSize(10);
            /*  const logo = My_Resource + '/myResource/images/FooterLogo.jpg';
                const img = new Image();
                img.src = logo;
            
                doc.addImage(img, 'JPEG', 30, footerY - 11, 30, 10); */
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text("*Terms and Conditions apply", 10, footerY-5);
            
                // Centered Footer Text
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text("Office Use Only", 90, footerY-5);
        
                // Page Number
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(`${doc.internal.getNumberOfPages()}`, 200, footerY-5);
            }
           
            let yPosition = participantEndY + 6; // spacing before table

            // let yPosition = 82;
            var result = [];
            var subTotal = 0;
            let tabledata = [];
            if (this.accountingService === 'Tesseract System') {
                  tabledata = this.invRecords[0].Accounting_Journal_Entry__r;
                console.log('INVOICE in Accounting '+JSON.stringify(tabledata));
            } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                  tabledata = this.invRecords[0].Xero_Invoice_Entries__r;
                  console.log('INVOICE in Xero '+JSON.stringify(tabledata));
            }
           
          
           
            tabledata.forEach(record => {
                console.log('record.Service_Cancel_Payment__c : ', record.Service_Cancel_Payment__c);
                console.log('record.Total_Amount__c : ', record.Total_Amount__c);

                const isCancelled = record.Service_Cancel__c === true;

                const qtyValue = isCancelled ? "-" : record.Quantity__c.toFixed(2);

                const unitPriceValue = isCancelled
                    ? "-"
                    : record.Unit_Price__c.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

                const amountValue = isCancelled
                    ? Number(record.Service_Cancel_Payment__c || 0).toLocaleString('en-US', { 
                        style: 'currency', 
                        currency: 'USD' 
                    })
                    : record.Total_Amount__c.toLocaleString('en-US', { 
                        style: 'currency', 
                        currency: 'USD' 
                    });
                console.log('amountValue : ', amountValue);
                // subtotal only adds non-cancel entries OR add canceled payment?  
                // (Your earlier code added only Total_Amount__c, so follow same logic)
                subTotal += isCancelled ? Number(record.Service_Cancel_Payment__c || 0) : record.Total_Amount__c;

                result.push([
                    record.Line_Items__c,
                    record.Description__c,
                    qtyValue,
                    unitPriceValue,
                    record.Tax__c + '%',
                    amountValue
                ]);
            });

            console.log(' record RESULT'+JSON.stringify(result));
           
            // Adding subtotal, GST, and total rows
            result.push([{ content: "*Taxes are Exclusive", styles: { textColor: [128, 128, 128] ,overflow: 'visible'} }, "", "", "", "Sub Total:", '$' + subTotal.toFixed(2)]);
            result.push(["", "", "", "", "Total GST:", '$' + invoice.GST__c.toFixed(2)]);
            result.push(["", "", "", "", "Total:", '$' + invoice.Total_Amount__c.toFixed(2)]);
           console.log('RESULT'+JSON.stringify(result));
              console.log('RESULT'+JSON.stringify(result));
             console.log(
                'autoTable exists =>',
                typeof doc.autoTable
            );
            // Generating table using autoTable
            console.log('typeof doc.autoTable = ', typeof doc.autoTable);
            console.log('typeof window.autoTable = ', typeof window.autoTable);
            console.log('typeof window.jspdf.autoTable = ', typeof window.jspdf?.autoTable);
            console.log('BEFORE AUTOTABLE');
            doc.autoTable({
                startY: yPosition, // Starting Y position
                head: [["Support Item","Description", "Qty", "Rate", "Tax", "Amount"]],
                body: result,
                theme: "plain",
                margin: { left: 10 },
                headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], font: "Roboto-Bold", fontStyle: "bold", },
                bodyStyles: { font: "Helvetica", font: "Roboto-VariableFont_wdth,wght", fontStyle: "normal", },
                columnStyles: {
                1: { cellWidth: 50, halign: "left" },  // Description left-aligned
                2: { cellWidth: 25, halign: "left" },  // Qty left-aligned
                3: { cellWidth: 25, halign: "left" },  // Rate left-aligned
                4: { cellWidth: 25, halign: "right" }, // Tax right-aligned
                5: { cellWidth: 35, halign: "right" },
                6: { cellWidth: 35, halign: "right" }   // Amount right-aligned
                },
                didParseCell: function (data) {
                    var columnText = data.row.raw[3]; // Get column text
                    if (data.row.index === 0) {
                        if (data.column.index === 4 || data.column.index === 5) {
                            data.cell.styles.halign = "right";
                        } else {
                            data.cell.styles.halign = "left";
                        }
                    }
                    // Make Sub Total, Total GST, and Total bold
                    if ([ "Total:"].includes(columnText)) {
                    data.cell.styles.font = "Roboto-Bold";
                    data.cell.styles.fontStyle = "bold";
                    }
                },

                didDrawCell: function (data) {  
                    var doc = data.doc;
                    var cell = data.cell;
                    var rowIndex = data.row.index;
                    var totalRowsCount = result.length; // Total rows including subtotal, GST, and total
                
                    // Get the text of the fourth column (index 3) to check row type
                    var columnText = data.row.raw[4];
        
                    // Apply border only to normal rows & total row
                    if (!["Sub Total:", "Total GST:"].includes(columnText)) {
                        doc.setDrawColor(0, 0, 0); // Black border
                        doc.setLineWidth(0.2);
        
                        // Top border (for first row or total row)
                        if (rowIndex === 0) {
                            doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
                        }
        
                        // Bottom border (for normal rows and total row)
                        if (rowIndex < totalRowsCount - 1 ) {
                            doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
                        }
                    
                    }
                    if (columnText === "Total:") {
                        doc.setDrawColor(0, 0, 0); // Black border
                        doc.setLineWidth(0.2);
                    
                        if (data.column.index === 4 || data.column.index === 5 ) {
                    
                        // Top border
                        doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
        
                        // Bottom border
                        doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
                    }
                
                    
                    }
                },
                didDrawPage: function (data) {
                
                    // Always add the footer on each page
                    addFooter(data.doc);
                }
            });
           console.log('AFTER AUTOTABLE');
            let finalYPosition = doc.lastAutoTable.finalY;
           // addFooter(doc);
   
       
       
            let availableSpace = doc.internal.pageSize.height-finalYPosition;
            console.log('available Space ' +availableSpace);
           
            if(availableSpace >100){
                // Adding payment details at the bottom
                yPosition=finalYPosition + 35;
                doc.setDrawColor(0, 0, 0); // Black color
                doc.setLineWidth(0.5);
                doc.setLineDash([1, 1]); // Dotted line pattern (2px dash, 2px gap)
                doc.line(10, yPosition, 200, yPosition); // (startX, startY, endX, endY)
                doc.setLineDash();
               
                doc.setFontSize(10);
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Payable to:", 10, yPosition + 6);
               
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Bank", 10, yPosition + 12);
                doc.text(":", 40, yPosition + 12);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.bank || " ", 42, yPosition + 12);
   
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Account Name", 10, yPosition + 16);
                doc.text(":", 40, yPosition + 16);      
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.accountName || " ", 42, yPosition + 16);
   
                doc.setFont("Roboto-Bold", "bold");
                doc.text("BSB", 10, yPosition + 20);
                doc.text(":", 40, yPosition + 20);      
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.bsb || " ", 42, yPosition + 20);
   
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Account Number", 10, yPosition + 24);
                doc.text(":", 40, yPosition + 24);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.accountNo || " ", 42, yPosition + 24);
   
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
              //  doc.text("*Terms and Conditions apply", 10, yPosition + 44);
               /*  doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(169, 169, 169);
                doc.text("All terms and conditions apply.", 10, yPosition + 48);
                */ doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                addFooter(doc);
   
            }else{
                doc.addPage();
   
                yPosition = 25;
                doc.setDrawColor(0, 0, 0); // Black color
                doc.setLineWidth(0.5);
                doc.setLineDash([1, 1]); // Dotted line pattern (2px dash, 2px gap)
                doc.line(10, yPosition, 200, yPosition); // (startX, startY, endX, endY)
                doc.setLineDash();
               
               
               
                doc.setFontSize(10);
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Payable to:", 10, yPosition + 6);
               
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Bank:", 10, yPosition + 12);
                doc.text(":", 40, yPosition + 12);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.bank || " ", 42, yPosition + 12);
   
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Account Name:", 10, yPosition + 16);
                doc.text(":", 40, yPosition + 16);      
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.accountName || " ", 42, yPosition + 16);
   
                doc.setFont("Roboto-Bold", "bold");
                doc.text("BSB:", 10, yPosition + 20);
                doc.text(":", 40, yPosition + 20);      
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.bsb || " ", 42, yPosition + 20);
   
                doc.setFont("Roboto-Bold", "bold");
                doc.text("Account Number:", 10, yPosition + 24);
                doc.text(":", 40, yPosition + 24);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(this.accountNo || " ", 42, yPosition + 24);
   
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
              //  doc.text("*Terms and Conditions apply", 10, yPosition + 44);
               /*  doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(169, 169, 169);
                doc.text("All terms and conditions apply.", 10, yPosition + 48); */
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
   
                addFooter(doc);
            }
           
       
       
            this.base64string = btoa(doc.output());
           
           
            console.log('Generated PDF Base64: ' + this.base64string);
            console.log('Generated PDF Name: ' + this.invRecords[0].Name);
            console.log('Generated recordId: ' + this.invRecords[0].Id);
        
            let objectName;
            if (this.accountingService === 'Tesseract System') {
            objectName = 'AccountingInvoice';
            } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                objectName = 'XeroInvoice';
            }
            console.log('objectName : ', objectName);
            
            const result1 = await uploadFile({
                base64: JSON.stringify(this.base64string),
                filename: this.invRecords[0].Name + '.pdf',
                recordId: this.invRecords[0].Id,
                obj: objectName
            });

            console.log('data in uploadFile', result1);
            

            // setTimeout(() => {

            //     // Show success toast
            //     const evt = new ShowToastEvent({
            //         title: 'Success',
            //         message: 'Invoice generated successfully.',
            //         variant: 'success',
            //         mode: 'dismissable'
            //     });

            //     this.dispatchEvent(evt);

            //     console.log('PDF generated and uploaded successfully');

            //     this.isInvoiceflag = true;
            //     this.showLoadingSpinner = false;
            //     this.selectedRecordMap = new Map();
            //     this.invRecords = [];

            //     refreshApex(this.wiredResult);
            //     refreshApex(this.wiredBulkServicesResult);

            // }, 2000);         
 
    }

    async generateFormat2PDF() {    
        console.log('jspdfentered');

        const { jsPDF } = window.jspdf;
        // var doc = new jsPDF();
        var doc = new window.jspdf.jsPDF();
        console.log('[PDF] Registered fonts in Format 2:', JSON.stringify(Object.keys(doc.getFontList()))); 
        const invoice = this.invRecords[0];

        console.log('INVOICE RECORDS' + JSON.stringify(invoice));

        // ============================================================
        // FORMAT 1 HEADER - CHANGED ONLY THIS SECTION
        // ============================================================

        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.setFontSize(10);

        const pageWidth = doc.internal.pageSize.getWidth();

        let headerY = 15;

        // ------------------------------------------------------------
        // LOGO
        // ------------------------------------------------------------

        if (this.orgLogo) {
            try {
                const maxWidth = 25;
                const maxHeight = 22;

                const imgProps = doc.getImageProperties(this.orgLogo);

                let imgWidth = imgProps.width;
                let imgHeight = imgProps.height;

                const scale = Math.min(
                    maxWidth / imgWidth,
                    maxHeight / imgHeight
                );

                imgWidth = imgWidth * scale;
                imgHeight = imgHeight * scale;

                const logoX = 10 + (maxWidth - imgWidth) / 2;
                const logoY = headerY + (maxHeight - imgHeight) / 2;

                doc.addImage(
                    this.orgLogo,
                    'PNG',
                    logoX,
                    logoY,
                    imgWidth,
                    imgHeight
                );

            } catch (e) {
                console.log('Org logo error:', e);
            }
        }

        // ------------------------------------------------------------
        // VERTICAL SEPARATOR
        // ------------------------------------------------------------

        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);

        doc.line(
            38,
            headerY,
            38,
            headerY + 23
        );

        // ------------------------------------------------------------
        // COMPANY NAME
        // ------------------------------------------------------------

        const companyX = 43;

        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(12);

        doc.text(
            this.orgName || '',
            companyX,
            headerY + 6
        );

        // ------------------------------------------------------------
        // COMPANY DETAILS
        // ------------------------------------------------------------

        if (this.accountingService === 'Tesseract System') {

            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);

            doc.text(
                "ABN",
                companyX,
                headerY + 11
            );

            doc.text( ":", companyX+14, headerY + 11);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(
                invoice.Company__r.ABN__c || '',
                companyX + 16,
                headerY + 11
            );

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(
                "Address",
                companyX,
                headerY + 16
            );

        doc.text( ":", companyX+14, headerY + 16);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(
                `${invoice.Company__r.Address_Latest__Street__s || ''},${invoice.Company__r.Address_Latest__City__s || ''} ${invoice.Company__r.Address_Latest__StateCode__s || ''} ${invoice.Company__r.Address_Latest__PostalCode__s || ''}`,
                companyX + 16,
                headerY + 16,
                {
                    maxWidth: 145
                }
            );

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(
                "Contact",
                companyX,
                headerY + 21
            );
            doc.text( ":", companyX+14, headerY + 21);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(
                invoice.Company__r.Phone_Number__c || '',
                companyX + 16,
                headerY + 21
            );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            doc.text(
                "ABN",
                companyX,
                headerY + 11
            );

            doc.text( ":", companyX+14, headerY + 11);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            
            doc.text(
                invoice.Participant__r.Facility__r.ABN__c || '',
                companyX + 16,
                headerY + 11
            );

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(
                "Address",
                companyX,
                headerY + 16
            );

            doc.text( ":", companyX+14, headerY + 16);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                `${invoice.Participant__r.Facility__r.Address__Street__s || ''},${invoice.Participant__r.Facility__r.Address__City__s || ''} ${invoice.Participant__r.Facility__r.Address__StateCode__s || ''} ${invoice.Participant__r.Facility__r.Address__PostalCode__s || ''}`,
                companyX + 16,
                headerY + 16,
                {
                    maxWidth: 145
                }
            );

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(
                "Contact",
                companyX,
                headerY + 21
            );

            doc.text( ":", companyX+14, headerY + 21);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(
                invoice.Participant__r.Facility__r.Phone__c || '',
                companyX + 16,
                headerY + 21
            );
        }

        // ------------------------------------------------------------
        // HEADER LINE
        // ------------------------------------------------------------

        doc.setDrawColor(215, 215, 215);
        doc.setLineWidth(0.3);

        doc.line(
            10,
            headerY + 29,
            pageWidth - 10,
            headerY + 29
        );

        // ------------------------------------------------------------
        // TAX INVOICE TO + INVOICE NUMBER
        // ------------------------------------------------------------

        doc.setFontSize(10);
        doc.setFont("Roboto-Bold", "bold");

        doc.setTextColor(50, 50, 50);

        let taxInvoiceY = headerY + 39;

        doc.text(
            "Tax Invoice To:",
            10,
            taxInvoiceY
        );

        // Invoice Number - right side

        doc.setFont("Roboto-Bold", "bold");

        doc.setTextColor(0, 0, 0);

        doc.text(
            invoice.Name || '',
            pageWidth - 10,
            taxInvoiceY,
            {
                align: "right"
            }
        );

        // ------------------------------------------------------------
        // PARTICIPANT DETAILS
        // ------------------------------------------------------------

        let participantStartY = taxInvoiceY + 7;

        const participant = invoice.Participant__r || {};

        // Correct participant name
        const participantName = participant.Name__c || '';

        const participantDob = participant.Date_Of_Birth__c || '';

        let formattedParticipantDob = '';

        if (participantDob) {
            const dobDate = new Date(participantDob);

            if (!isNaN(dobDate.getTime())) {
                formattedParticipantDob =
                    dobDate.toLocaleDateString('en-GB');
            }
        }

        console.log(
            'participantDob : ',
            formattedParticipantDob
        );

        // Address in ONE LINE
        const participantAddress = [
            participant.Address__Street__s,
            participant.Address__City__s,
            participant.Address__StateCode__s,
            participant.Address__PostalCode__s
        ]
            .filter(Boolean)
            .join(', ');

        // NDIS number
        const participantNDIS =
            participant.NDIS_Participant_ID__c || '';

        doc.setFontSize(9);

        // ------------------------------------------------------------
        // PARTICIPANT NAME
        // ------------------------------------------------------------

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text("Name", 10, participantStartY);
        doc.text(":", 33, participantStartY);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(participantName, 36, participantStartY, { maxWidth: 105 });

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("DOB", 10, participantStartY + 5);
        doc.text(":", 33, participantStartY + 5);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(formattedParticipantDob, 36, participantStartY + 5, { maxWidth: 105 });

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Address", 10, participantStartY + 10);
        doc.text(":", 33, participantStartY + 10);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(participantAddress, 36, participantStartY + 10, { maxWidth: 105 });

        if (participantNDIS) {
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("NDIS Number", 10, participantStartY + 15);
            doc.text(":", 33, participantStartY + 15);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantNDIS, 36, participantStartY + 15, { maxWidth: 100 });
        } 
        // ------------------------------------------------------------
            // DATE ISSUED
            // ------------------------------------------------------------

        // ------------------------------------------------------------
        // DATE ISSUED
        // ------------------------------------------------------------

        const oldDate =
            invoice.Invoice_Date__c || '';

        let newDate = '';

        if (oldDate) {
            const arr = oldDate.split('-');

            if (arr.length === 3) {
                newDate =
                    arr[2] + '/' +
                    arr[1] + '/' +
                    arr[0];
            }
        }

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Date Issued",
            130,
            participantStartY + 5
        );

        doc.text(
            ":",
            155,
            participantStartY + 5
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDate,
            176,
            participantStartY + 5,
            {
                align: "right"
            }
        );

        // ------------------------------------------------------------
        // DUE DATE
        // ------------------------------------------------------------

        const oldDueDate =
            invoice.Due_Date__c || '';

        let newDueDate = '';

        if (oldDueDate) {
            const dueArr = oldDueDate.split('-');

            if (dueArr.length === 3) {
                newDueDate =
                    dueArr[2] + '/' +
                    dueArr[1] + '/' +
                    dueArr[0];
            }
        }

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Due Date",
            130,
            participantStartY + 10
        );

        doc.text(
            ":",
            155,
            participantStartY + 10
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDueDate,
            176,
            participantStartY + 10,
            {
                align: "right"
            }
        );

        const oldServiceStartDate =
                invoice.Service_Start_Date__c || '';

            let newServiceStartDate = '';

            if (oldServiceStartDate) {
                const startArr = oldServiceStartDate.split('-');

                if (startArr.length === 3) {
                    newServiceStartDate =
                        startArr[2] + '/' +
                        startArr[1] + '/' +
                        startArr[0];
                }
            }

            const oldServiceEndDate =
                invoice.Service_End_Date__c || '';

            let newServiceEndDate = '';

            if (oldServiceEndDate) {
                const endArr = oldServiceEndDate.split('-');

                if (endArr.length === 3) {
                    newServiceEndDate =
                        endArr[2] + '/' +
                        endArr[1] + '/' +
                        endArr[0];
                }
            }

            const servicePeriod =
                newServiceStartDate && newServiceEndDate
                    ? newServiceStartDate + ' to ' + newServiceEndDate
                    : '';

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "Service Period",
                130,
                participantStartY + 15
            );

            doc.text(
                ":",
                155,
                participantStartY + 15
            );

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                servicePeriod,
                200,
                participantStartY + 15,
                {
                    align: "right"
                }
            );
        // IMPORTANT: push table BELOW participant section
        let participantEndY =
            participantStartY + 21;

        // ============================================================
        // FROM HERE DOWN - YOUR ORIGINAL CODE
        // ============================================================

        function addFooter(doc) {
            let pageHeight = doc.internal.pageSize.height;
            let footerY = pageHeight;

            // Draw footer line
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.2);
            doc.line(0, footerY - 12, 210, footerY - 12);

            // Footer text
            doc.setFontSize(10);
        /*  const logo = My_Resource + '/myResource/images/FooterLogo.jpg';
            const img = new Image();
            img.src = logo;

            doc.addImage(img, 'JPEG', 30, footerY - 11, 30, 10); */

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(0, 0, 0);
            doc.text("*Terms and Conditions apply", 10, footerY - 5);

            // Centered Footer Text
            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(0, 0, 0);
            doc.text("Office Use Only", 90, footerY - 5);

            // Page Number
            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(`${doc.internal.getNumberOfPages()}`, 200, footerY - 5);
        } 

        let yPosition = participantEndY + 6; // spacing before table

        // let yPosition = 82;
        var result = [];
        var subTotal = 0;
        let tabledata = [];

        if (this.accountingService === 'Tesseract System') {
            tabledata = this.invRecords[0].Accounting_Journal_Entry__r;
            console.log('INVOICE in Accounting ' + JSON.stringify(tabledata));
        } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
            tabledata = this.invRecords[0].Xero_Invoice_Entries__r;
            console.log('INVOICE in Xero ' + JSON.stringify(tabledata));
        }

        tabledata.forEach(record => {
            console.log('record.Service_Cancel_Payment__c : ', record.Service_Cancel_Payment__c);
            console.log('record.Total_Amount__c : ', record.Total_Amount__c);

            const isCancelled = record.Service_Cancel__c === true;

            const qtyValue = isCancelled ? "-" : record.Quantity__c.toFixed(2);

            const unitPriceValue = isCancelled
                ? "-"
                : record.Unit_Price__c.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD'
                });

            const amountValue = isCancelled
                ? Number(record.Service_Cancel_Payment__c || 0).toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD'
                })
                : record.Total_Amount__c.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD'
                });

            console.log('amountValue : ', amountValue);

            // subtotal only adds non-cancel entries OR add canceled payment?
            // (Your earlier code added only Total_Amount__c, so follow same logic)
            subTotal += isCancelled
                ? Number(record.Service_Cancel_Payment__c || 0)
                : record.Total_Amount__c;

            result.push([
                record.Line_Items__c,
                record.Description__c,
                qtyValue,
                unitPriceValue,
                record.Tax__c + '%',
                amountValue
            ]);
        });

        console.log(' record RESULT' + JSON.stringify(result));

        // Adding subtotal, GST, and total rows
        result.push([
            {
                content: "*Taxes are Exclusive",
                styles: {
                    textColor: [128, 128, 128],overflow: 'visible'
                }
            },
            "",
            "",
            "",
            "Sub Total:",
            '$' + subTotal.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total GST:",
            '$' + invoice.GST__c.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total:",
            '$' + invoice.Total_Amount__c.toFixed(2)
        ]);

        console.log('RESULT' + JSON.stringify(result));
        console.log('RESULT' + JSON.stringify(result));

        console.log(
            'autoTable exists =>',
            typeof doc.autoTable
        );

        // Generating table using autoTable
        console.log('typeof doc.autoTable = ', typeof doc.autoTable);
        console.log('typeof window.autoTable = ', typeof window.autoTable);
        console.log('typeof window.jspdf.autoTable = ', typeof window.jspdf?.autoTable);
        console.log('BEFORE AUTOTABLE');

        doc.autoTable({
            startY: yPosition, // Starting Y position
            head: [["Support Item", "Description", "Qty", "Rate", "Tax", "Amount"]],
            body: result,
            theme: "plain",
            margin: { left: 10, right: 10 },
            tableWidth: "auto",
            headStyles: {
                fillColor: [255, 255, 255],
                textColor: [0, 0, 0],
                font: "Roboto-Bold",
                fontStyle: "bold",
            },

            bodyStyles: {
                font: "Helvetica",
                font: "Roboto-VariableFont_wdth,wght",
                fontStyle: "normal",
            },

            columnStyles: {
                1: { cellWidth: 50, halign: "left" },  // Description left-aligned
                2: { cellWidth: 25, halign: "left" },  // Qty left-aligned
                3: { cellWidth: 25, halign: "left" },  // Rate left-aligned
                4: { cellWidth: 25, halign: "right" }, // Tax right-aligned
                5: { cellWidth: 35, halign: "right" },
                6: { cellWidth: 35, halign: "right" }   // Amount right-aligned
            },

            didParseCell: function (data) {
                var columnText = data.row.raw[3]; // Get column text

                if (data.row.index === 0) {
                    if (data.column.index === 4 || data.column.index === 5) {
                        data.cell.styles.halign = "right";
                    } else {
                        data.cell.styles.halign = "left";
                    }
                }

                // Make Sub Total, Total GST, and Total bold
                if (["Total:"].includes(columnText)) {
                    data.cell.styles.font = "Roboto-Bold";
                    data.cell.styles.fontStyle = "bold";
                }
            },

            didDrawCell: function (data) {
                var doc = data.doc;
                var cell = data.cell;
                var rowIndex = data.row.index;
                var totalRowsCount = result.length; // Total rows including subtotal, GST, and total

                // Get the text of the fourth column (index 3) to check row type
                var columnText = data.row.raw[4];

                // Apply border only to normal rows & total row
                if (!["Sub Total:", "Total GST:"].includes(columnText)) {
                    doc.setDrawColor(0, 0, 0); // Black border
                    doc.setLineWidth(0.2);

                    // Top border (for first row or total row)
                    if (rowIndex === 0) {
                        doc.line(
                            cell.x,
                            cell.y,
                            cell.x + cell.width,
                            cell.y
                        );
                    }

                    // Bottom border (for normal rows and total row)
                    if (rowIndex < totalRowsCount - 1) {
                        doc.line(
                            cell.x,
                            cell.y + cell.height,
                            cell.x + cell.width,
                            cell.y + cell.height
                        );
                    }
                }

                if (columnText === "Total:") {
                    doc.setDrawColor(0, 0, 0); // Black border
                    doc.setLineWidth(0.2);

                    if (data.column.index === 4 || data.column.index === 5) {

                        // Top border
                        doc.line(
                            cell.x,
                            cell.y,
                            cell.x + cell.width,
                            cell.y
                        );

                        // Bottom border
                        doc.line(
                            cell.x,
                            cell.y + cell.height,
                            cell.x + cell.width,
                            cell.y + cell.height
                        );
                    }
                }
            },

            didDrawPage: function (data) {

                // Always add the footer on each page
                addFooter(data.doc);
            }
        });

        console.log('AFTER AUTOTABLE');

        let finalYPosition = doc.lastAutoTable.finalY;

        // addFooter(doc);

        let availableSpace = doc.internal.pageSize.height - finalYPosition;

        console.log('available Space ' + availableSpace);

        if (availableSpace > 100) {

            yPosition = finalYPosition + 35;

            doc.setFontSize(10);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("Bank Details", 10, yPosition);

            doc.setFont("Roboto-Bold", "bold");

            doc.text("Bank", 10, yPosition + 8);

            doc.text(":", 38, yPosition + 8);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.bank || " ", 43, yPosition + 8);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("Account Name", 10, yPosition + 14);

            doc.text(":", 38, yPosition + 14);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.accountName || " ", 43, yPosition + 14);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("BSB", 10, yPosition + 20);

            doc.text(":", 38, yPosition + 20);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.bsb || " ", 43, yPosition + 20);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("Account Number", 10, yPosition + 26);

            doc.text(":", 38, yPosition + 26);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.accountNo || " ", 43, yPosition + 26);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            
            addFooter(doc);
        // doc.text("*Terms and Conditions apply", 10, yPosition + 46);

        /*  doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.setTextColor(50, 50, 50);

            doc.text("All terms and conditions apply.", 45, yPosition + 46);
        */
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        } else {

            doc.addPage();

            yPosition = 25;

            doc.setFontSize(10);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("Bank Details", 10, yPosition);

            doc.setFont("Roboto-Bold", "bold");

            doc.text("Bank", 10, yPosition + 8);

            doc.text(":", 38, yPosition + 8);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.bank || " ", 43, yPosition + 8);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("Account Name", 10, yPosition + 14);

            doc.text(":", 38, yPosition + 14);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.accountName || " ", 43, yPosition + 14);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("BSB", 10, yPosition + 20);

            doc.text(":", 38, yPosition + 20);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.bsb || " ", 43, yPosition + 20);

            doc.setFont("Roboto-Bold", "bold");

            doc.setTextColor(0, 0, 0);

            doc.text("Account Number", 10, yPosition + 26);

            doc.text(":", 38, yPosition + 26);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(this.accountNo || " ", 43, yPosition + 26);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            

            //doc.text("*Terms and Conditions apply", 10, yPosition + 46);

        /*  doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.setTextColor(50, 50, 50);

            doc.text("All terms and conditions apply.", 45, yPosition + 46); */
            addFooter(doc);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        }
        this.base64string = btoa(doc.output());

        console.log('Generated PDF Base64: ' + this.base64string);
        console.log('Generated PDF Name: ' + this.invRecords[0].Name);
        console.log('Generated recordId: ' + this.invRecords[0].Id);

        let objectName;

        if (this.accountingService === 'Tesseract System') {
            objectName = 'AccountingInvoice';
        } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
            objectName = 'XeroInvoice';
        }

        console.log('objectName : ', objectName);

        const result1 = await uploadFile({
            base64: JSON.stringify(this.base64string),
            filename: this.invRecords[0].Name + '.pdf',
            recordId: this.invRecords[0].Id,
            obj: objectName
        });

        console.log('data in uploadFile', result1);

        // setTimeout(() => {

        //     // Show success toast
        //     const evt = new ShowToastEvent({
        //         title: 'Success',
        //         message: 'Invoice generated successfully.',
        //         variant: 'success',
        //         mode: 'dismissable'
        //     });

        //     this.dispatchEvent(evt);

        //     console.log('PDF generated and uploaded successfully');

        //     this.isInvoiceflag = true;
        //     this.showLoadingSpinner = false;
        //     this.selectedRecordMap = new Map();
        //     this.invRecords = [];

        //     refreshApex(this.wiredResult);
        //     refreshApex(this.wiredBulkServicesResult);

        // }, 2000);
    }

    async generateFormat3PDF() {   
        console.log('jspdfentered');

        const { jsPDF } = window.jspdf;
        // var doc = new jsPDF();
        var doc = new window.jspdf.jsPDF();
        console.log('[PDF] Registered fonts in Format 3:', JSON.stringify(Object.keys(doc.getFontList())));
        const invoice = this.invRecords[0];

        console.log('INVOICE RECORDS' + JSON.stringify(invoice));

        // ============================================================
        // FORMAT 3 HEADER - ONLY THIS SECTION IS CHANGED
        // ============================================================

        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(12);

        const contentLeft = 10;
        const contentRight = 200;

        let headerY = 20;

        // ============================================================
        // COMPANY DETAILS - LEFT
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(12);
        doc.setTextColor(0, 102, 51);

        doc.text(
            this.orgName || '',
            contentLeft,
            headerY
        );

        if (this.accountingService === 'Tesseract System') {

        // ABN
        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);

        doc.text("ABN", contentLeft, headerY + 5);
        doc.text(":", contentLeft + 14, headerY + 5);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            invoice.Company__r.ABN__c || '',
            contentLeft + 16,
            headerY + 5
        );

        // Address
        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");

        doc.text("Address", contentLeft, headerY + 10);
        doc.text(":", contentLeft + 14, headerY + 10);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        const companyAddress =
            `${invoice.Company__r.Address_Latest__Street__s || ''},${invoice.Company__r.Address_Latest__City__s || ''} ${invoice.Company__r.Address_Latest__StateCode__s || ''} ${invoice.Company__r.Address_Latest__PostalCode__s || ''}`;

        doc.text(
            companyAddress,
            contentLeft + 16,
            headerY + 10,
            {
                maxWidth: 130
            }
        );

        // Contact
        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");

        doc.text("Contact", contentLeft, headerY + 15);
        doc.text(":", contentLeft + 14, headerY + 15);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            invoice.Company__r.Phone_Number__c || '',
            contentLeft + 16,
            headerY + 15
        );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            // ABN
            doc.setTextColor(0, 0, 0);
            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);

            doc.text("ABN", contentLeft, headerY + 5);
            doc.text(":", contentLeft + 14, headerY + 5);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                invoice.Participant__r.Facility__r.ABN__c || '',
                contentLeft + 16,
                headerY + 5
            );

            // Address
            doc.setTextColor(0, 0, 0);
            doc.setFont("Roboto-Bold", "bold");

            doc.text("Address", contentLeft, headerY + 10);
            doc.text(":", contentLeft + 14, headerY + 10);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            const facilityAddress =
                `${invoice.Participant__r.Facility__r.Address__Street__s || ''},${invoice.Participant__r.Facility__r.Address__City__s || ''} ${invoice.Participant__r.Facility__r.Address__StateCode__s || ''} ${invoice.Participant__r.Facility__r.Address__PostalCode__s || ''}`;

            doc.text(
                facilityAddress,
                contentLeft + 16,
                headerY + 10,
                {
                    maxWidth: 130
                }
            );

            // Contact
            doc.setTextColor(0, 0, 0);
            doc.setFont("Roboto-Bold", "bold");

            doc.text("Contact", contentLeft, headerY + 15);
            doc.text(":", contentLeft + 14, headerY + 15);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                invoice.Participant__r.Facility__r.Phone__c || '',
                contentLeft + 16,
                headerY + 15
            );
        }

        // ============================================================
        // LOGO - RIGHT
        // ============================================================

        if (this.orgLogo) {
            try {
                const maxWidth = 40;
                const maxHeight = 25;

                const imgProps =
                    doc.getImageProperties(this.orgLogo);

                let imgWidth = imgProps.width;
                let imgHeight = imgProps.height;

                const scale = Math.min(
                    maxWidth / imgWidth,
                    maxHeight / imgHeight
                );

                imgWidth = imgWidth * scale;
                imgHeight = imgHeight * scale;

                const logoX =
                    contentRight - imgWidth;

                const logoY =
                    headerY - 8 +
                    (maxHeight - imgHeight) / 2;

                doc.addImage(
                    this.orgLogo,
                    'PNG',
                    logoX,
                    logoY,
                    imgWidth,
                    imgHeight
                );

            } catch (e) {
                console.log('Org logo error:', e);
            }
        }

        // ============================================================
        // HEADER LINE
        // SAME WIDTH AS TABLE
        // ============================================================

        doc.setDrawColor(215, 215, 215);
        doc.setLineWidth(0.3);

        doc.line(
            contentLeft,
            headerY + 24,
            contentRight,
            headerY + 24
        );

        // ============================================================
        // TAX INVOICE TO
        // ============================================================

        doc.setFontSize(10);
        doc.setFont("Roboto-Bold", "bold");

        doc.setTextColor(50, 50, 50);

        let taxInvoiceY =
            headerY + 34;

        doc.text(
            "Tax Invoice To:",
            contentLeft,
            taxInvoiceY
        );

        // ============================================================
        // INVOICE NUMBER - RIGHT
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(0, 0, 0);

        doc.text(
            invoice.Name || '',
            contentRight,
            taxInvoiceY + 2,
            {
                align: "right"
            }
        );

        // ============================================================
        // PARTICIPANT DETAILS
        // ============================================================

        let participantStartY =
            taxInvoiceY + 7;

        const participant =
            invoice.Participant__r || {};

        // Correct participant name
        const participantName =
            participant.Name__c || '';

        const participantDob =
            participant.Date_Of_Birth__c || '';

        const formattedParticipantDob =
            participantDob
                ? new Date(participantDob)
                    .toLocaleDateString('en-GB')
                : '';

        console.log(
            'participantDob : ',
            formattedParticipantDob
        );

        // Address in ONE LINE
        const participantAddress = [
            participant.Address__Street__s,
            participant.Address__City__s,
            participant.Address__StateCode__s,
            participant.Address__PostalCode__s
        ]
            .filter(Boolean)
            .join(', ');

        // NDIS number
        const participantNDIS =
            participant.NDIS_Participant_ID__c || '';


        // ============================================================
        // PARTICIPANT NAME
        // ============================================================
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text("Name", 10, participantStartY);
        doc.text(":", 33, participantStartY);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(participantName, 36, participantStartY, { maxWidth: 105 });

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text("DOB", 10, participantStartY + 5);
        doc.text(":", 33, participantStartY + 5);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(formattedParticipantDob, 36, participantStartY + 5, { maxWidth: 105 });

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text("Address", 10, participantStartY + 10);
        doc.text(":", 33, participantStartY + 10);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(participantAddress, 36, participantStartY + 10, { maxWidth: 105 });

        if (participantNDIS) {
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text("NDIS Number", 10, participantStartY + 15);
            doc.text(":", 33, participantStartY + 15);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantNDIS, 36, participantStartY + 15, { maxWidth: 100 });
        }  

        // ============================================================
        // DATE ISSUED - RIGHT
        // ============================================================

        const oldDate = 
            invoice.Invoice_Date__c || ''; 

        let newDate = ''; 

        if (oldDate) { 
            const arr = 
                oldDate.split('-'); 
        
            if (arr.length === 3) { 
                newDate = 
                    arr[2] + '/' + 
                    arr[1] + '/' + 
                    arr[0]; 
            } 
        } 
        
        doc.setTextColor(0, 0, 0); 
        
        doc.setFont( 
            "Roboto-Bold", 
            "bold" 
        ); 
        
        doc.text( 
            "Date Issued", 
            130, 
            participantStartY + 5 
        ); 
        
        doc.text( 
            ":", 
            155, 
            participantStartY + 5 
        ); 
        
        doc.setFont("Roboto-VariableFont_wdth,wght", "normal"); 
        
        doc.text( 
            newDate, 
            176, 
            participantStartY + 5, 
            { 
                align: "right" 
            } 
        ); 
        
        // ============================================================ 
        // DUE DATE - RIGHT 
        // ============================================================ 
        
        const oldDueDate = 
            invoice.Due_Date__c || ''; 
        
        let newDueDate = ''; 
        
        if (oldDueDate) { 
            const dueArr = 
                oldDueDate.split('-'); 
        
            if (dueArr.length === 3) { 
                newDueDate = 
                    dueArr[2] + '/' + 
                    dueArr[1] + '/' + 
                    dueArr[0]; 
            } 
        } 
        
        doc.setTextColor(0, 0, 0); 
        
        doc.setFont( 
            "Roboto-Bold", 
            "bold" 
        ); 
        
        doc.text( 
            "Due Date", 
            130, 
            participantStartY + 10 
        ); 
        
        doc.text( 
            ":", 
            155, 
            participantStartY + 10 
        ); 
        
        doc.setFont("Roboto-VariableFont_wdth,wght", "normal"); 
        

        
        doc.text( 
            newDueDate, 
            176, 
            participantStartY + 10, 
            { 
                align: "right" 
            } 
        );
        const oldServiceStartDate =
                invoice.Service_Start_Date__c || '';

            let newServiceStartDate = '';

            if (oldServiceStartDate) {
                const startArr = oldServiceStartDate.split('-');

                if (startArr.length === 3) {
                    newServiceStartDate =
                        startArr[2] + '/' +
                        startArr[1] + '/' +
                        startArr[0];
                }
            }

            const oldServiceEndDate =
                invoice.Service_End_Date__c || '';

            let newServiceEndDate = '';

            if (oldServiceEndDate) {
                const endArr = oldServiceEndDate.split('-');

                if (endArr.length === 3) {
                    newServiceEndDate =
                        endArr[2] + '/' +
                        endArr[1] + '/' +
                        endArr[0];
                }
            }

            const servicePeriod =
                newServiceStartDate && newServiceEndDate
                    ? newServiceStartDate + ' to ' + newServiceEndDate
                    : '';

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "Service Period",
                130,
                participantStartY + 15
            );

            doc.text(
                ":",
                155,
                participantStartY + 15
            );

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                servicePeriod,
                200,
                participantStartY + 15,
                {
                    align: "right"
                }
            );
        // ============================================================
        // IMPORTANT:
        // PUSH TABLE BELOW PARTICIPANT SECTION
        // ============================================================

        let participantEndY =
            participantStartY + 21;

        // ============================================================
        // FROM HERE DOWN = ORIGINAL CODE
        // ============================================================

        function addFooter(doc) {
            let pageHeight = doc.internal.pageSize.height; // Get page height
            let footerY = pageHeight; // Footer position

            // Draw footer line
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.2);
            doc.line(0, footerY - 12, 210, footerY - 12);

            // Footer text
            doc.setFontSize(10);
        /*   const logo = My_Resource + '/myResource/images/FooterLogo.jpg';
            const img = new Image();
            img.src = logo; */

        // doc.addImage(img, 'JPEG', 30, footerY - 11, 30, 10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(0, 0, 0);
            doc.text("*Terms and Conditions apply", 10, footerY - 5);

            // Centered Footer Text
            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(0, 0, 0);
            doc.text("Office Use Only", 90, footerY - 5);

            // Page Number
            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(`${doc.internal.getNumberOfPages()}`, 200, footerY - 5);
        }

        let yPosition = participantEndY + 6; // spacing before table

        // let yPosition = 82;
        var result = [];
        var subTotal = 0;
        let tabledata = [];

        if (this.accountingService === 'Tesseract System') {
            tabledata = this.invRecords[0].Accounting_Journal_Entry__r;
            console.log('INVOICE in Accounting ' + JSON.stringify(tabledata));
        } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
            tabledata = this.invRecords[0].Xero_Invoice_Entries__r;
            console.log('INVOICE in Xero ' + JSON.stringify(tabledata));
        }

        tabledata.forEach(record => {
            console.log('record.Service_Cancel_Payment__c : ', record.Service_Cancel_Payment__c);
            console.log('record.Total_Amount__c : ', record.Total_Amount__c);

            const isCancelled = record.Service_Cancel__c === true;

            const qtyValue = isCancelled ? "-" : record.Quantity__c.toFixed(2);

            const unitPriceValue = isCancelled
                ? "-"
                : record.Unit_Price__c.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD'
                });

            const amountValue = isCancelled
                ? Number(record.Service_Cancel_Payment__c || 0).toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD'
                })
                : record.Total_Amount__c.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD'
                });

            console.log('amountValue : ', amountValue);

            // subtotal only adds non-cancel entries OR add canceled payment?
            // (Your earlier code added only Total_Amount__c, so follow same logic)
            subTotal += isCancelled
                ? Number(record.Service_Cancel_Payment__c || 0)
                : record.Total_Amount__c;

            result.push([
                record.Line_Items__c,
                record.Description__c,
                qtyValue,
                unitPriceValue,
                record.Tax__c + '%',
                amountValue
            ]);
        });

        console.log(' record RESULT' + JSON.stringify(result));

        // Adding subtotal, GST, and total rows
        result.push([
            {
                content: "*Taxes are Exclusive",
                styles: {
                    textColor: [128, 128, 128],overflow: 'visible'
                }
            },
            "",
            "",
            "",
            "Sub Total:",
            '$' + subTotal.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total GST:",
            '$' + invoice.GST__c.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total:",
            '$' + invoice.Total_Amount__c.toFixed(2)
        ]);

        console.log('RESULT' + JSON.stringify(result));
        console.log('RESULT' + JSON.stringify(result));

        console.log(
            'autoTable exists =>',
            typeof doc.autoTable
        );

        // Generating table using autoTable
        console.log('typeof doc.autoTable = ', typeof doc.autoTable);
        console.log('typeof window.autoTable = ', typeof window.autoTable);
        console.log('typeof window.jspdf.autoTable = ', typeof window.jspdf?.autoTable);
        console.log('BEFORE AUTOTABLE');

        doc.autoTable({
            startY: yPosition, // Starting Y position
            head: [["Support Item", "Description", "Qty", "Rate", "Tax", "Amount"]],
            body: result,
            theme: "plain",
            margin: { left: 10, right: 10 },
            tableWidth: "auto",
            headStyles: {
                fillColor: [255, 255, 255],
                textColor: [0, 0, 0],
                font: "Roboto-Bold",
                fontStyle: "bold",
            },
            bodyStyles: {
                font: "Helvetica",
                font: "Roboto-VariableFont_wdth,wght",
                fontStyle: "normal",
            },
            columnStyles: {
                1: { cellWidth: 50, halign: "left" },
                2: { cellWidth: 25, halign: "left" },
                3: { cellWidth: 20, halign: "left" },
                4: { cellWidth: 20, halign: "right" },
                5: { cellWidth: 35, halign: "right" },
                6: { cellWidth: 35, halign: "right" }
            },

            didParseCell: function (data) {
                var columnText = data.row.raw[3];

                if (data.row.index === 0) {
                    if (data.column.index === 4 || data.column.index === 5) {
                        data.cell.styles.halign = "right";
                    } else {
                        data.cell.styles.halign = "left";
                    }
                }

                // Make Sub Total, Total GST, and Total bold
                if (["Total:"].includes(columnText)) {
                    data.cell.styles.font = "Roboto-Bold";
                    data.cell.styles.fontStyle = "bold";
                }
            },

            didDrawCell: function (data) {
                var doc = data.doc;
                var cell = data.cell;
                var rowIndex = data.row.index;
                var totalRowsCount = result.length;

                // Get the text of the fourth column (index 3) to check row type
                var columnText = data.row.raw[4];

                // Apply border only to normal rows & total row
                if (!["Sub Total:", "Total GST:"].includes(columnText)) {
                    doc.setDrawColor(0, 0, 0);
                    doc.setLineWidth(0.2);

                    // Top border
                    if (rowIndex === 0) {
                        doc.line(
                            cell.x,
                            cell.y,
                            cell.x + cell.width,
                            cell.y
                        );
                    }

                    // Bottom border
                    if (rowIndex < totalRowsCount - 1) {
                        doc.line(
                            cell.x,
                            cell.y + cell.height,
                            cell.x + cell.width,
                            cell.y + cell.height
                        );
                    }
                }

                if (columnText === "Total:") {
                    doc.setDrawColor(0, 0, 0);
                    doc.setLineWidth(0.2);

                    if (data.column.index === 4 || data.column.index === 5) {

                        // Top border
                        doc.line(
                            cell.x,
                            cell.y,
                            cell.x + cell.width,
                            cell.y
                        );

                        // Bottom border
                        doc.line(
                            cell.x,
                            cell.y + cell.height,
                            cell.x + cell.width,
                            cell.y + cell.height
                        );
                    }
                }
            },

            didDrawPage: function (data) {
                // Always add the footer on each page
                addFooter(data.doc);
            }
        });

        console.log('AFTER AUTOTABLE');

        let finalYPosition = doc.lastAutoTable.finalY;

        // addFooter(doc);

        let availableSpace = doc.internal.pageSize.height - finalYPosition;
        console.log('available Space ' + availableSpace);

        if (availableSpace > 100) {
        yPosition = finalYPosition + 35;
        doc.setFontSize(10);
        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Bank Details", 10, yPosition);

        doc.setFont("Roboto-Bold", "bold");
        doc.text("Bank", 10, yPosition + 8);
        doc.text(":", 38, yPosition + 8);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.bank || " ", 42, yPosition + 8);

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Account Name", 10, yPosition + 14);
        doc.text(":", 38, yPosition + 14);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.accountName || " ", 42, yPosition + 14);

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("BSB", 10, yPosition + 20);
        doc.text(":", 38, yPosition + 20);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.bsb || " ", 42, yPosition + 20);

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Account Number", 10, yPosition + 26);
        doc.text(":", 38, yPosition + 26);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.accountNo || " ", 42, yPosition + 26);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        // doc.text("*Terms and Conditions apply", 10, yPosition + 86);

        /* 
        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.setTextColor(50, 50, 50);
        doc.text("All terms and conditions apply.", 45, yPosition + 46);
        */

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        addFooter(doc);

        } else {
            doc.addPage();
            yPosition = 25;
            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank Details", 10, yPosition);

            doc.setFont("Roboto-Bold", "bold");
            doc.text("Bank", 10, yPosition + 8);
            doc.text(":", 38, yPosition + 8);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bank || " ", 42, yPosition + 8);

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Name", 10, yPosition + 14);
            doc.text(":", 38, yPosition + 14);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountName || " ", 42, yPosition + 14);

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("BSB", 10, yPosition + 20);
            doc.text(":", 38, yPosition + 20);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bsb || " ", 42, yPosition + 20);

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Number", 10, yPosition + 26);
            doc.text(":", 38, yPosition + 26);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountNo || " ", 42, yPosition + 26);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(100, 110, 140);
        // doc.text("Terms and Conditions apply", 10, yPosition + 46);

            /* 
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(50, 50, 50);
            doc.text("All terms and conditions apply.", 45, yPosition + 46);
            */

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            addFooter(doc);
        }

        this.base64string = btoa(doc.output());

        console.log(
            'Generated PDF Base64: ' +
            this.base64string
        );

        console.log(
            'Generated PDF Name: ' +
            this.invRecords[0].Name
        );

        console.log(
            'Generated recordId: ' +
            this.invRecords[0].Id
        );

        let objectName;

        if (this.accountingService === 'Tesseract System') {
            objectName = 'AccountingInvoice';
        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {
            objectName = 'XeroInvoice';
        }

        console.log(
            'objectName : ',
            objectName
        );

        const result1 = await uploadFile({
            base64: JSON.stringify(this.base64string),
            filename: this.invRecords[0].Name + '.pdf',
            recordId: this.invRecords[0].Id,
            obj: objectName
        });

        console.log(
            'data in uploadFile',
            result1
        );

        // setTimeout(() => {

        //     // Show success toast
        //     const evt = new ShowToastEvent({
        //         title: 'Success',
        //         message: 'Invoice generated successfully.',
        //         variant: 'success',
        //         mode: 'dismissable'
        //     });

        //     this.dispatchEvent(evt);

        //     console.log('PDF generated and uploaded successfully');

        //     this.isInvoiceflag = true;
        //     this.showLoadingSpinner = false;
        //     this.selectedRecordMap = new Map();
        //     this.invRecords = [];

        //     refreshApex(this.wiredResult);
        //     refreshApex(this.wiredBulkServicesResult);

        // }, 2000);
    }

    async generateFormat4PDF() {   
        console.log('jspdfentered');

        const { jsPDF } = window.jspdf;
        // var doc = new jsPDF();
        var doc = new window.jspdf.jsPDF();
        console.log('[PDF] Registered fonts in Format 4:', JSON.stringify(Object.keys(doc.getFontList())));
        const invoice = this.invRecords[0];

        console.log('INVOICE RECORDS' + JSON.stringify(invoice));

        //var statePostalWithoutCommas = this.invRecords[0].Company__r.Address__c.replace(/,/g, " ");

        // doc.addImage(this.orgLogo, 'PNG', 20, 5, 10, 10, );

        doc.setFont("Roboto-Bold", "bold");
        //doc.setFontSize(20);
        //doc.text("DRAFT INVOICE", 20,25 );
        // doc.setTextColor(0,102,255);
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(12);

        // ============================================================
        // FORMAT 3 HEADER
        // ============================================================

        const contentLeft = 10;
        const contentRight = 200;

        let headerY = 15;

        // ------------------------------------------------------------
        // LOGO - LEFT
        // ------------------------------------------------------------

        if (this.orgLogo) {
            try {

                const maxWidth = 25;
                const maxHeight = 25;

                // Get original logo size
                const imgProps = doc.getImageProperties(this.orgLogo);

                let imgWidth = imgProps.width;
                let imgHeight = imgProps.height;

                // Calculate scale without stretching
                const scale = Math.min(
                    maxWidth / imgWidth,
                    maxHeight / imgHeight
                );

                imgWidth = imgWidth * scale;
                imgHeight = imgHeight * scale;

                // Center logo inside area
                const logoX =
                    contentLeft +
                    (maxWidth - imgWidth) / 2;

                const logoY =
                    headerY +
                    (maxHeight - imgHeight) / 2;

                doc.addImage(
                    this.orgLogo,
                    'PNG',
                    logoX,
                    logoY,
                    imgWidth,
                    imgHeight
                );

            } catch (e) {

                console.log('Org logo error:', e);

            }
        }

        // ------------------------------------------------------------
        // COMPANY DETAILS - MIDDLE
        // ------------------------------------------------------------

        const companyX = 42;

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);

        doc.text(
            this.orgName || '',
            companyX,
            headerY + 8
        );

        console.log('616');
        let addressExtra = 0;
        if (this.accountingService === 'Tesseract System') {

        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);

        doc.text("ABN", companyX, headerY + 14);
        doc.text(":", companyX + 14, headerY + 14);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            invoice.Company__r.ABN__c || '',
            companyX + 16,
            headerY + 14
        );

        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");

        doc.text("Address", companyX, headerY + 19);
        doc.text(":", companyX + 14, headerY + 19);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            `${invoice.Company__r.Address_Latest__Street__s || ''},${invoice.Company__r.Address_Latest__City__s || ''} ${invoice.Company__r.Address_Latest__StateCode__s || ''} ${invoice.Company__r.Address_Latest__PostalCode__s || ''}`,
            companyX + 16,
            headerY + 19,
            {
                maxWidth: 68
            }
        );
        const addrLines = doc.splitTextToSize(`${invoice.Company__r.Address_Latest__Street__s || ''},${invoice.Company__r.Address_Latest__City__s || ''} ${invoice.Company__r.Address_Latest__StateCode__s || ''} ${invoice.Company__r.Address_Latest__PostalCode__s || ''}`, 68);
        addressExtra = (addrLines.length - 1) * 4;

        doc.setTextColor(0, 0, 0);
        doc.setFont("Roboto-Bold", "bold");

        // doc.text("Contact", companyX, headerY + 24);
        // doc.text(":", companyX + 14, headerY + 24);
        doc.text("Contact", companyX, headerY + 24 + addressExtra);
        doc.text(":", companyX + 14, headerY + 24 + addressExtra);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            invoice.Company__r.Phone_Number__c || '',
            companyX + 16,
            headerY + 24 + addressExtra
        );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            doc.setTextColor(0, 0, 0);
            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);

            doc.text("ABN", companyX, headerY + 14);
            doc.text(":", companyX + 14, headerY + 14);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                invoice.Participant__r.Facility__r.ABN__c || '',
                companyX + 16,
                headerY + 14
            );

            doc.setTextColor(0, 0, 0);
            doc.setFont("Roboto-Bold", "bold");

            doc.text("Address", companyX, headerY + 19);
            doc.text(":", companyX + 14, headerY + 19);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                `${invoice.Participant__r.Facility__r.Address__Street__s || ''},${invoice.Participant__r.Facility__r.Address__City__s || ''} ${invoice.Participant__r.Facility__r.Address__StateCode__s || ''} ${invoice.Participant__r.Facility__r.Address__PostalCode__s || ''}`,
                companyX + 16,
                headerY + 19,
                {
                    maxWidth: 68
                }
            );
            const addrLines = doc.splitTextToSize(`${invoice.Participant__r.Facility__r.Address__Street__s || ''},${invoice.Participant__r.Facility__r.Address__City__s || ''} ${invoice.Participant__r.Facility__r.Address__StateCode__s || ''} ${invoice.Participant__r.Facility__r.Address__PostalCode__s || ''}`, 68);
            addressExtra = (addrLines.length - 1) * 4;

            doc.setTextColor(0, 0, 0);
            doc.setFont("Roboto-Bold", "bold");

            // doc.text("Contact", companyX, headerY + 24);
            // doc.text(":", companyX + 14, headerY + 24);
            doc.text("Contact", companyX, headerY + 24 + addressExtra);
            doc.text(":", companyX + 14, headerY + 24 + addressExtra);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            doc.text(
                invoice.Participant__r.Facility__r.Phone__c || '',
                companyX + 16,
               // headerY + 24
                headerY + 24 + addressExtra
            );
        }

        // ------------------------------------------------------------
        // INVOICE NUMBER / DATE - RIGHT
        // ------------------------------------------------------------

        let invoiceHeaderY = headerY;

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text(
            invoice.Name || '',
            contentRight,
            invoiceHeaderY + 8,
            {
                align: "right"
            }
        );

        const oldDate = invoice.Invoice_Date__c || '';
        const arr = oldDate.split('-');

        let newDate = '';

        if (arr.length === 3) {
            newDate =
                arr[2] +
                '/' +
                arr[1] +
                '/' +
                arr[0];
        }

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Date Issued",
            130,
            invoiceHeaderY + 19
        );

        doc.text(
            ":",
            155,
            invoiceHeaderY + 19
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDate,
            176,
            invoiceHeaderY + 19,
            {
                align: "right"
            }
        );

        const oldDueDate =
            invoice.Due_Date__c || '';

        const dueArr =
            oldDueDate.split('-');

        let newDueDate = '';

        if (dueArr.length === 3) {
            newDueDate =
                dueArr[2] +
                '/' +
                dueArr[1] +
                '/' +
                dueArr[0];
        }

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Due Date",
            130,
            invoiceHeaderY + 24
        );

        doc.text(
            ":",
            155,
            invoiceHeaderY + 24
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDueDate,
            176,
            invoiceHeaderY + 24,
            {
                align: "right"
            }
        );
        const oldServiceStartDate =
                invoice.Service_Start_Date__c || '';

            let newServiceStartDate = '';

            if (oldServiceStartDate) {
                const serviceStartArr =
                    oldServiceStartDate.split('-');

                if (serviceStartArr.length === 3) {
                    newServiceStartDate =
                        serviceStartArr[2] + '/' +
                        serviceStartArr[1] + '/' +
                        serviceStartArr[0];
                }
            }

            const oldServiceEndDate =invoice.Service_End_Date__c || '';
            let newServiceEndDate = '';
            if (oldServiceEndDate) {
                const serviceEndArr =  oldServiceEndDate.split('-');
                if (serviceEndArr.length === 3) {
                    newServiceEndDate =
                        serviceEndArr[2] + '/' +
                        serviceEndArr[1] + '/' +
                        serviceEndArr[0];
                }
            }

            const servicePeriod =
                newServiceStartDate && newServiceEndDate
                    ? newServiceStartDate + ' to ' + newServiceEndDate
                    : '';

            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);

            doc.text(
                "Service Period",
                130,
                invoiceHeaderY + 29
            );

            doc.text(
                ":",
                155,
                invoiceHeaderY + 29
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.text(
                servicePeriod,
                200,
                invoiceHeaderY + 29,
                {
                    align: "right"
                }
            );
        // ------------------------------------------------------------
        // HEADER LINE
        // SAME LEFT / RIGHT AS TABLE
        // ------------------------------------------------------------

        // doc.setDrawColor(215, 215, 215);
        // doc.setLineWidth(0.3);

        // doc.line(
        //     contentLeft,
        //     headerY + 34,
        //     contentRight,
        //     headerY + 34
        // );

        // ============================================================
        // ORIGINAL FILE REFERENCE LOGIC
        // ============================================================

        let fileReference = '';

        console.log(
            'fileReference  1 ' +
            fileReference
        );

        console.log(
            'invoice.Participant__r ==> ' +
            invoice.Participant__r
        );

        if (invoice.Participant__r) {

            // console.log('invoice.Participant__r ==> '+JSON.stringify(invoice.Participant__r ))

            // fileReference = invoice.Participant__r.First_Name__c  +' '+ invoice.Participant__r.Last_Name__c ;

            fileReference =
                invoice.Participant__r.Name__c
                    ? invoice.Participant__r.Name__c
                    : '';

            console.log(
                'fileReference  1 ' +
                fileReference
            );
        }

        // ============================================================
        // PARTICIPANT DATA
        // DATA IS NOW USED AT THE BOTTOM
        // ============================================================

        const participant =
            invoice.Participant__r || {};

        const participantName =
            participant.Name__c || '';

        const participantDob =
            participant.Date_Of_Birth__c || '';

        const formattedParticipantDob =
            participantDob
                ? new Date(participantDob)
                    .toLocaleDateString('en-GB')
                : '';

        console.log(
            'participantDob : ',
            formattedParticipantDob
        );

        // Address in ONE LINE
        const participantAddress = [
            participant.Address__Street__s,
            participant.Address__City__s,
            participant.Address__StateCode__s,
            participant.Address__PostalCode__s
        ]
            .filter(Boolean)
            .join(', ');

        // NDIS number
        const participantNDIS =
            participant.NDIS_Participant_ID__c || '';

        // ============================================================
        // TABLE START
        // ============================================================

        // Table starts directly below header
        //let participantEndY =  headerY + 31;
        let participantEndY = headerY + 31 + addressExtra;
        function addFooter(doc) {
            let pageHeight = doc.internal.pageSize.height; // Get page height
            let footerY = pageHeight; // Footer position

            // Draw footer line
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.2);
            doc.line(
                0,
                footerY - 12,
                210,
                footerY - 12
            );

            // Footer text
            doc.setFontSize(10);
        /* 
            const logo =
                My_Resource +
                '/myResource/images/FooterLogo.jpg';

            const img = new Image();
            img.src = logo;

            doc.addImage(
                img,
                'JPEG',
                30,
                footerY - 11,
                30,
                10
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            ); */

            doc.setTextColor(0, 0, 0);

            doc.text(
                "*Terms and Conditions apply",
                10,
                footerY - 5
            );

            // Centered Footer Text
            doc.setFontSize(10);

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.setTextColor(0, 0, 0);

            doc.text(
                "Office Use Only",
                90,
                footerY - 5
            );

            // Page Number
            doc.setFontSize(10);

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.text(
                `${doc.internal.getNumberOfPages()}`,
                200,
                footerY - 5
            );
        }

        let yPosition =
            participantEndY + 6;

        // let yPosition = 82;

        var result = [];
        var subTotal = 0;
        let tabledata = [];

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            tabledata =
                this.invRecords[0]
                    .Accounting_Journal_Entry__r;

            console.log(
                'INVOICE in Accounting ' +
                JSON.stringify(tabledata)
            );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            tabledata =
                this.invRecords[0]
                    .Xero_Invoice_Entries__r;

            console.log(
                'INVOICE in Xero ' +
                JSON.stringify(tabledata)
            );
        }

        tabledata.forEach(record => {

            console.log(
                'record.Service_Cancel_Payment__c : ',
                record.Service_Cancel_Payment__c
            );

            console.log(
                'record.Total_Amount__c : ',
                record.Total_Amount__c
            );

            const isCancelled =
                record.Service_Cancel__c === true;

            const qtyValue =
                isCancelled
                    ? "-"
                    : record.Quantity__c.toFixed(2);

            const unitPriceValue =
                isCancelled
                    ? "-"
                    : record.Unit_Price__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            const amountValue =
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c ||
                        0
                    ).toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    )
                    : record.Total_Amount__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            console.log(
                'amountValue : ',
                amountValue
            );

            // subtotal only adds non-cancel entries OR add canceled payment?
            // (Your earlier code added only Total_Amount__c, so follow same logic)

            subTotal +=
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c ||
                        0
                    )
                    : record.Total_Amount__c;

            result.push([
                record.Line_Items__c,
                record.Description__c,
                qtyValue,
                unitPriceValue,
                record.Tax__c + '%',
                amountValue
            ]);
        });

        console.log(
            ' record RESULT' +
            JSON.stringify(result)
        );

        // Adding subtotal, GST, and total rows

        result.push([
            {
                content: "*Taxes are Exclusive",
                styles: {
                    textColor: [128, 128, 128],overflow: 'visible'
                }
            },
            "",
            "",
            "",
            "Sub Total:",
            '$' + subTotal.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total GST:",
            '$' + invoice.GST__c.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total:",
            '$' + invoice.Total_Amount__c.toFixed(2)
        ]);

        console.log(
            'RESULT' +
            JSON.stringify(result)
        );

        console.log(
            'RESULT' +
            JSON.stringify(result)
        );

        console.log(
            'autoTable exists =>',
            typeof doc.autoTable
        );

        // Generating table using autoTable

        console.log(
            'typeof doc.autoTable = ',
            typeof doc.autoTable
        );

        console.log(
            'typeof window.autoTable = ',
            typeof window.autoTable
        );

        console.log(
            'typeof window.jspdf.autoTable = ',
            typeof window.jspdf?.autoTable
        );

        console.log(
            'BEFORE AUTOTABLE'
        );

        doc.autoTable({

            startY: yPosition,

            head: [
                [
                    "Support Item",
                    "Description",
                    "Qty",
                    "Rate",
                    "Tax",
                    "Amount"
                ]
            ],

            body: result,

            theme: "plain",

            margin: {
                left: 10,
                right: 10
            },

            headStyles: {
                fillColor: [255, 255, 255],
                textColor: [0, 0, 0],
                font: "Roboto-Bold",
                fontStyle: "bold",
            },

            bodyStyles: {
                font: "Helvetica",
                font: "Roboto-VariableFont_wdth,wght",
                fontStyle: "normal",
            },

            columnStyles: {
                1: {
                    cellWidth: 50,
                    halign: "left"
                },

                2: {
                    cellWidth: 25,
                    halign: "left"
                },

                3: {
                    cellWidth: 25,
                    halign: "left"
                },

                4: {
                    cellWidth: 25,
                    halign: "right"
                },

                5: {
                    cellWidth: 35,
                    halign: "right"
                },

                6: {
                    cellWidth: 35,
                    halign: "right"
                }
            },

            didParseCell: function (data) {

                var columnText =
                    data.row.raw[3];

                if (data.row.index === 0) {

                    if (
                        data.column.index === 4 ||
                        data.column.index === 5
                    ) {

                        data.cell.styles.halign =
                            "right";

                    } else {

                        data.cell.styles.halign =
                            "left";
                    }
                }

                // Make Sub Total, Total GST, and Total bold

                if (
                    ["Total:"].includes(
                        columnText
                    )
                ) {

                    data.cell.styles.font =
                        "Roboto-Bold";

                    data.cell.styles.fontStyle =
                        "bold";
                }
            },

            didDrawCell: function (data) {

                var doc = data.doc;
                var cell = data.cell;

                var rowIndex =
                    data.row.index;

                var totalRowsCount =
                    result.length;

                // Get the text of the fourth column (index 3) to check row type

                var columnText =
                    data.row.raw[4];

                // Apply border only to normal rows & total row

                if (
                    ![
                        "Sub Total:",
                        "Total GST:"
                    ].includes(columnText)
                ) {

                    doc.setDrawColor(0, 0, 0);
                    doc.setLineWidth(0.2);

                    // Top border (for first row or total row)

                    if (rowIndex === 0) {

                        doc.line(
                            cell.x,
                            cell.y,
                            cell.x + cell.width,
                            cell.y
                        );
                    }

                    // Bottom border (for normal rows and total row)

                    if (
                        rowIndex <
                        totalRowsCount - 1
                    ) {

                        doc.line(
                            cell.x,
                            cell.y + cell.height,
                            cell.x + cell.width,
                            cell.y + cell.height
                        );
                    }
                }

                if (
                    columnText === "Total:"
                ) {

                    doc.setDrawColor(0, 0, 0);
                    doc.setLineWidth(0.2);

                    if (
                        data.column.index === 4 ||
                        data.column.index === 5
                    ) {

                        // Top border

                        doc.line(
                            cell.x,
                            cell.y,
                            cell.x + cell.width,
                            cell.y
                        );

                        // Bottom border

                        doc.line(
                            cell.x,
                            cell.y + cell.height,
                            cell.x + cell.width,
                            cell.y + cell.height
                        );
                    }
                }
            },

            didDrawPage: function (data) {

                // Always add the footer on each page

                addFooter(data.doc);
            }
        });

        console.log(
            'AFTER AUTOTABLE'
        );

        let finalYPosition =
            doc.lastAutoTable.finalY;

        // addFooter(doc);

        let availableSpace =
            doc.internal.pageSize.height -
            finalYPosition;

        console.log(
            'available Space ' +
            availableSpace
        );

        // ============================================================
        // FORMAT 3 BOTTOM SECTION
        // PARTICIPANT LEFT / BANK RIGHT
        // ============================================================

        if (availableSpace > 100) {

            yPosition = finalYPosition + 35;

            // --------------------------------------------------------
            // TAX INVOICE TO - LEFT
            // --------------------------------------------------------

            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Tax Invoice To:", 10, yPosition + 6);

            // Participant Name
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Name", 10, yPosition + 13);
            doc.text(":", 33, yPosition + 13);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantName, 36, yPosition + 13, {
                maxWidth: 90
            });

            // Participant DOB
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("DOB", 10, yPosition + 18);
            doc.text(":", 33, yPosition + 18);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(formattedParticipantDob, 36, yPosition + 18, {
                maxWidth: 90
            });

            // Participant Address
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Address", 10, yPosition + 23);
            doc.text(":", 33, yPosition + 23);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantAddress, 36, yPosition + 23, {
                maxWidth: 90
            });

            // NDIS Number
            if (participantNDIS) {
                doc.setFont("Roboto-Bold", "bold");
                doc.setTextColor(0, 0, 0);
                doc.text("NDIS Number", 10, yPosition + 28);
                doc.text(":", 33, yPosition + 28);

                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(participantNDIS, 36, yPosition + 28, {
                    maxWidth: 90
                });
            }

            // --------------------------------------------------------
            // BANK DETAILS - RIGHT
            // --------------------------------------------------------

            const bankX = 145;

            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank Details", bankX, yPosition + 6);

            // --------------------------------------------------------
            // BANK
            // --------------------------------------------------------

            let bankY = yPosition + 13;

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank", bankX, bankY);
            doc.text(":", bankX + 28, bankY);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            const bankText = doc.splitTextToSize(
                this.bank || " ",
                23
            );

            doc.text(
                bankText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(bankText.length, 1) * 5;

            // --------------------------------------------------------
            // ACCOUNT NAME
            // --------------------------------------------------------

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "Account Name",
                bankX,
                bankY
            );

            doc.text(
                ":",
                bankX + 28,
                bankY
            );

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            const accountNameText = doc.splitTextToSize(
                this.accountName || " ",
                23
            );

            doc.text(
                accountNameText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(accountNameText.length, 1) * 5;

            // --------------------------------------------------------
            // BSB
            // --------------------------------------------------------

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "BSB",
                bankX,
                bankY
            );

            doc.text(
                ":",
                bankX + 28,
                bankY
            );

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            const bsbText = doc.splitTextToSize(
                this.bsb || " ",
                23
            );

            doc.text(
                bsbText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(bsbText.length, 1) * 5;

            // --------------------------------------------------------
            // ACCOUNT NUMBER
            // --------------------------------------------------------

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "Account Number",
                bankX,
                bankY
            );

            doc.text(
                ":",
                bankX + 28,
                bankY
            );

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

            const accountNumberText = doc.splitTextToSize(
                this.accountNo || " ",
                23
            );

            doc.text(
                accountNumberText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(accountNumberText.length, 1) * 5;

            // --------------------------------------------------------
            // BOTTOM LINE
            // --------------------------------------------------------

            const bottomLineY =
                Math.max(
                    yPosition + 36,
                    bankY + 3
                );

            doc.setDrawColor(220, 220, 220);
            doc.setLineWidth(0.3);
            doc.line(
                10,
                bottomLineY,
                200,
                bottomLineY
            );

            // --------------------------------------------------------
            // TERMS & CONDITIONS
            // --------------------------------------------------------

            doc.setFontSize(9);
            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            

        /*   doc.text(
                "*Terms and Conditions apply",
                10,
                bottomLineY + 11
            ); */

            /*
            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.setTextColor(
                0,
                0,
                0
            );

            doc.text(
                "All terms and conditions apply.",
                43,
                bottomLineY + 11
            );
            */

            addFooter(doc);

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

        } else {

            doc.addPage();

            yPosition = 25;

            // --------------------------------------------------------
            // TAX INVOICE TO - LEFT
            // --------------------------------------------------------

            doc.setFontSize(9);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(
                "Tax Invoice To:",
                10,
                yPosition + 6
            );

            // Participant Name
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "Name",
                10,
                yPosition + 13
            );

            doc.text(
                ":",
                33,
                yPosition + 13
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.text(
                participantName,
                36,
                yPosition + 13,
                {
                    maxWidth: 90
                }
            );

            // Participant DOB
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "DOB",
                10,
                yPosition + 18
            );

            doc.text(
                ":",
                33,
                yPosition + 18
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.text(
                formattedParticipantDob,
                36,
                yPosition + 18,
                {
                    maxWidth: 90
                }
            );

            // Participant Address
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);

            doc.text(
                "Address",
                10,
                yPosition + 23
            );

            doc.text(
                ":",
                33,
                yPosition + 23
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.text(
                participantAddress,
                36,
                yPosition + 23,
                {
                    maxWidth: 90
                }
            );

            // NDIS Number
            if (participantNDIS) {

                doc.setFont(
                    "Roboto-Bold",
                    "bold"
                );

                doc.setTextColor(
                    0,
                    0,
                    0
                );

                doc.text(
                    "NDIS Number",
                    10,
                    yPosition + 28
                );

                doc.text(
                    ":",
                    33,
                    yPosition + 28
                );

                doc.setFont(
                    "Roboto-VariableFont_wdth,wght",
                    "normal"
                );

                doc.text(
                    participantNDIS,
                    36,
                    yPosition + 28,
                    {
                        maxWidth: 90
                    }
                );
            }

            // --------------------------------------------------------
            // BANK DETAILS - RIGHT
            // --------------------------------------------------------

            const bankX = 145;

            doc.setFontSize(9);
            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.setTextColor(
                0,
                0,
                0
            );

            doc.text(
                "Bank Details",
                bankX,
                yPosition + 6
            );

            // --------------------------------------------------------
            // BANK
            // --------------------------------------------------------

            let bankY = yPosition + 13;

            doc.setFont(
                "Roboto-Bold",
                "bold"
            );

            doc.setTextColor(
                0,
                0,
                0
            );

            doc.text(
                "Bank",
                bankX,
                bankY
            );

            doc.text(
                ":",
                bankX + 28,
                bankY
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            const bankText = doc.splitTextToSize(
                this.bank || " ",
                23
            );

            doc.text(
                bankText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(
                bankText.length,
                1
            ) * 5;

            // --------------------------------------------------------
            // ACCOUNT NAME
            // --------------------------------------------------------

            doc.setFont(
                "Roboto-Bold",
                "bold"
            );

            doc.setTextColor(
                0,
                0,
                0
            );

            doc.text(
                "Account Name",
                bankX,
                bankY
            );

            doc.text(
                ":",
                bankX + 28,
                bankY
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            const accountNameText = doc.splitTextToSize(
                this.accountName || " ",
                23
            );

            doc.text(
                accountNameText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(
                accountNameText.length,
                1
            ) * 5;

            // --------------------------------------------------------
            // BSB
            // --------------------------------------------------------

            doc.setFont(
                "Roboto-Bold",
                "bold"
            );

            doc.setTextColor(
                0,
                0,
                0
            );

            doc.text(
                "BSB",
                bankX,
                bankY
            );

            doc.text(
                ":",
                bankX + 28,
                bankY
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            const bsbText = doc.splitTextToSize(
                this.bsb || " ",
                23
            );

            doc.text(
                bsbText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(
                bsbText.length,
                1
            ) * 5;

            // --------------------------------------------------------
            // ACCOUNT NUMBER
            // --------------------------------------------------------

            doc.setFont(
                "Roboto-Bold",
                "bold"
            );

            doc.setTextColor(
                0,
                0,
                0
            );

            doc.text(
                "Account Number",
                bankX,
                bankY
            );

            doc.text(
                ":",
                bankX + 28,
                bankY
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            const accountNumberText = doc.splitTextToSize(
                this.accountNo || " ",
                23
            );

            doc.text(
                accountNumberText,
                bankX + 32,
                bankY
            );

            bankY += Math.max(
                accountNumberText.length,
                1
            ) * 5;

            // --------------------------------------------------------
            // BOTTOM LINE
            // --------------------------------------------------------

            const bottomLineY =
                Math.max(
                    yPosition + 36,
                    bankY + 3
                );

            doc.setDrawColor(
                220,
                220,
                220
            );

            doc.setLineWidth(
                0.3
            );

            doc.line(
                10,
                bottomLineY,
                200,
                bottomLineY
            );

            // --------------------------------------------------------
            // TERMS & CONDITIONS
            // --------------------------------------------------------

            doc.setFontSize(10);

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.setTextColor(
                169,
                169,
                169
            );

        /*  doc.text(
                "*Terms and Conditions apply",
                10,
                bottomLineY + 11
            ); */

            /*
            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.setTextColor(
                0,
                0,
                0
            );

            doc.text(
                "All terms and conditions apply.",
                43,
                bottomLineY + 11
            );
            */

            addFooter(doc);

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );
        }

        // ============================================================
        // ORIGINAL BASE64 / UPLOAD CODE
        // ============================================================

        this.base64string =
            btoa(doc.output());

        console.log(
            'Generated PDF Base64: ' +
            this.base64string
        );

        console.log(
            'Generated PDF Name: ' +
            this.invRecords[0].Name
        );

        console.log(
            'Generated recordId: ' +
            this.invRecords[0].Id
        );

        let objectName;

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            objectName =
                'AccountingInvoice';

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            objectName =
                'XeroInvoice';
        }

        console.log(
            'objectName : ',
            objectName
        );

        const result1 =
            await uploadFile({
                base64: JSON.stringify(
                    this.base64string
                ),
                filename:
                    this.invRecords[0].Name +
                    '.pdf',
                recordId:
                    this.invRecords[0].Id,
                obj: objectName
            });

        console.log(
            'data in uploadFile',
            result1
        );

        // setTimeout(() => {

        //     // Show success toast
        //     const evt = new ShowToastEvent({
        //         title: 'Success',
        //         message: 'Invoice generated successfully.',
        //         variant: 'success',
        //         mode: 'dismissable'
        //     });

        //     this.dispatchEvent(evt);

        //     console.log('PDF generated and uploaded successfully');

        //     this.isInvoiceflag = true;
        //     this.showLoadingSpinner = false;
        //     this.selectedRecordMap = new Map();
        //     this.invRecords = [];

        //     refreshApex(this.wiredResult);
        //     refreshApex(this.wiredBulkServicesResult);

        // }, 2000);
    }

    async generateFormat5PDF() {    
        console.log('jspdfentered');
        const { jsPDF } = window.jspdf;
        var doc = new window.jspdf.jsPDF();
        console.log('[PDF] Registered fonts in Format 5:', JSON.stringify(Object.keys(doc.getFontList())));
        const invoice = this.invRecords[0];
        console.log('INVOICE RECORDS' + JSON.stringify(invoice));

        // ============================================================
        // BASIC SETTINGS
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(12);

        let headerY = 15;

        // ============================================================
        // HEADER BACKGROUND
        // ============================================================

        doc.setFillColor(248, 248, 248);
        doc.roundedRect(5, 5, 200, 35, 2, 2, "F");

        // ============================================================
        // ORGANISATION DETAILS
        // ============================================================

        const companyX = 10;
        const companyValueX = 30;

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(this.orgName || "", companyX, headerY);

        if (this.accountingService === "Tesseract System") {
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text("ABN", companyX, headerY + 6);
        doc.text(":", companyX + 14, headerY + 6);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(invoice.Company__r?.ABN__c || "", 26, headerY + 6);

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Address", companyX, headerY + 11);
        doc.text(":", companyX + 14, headerY + 11);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(`${invoice.Company__r?.Address_Latest__Street__s || ""},${invoice.Company__r?.Address_Latest__City__s || ""} ${invoice.Company__r?.Address_Latest__StateCode__s || ""} ${invoice.Company__r?.Address_Latest__PostalCode__s || ""}`, 26, headerY + 11, { maxWidth: 135 });

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Contact", companyX, headerY + 16);
        doc.text(":", companyX + 14, headerY + 16);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(invoice.Company__r?.Phone_Number__c || "", 26, headerY + 16);

        } else if (this.accountingService === "Xero" || this.accountingService === "MYOB") {
            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            doc.text("ABN", companyX, headerY + 6);
            doc.text(":", companyX + 14, headerY + 6);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(invoice.Participant__r?.Facility__r?.ABN__c || "", 26, headerY + 6);

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Address", companyX, headerY + 11);
            doc.text(":", companyX + 14, headerY + 11);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(`${invoice.Participant__r?.Facility__r?.Address__Street__s || ""},${invoice.Participant__r?.Facility__r?.Address__City__s || ""} ${invoice.Participant__r?.Facility__r?.Address__StateCode__s || ""} ${invoice.Participant__r?.Facility__r?.Address__PostalCode__s || ""}`, 26, headerY + 11, { maxWidth: 135 });

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Contact", companyX, headerY + 16);
            doc.text(":", companyX + 14, headerY + 16);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(invoice.Participant__r?.Facility__r?.Phone__c || "", 26, headerY + 16);
        }
        // ============================================================
        // ORGANISATION LOGO - RIGHT SIDE
        // ============================================================

        if (this.orgLogo) {
            try {
                const maxWidth = 35;
                const maxHeight = 28;

                const imgProps = doc.getImageProperties(this.orgLogo);

                let imgWidth = imgProps.width;
                let imgHeight = imgProps.height;

                const scale = Math.min(
                    maxWidth / imgWidth,
                    maxHeight / imgHeight
                );

                imgWidth = imgWidth * scale;
                imgHeight = imgHeight * scale;

                const logoX = 165 + (maxWidth - imgWidth) / 2;
                const logoY = 7 + (maxHeight - imgHeight) / 2;

                doc.addImage(
                    this.orgLogo,
                    'PNG',
                    logoX,
                    logoY,
                    imgWidth,
                    imgHeight
                );

            } catch (e) {
                console.log('Org logo error:', e);
            }
        }

        // ============================================================
        // SECOND SECTION
        // ============================================================

        const secondSectionY = 42;

        doc.setFillColor(248, 248, 248);
        doc.roundedRect(5, secondSectionY, 200, 35, 2, 2, "F");

        // ============================================================
        // INVOICE NUMBER
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text(
            invoice.Name || '',
            198,
            secondSectionY + 8,
            {
                align: "right"
            }
        );

        
        // ============================================================
        // DATE ISSUED
        // ============================================================

        const oldDate = invoice.Invoice_Date__c || '';
        const arr = oldDate.split('-');

        const newDate = arr.length === 3
            ? arr[2] + '/' + arr[1] + '/' + arr[0]
            : '';

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Date Issued",
            128,
            secondSectionY + 20
        );

        doc.text(
            ":",
            153,
            secondSectionY + 20
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDate,
            174,
            secondSectionY + 20,
            {
                align: "right"
            }
        );

        // ============================================================
        // DUE DATE
        // ============================================================

        const oldDueDate = invoice.Due_Date__c || '';
        const dueArr = oldDueDate.split('-');

        const newDueDate = dueArr.length === 3
            ? dueArr[2] + '/' + dueArr[1] + '/' + dueArr[0]
            : '';

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Due Date",
            128,
            secondSectionY + 25
        );

        doc.text(
            ":",
            153,
            secondSectionY + 25
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDueDate,
            174,
            secondSectionY + 25,
            {
                align: "right"
            }
        );
        const oldServiceStartDate =invoice.Service_Start_Date__c || '';
            let newServiceStartDate = '';
            if (oldServiceStartDate) {
                const serviceStartArr = oldServiceStartDate.split('-');
                if (serviceStartArr.length === 3) {
                    newServiceStartDate =
                        serviceStartArr[2] + '/' +
                        serviceStartArr[1] + '/' +
                        serviceStartArr[0];
                }
            }
            const oldServiceEndDate = invoice.Service_End_Date__c || '';
            let newServiceEndDate = '';
            if (oldServiceEndDate) {
                const serviceEndArr = oldServiceEndDate.split('-');
                if (serviceEndArr.length === 3) {
                    newServiceEndDate =
                        serviceEndArr[2] + '/' +
                        serviceEndArr[1] + '/' +
                        serviceEndArr[0];
                }
            }

            const servicePeriod =
                newServiceStartDate && newServiceEndDate
                    ? newServiceStartDate + ' to ' + newServiceEndDate
                    : '';

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(
                "Service Period",
                128,
                secondSectionY + 30
            );
            doc.text(
                ":",
                153,
                secondSectionY + 30
            );
            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );
            doc.text(
                servicePeriod,
                198,
                secondSectionY + 30,
                {
                    align: "right"
                }
            );
        // ============================================================
        // TAX INVOICE TO
        // ============================================================

        doc.setFontSize(10);
        doc.setFont("Roboto-Bold", "bold");

        doc.setTextColor(0, 0, 0);

        doc.text(
            "Tax Invoice To:",
            10,
            secondSectionY + 8
        );

        // ============================================================
        // PARTICIPANT DETAILS
        // ============================================================

        let participantStartY = secondSectionY + 15;

        const participant = invoice.Participant__r || {};

        const participantName =
            participant.Name__c || '';

        const participantDob =
            participant.Date_Of_Birth__c || '';

        const formattedParticipantDob =
            participantDob
                ? new Date(participantDob).toLocaleDateString('en-GB')
                : '';

        console.log(
            'participantDob : ',
            formattedParticipantDob
        );

        const participantAddress = [
            participant.Address__Street__s,
            participant.Address__City__s,
            participant.Address__StateCode__s,
            participant.Address__PostalCode__s
        ]
            .filter(Boolean)
            .join(', ');

        const participantNDIS =
            participant.NDIS_Participant_ID__c || '';

        doc.setFontSize(10);

        // ============================================================
        // NAME
        // ============================================================

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Name", 10, participantStartY);
            doc.text(":", 33, participantStartY);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantName, 36, participantStartY, { maxWidth: 105 });

            // ============================================================
            // DOB
            // ============================================================

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("DOB", 10, participantStartY + 5);
            doc.text(":", 33, participantStartY + 5);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(formattedParticipantDob, 36, participantStartY + 5, { maxWidth: 105 });

            // ============================================================
            // ADDRESS
            // ============================================================

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Address", 10, participantStartY + 10);
            doc.text(":", 33, participantStartY + 10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantAddress, 36, participantStartY + 10, { maxWidth: 105 });

            // ============================================================
            // NDIS NUMBER
            // ============================================================

            if (participantNDIS) {
                doc.setFont("Roboto-Bold", "bold");
                doc.setTextColor(0, 0, 0);
                doc.text("NDIS Number", 10, participantStartY + 15);
                doc.text(":", 33, participantStartY + 15);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(participantNDIS, 36, participantStartY + 15);
            }
        // ============================================================
        // PARTICIPANT END
        // ============================================================

        function addFooter(doc) {
                let pageHeight = doc.internal.pageSize.height; // Get page height
                let footerY = pageHeight; // Footer position
        
                // Draw footer line
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.2);
                doc.line(0, footerY - 12, 210, footerY - 12);
        
                // Footer text
                doc.setFontSize(10);
            /*  const logo = My_Resource + '/myResource/images/FooterLogo.jpg';
                const img = new Image();
                img.src = logo;
            
                doc.addImage(img, 'JPEG', 30, footerY - 11, 30, 10); */
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text("*Terms and Conditions apply", 10, footerY-5);
            
                // Centered Footer Text
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text("Office Use Only", 90, footerY-5);
        
                // Page Number
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(`${doc.internal.getNumberOfPages()}`, 200, footerY-5);
            }
    

        let participantEndY =
            participantStartY + 21;

        let yPosition =
            participantEndY + 6;

        // ============================================================
        // TABLE DATA
        // ============================================================

        var result = [];

        var subTotal = 0;

        let tabledata = [];

        if (this.accountingService === 'Tesseract System') {

            tabledata =
                this.invRecords[0].Accounting_Journal_Entry__r || [];

            console.log(
                'INVOICE in Accounting ' +
                JSON.stringify(tabledata)
            );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            tabledata =
                this.invRecords[0].Xero_Invoice_Entries__r || [];

            console.log(
                'INVOICE in Xero ' +
                JSON.stringify(tabledata)
            );
        }

        // ============================================================
        // BUILD TABLE
        // ============================================================

        tabledata.forEach(record => {

            console.log(
                'record.Service_Cancel_Payment__c : ',
                record.Service_Cancel_Payment__c
            );

            console.log(
                'record.Total_Amount__c : ',
                record.Total_Amount__c
            );

            const isCancelled =
                record.Service_Cancel__c === true;

            const qtyValue =
                isCancelled
                    ? "-"
                    : record.Quantity__c.toFixed(2);

            const unitPriceValue =
                isCancelled
                    ? "-"
                    : record.Unit_Price__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            const amountValue =
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    ).toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    )
                    : record.Total_Amount__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            console.log(
                'amountValue : ',
                amountValue
            );

            subTotal +=
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    )
                    : record.Total_Amount__c;

            result.push([
                record.Line_Items__c,
                record.Description__c,
                qtyValue,
                unitPriceValue,
                record.Tax__c + '%',
                amountValue
            ]);
        });

        console.log(
            'record RESULT' +
            JSON.stringify(result)
        );

        // ============================================================
        // SUBTOTAL
        // ============================================================

        result.push([
            {
                content: "*Taxes are Exclusive",
                styles: {
                    textColor: [128, 128, 128],overflow: 'visible'
                }
            },
            "",
            "",
            "",
            "Sub Total:",
            '$' + subTotal.toFixed(2)
        ]);

        // ============================================================
        // GST
        // ============================================================

        result.push([
            "",
            "",
            "",
            "",
            "Total GST:",
            '$' + invoice.GST__c.toFixed(2)
        ]);

        // ============================================================
        // TOTAL
        // ============================================================

        result.push([
            "",
            "",
            "",
            "",
            "Total:",
            '$' + invoice.Total_Amount__c.toFixed(2)
        ]);

        console.log(
            'RESULT' +
            JSON.stringify(result)
        );

        console.log(
            'autoTable exists =>',
            typeof doc.autoTable
        );

        // ============================================================
        // AUTO TABLE
        // ORIGINAL TABLE STRUCTURE
        // ============================================================

        doc.autoTable({
                    startY: yPosition, // Starting Y position
                    head: [["Support Item","Description", "Qty", "Rate", "Tax", "Amount"]],
                    body: result,
                    theme: "plain",
                    margin: { left: 10, bottom: 25 },
                    headStyles: { fillColor: [248, 248, 248], textColor: [0, 0, 0], font: "Roboto-Bold", fontStyle: "bold", },
                    bodyStyles: { font: "Helvetica", font: "Roboto-VariableFont_wdth,wght", fontStyle: "normal", },
                    columnStyles: {
                    1: { cellWidth: 50, halign: "left" },  // Description left-aligned
                    2: { cellWidth: 25, halign: "left" },  // Qty left-aligned
                    3: { cellWidth: 25, halign: "left" },  // Rate left-aligned
                    4: { cellWidth: 25, halign: "right" }, // Tax right-aligned
                    5: { cellWidth: 35, halign: "right" },
                    6: { cellWidth: 35, halign: "right" }   // Amount right-aligned
                    },
                    didParseCell: function (data) {
                    var columnText = data.row.raw[3]; // Get column text
                    if (data.row.index === 0) {
                        if (data.column.index === 4 || data.column.index === 5) {
                            data.cell.styles.halign = "right";
                        } else {
                            data.cell.styles.halign = "left";
                        }
                    }
                    // Make Sub Total, Total GST, and Total bold
                    if ([ "Total:"].includes(columnText)) {
                    data.cell.styles.font = "Roboto-Bold";
                    data.cell.styles.fontStyle = "bold";
                    }
                },
                    didDrawCell: function (data) {  
                    var doc = data.doc;
                    var cell = data.cell;
                    var rowIndex = data.row.index;
                    var totalRowsCount = result.length; // Total rows including subtotal, GST, and total
                
                    // Get the text of the fourth column (index 3) to check row type
                    var columnText = data.row.raw[4];
        
                    // Apply border only to normal rows & total row
                    if (!["Sub Total:", "Total GST:"].includes(columnText)) {
                        doc.setDrawColor(0, 0, 0); // Black border
                        doc.setLineWidth(0.2);
        
                        // Top border (for first row or total row)
                        if (rowIndex === 0) {
                            doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
                        }
        
                        // Bottom border (for normal rows and total row)
                        if (rowIndex < totalRowsCount - 1 ) {
                            doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
                        }
                    
                    }
                    if (columnText === "Total:") {
                        doc.setDrawColor(0, 0, 0); // Black border
                        doc.setLineWidth(0.2);
                    
                        if (data.column.index === 4 || data.column.index === 5 ) {
                    
                        // Top border
                        doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
        
                        // Bottom border
                        doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
                    }
                
                    
                    }
                },
                
                willDrawPage: function(data) {

                const pageHeight =
                    data.doc.internal.pageSize.height;

                const pageTop =
                    data.pageNumber === 1
                        ? yPosition - 5
                        : 5;

                data.doc.setFillColor(
                    248,
                    248,
                    248
                );

                data.doc.roundedRect(
                    5,
                    pageTop,
                    200,
                    pageHeight - pageTop - 20,
                    2,
                    2,
                    "F"
                );
            },
            didDrawPage: function (data) {
                
                    // Always add the footer on each page
                    addFooter(data.doc);
                },

                });

        console.log(
            'AFTER AUTOTABLE'
        );

        // ============================================================
        // FINAL TABLE POSITION
        // ============================================================

        let finalYPosition =
            doc.lastAutoTable.finalY;

        let currentPage =
            doc.internal.getCurrentPageInfo().pageNumber;

        let pageHeight =
            doc.internal.pageSize.height;

        let availableSpace =
            pageHeight - finalYPosition;

        console.log(
            'finalYPosition = ' +
            finalYPosition
        );

        console.log(
            'currentPage = ' +
            currentPage
        );

        console.log(
            'available Space = ' +
            availableSpace
        );

        // ============================================================
        // REQUIRED SPACE
        // ============================================================

        const bankStartGap = 18;

        const bankHeight = 31;

        const termsGap = 8;

        const termsHeight = 10;

        const bottomMargin = 6;

        const requiredSpace =
            bankStartGap +
            bankHeight +
            termsGap +
            termsHeight +
            bottomMargin;

        // ============================================================
        // TABLE + BANK + TERMS FIT ON CURRENT PAGE
        // ============================================================

        if (availableSpace >= requiredSpace) {

            const bankY = finalYPosition + bankStartGap;
            const mainSectionBottom = bankY + bankHeight;
            const termsY = mainSectionBottom + termsGap;

            // ========================================================
            // WHITE SPACE BELOW MAIN SECTION
            // ========================================================

            doc.setFillColor(255, 255, 255);
            doc.rect(0, mainSectionBottom + 1, 210, pageHeight - mainSectionBottom - 1, "F");

            // ========================================================
            // MAIN SECTION BORDER
            // TABLE + TOTALS + BANK DETAILS
            // ========================================================

            doc.setDrawColor(248, 248, 248);
            doc.setLineWidth(0.2);
            doc.roundedRect(5, yPosition - 5, 200, mainSectionBottom - (yPosition - 5), 2, 2, "S");

            // ========================================================
            // BANK DETAILS
            // ========================================================

            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank Details", 10, bankY);

            // Bank
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank", 10, bankY + 7);
            doc.text(":", 40, bankY + 7);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bank || " ", 44, bankY + 7);

            // Account Name
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Name", 10, bankY + 13);
            doc.text(":", 40, bankY + 13);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountName || " ", 44, bankY + 13);

            // BSB
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("BSB", 10, bankY + 19);
            doc.text(":", 40, bankY + 19);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bsb || " ", 44, bankY + 19);

            // Account Number
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Number", 10, bankY + 25);
            doc.text(":", 40, bankY + 25);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountNo || " ", 44, bankY + 25);

            // ========================================================
            // TERMS AND CONDITIONS - SEPARATE SECTION
            // ========================================================

        /*  doc.setFillColor(248, 248, 248);
            doc.roundedRect(5, termsY, 200, termsHeight, 2, 2, "F");

            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text("*Terms and Conditions apply", 10, termsY + 6);
            */
                    
                        
            addFooter(doc);
                    

        } else {

            // ========================================================
            // TABLE HAS REACHED PAGE BOTTOM
            // BANK DETAILS GO TO NEXT PAGE
            // ========================================================

            doc.addPage();

            let newPageHeight = doc.internal.pageSize.height;

            let bankY = 25;
            let mainSectionBottom = bankY + 31;
            let termsY = mainSectionBottom + 8;

            // ========================================================
            // MAIN BANK SECTION
            // ========================================================

            doc.setFillColor(248, 248, 248);
            doc.roundedRect(5, 20, 200, mainSectionBottom - 20, 2, 2, "F");

            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank Details", 10, bankY);

            // Bank
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank", 10, bankY + 7);
            doc.text(":", 40, bankY + 7);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bank || " ", 44, bankY + 7);

            // Account Name
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Name", 10, bankY + 13);
            doc.text(":", 40, bankY + 13);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountName || " ", 44, bankY + 13);

            // BSB
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("BSB", 10, bankY + 19);
            doc.text(":", 40, bankY + 19);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bsb || " ", 44, bankY + 19);

            // Account Number
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Number", 10, bankY + 25);
            doc.text(":", 40, bankY + 25);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountNo || " ", 44, bankY + 25);

            // ========================================================
            // TERMS SECTION
            // ========================================================

        /*  doc.setFillColor(248, 248, 248);
            doc.roundedRect(5, termsY, 200, termsHeight, 2, 2, "F");

            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text("*Terms and Conditions apply", 10, termsY + 6);
            addFooter(doc); */
        }

        // ============================================================
        // BASE64
        // ============================================================

        this.base64string =
            btoa(doc.output());

        console.log(
            'Generated PDF Base64: ' +
            this.base64string
        );

        console.log(
            'Generated PDF Name: ' +
            this.invRecords[0].Name
        );

        console.log(
            'Generated recordId: ' +
            this.invRecords[0].Id
        );

        // ============================================================
        // OBJECT NAME
        // ============================================================

        let objectName;

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            objectName =
                'AccountingInvoice';

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            objectName =
                'XeroInvoice';
        }

        console.log(
            'objectName : ',
            objectName
        );

        // ============================================================
        // UPLOAD FILE
        // ============================================================

        const result1 =
            await uploadFile({
                base64: JSON.stringify(
                    this.base64string
                ),
                filename:
                    this.invRecords[0].Name +
                    '.pdf',
                recordId:
                    this.invRecords[0].Id,
                obj:
                    objectName
            });

        console.log(
            'data in uploadFile',
            result1
        );
    }

    async generateFormat6PDF() {    
        console.log('jspdfentered');

        const { jsPDF } = window.jspdf;
        var doc = new window.jspdf.jsPDF();
        console.log('[PDF] Registered fonts in Format 6:', JSON.stringify(Object.keys(doc.getFontList())));
        const invoice = this.invRecords[0];

        console.log(
            'INVOICE RECORDS ' +
            JSON.stringify(invoice)
        );

        // ============================================================
        // PAGE SETTINGS
        // ============================================================

        const pageWidth =
            doc.internal.pageSize.width;

        const pageHeight =
            doc.internal.pageSize.height;

        // ============================================================
        // PARTICIPANT DATA
        // ============================================================

        const participant =
            invoice.Participant__r || {};

        const participantName =
            participant.Name__c || '';

        const participantDob =
            participant.Date_Of_Birth__c || '';

        const formattedParticipantDob =
            participantDob
                ? new Date(
                    participantDob
                ).toLocaleDateString('en-GB')
                : '';

        const participantAddress = [
            participant.Address__Street__s,
            participant.Address__City__s,
            participant.Address__StateCode__s,
            participant.Address__PostalCode__s
        ]
            .filter(Boolean)
            .join(', ');

        const participantNDIS =
            participant.NDIS_Participant_ID__c || '';

        // ============================================================
        // PARTICIPANT CONTACT
        // ============================================================

        const participantPhone =
            participant.Phone__c ||
            participant.Phone_Number__c ||
            '';

        const participantEmail =
            participant.Email__c ||
            '';

        // ============================================================
        // ORGANISATION DETAILS
        // ============================================================

        let organisationABN = '';
        let organisationAddress = '';
        let organisationPhone = '';

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            organisationABN =
                invoice.Company__r?.ABN__c ||
                '';

            organisationAddress = [
                invoice.Company__r?.Address_Latest__Street__s,
                invoice.Company__r?.Address_Latest__City__s,
                invoice.Company__r?.Address_Latest__StateCode__s,
                invoice.Company__r?.Address_Latest__PostalCode__s
            ]
                .filter(Boolean)
                .join(', ');

            organisationPhone =
                invoice.Company__r?.Phone_Number__c ||
                '';

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            organisationABN =
                invoice.Participant__r
                    ?.Facility__r
                    ?.ABN__c ||
                '';

            organisationAddress = [
                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__Street__s,

                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__City__s,

                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__StateCode__s,

                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__PostalCode__s
            ]
                .filter(Boolean)
                .join(', ');

            organisationPhone =
                invoice.Participant__r
                    ?.Facility__r
                    ?.Phone__c ||
                '';
        }

        // ============================================================
        // HEADER
        // ============================================================

        const logoX = 8;
        const logoY = 7;

        const logoMaxWidth = 30;
        const logoMaxHeight = 30;

        if (this.orgLogo) {

            try {

                const imgProps =
                    doc.getImageProperties(
                        this.orgLogo
                    );

                let imgWidth =
                    imgProps.width;

                let imgHeight =
                    imgProps.height;

                const scale =
                    Math.min(
                        logoMaxWidth /
                            imgWidth,

                        logoMaxHeight /
                            imgHeight
                    );

                imgWidth =
                    imgWidth * scale;

                imgHeight =
                    imgHeight * scale;

                const finalLogoX =
                    logoX +
                    (
                        logoMaxWidth -
                        imgWidth
                    ) / 2;

                const finalLogoY =
                    logoY +
                    (
                        logoMaxHeight -
                        imgHeight
                    ) / 2;

                doc.addImage(
                    this.orgLogo,
                    'PNG',
                    finalLogoX,
                    finalLogoY,
                    imgWidth,
                    imgHeight
                );

            } catch (e) {

                console.log(
                    'Org logo error:',
                    e
                );
            }
        }

        // ============================================================
        // ORGANISATION INFORMATION
        // ============================================================

        const companyX = 42;

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(this.orgName || '', companyX, 15);

        // ------------------------------------------------------------
        // ABN
        // ------------------------------------------------------------

        doc.setFontSize(10);
        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("ABN", companyX, 21);
        doc.text(":", companyX + 14, 21);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.setTextColor(0, 0, 0);
        doc.text(organisationABN, companyX + 17, 21);

        // ------------------------------------------------------------
        // ADDRESS
        // ------------------------------------------------------------

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Address", companyX, 26);
        doc.text(":", companyX + 14, 26);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.setTextColor(0, 0, 0);
        doc.text(organisationAddress, companyX + 17, 26, {
            maxWidth: 92
        });

        // ------------------------------------------------------------
        // CONTACT
        // ------------------------------------------------------------

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Contact", companyX, 31);
        doc.text(":", companyX + 14, 31);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.setTextColor(0, 0, 0);
        doc.text(organisationPhone, companyX + 17, 31, {
            maxWidth: 80
        });

        // ============================================================
        // INVOICE NUMBER
        // ============================================================

        doc.setFillColor(
            248,
            248,
            248
        );

        doc.roundedRect(
            165,
            8,
            32,
            8,
            1.5,
            1.5,
            "F"
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(10);

    

        doc.text(
            invoice.Name || '',
            181,
            13,
            {
                align: "center"
            }
        );

        // ============================================================
        // TOTAL AMOUNT
        // ============================================================

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.setFontSize(10);

    

        doc.text(
            "Total Amount",
            198,
            25,
            {
                align: "right"
            }
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(13);

        doc.setTextColor(
            40,
            40,
            40
        );

        doc.text(
            '$ ' +
            Number(
                invoice.Total_Amount__c || 0
            ).toLocaleString(
                'en-US',
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            ),
            198,
            31,
            {
                align: "right"
            }
        );

        // ============================================================
        // MAIN CARD
        // ============================================================

        const cardX = 10;
        const cardY = 42;
        const cardWidth = 190;

        // We will draw this after the table so height is known.

        // ============================================================
        // DATE BOX
        // ============================================================

        const dateBoxX = 15;
        const dateBoxY = 51;
        const dateBoxWidth = 45;
        const dateBoxHeight = 74;

        doc.setFillColor(
            248,
            248,
            248
        );

        doc.roundedRect(
            dateBoxX,
            dateBoxY,
            dateBoxWidth,
            dateBoxHeight,
            1.5,
            1.5,
            "F"
        );

        // ============================================================
        // INVOICE DATE
        // ============================================================

        const oldDate =
            invoice.Invoice_Date__c || '';

        const arr =
            oldDate.split('-');

        const newDate =
            arr.length === 3
                ? arr[2] +
                '/' +
                arr[1] +
                '/' +
                arr[0]
                : '';

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.setFontSize(10);

        

        doc.text(
            "Date Issued :",
            dateBoxX + 6,
            dateBoxY + 7
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(10);

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            newDate,
            dateBoxX + 6,
            dateBoxY + 14
        );

        // ============================================================
        // DUE DATE
        // ============================================================

        const oldDueDate =
            invoice.Due_Date__c || '';

        const dueArr =
            oldDueDate.split('-');

        const newDueDate =
            dueArr.length === 3
                ? dueArr[2] +
                '/' +
                dueArr[1] +
                '/' +
                dueArr[0]
                : '';

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.setFontSize(10);

        

        doc.text(
            "Due Date :",
            dateBoxX + 6,
            dateBoxY + 27
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(9);

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            newDueDate,
            dateBoxX + 6,
            dateBoxY + 34
        );

        const oldServiceStartDate =invoice.Service_Start_Date__c || '';
        let newServiceStartDate = '';
        if (oldServiceStartDate) {
            const serviceStartArr = oldServiceStartDate.split('-');
            if (serviceStartArr.length === 3) {
                newServiceStartDate =
                    serviceStartArr[2] + '/' +
                    serviceStartArr[1] + '/' +
                    serviceStartArr[0];
            }
        }
        const oldServiceEndDate =invoice.Service_End_Date__c || '';
        let newServiceEndDate = '';
        if (oldServiceEndDate) {
            const serviceEndArr = oldServiceEndDate.split('-');
            if (serviceEndArr.length === 3) {
                newServiceEndDate =
                    serviceEndArr[2] + '/' +
                    serviceEndArr[1] + '/' +
                    serviceEndArr[0];
            }
        }

        const servicePeriod =
            newServiceStartDate && newServiceEndDate
                ? newServiceStartDate + ' to ' + newServiceEndDate
                : '';

        // SERVICE PERIOD LABEL
        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Service Period :",
            dateBoxX + 6,
            dateBoxY + 47
        );

        // SERVICE PERIOD VALUE
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);

        doc.text(
            newServiceStartDate,
            dateBoxX + 6,
            dateBoxY + 54
        );
        doc.text(
            "to",
            dateBoxX + 6,
            dateBoxY + 61
        );
        doc.text(
            newServiceEndDate,
            dateBoxX + 6,
            dateBoxY + 68
        );

        // ============================================================
        // PARTICIPANT DETAILS
        // ============================================================
        const detailsX = 75;
        const detailsY = 50;

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text("Tax Invoice To:", detailsX, detailsY + 5);

        // ============================================================
        // NAME
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Name", detailsX, detailsY + 12);
        doc.text(":", detailsX + 32, detailsY + 12);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(participantName, detailsX + 36, detailsY + 12, {
            maxWidth: 100
        });

        // ============================================================
        // DATE OF BIRTH
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("DOB", detailsX, detailsY + 19);
        doc.text(":", detailsX + 32, detailsY + 19);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(formattedParticipantDob, detailsX + 36, detailsY + 19, {
            maxWidth: 100
        });

        // ============================================================
        // ADDRESS
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Address", detailsX, detailsY + 26);
        doc.text(":", detailsX + 32, detailsY + 26);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(participantAddress, detailsX + 36, detailsY + 26, {
            maxWidth: 105
        });

        // ============================================================
        // NDIS NUMBER
        // ============================================================

        if (participantNDIS) {

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("NDIS Number", detailsX, detailsY + 34);
            doc.text(":", detailsX + 32, detailsY + 34);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantNDIS, detailsX + 36, detailsY + 34);
        }

        // ============================================================
        // BANK DETAILS
        // ============================================================

        const bankY = 94;

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text("Bank Details", detailsX, bankY);

        // ============================================================
        // BANK
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text("Bank", detailsX, bankY + 7);
        doc.text(":", detailsX + 32, bankY + 7);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.bank || " ", detailsX + 36, bankY + 7);

        // ============================================================
        // ACCOUNT NAME
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Account Name", detailsX, bankY + 14);
        doc.text(":", detailsX + 32, bankY + 14);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.accountName || " ", detailsX + 36, bankY + 14);

        // ============================================================
        // BSB
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("BSB", detailsX, bankY + 21);
        doc.text(":", detailsX + 32, bankY + 21);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.bsb || " ", detailsX + 36, bankY + 21);

        // ============================================================
        // ACCOUNT NUMBER
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Account Number", detailsX, bankY + 28);
        doc.text(":", detailsX + 32, bankY + 28);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(this.accountNo || " ", detailsX + 36, bankY + 28); 


        function addFooter(doc) {
            let pageHeight = doc.internal.pageSize.height; // Get page height
            let footerY = pageHeight; // Footer position
    
            // Draw footer line
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.2);
            doc.line(0, footerY - 12, 210, footerY - 12);
    
            // Footer text
            doc.setFontSize(10);
            /*  const logo = My_Resource + '/myResource/images/FooterLogo.jpg';
            const img = new Image();
            img.src = logo;
        
            doc.addImage(img, 'JPEG', 30, footerY - 11, 30, 10); */
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(0, 0, 0);
            doc.text("*Terms and Conditions apply", 10, footerY-5);
        
            // Centered Footer Text
            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.setTextColor(0, 0, 0);
            doc.text("Office Use Only", 90, footerY-5);
    
            // Page Number
            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(`${doc.internal.getNumberOfPages()}`, 200, footerY-5);
        }
            
        // ============================================================
        // TABLE DATA
        // ============================================================

        var result = [];

        var subTotal = 0;

        let tabledata = [];

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            tabledata =
                this.invRecords[0]
                    .Accounting_Journal_Entry__r ||
                [];

            console.log(
                'INVOICE in Accounting ' +
                JSON.stringify(tabledata)
            );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            tabledata =
                this.invRecords[0]
                    .Xero_Invoice_Entries__r ||
                [];

            console.log(
                'INVOICE in Xero ' +
                JSON.stringify(tabledata)
            );
        }

        // ============================================================
        // BUILD TABLE
        // ============================================================

        tabledata.forEach(record => {

            console.log(
                'record.Service_Cancel_Payment__c : ',
                record.Service_Cancel_Payment__c
            );

            console.log(
                'record.Total_Amount__c : ',
                record.Total_Amount__c
            );

            const isCancelled =
                record.Service_Cancel__c === true;

            const qtyValue =
                isCancelled
                    ? "-"
                    : record.Quantity__c.toFixed(2);

            const unitPriceValue =
                isCancelled
                    ? "-"
                    : record.Unit_Price__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            const amountValue =
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    ).toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    )
                    : record.Total_Amount__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            subTotal +=
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    )
                    : record.Total_Amount__c;

            result.push([
                record.Line_Items__c,
                record.Description__c,
                qtyValue,
                unitPriceValue,
                record.Tax__c + '%',
                amountValue
            ]);
        });

        // ============================================================
        // TOTAL ROWS
        // ============================================================

        result.push([
            {
                content:
                    "*Taxes are Exclusive",
                styles: {
                    textColor: [
                        128,
                        128,
                        128
                    ],overflow: 'visible'
                }
            },
            "",
            "",
            "",
            "Sub Total:",
            '$' +
            subTotal.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total GST:",
            '$' +
            invoice.GST__c.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total:",
            '$' +
            invoice.Total_Amount__c.toFixed(2)
        ]);

        // ============================================================
        // TABLE START
        // ============================================================

        const tableStartY =
            128;

        // ============================================================
        // AUTO TABLE
        // ============================================================

        doc.autoTable({

            startY:
                tableStartY,

            head: [
                [
                    "Support Item",
                    "Description",
                    "Qty",
                    "Rate",
                    "Tax",
                    "Amount"
                ]
            ],

            body:
                result,

            theme:
                "plain",

            margin: {
                left: 15,
                right: 15,
                top: 10,
                bottom: 25
            },

            // ========================================================
            // HEADER
            // ========================================================

            headStyles: {

                fillColor: [
                    248,
                    248,
                    248
                ],

                textColor: [
                    0,
                    0,
                    0
                ],

                font:
                    "Roboto-Bold",

                fontStyle:
                    "bold",

                fontSize:
                    10,

                cellPadding:
                    3,

                lineWidth:
                    0
            },

            // ========================================================
            // BODY
            // ========================================================

            bodyStyles: {

                font:
                    "Roboto-VariableFont_wdth,wght",

                fontStyle:
                    "normal",

                fontSize:
                    10,

                textColor: [
                    0,
                    0,
                    0
                ],

                cellPadding:
                    3
            },

            // ========================================================
            // CORRECT WIDTHS
            // TOTAL = 180
            // PAGE AVAILABLE = 180
            // ========================================================

            columnStyles: {

                0: {
                    cellWidth: 45,
                    halign: "left"
                },

                1: {
                    cellWidth: 40,
                    halign: "left"
                },

                2: {
                    cellWidth: 20,
                    halign: "left"
                },

                3: {
                    cellWidth: 25,
                    halign: "left"
                },

                4: {
                    cellWidth: 25,
                    halign: "right"
                },

                5: {
                    cellWidth: 25,
                    halign: "right"
                }
            },

            // ========================================================
            // PARSE CELL
            // ========================================================

            didParseCell:
                function(data) {

                    const columnText =
                        data.row.raw[4];

                    // ------------------------------------------------
                    // TOTAL ROW
                    // ------------------------------------------------

                    if (
                        columnText ===
                        "Total:"
                    ) {

                        data.cell.styles.font =
                            "Roboto-Bold";

                        data.cell.styles.fontStyle =
                            "bold";
                    }

                    // ------------------------------------------------
                    // ALIGNMENT
                    // ------------------------------------------------

                    if (
                        data.column.index === 4 ||
                        data.column.index === 5
                    ) {

                        data.cell.styles.halign =
                            "right";

                    } else {

                        data.cell.styles.halign =
                            "left";
                    }
                },

            // ========================================================
            // TABLE LINES
            // ========================================================

            didDrawCell:
                function(data) {

                    const tableDoc =
                        data.doc;

                    const cell =
                        data.cell;

                    const rowIndex =
                        data.row.index;

                    const columnText =
                        data.row.raw[4];

                    const totalRows =
                        result.length;

                    tableDoc.setLineWidth(
                        0.2
                    );

                    tableDoc.setDrawColor(
                        180,
                        180,
                        180
                    );

                    // ------------------------------------------------
                    // HEADER BOTTOM LINE
                    // ------------------------------------------------

                    if (
                        rowIndex === 0
                    ) {

                        tableDoc.line(
                            cell.x,
                            cell.y +
                            cell.height,
                            cell.x +
                            cell.width,
                            cell.y +
                            cell.height
                        );
                    }

                    // ------------------------------------------------
                    // NORMAL ROW BOTTOM
                    // ------------------------------------------------

                    if (
                        rowIndex > 0 &&
                        rowIndex <
                            totalRows - 3
                    ) {

                        tableDoc.line(
                            cell.x,
                            cell.y +
                            cell.height,
                            cell.x +
                            cell.width,
                            cell.y +
                            cell.height
                        );
                    }

                    // ------------------------------------------------
                    // TOTAL LINE
                    // ------------------------------------------------

                    if (
                        columnText ===
                        "Total:"
                    ) {

                        if (
                            data.column.index === 4 ||
                            data.column.index === 5
                        ) {

                            tableDoc.setDrawColor(
                                160,
                                160,
                                160
                            );

                            tableDoc.line(
                                cell.x,
                                cell.y,
                                cell.x +
                                cell.width,
                                cell.y
                            );

                            tableDoc.line(
                                cell.x,
                                cell.y +
                                cell.height,
                                cell.x +
                                cell.width,
                                cell.y +
                                cell.height
                            );
                        }
                    }
                },
                didDrawPage: function (data) {
                // Always add the footer on each page
                addFooter(data.doc);
            }
        });

        // ============================================================
        // FINAL TABLE POSITION
        // ============================================================

        let finalYPosition =
            doc.lastAutoTable.finalY;

        console.log(
            'FINAL TABLE Y = ' +
            finalYPosition
        );

        // ============================================================
        // MAIN CARD BORDER
        // ============================================================

        let cardBottom =
            finalYPosition + 7;

        const totalPages =
            doc.internal.getNumberOfPages();

        doc.setDrawColor(
            215,
            215,
            215
        );

        doc.setLineWidth(
            0.3
        );

        // ============================================================
        // SINGLE PAGE INVOICE
        // ============================================================

        if (
            totalPages === 1
        ) {

            doc.setPage(1);

            doc.roundedRect(
                cardX,
                cardY,
                cardWidth,
                cardBottom -
                    cardY,
                2.5,
                2.5,
                "S"
            );

        //   addFooter(doc);

        } else {

            // ========================================================
            // FIRST PAGE
            // ========================================================

            doc.setPage(1);

            doc.roundedRect(
                cardX,
                cardY,
                cardWidth,
                pageHeight -
                    cardY -
                    20,
                2.5,
                2.5,
                "S"
            );

            // ========================================================
            // CONTINUATION PAGES
            // ========================================================

            for (
                let pageNumber = 2;
                pageNumber <= totalPages;
                pageNumber++
            ) {

                doc.setPage(pageNumber);

                // ----------------------------------------------------
                // MIDDLE PAGES
                // ----------------------------------------------------

                if (
                    pageNumber <
                    totalPages
                ) {

                    doc.roundedRect(
                        cardX,
                        5,
                        cardWidth,
                        pageHeight - 25,
                        2.5,
                        2.5,
                        "S"
                    );

                } else {

                    // ------------------------------------------------
                    // LAST PAGE
                    // ------------------------------------------------

                    let lastPageBottom =
                        finalYPosition + 7;

                    // If the table reaches near the footer,
                    // keep the border away from the footer.

                    if (
                        lastPageBottom >
                        pageHeight - 20
                    ) {

                        lastPageBottom =
                            pageHeight - 20;
                    }

                    doc.roundedRect(
                        cardX,
                        5,
                        cardWidth,
                        lastPageBottom - 5,
                        2.5,
                        2.5,
                        "S"
                    );
                }
            }

            doc.setPage(totalPages);
        }

    
        // ============================================================
        // RESET
        // ============================================================

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        // ============================================================
        // BASE64
        // ============================================================

        this.base64string =
            btoa(
                doc.output()
            );

        console.log(
            'Generated PDF Base64: ' +
            this.base64string
        );

        console.log(
            'Generated PDF Name: ' +
            this.invRecords[0].Name
        );

        console.log(
            'Generated recordId: ' +
            this.invRecords[0].Id
        );

        // ============================================================
        // OBJECT NAME
        // ============================================================

        let objectName;

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            objectName =
                'AccountingInvoice';

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            objectName =
                'XeroInvoice';
        }

        console.log(
            'objectName : ',
            objectName
        );

        // ============================================================
        // UPLOAD
        // ============================================================

        const result1 =
            await uploadFile({

                base64:
                    JSON.stringify(
                        this.base64string
                    ),

                filename:
                    this.invRecords[0].Name +
                    '.pdf',

                recordId:
                    this.invRecords[0].Id,

                obj:
                    objectName
            });

        console.log(
            'data in uploadFile',
            result1
        );
    }

    async generateFormat7PDF() {
        console.log('jspdfentered');

        const { jsPDF } = window.jspdf;
        var doc = new window.jspdf.jsPDF();

        const invoice = this.invRecords[0];

        console.log(
            'INVOICE RECORDS ' +
            JSON.stringify(invoice)
        );

        // ============================================================
        // PAGE SETTINGS
        // ============================================================

        const pageWidth =
            doc.internal.pageSize.width;

        const pageHeight =
            doc.internal.pageSize.height;

        // ============================================================
        // PARTICIPANT DATA
        // ============================================================

        const participant =
            invoice.Participant__r || {};

        const participantName =
            participant.Name__c || '';

        const participantDob =
            participant.Date_Of_Birth__c || '';

        const formattedParticipantDob =
            participantDob
                ? new Date(
                    participantDob
                ).toLocaleDateString('en-GB')
                : '';

        const participantAddress = [
            participant.Address__Street__s,
            participant.Address__City__s,
            participant.Address__StateCode__s,
            participant.Address__PostalCode__s
        ]
            .filter(Boolean)
            .join(', ');

        const participantNDIS =
            participant.NDIS_Participant_ID__c || '';

    
        // ============================================================
        // ORGANISATION DETAILS
        // ============================================================

        let organisationABN = '';
        let organisationAddress = '';
        let organisationPhone = '';

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            organisationABN =
                invoice.Company__r?.ABN__c ||
                '';

            organisationAddress = [
                invoice.Company__r?.Address_Latest__Street__s,
                invoice.Company__r?.Address_Latest__City__s,
                invoice.Company__r?.Address_Latest__StateCode__s,
                invoice.Company__r?.Address_Latest__PostalCode__s
            ]
                .filter(Boolean)
                .join(', ');

            organisationPhone =
                invoice.Company__r?.Phone_Number__c ||
                '';

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            organisationABN =
                invoice.Participant__r
                    ?.Facility__r
                    ?.ABN__c ||
                '';

            organisationAddress = [
                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__Street__s,

                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__City__s,

                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__StateCode__s,

                invoice.Participant__r
                    ?.Facility__r
                    ?.Address__PostalCode__s
            ]
                .filter(Boolean)
                .join(', ');

            organisationPhone =
                invoice.Participant__r
                    ?.Facility__r
                    ?.Phone__c ||
                '';
        }

        // ============================================================
        // HEADER
        // ============================================================

        const logoX = 8;
        const logoY = 7;

        const logoMaxWidth = 30;
        const logoMaxHeight = 30;

        if (this.orgLogo) {

            try {

                const imgProps =
                    doc.getImageProperties(
                        this.orgLogo
                    );

                let imgWidth =
                    imgProps.width;

                let imgHeight =
                    imgProps.height;

                const scale =
                    Math.min(
                        logoMaxWidth /
                            imgWidth,

                        logoMaxHeight /
                            imgHeight
                    );

                imgWidth =
                    imgWidth * scale;

                imgHeight =
                    imgHeight * scale;

                const finalLogoX =
                    logoX +
                    (
                        logoMaxWidth -
                        imgWidth
                    ) / 2;

                const finalLogoY =
                    logoY +
                    (
                        logoMaxHeight -
                        imgHeight
                    ) / 2;

                doc.addImage(
                    this.orgLogo,
                    'PNG',
                    finalLogoX,
                    finalLogoY,
                    imgWidth,
                    imgHeight
                );

            } catch (e) {

                console.log(
                    'Org logo error:',
                    e
                );
            }
        }

        // ============================================================
        // ORGANISATION INFORMATION
        // ============================================================

        const companyX = 42;

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(11);

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            this.orgName || '',
            companyX,
            15
        );

        // ------------------------------------------------------------
        // ABN
        // ------------------------------------------------------------

        doc.setFontSize(8.5);

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            "ABN :",
            companyX,
            21
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            169,
            169,
            169
        );

        doc.text(
            organisationABN,
            companyX + 10,
            21
        );

        // ------------------------------------------------------------
        // ADDRESS
        // ------------------------------------------------------------

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            "Address :",
            companyX,
            26
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            169,
            169,
            169
        );

        doc.text(
            organisationAddress,
            companyX + 14,
            26,
            {
                maxWidth: 92
            }
        );

        // ------------------------------------------------------------
        // CONTACT
        // ------------------------------------------------------------

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            "Contact :",
            companyX,
            31
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            169,
            169,
            169
        );

        doc.text(
            organisationPhone,
            companyX + 17,
            31,
            {
                maxWidth: 80
            }
        );

        // ============================================================
        // INVOICE NUMBER
        // ============================================================

        doc.setFillColor(
            248,
            248,
            248
        );

        doc.roundedRect(
            165,
            8,
            32,
            8,
            1.5,
            1.5,
            "F"
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(8);

        doc.setTextColor(
            50,
            50,
            50
        );

        doc.text(
            invoice.Name || '',
            181,
            13,
            {
                align: "center"
            }
        );

        // ============================================================
        // TOTAL AMOUNT
        // ============================================================

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.setFontSize(8);

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "Total Amount",
            198,
            25,
            {
                align: "right"
            }
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(13);

        doc.setTextColor(
            40,
            40,
            40
        );

        doc.text(
            '$ ' +
            Number(
                invoice.Total_Amount__c || 0
            ).toLocaleString(
                'en-US',
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            ),
            198,
            31,
            {
                align: "right"
            }
        );

        // ============================================================
        // MAIN CARD
        // ============================================================

        const cardX = 10;
        const cardY = 42;
        const cardWidth = 190;

        // We will draw this after the table so height is known.

        // ============================================================
        // DATE BOX
        // ============================================================

        const dateBoxX = 15;
        const dateBoxY = 51;
        const dateBoxWidth = 45;
        const dateBoxHeight = 74;

        doc.setFillColor(
            248,
            248,
            248
        );

        doc.roundedRect(
            dateBoxX,
            dateBoxY,
            dateBoxWidth,
            dateBoxHeight,
            1.5,
            1.5,
            "F"
        );

        // ============================================================
        // INVOICE DATE
        // ============================================================

        const oldDate =
            invoice.Invoice_Date__c || '';

        const arr =
            oldDate.split('-');

        const newDate =
            arr.length === 3
                ? arr[2] +
                '/' +
                arr[1] +
                '/' +
                arr[0]
                : '';

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(8);

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "Date Issued :",
            dateBoxX + 6,
            dateBoxY + 7
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(9);

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            newDate,
            dateBoxX + 6,
            dateBoxY + 14
        );

        // ============================================================
        // DUE DATE
        // ============================================================

        const oldDueDate =
            invoice.Due_Date__c || '';

        const dueArr =
            oldDueDate.split('-');

        const newDueDate =
            dueArr.length === 3
                ? dueArr[2] +
                '/' +
                dueArr[1] +
                '/' +
                dueArr[0]
                : '';

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(8);

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "Due Date :",
            dateBoxX + 6,
            dateBoxY + 27
        );

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(9);

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            newDueDate,
            dateBoxX + 6,
            dateBoxY + 34
        );

        // ============================================================
        // PARTICIPANT DETAILS
        // ============================================================

        const detailsX = 75;
        const detailsY = 50;

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(9);

        doc.setTextColor(
            45,
            50,
            60
        );

        doc.text(
            "Participant Details",
            detailsX,
            detailsY + 5
        );

        // ============================================================
        // NAME
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(8);

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "Name :",
            detailsX,
            detailsY + 12
        );

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.text(
            participantName,
            detailsX + 12,
            detailsY + 12,
            {
                maxWidth: 100
            }
        );

        // ============================================================
        // DATE OF BIRTH
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "DOB :",
            detailsX,
            detailsY + 19
        );

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.text(
            formattedParticipantDob,
            detailsX + 10,
            detailsY + 19,
            {
                maxWidth: 100
            }
        );

        // ============================================================
        // ADDRESS
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "Address :",
            detailsX,
            detailsY + 26
        );

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.text(
            participantAddress,
            detailsX + 16,
            detailsY + 26,
            {
                maxWidth: 105
            }
        );

        // ============================================================
        // NDIS NUMBER
        // ============================================================

        if (participantNDIS) {

            doc.setFont(
                "Roboto-Bold",
                "bold"
            );

            doc.setTextColor(
                100,
                110,
                140
            );

            doc.text(
                "NDIS Number :",
                detailsX,
                detailsY + 34
            );

            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );

            doc.text(
                participantNDIS,
                detailsX + 21,
                detailsY + 34
            );
        }
        // ============================================================
        // BANK DETAILS
        // ============================================================

        const bankY = 94;

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(9);

        doc.setTextColor(
            0,
            0,
            0
        );

        doc.text(
            "Bank Details",
            detailsX,
            bankY
        );

        // ============================================================
        // BANK
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.setFontSize(8);

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "Bank :",
            detailsX,
            bankY + 7
        );

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.text(
            this.bank || " ",
            detailsX + 10,
            bankY + 7
        );

        // ============================================================
        // ACCOUNT NAME
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.text(
            "Account Name :",
            detailsX,
            bankY + 14
        );

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.text(
            this.accountName || " ",
            detailsX + 24,
            bankY + 14
        );

        // ============================================================
        // BSB
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.text(
            "BSB :",
            detailsX,
            bankY + 21
        );

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.text(
            this.bsb || " ",
            detailsX + 10,
            bankY + 21
        );

        // ============================================================
        // ACCOUNT NUMBER
        // ============================================================

        doc.setFont(
            "Roboto-Bold",
            "bold"
        );

        doc.text(
            "Account Number :",
            detailsX,
            bankY + 28
        );

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.text(
            this.accountNo || " ",
            detailsX + 26,
            bankY + 28
        );

        // ============================================================
        // TABLE DATA
        // ============================================================

        var result = [];

        var subTotal = 0;

        let tabledata = [];

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            tabledata =
                this.invRecords[0]
                    .Accounting_Journal_Entry__r ||
                [];

            console.log(
                'INVOICE in Accounting ' +
                JSON.stringify(tabledata)
            );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            tabledata =
                this.invRecords[0]
                    .Xero_Invoice_Entries__r ||
                [];

            console.log(
                'INVOICE in Xero ' +
                JSON.stringify(tabledata)
            );
        }

        // ============================================================
        // BUILD TABLE
        // ============================================================

        tabledata.forEach(record => {

            console.log(
                'record.Service_Cancel_Payment__c : ',
                record.Service_Cancel_Payment__c
            );

            console.log(
                'record.Total_Amount__c : ',
                record.Total_Amount__c
            );

            const isCancelled =
                record.Service_Cancel__c === true;

            const qtyValue =
                isCancelled
                    ? "-"
                    : record.Quantity__c.toFixed(2);

            const unitPriceValue =
                isCancelled
                    ? "-"
                    : record.Unit_Price__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            const amountValue =
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    ).toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    )
                    : record.Total_Amount__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            subTotal +=
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    )
                    : record.Total_Amount__c;

            result.push([
                record.Line_Items__c,
                record.Description__c,
                qtyValue,
                unitPriceValue,
                record.Tax__c + '%',
                amountValue
            ]);
        });

        // ============================================================
        // TOTAL ROWS
        // ============================================================

        result.push([
            {
                content:
                    "*Taxes are Exclusive",
                styles: {
                    textColor: [
                        128,
                        128,
                        128
                    ],overflow: 'visible'
                }
            },
            "",
            "",
            "",
            "Sub Total:",
            '$' +
            subTotal.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total GST:",
            '$' +
            invoice.GST__c.toFixed(2)
        ]);

        result.push([
            "",
            "",
            "",
            "",
            "Total:",
            '$' +
            invoice.Total_Amount__c.toFixed(2)
        ]);

        // ============================================================
        // TABLE START
        // ============================================================

        const tableStartY =
            128;

        // ============================================================
        // AUTO TABLE
        // ============================================================

        doc.autoTable({

            startY:
                tableStartY,

            head: [
                [
                    "Support Item",
                    "Description",
                    "Qty",
                    "Rate",
                    "Tax",
                    "Amount"
                ]
            ],

            body:
                result,

            theme:
                "plain",

            margin: {
                left: 15,
                right: 15,
                top: 10,
                bottom: 12
            },

            // ========================================================
            // HEADER
            // ========================================================

            headStyles: {

                fillColor: [
                    248,
                    248,
                    248
                ],

                textColor: [
                    0,
                    0,
                    0
                ],

                font:
                    "Roboto-Bold",

                fontStyle:
                    "bold",

                fontSize:
                    8,

                cellPadding:
                    3,

                lineWidth:
                    0
            },

            // ========================================================
            // BODY
            // ========================================================

            bodyStyles: {

                font:
                    "Roboto-VariableFont_wdth,wght",

                fontStyle:
                    "normal",

                fontSize:
                    8,

                textColor: [
                    0,
                    0,
                    0
                ],

                cellPadding:
                    3
            },

            // ========================================================
            // CORRECT WIDTHS
            // TOTAL = 180
            // PAGE AVAILABLE = 180
            // ========================================================

            columnStyles: {

                0: {
                    cellWidth: 35,
                    halign: "left"
                },

                1: {
                    cellWidth: 50,
                    halign: "left"
                },

                2: {
                    cellWidth: 20,
                    halign: "left"
                },

                3: {
                    cellWidth: 25,
                    halign: "left"
                },

                4: {
                    cellWidth: 20,
                    halign: "right"
                },

                5: {
                    cellWidth: 30,
                    halign: "right"
                }
            },

            // ========================================================
            // PARSE CELL
            // ========================================================

            didParseCell:
                function(data) {

                    const columnText =
                        data.row.raw[4];

                    // ------------------------------------------------
                    // TOTAL ROW
                    // ------------------------------------------------

                    if (
                        columnText ===
                        "Total:"
                    ) {

                        data.cell.styles.font =
                            "Roboto-Bold";

                        data.cell.styles.fontStyle =
                            "bold";
                    }

                    // ------------------------------------------------
                    // ALIGNMENT
                    // ------------------------------------------------

                    if (
                        data.column.index === 4 ||
                        data.column.index === 5
                    ) {

                        data.cell.styles.halign =
                            "right";

                    } else {

                        data.cell.styles.halign =
                            "left";
                    }
                },

            // ========================================================
            // TABLE LINES
            // ========================================================

            didDrawCell:
                function(data) {

                    const tableDoc =
                        data.doc;

                    const cell =
                        data.cell;

                    const rowIndex =
                        data.row.index;

                    const columnText =
                        data.row.raw[4];

                    const totalRows =
                        result.length;

                    tableDoc.setLineWidth(
                        0.2
                    );

                    tableDoc.setDrawColor(
                        180,
                        180,
                        180
                    );

                    // ------------------------------------------------
                    // HEADER BOTTOM LINE
                    // ------------------------------------------------

                    if (
                        rowIndex === 0
                    ) {

                        tableDoc.line(
                            cell.x,
                            cell.y +
                            cell.height,
                            cell.x +
                            cell.width,
                            cell.y +
                            cell.height
                        );
                    }

                    // ------------------------------------------------
                    // NORMAL ROW BOTTOM
                    // ------------------------------------------------

                    if (
                        rowIndex > 0 &&
                        rowIndex <
                            totalRows - 3
                    ) {

                        tableDoc.line(
                            cell.x,
                            cell.y +
                            cell.height,
                            cell.x +
                            cell.width,
                            cell.y +
                            cell.height
                        );
                    }

                    // ------------------------------------------------
                    // TOTAL LINE
                    // ------------------------------------------------

                    if (
                        columnText ===
                        "Total:"
                    ) {

                        if (
                            data.column.index === 4 ||
                            data.column.index === 5
                        ) {

                            tableDoc.setDrawColor(
                                160,
                                160,
                                160
                            );

                            tableDoc.line(
                                cell.x,
                                cell.y,
                                cell.x +
                                cell.width,
                                cell.y
                            );

                            tableDoc.line(
                                cell.x,
                                cell.y +
                                cell.height,
                                cell.x +
                                cell.width,
                                cell.y +
                                cell.height
                            );
                        }
                    }
                }
        });

        // ============================================================
        // FINAL TABLE POSITION
        // ============================================================

        let finalYPosition =
            doc.lastAutoTable.finalY;

        console.log(
            'FINAL TABLE Y = ' +
            finalYPosition
        );

        // ============================================================
        // MAIN CARD BORDER
        // ============================================================

        let cardBottom =
            finalYPosition + 7;

        doc.setDrawColor(
            215,
            215,
            215
        );

        doc.setLineWidth(
            0.3
        );

        doc.roundedRect(
            cardX,
            cardY,
            cardWidth,
            cardBottom -
                cardY,
            2.5,
            2.5,
            "S"
        );

        // ============================================================
        // TERMS AND CONDITIONS
        // SEPARATE SECTION
        // ============================================================

        let termsY =
            finalYPosition + 15;

        // ------------------------------------------------------------
        // IF TERMS DO NOT FIT
        // ------------------------------------------------------------

        if (
            termsY >
            pageHeight - 12
        ) {

            doc.addPage();

            termsY = 12;
        }

        // ============================================================
        // TERMS BACKGROUND
        // ============================================================

        doc.setFillColor(
            248,
            248,
            248
        );

        /*  doc.roundedRect(
            5,
            termsY - 5,
            200,
            10,
            2,
            2,
            "F"
        ); */

        // ============================================================
        // TERMS TITLE
        // ============================================================

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        doc.setFontSize(
            8
        );

        doc.setTextColor(
            100,
            110,
            140
        );

        doc.text(
            "Terms and Conditions",
            10,
            termsY + 1
        );

        // ============================================================
        // TERMS TEXT
        // ============================================================

        doc.setTextColor(
            50,
            50,
            50
        );

        doc.text(
            "All terms and conditions apply.",
            42,
            termsY + 1
        );

        // ============================================================
        // RESET
        // ============================================================

        doc.setFont(
            "Roboto-VariableFont_wdth,wght",
            "normal"
        );

        // ============================================================
        // BASE64
        // ============================================================

        this.base64string =
            btoa(
                doc.output()
            );

        console.log(
            'Generated PDF Base64: ' +
            this.base64string
        );

        console.log(
            'Generated PDF Name: ' +
            this.invRecords[0].Name
        );

        console.log(
            'Generated recordId: ' +
            this.invRecords[0].Id
        );

        // ============================================================
        // OBJECT NAME
        // ============================================================

        let objectName;

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            objectName =
                'AccountingInvoice';

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            objectName =
                'XeroInvoice';
        }

        console.log(
            'objectName : ',
            objectName
        );

        // ============================================================
        // UPLOAD
        // ============================================================

        const result1 =
            await uploadFile({

                base64:
                    JSON.stringify(
                        this.base64string
                    ),

                filename:
                    this.invRecords[0].Name +
                    '.pdf',

                recordId:
                    this.invRecords[0].Id,

                obj:
                    objectName
            });

        console.log(
            'data in uploadFile',
            result1
        );
    }

    async generateFormat8PDF() {    
        console.log('jspdfentered');
        const { jsPDF } = window.jspdf;
        var doc = new window.jspdf.jsPDF();
        console.log('[PDF] Registered fonts in Format 5:', JSON.stringify(Object.keys(doc.getFontList())));
        const invoice = this.invRecords[0];
        console.log('INVOICE RECORDS' + JSON.stringify(invoice));

        // ============================================================
        // BASIC SETTINGS
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(12);

        let headerY = 15;

        // ============================================================
        // HEADER BACKGROUND
        // ============================================================

        doc.setFillColor(248, 248, 248);
        doc.roundedRect(5, 5, 200, 35, 2, 2, "F");

        // ============================================================
        // ORGANISATION DETAILS
        // ============================================================

        const companyX = 10;
        const companyValueX = 30;

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(this.orgName || "", companyX, headerY);

        if (this.accountingService === "Tesseract System") {
        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text("ABN", companyX, headerY + 6);
        doc.text(":", companyX + 14, headerY + 6);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(invoice.Company__r?.ABN__c || "", 26, headerY + 6);

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Address", companyX, headerY + 11);
        doc.text(":", companyX + 14, headerY + 11);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(`${invoice.Company__r?.Address_Latest__Street__s || ""},${invoice.Company__r?.Address_Latest__City__s || ""} ${invoice.Company__r?.Address_Latest__StateCode__s || ""} ${invoice.Company__r?.Address_Latest__PostalCode__s || ""}`, 26, headerY + 11, { maxWidth: 135 });

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Contact", companyX, headerY + 16);
        doc.text(":", companyX + 14, headerY + 16);

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
        doc.text(invoice.Company__r?.Phone_Number__c || "", 26, headerY + 16);

        } else if (this.accountingService === "Xero" || this.accountingService === "MYOB") {
            doc.setFont("Roboto-Bold", "bold");
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            doc.text("ABN", companyX, headerY + 6);
            doc.text(":", companyX + 14, headerY + 6);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(invoice.Participant__r?.Facility__r?.ABN__c || "", 26, headerY + 6);

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Address", companyX, headerY + 11);
            doc.text(":", companyX + 14, headerY + 11);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(`${invoice.Participant__r?.Facility__r?.Address__Street__s || ""},${invoice.Participant__r?.Facility__r?.Address__City__s || ""} ${invoice.Participant__r?.Facility__r?.Address__StateCode__s || ""} ${invoice.Participant__r?.Facility__r?.Address__PostalCode__s || ""}`, 26, headerY + 11, { maxWidth: 135 });

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Contact", companyX, headerY + 16);
            doc.text(":", companyX + 14, headerY + 16);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(invoice.Participant__r?.Facility__r?.Phone__c || "", 26, headerY + 16);
        }
        // ============================================================
        // ORGANISATION LOGO - RIGHT SIDE
        // ============================================================

        if (this.orgLogo) {
            try {
                const maxWidth = 35;
                const maxHeight = 28;

                const imgProps = doc.getImageProperties(this.orgLogo);

                let imgWidth = imgProps.width;
                let imgHeight = imgProps.height;

                const scale = Math.min(
                    maxWidth / imgWidth,
                    maxHeight / imgHeight
                );

                imgWidth = imgWidth * scale;
                imgHeight = imgHeight * scale;

                const logoX = 165 + (maxWidth - imgWidth) / 2;
                const logoY = 7 + (maxHeight - imgHeight) / 2;

                doc.addImage(
                    this.orgLogo,
                    'PNG',
                    logoX,
                    logoY,
                    imgWidth,
                    imgHeight
                );

            } catch (e) {
                console.log('Org logo error:', e);
            }
        }

        // ============================================================
        // SECOND SECTION
        // ============================================================

        const secondSectionY = 42;

        doc.setFillColor(248, 248, 248);
        doc.roundedRect(5, secondSectionY, 200, 35, 2, 2, "F");

        // ============================================================
        // INVOICE NUMBER
        // ============================================================

        doc.setFont("Roboto-Bold", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        doc.text(
            invoice.Name || '',
            198,
            secondSectionY + 8,
            {
                align: "right"
            }
        );

        
        // ============================================================
        // DATE ISSUED
        // ============================================================

        const oldDate = invoice.Invoice_Date__c || '';
        const arr = oldDate.split('-');

        const newDate = arr.length === 3
            ? arr[2] + '/' + arr[1] + '/' + arr[0]
            : '';

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Date Issued",
            128,
            secondSectionY + 20
        );

        doc.text(
            ":",
            153,
            secondSectionY + 20
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDate,
            174,
            secondSectionY + 20,
            {
                align: "right"
            }
        );

        // ============================================================
        // DUE DATE
        // ============================================================

        const oldDueDate = invoice.Due_Date__c || '';
        const dueArr = oldDueDate.split('-');

        const newDueDate = dueArr.length === 3
            ? dueArr[2] + '/' + dueArr[1] + '/' + dueArr[0]
            : '';

        doc.setFont("Roboto-Bold", "bold");
        doc.setTextColor(0, 0, 0);

        doc.text(
            "Due Date",
            128,
            secondSectionY + 25
        );

        doc.text(
            ":",
            153,
            secondSectionY + 25
        );

        doc.setFont("Roboto-VariableFont_wdth,wght", "normal");

        doc.text(
            newDueDate,
            174,
            secondSectionY + 25,
            {
                align: "right"
            }
        );
        const oldServiceStartDate =invoice.Service_Start_Date__c || '';
            let newServiceStartDate = '';
            if (oldServiceStartDate) {
                const serviceStartArr = oldServiceStartDate.split('-');
                if (serviceStartArr.length === 3) {
                    newServiceStartDate =
                        serviceStartArr[2] + '/' +
                        serviceStartArr[1] + '/' +
                        serviceStartArr[0];
                }
            }
            const oldServiceEndDate = invoice.Service_End_Date__c || '';
            let newServiceEndDate = '';
            if (oldServiceEndDate) {
                const serviceEndArr = oldServiceEndDate.split('-');
                if (serviceEndArr.length === 3) {
                    newServiceEndDate =
                        serviceEndArr[2] + '/' +
                        serviceEndArr[1] + '/' +
                        serviceEndArr[0];
                }
            }

            const servicePeriod =
                newServiceStartDate && newServiceEndDate
                    ? newServiceStartDate + ' to ' + newServiceEndDate
                    : '';

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(
                "Service Period",
                128,
                secondSectionY + 30
            );
            doc.text(
                ":",
                153,
                secondSectionY + 30
            );
            doc.setFont(
                "Roboto-VariableFont_wdth,wght",
                "normal"
            );
            doc.text(
                servicePeriod,
                198,
                secondSectionY + 30,
                {
                    align: "right"
                }
            );
        // ============================================================
        // TAX INVOICE TO
        // ============================================================

        doc.setFontSize(10);
        doc.setFont("Roboto-Bold", "bold");

        doc.setTextColor(0, 0, 0);

        doc.text(
            "Tax Invoice To:",
            10,
            secondSectionY + 8
        );

        // ============================================================
        // PARTICIPANT DETAILS
        // ============================================================

        let participantStartY = secondSectionY + 15;

        const participant = invoice.Participant__r || {};

        const participantName =
            participant.Name__c || '';

        const participantDob =
            participant.Date_Of_Birth__c || '';

        const formattedParticipantDob =
            participantDob
                ? new Date(participantDob).toLocaleDateString('en-GB')
                : '';

        console.log(
            'participantDob : ',
            formattedParticipantDob
        );

        const participantAddress = [
            participant.Address__Street__s,
            participant.Address__City__s,
            participant.Address__StateCode__s,
            participant.Address__PostalCode__s
        ]
            .filter(Boolean)
            .join(', ');

        const participantNDIS =
            participant.NDIS_Participant_ID__c || '';

        doc.setFontSize(10);

        // ============================================================
        // NAME
        // ============================================================

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Name", 10, participantStartY);
            doc.text(":", 33, participantStartY);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantName, 36, participantStartY, { maxWidth: 105 });

            // ============================================================
            // DOB
            // ============================================================

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("DOB", 10, participantStartY + 5);
            doc.text(":", 33, participantStartY + 5);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(formattedParticipantDob, 36, participantStartY + 5, { maxWidth: 105 });

            // ============================================================
            // ADDRESS
            // ============================================================

            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Address", 10, participantStartY + 10);
            doc.text(":", 33, participantStartY + 10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(participantAddress, 36, participantStartY + 10, { maxWidth: 105 });

            // ============================================================
            // NDIS NUMBER
            // ============================================================

            if (participantNDIS) {
                doc.setFont("Roboto-Bold", "bold");
                doc.setTextColor(0, 0, 0);
                doc.text("NDIS Number", 10, participantStartY + 15);
                doc.text(":", 33, participantStartY + 15);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(participantNDIS, 36, participantStartY + 15);
            }
        // ============================================================
        // PARTICIPANT END
        // ============================================================

        function addFooter(doc) {
                let pageHeight = doc.internal.pageSize.height; // Get page height
                let footerY = pageHeight; // Footer position
        
                // Draw footer line
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.2);
                doc.line(0, footerY - 12, 210, footerY - 12);
        
                // Footer text
                doc.setFontSize(10);
            /*  const logo = My_Resource + '/myResource/images/FooterLogo.jpg';
                const img = new Image();
                img.src = logo;
            
                doc.addImage(img, 'JPEG', 30, footerY - 11, 30, 10); */
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text("*Terms and Conditions apply", 10, footerY-5);
            
                // Centered Footer Text
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.setTextColor(0, 0, 0);
                doc.text("Office Use Only", 90, footerY-5);
        
                // Page Number
                doc.setFontSize(10);
                doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
                doc.text(`${doc.internal.getNumberOfPages()}`, 200, footerY-5);
            }
    

        let participantEndY =
            participantStartY + 21;

        let yPosition =
            participantEndY + 6;

        // ============================================================
        // TABLE DATA
        // ============================================================

        var result = [];

        var subTotal = 0;

        let tabledata = [];

        if (this.accountingService === 'Tesseract System') {

            tabledata =
                this.invRecords[0].Accounting_Journal_Entry__r || [];

            console.log(
                'INVOICE in Accounting ' +
                JSON.stringify(tabledata)
            );

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            tabledata =
                this.invRecords[0].Xero_Invoice_Entries__r || [];

            console.log(
                'INVOICE in Xero ' +
                JSON.stringify(tabledata)
            );
        }

        // ============================================================
        // BUILD TABLE
        // ============================================================

        tabledata.forEach(record => {

            console.log(
                'record.Service_Cancel_Payment__c : ',
                record.Service_Cancel_Payment__c
            );

            console.log(
                'record.Total_Amount__c : ',
                record.Total_Amount__c
            );

            const isCancelled =
                record.Service_Cancel__c === true;

            const qtyValue =
                isCancelled
                    ? "-"
                    : record.Quantity__c.toFixed(2);

            const unitPriceValue =
                isCancelled
                    ? "-"
                    : record.Unit_Price__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            const amountValue =
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    ).toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    )
                    : record.Total_Amount__c.toLocaleString(
                        'en-US',
                        {
                            style: 'currency',
                            currency: 'USD'
                        }
                    );

            console.log(
                'amountValue : ',
                amountValue
            );

            subTotal +=
                isCancelled
                    ? Number(
                        record.Service_Cancel_Payment__c || 0
                    )
                    : record.Total_Amount__c;

            const serviceDetails = extractServiceDetails(record.Description__c);

            result.push([
                serviceDetails.serviceDate,
                serviceDetails.serviceTime,
                record.Line_Items__c,
                serviceDetails.description,
                qtyValue,
                unitPriceValue,
                record.Tax__c + '%',
                amountValue
            ]);
        });

        console.log(
            'record RESULT' +
            JSON.stringify(result)
        );

        // ============================================================
        // SUBTOTAL
        // ============================================================

        result.push([
            {
                content: "*Taxes are Exclusive",
                styles: {
                    textColor: [128, 128, 128],overflow: 'visible'
                }
            },
            "",
            "",
             "",
            "",
            "",
            "Sub Total:",
            '$' + subTotal.toFixed(2)
        ]);

        // ============================================================
        // GST
        // ============================================================

        result.push([
            "",
            "",
            "",
            "",
            "",
            "",
            "Total GST:",
            '$' + invoice.GST__c.toFixed(2)
        ]);

        // ============================================================
        // TOTAL
        // ============================================================

        result.push([
            "",
            "",
            "",
            "",
            "",
            "",
            "Total:",
            '$' + invoice.Total_Amount__c.toFixed(2)
        ]);

        console.log(
            'RESULT' +
            JSON.stringify(result)
        );

        console.log(
            'autoTable exists =>',
            typeof doc.autoTable
        );

        // ============================================================
        // AUTO TABLE
        // ORIGINAL TABLE STRUCTURE
        // ============================================================

       doc.autoTable({
    startY: yPosition, // Starting Y position
    head: [["Date","Time","Support Item","Description", "Qty", "Rate", "Tax", "Amount"]],
    body: result,
    theme: "plain",
    margin: { left: 10, bottom: 25 },
    headStyles: { fillColor: [248, 248, 248], textColor: [0, 0, 0], font: "Roboto-Bold", fontStyle: "bold", },
    bodyStyles: { font: "Helvetica", font: "Roboto-VariableFont_wdth,wght", fontStyle: "normal", },
    columnStyles: {
        0: { cellWidth: 22, halign: "left" },  // Date
        1: { cellWidth: 22, halign: "left" },  // Time
        2: { cellWidth: 25, halign: "left" },  // Support Item
        3: { cellWidth: 40, halign: "left" }, // Description
        4: { cellWidth: 17, halign: "left" },
        5: { cellWidth: 17, halign: "left" },
        6: { cellWidth: 20, halign: "right" },
        7: { cellWidth: 22, halign: "right" },  // Amount
    },
    didParseCell: function (data) {
        var columnText = data.row.raw[6]; // Get column text
        if (data.row.index === 0) {
            if (data.column.index === 6 || data.column.index === 7) {
                data.cell.styles.halign = "right";
            } else {
                data.cell.styles.halign = "left";
            }
        }
        // Make Sub Total, Total GST, and Total bold
        if ([ "Total:"].includes(columnText)) {
            data.cell.styles.font = "Roboto-Bold";
            data.cell.styles.fontStyle = "bold";
        }
    },
    didDrawCell: function (data) {  
        var doc = data.doc;
        var cell = data.cell;
        var rowIndex = data.row.index;
        var totalRowsCount = result.length; // Total rows including subtotal, GST, and total

        // Get the text of the fourth column (index 6) to check row type
        var columnText = data.row.raw[6];

        // Apply border only to normal rows & total row
        if (!["Sub Total:", "Total GST:"].includes(columnText)) {
            doc.setDrawColor(0, 0, 0); // Black border
            doc.setLineWidth(0.2);

            // Top border (for first row or total row)
            if (rowIndex === 0) {
                doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);
            }

            // Bottom border (for normal rows and total row)
            if (rowIndex < totalRowsCount - 1 ) {
                doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
            }

        }
        if (columnText === "Total:") {
            doc.setDrawColor(0, 0, 0); // Black border
            doc.setLineWidth(0.2);

            if (data.column.index === 6 || data.column.index === 7 ) {

                // Top border
                doc.line(cell.x, cell.y, cell.x + cell.width, cell.y);

                // Bottom border
                doc.line(cell.x, cell.y + cell.height, cell.x + cell.width, cell.y + cell.height);
            }

        }
    },

    willDrawPage: function(data) {

        const pageHeight =
            data.doc.internal.pageSize.height;

        const pageTop =
            data.pageNumber === 1
                ? yPosition - 5
                : 5;

        data.doc.setFillColor(
            248,
            248,
            248
        );

        data.doc.roundedRect(
            5,
            pageTop,
            200,
            pageHeight - pageTop - 20,
            2,
            2,
            "F"
        );
    },
    didDrawPage: function (data) {

        // Always add the footer on each page
        addFooter(data.doc);
    },

});
        // ============================================================
        // FINAL TABLE POSITION
        // ============================================================

        let finalYPosition =
            doc.lastAutoTable.finalY;

        let currentPage =
            doc.internal.getCurrentPageInfo().pageNumber;

        let pageHeight =
            doc.internal.pageSize.height;

        let availableSpace =
            pageHeight - finalYPosition;

        console.log(
            'finalYPosition = ' +
            finalYPosition
        );

        console.log(
            'currentPage = ' +
            currentPage
        );

        console.log(
            'available Space = ' +
            availableSpace
        );

        // ============================================================
        // REQUIRED SPACE
        // ============================================================

        const bankStartGap = 18;

        const bankHeight = 31;

        const termsGap = 8;

        const termsHeight = 10;

        const bottomMargin = 6;

        const requiredSpace =
            bankStartGap +
            bankHeight +
            termsGap +
            termsHeight +
            bottomMargin;

        // ============================================================
        // TABLE + BANK + TERMS FIT ON CURRENT PAGE
        // ============================================================

        if (availableSpace >= requiredSpace) {

            const bankY = finalYPosition + bankStartGap;
            const mainSectionBottom = bankY + bankHeight;
            const termsY = mainSectionBottom + termsGap;

            // ========================================================
            // WHITE SPACE BELOW MAIN SECTION
            // ========================================================

            doc.setFillColor(255, 255, 255);
            doc.rect(0, mainSectionBottom + 1, 210, pageHeight - mainSectionBottom - 1, "F");

            // ========================================================
            // MAIN SECTION BORDER
            // TABLE + TOTALS + BANK DETAILS
            // ========================================================

            doc.setDrawColor(248, 248, 248);
            doc.setLineWidth(0.2);
            doc.roundedRect(5, yPosition - 5, 200, mainSectionBottom - (yPosition - 5), 2, 2, "S");

            // ========================================================
            // BANK DETAILS
            // ========================================================

            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank Details", 10, bankY);

            // Bank
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank", 10, bankY + 7);
            doc.text(":", 40, bankY + 7);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bank || " ", 44, bankY + 7);

            // Account Name
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Name", 10, bankY + 13);
            doc.text(":", 40, bankY + 13);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountName || " ", 44, bankY + 13);

            // BSB
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("BSB", 10, bankY + 19);
            doc.text(":", 40, bankY + 19);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bsb || " ", 44, bankY + 19);

            // Account Number
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Number", 10, bankY + 25);
            doc.text(":", 40, bankY + 25);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountNo || " ", 44, bankY + 25);

            // ========================================================
            // TERMS AND CONDITIONS - SEPARATE SECTION
            // ========================================================

        /*  doc.setFillColor(248, 248, 248);
            doc.roundedRect(5, termsY, 200, termsHeight, 2, 2, "F");

            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text("*Terms and Conditions apply", 10, termsY + 6);
            */
                    
                        
            addFooter(doc);
                    

        } else {

            // ========================================================
            // TABLE HAS REACHED PAGE BOTTOM
            // BANK DETAILS GO TO NEXT PAGE
            // ========================================================

            doc.addPage();

            let newPageHeight = doc.internal.pageSize.height;

            let bankY = 25;
            let mainSectionBottom = bankY + 31;
            let termsY = mainSectionBottom + 8;

            // ========================================================
            // MAIN BANK SECTION
            // ========================================================

            doc.setFillColor(248, 248, 248);
            doc.roundedRect(5, 20, 200, mainSectionBottom - 20, 2, 2, "F");

            doc.setFontSize(10);
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank Details", 10, bankY);

            // Bank
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Bank", 10, bankY + 7);
            doc.text(":", 40, bankY + 7);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bank || " ", 44, bankY + 7);

            // Account Name
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Name", 10, bankY + 13);
            doc.text(":", 40, bankY + 13);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountName || " ", 44, bankY + 13);

            // BSB
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("BSB", 10, bankY + 19);
            doc.text(":", 40, bankY + 19);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.bsb || " ", 44, bankY + 19);

            // Account Number
            doc.setFont("Roboto-Bold", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Account Number", 10, bankY + 25);
            doc.text(":", 40, bankY + 25);

            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text(this.accountNo || " ", 44, bankY + 25);

            // ========================================================
            // TERMS SECTION
            // ========================================================

        /*  doc.setFillColor(248, 248, 248);
            doc.roundedRect(5, termsY, 200, termsHeight, 2, 2, "F");

            doc.setFontSize(10);
            doc.setFont("Roboto-VariableFont_wdth,wght", "normal");
            doc.text("*Terms and Conditions apply", 10, termsY + 6);
            addFooter(doc); */
        }

        // ============================================================
        // BASE64
        // ============================================================

        this.base64string =
            btoa(doc.output());

        console.log(
            'Generated PDF Base64: ' +
            this.base64string
        );

        console.log(
            'Generated PDF Name: ' +
            this.invRecords[0].Name
        );

        console.log(
            'Generated recordId: ' +
            this.invRecords[0].Id
        );

        // ============================================================
        // OBJECT NAME
        // ============================================================

        let objectName;

        if (
            this.accountingService ===
            'Tesseract System'
        ) {

            objectName =
                'AccountingInvoice';

        } else if (
            this.accountingService === 'Xero' ||
            this.accountingService === 'MYOB'
        ) {

            objectName =
                'XeroInvoice';
        }

        console.log(
            'objectName : ',
            objectName
        );

        // ============================================================
        // UPLOAD FILE
        // ============================================================

        const result1 =
            await uploadFile({
                base64: JSON.stringify(
                    this.base64string
                ),
                filename:
                    this.invRecords[0].Name +
                    '.pdf',
                recordId:
                    this.invRecords[0].Id,
                obj:
                    objectName
            });

        console.log(
            'data in uploadFile',
            result1
        );
    }


   


    createRow(service, accountValue) {
        let gstRate = 0;
        if (service.GST__c === 'Yes') {
            gstRate = 10;
        }

        const quantity = service.Qty__c;
        const unitPrice = service.unitprice;
        const subtotal = quantity * unitPrice;

        const taxMultiplier = 1 + (gstRate / 100);
        const taxAmount = parseFloat((subtotal - (subtotal / taxMultiplier)).toFixed(2));
        const totalAmountCalculated = parseFloat((subtotal + taxAmount).toFixed(2));

        console.log('row in sales Cancel_Payment__c ==> ' + service.Cancel_Payment__c);

        // simple, safe parse of cancel value
        let cancelValueNum = parseFloat(service?.Cancel_Payment__c);
        if (!isFinite(cancelValueNum)) {
            cancelValueNum = 0;
        }

        // your cancel flag (use same field you used elsewhere)
        const isCancelled = !!service.Bill_Participant__c;

        // if cancelled, use cancelValueNum as total amount, otherwise use calculated total
        const finalTotalAmount = isCancelled ? parseFloat(cancelValueNum.toFixed(2)) : totalAmountCalculated;

        const newRow = {
            Id: Date.now(),
            sno: this.salesEntryList.length + 1,
            Description__c: service.Description__c,
            accountList: (accountValue?.Name || '') + ' - ' + (accountValue?.Account_Number__c || ''),
            Quantity__c: quantity,
            UnitPrice__c: unitPrice,
            Amount__c: unitPrice,
            tax: gstRate + '%',
            taxvalue: gstRate + '%',
            accountItemId: accountValue?.Id || '',
            subTotal: parseFloat(subtotal.toFixed(2)),   // ✅ Subtotal (without tax)
            taxAmount: taxAmount,                         // ✅ Tax extracted
            totalAmount: finalTotalAmount,                // <-- changed: respecting cancel flag
            lineItems: service.Lineitem__c,
            isServiceCancel: isCancelled,
            serviceDate: service.Date_of_Service__c , 
            // keep cancelPayment numeric (2 decimals)
            cancelPayment: parseFloat(cancelValueNum.toFixed(2))
        };

        console.log('row in sales entry list ==> ' + JSON.stringify(newRow));
        return newRow;
    }
    
    addRow(service,accountValue) {
        const newRow = this.createRow(service,accountValue);
        this.salesEntryList = [...this.salesEntryList, newRow];
     //   console.log('this.salesEntryList===>'+JSON.stringify(this.salesEntryList));
        this.reindexSalesEntryList(); // ensure S.No is always in order
    }
    reindexSalesEntryList() {
        this.salesEntryList = this.salesEntryList.map((row, index) => ({
            ...row,
            sno: index + 1
        }));
    }
    emptyAccoutDetails(){
        const row={
            company: '',
            entryType: 'Sales',
            entityName: null,
            InvoiceDate: '',
            PostDate: '',
           // InvoiceNo: '',
            IncludeGST: '',
            Status: '',
            comments: ''
        }
        return row;
    }
     xeroEmptyAccoutDetails(){
        const row={
           // company: '',
            //entryType: 'Sales',
            entityName: null,
            InvoiceDate: '',
           // PostDate: '',
            InvoiceNo: '',
            //IncludeGST: '',
            Status: '',
            //comments: ''
        }
        return row;
    }
    createRowForXero(service) {
        let gstRate = 0;
        // if (service.GST__c === 'Yes') {
        //     gstRate = 10;
        // }
       
        const quantity =service.Qty__c ;
        const unitPrice = service.unitprice ;
        const subtotal = quantity * unitPrice;
      
        const taxMultiplier = 1 + (gstRate / 100);
      //  console.log('taxMultiplier '+taxMultiplier);
        const taxAmount = parseFloat((subtotal - (subtotal / taxMultiplier)).toFixed(2));
     //   console.log('taxAmount '+taxAmount);
        const totalAmount = parseFloat((subtotal + taxAmount).toFixed(2));
    //    console.log('totalAmount '+totalAmount);
    
        const newRow = {
            Id: Date.now(),
            sno: this.xeroSalesEntryList.length + 1,
            Description__c: service.Description__c,
            //accountList: accountValue?.Name || '' +' - '+accountValue ?.Account_Number__c || '',
            Quantity__c: quantity,
            UnitPrice__c: unitPrice,
            Amount__c: unitPrice,
            tax: gstRate + '%',
            taxvalue: gstRate + '%',
           // accountItemId: accountValue?.Id || '',
            subTotal: parseFloat(subtotal.toFixed(2)),   // ✅ Subtotal (without tax)
            taxAmount: taxAmount,                        // ✅ Tax extracted
            totalAmount: totalAmount,
            lineItems:service.Lineitem__c   ,
            serviceDate: service.Date_of_Service__c                
        };
       // console.log('row ==> '+JSON.stringify(newRow));
        return newRow;
    }
    
    addRowForXero(service) {
        const newRow = this.createRowForXero(service);
        this.xeroSalesEntryList = [...this.xeroSalesEntryList, newRow];
     //   console.log('this.salesEntryList===>'+JSON.stringify(this.salesEntryList));
        this.reindexSalesEntryListForXero(); // ensure S.No is always in order
    }
    reindexSalesEntryListForXero() {
        this.xeroSalesEntryList = this.xeroSalesEntryList.map((row, index) => ({
            ...row,
            sno: index + 1
        }));
    }
    recalculateTotals() {
        let totalSubTotal = 0;
        let totalTaxAmount = 0;
        let totalAmount = 0;
    
        this.salesEntryList.forEach(entry => {
            totalSubTotal += parseFloat(entry.subTotal) || 0;
            totalTaxAmount += parseFloat(entry.taxAmount) || 0;
            totalAmount += parseFloat(entry.totalAmount) || 0;
        });
    
        this.amountarrey = {
            subTotal: parseFloat(totalSubTotal.toFixed(2)),
            taxAmount: parseFloat(totalTaxAmount.toFixed(2)),
            totalAmount: parseFloat(totalAmount.toFixed(2))
        };
    
        // Optional: set them separately too
      
    }
    recalculateTotalsForXero() {
        let totalSubTotal = 0;
        let totalTaxAmount = 0;
        let totalAmount = 0;
    
        this.xeroSalesEntryList.forEach(entry => {
            totalSubTotal += parseFloat(entry.subTotal) || 0;
            totalTaxAmount += parseFloat(entry.taxAmount) || 0;
            totalAmount += parseFloat(entry.totalAmount) || 0;
        });
    
        this.amountarrey = {
            subTotal: parseFloat(totalSubTotal.toFixed(2)),
            taxAmount: parseFloat(totalTaxAmount.toFixed(2)),
            totalAmount: parseFloat(totalAmount.toFixed(2))
        };
    
        // Optional: set them separately too
      
    }
    handleView(event) {
        const url = event.currentTarget.dataset.url;
        const invoiceType = event.currentTarget.dataset.type;
        event.preventDefault(); 
        refreshApex(this.wiredResult);
        refreshApex(this.wiredBulkServicesResult);
        // if (this.accountingService === 'Tesseract System') {
        //     refreshApex(this.wiredBulkServicesResult);
        // } else if (this.accountingService === 'Xero') {
        //      refreshApex(this.wiredBulkServicesResultForXero);
        // }

        setTimeout(() => {
            this.currentUrl = url;
            this.selectedInvoiceType = invoiceType;
            console.log('file url  ' + this.currentUrl);  
            console.log('invoice type  ' + this.selectedInvoiceType);
            console.log('this.generatedInvoicestask  >>>', this.generatedInvoicestask);

            // ✅ Check if generatedInvoicesTask is true
            if (this.generatedInvoicestask === true) {
                this.generatedflag = false;
                this.tilesflag = true;
                console.log('this.generatedflag  >>>', this.generatedflag);
                console.log('generatedInvoicesTask is true → setting generatedflag to false');
            }

            if (this.totalAmounttask === true) {
                this.totalvalueflag = false;
                this.tilesflag = true;
                console.log('this.totalvalueflag  >>>', this.totalvalueflag);
            }

            if (this.overdueInvoicestask === true) {
                this.cancelledflag = false;
                this.tilesflag = true;
                console.log('this.totalvalueflag  >>>', this.totalvalueflag);
            }

            this.isModalOpen = true;
            this.isModalRelate = false;
        }, 1000);
    }


    closeaddPayrollinvoice(){
        this.isModalOpen = false;
        this.isModalRelate = true;
        this.currentUrl = null;
        if (this.generatedInvoicestask === true) {
            this.generatedflag = true;
            this.tilesflag = false;
        }

        if (this.totalAmounttask === true) {
            this.totalvalueflag = true;
            this.tilesflag = false;
        }

        if (this.overdueInvoicestask === true) {
            this.cancelledflag = true;
            this.tilesflag = false;
        }
        refreshApex(this.wiredBulkServicesResult);
        // if (this.accountingService === 'Tesseract System') {
        //     refreshApex(this.wiredBulkServicesResult);
        // } else if (this.accountingService === 'Xero') {
        //      refreshApex(this.wiredBulkServicesResultForXero);
        // }
    }

    handleRecordsPerPageBulk(event) {        
        const selectedValue = event.target.value;
        if (selectedValue === 'Auto') {
            this.isPageSizeBulkManuallySet = false;
            this.setPageSizeByZoomAndScreen();
        } else {
            this.isPageSizeBulkManuallySet = true;
            this.pageSizeBulk = parseInt(selectedValue, 10);
            this.pageNumberBulk = 1;
            this.paginationHelperBulk();
        }
    }

    previousPageBulk() {
        this.pageNumberBulk = this.pageNumberBulk - 1;
        this.paginationHelperBulk();
    }

    nextPageBulk() {
        this.pageNumberBulk = this.pageNumberBulk + 1;
        this.paginationHelperBulk();
    }

    firstPageBulk() {
        this.pageNumberBulk = 1;
        this.paginationHelperBulk();
    }

    lastPageBulk() {
        this.pageNumberBulk = this.totalPagesBulk;
        this.paginationHelperBulk();
    }
  

    paginationHelperBulk() {

        //for 2nd table
       // this.bulkSelectAllChecked = false;
    this.disableBulkInvoice = true;
     this.selectedInvoiceIds = [];//manendra
    this.showExportCSV = false;//manendra
    // this.recordsBulk = this.recordsBulk.map(r => ({
    //     ...r,
    //     isChecked: false
    // }));

        // manendra added for sorting table
    const state = this.tableSortState.totalInvoices;
    let displayRecords = [...this.recordsBulk];
    if (state.field) {
        displayRecords = this.sortData(
            displayRecords,
            state.field,
            state.direction
        );
    }
    //force false
   // this.bulkSelectAllChecked = Boolean(false);
        this.bulkServices = [];
        
        // calculate total pages
        this.totalPagesBulk = Math.ceil(this.totalRecordsBulk / this.pageSizeBulk);
        // set page number 
        if (this.pageNumberBulk <= 1) {
            this.pageNumberBulk = 1;
        } else if (this.pageNumberBulk >= this.pageNumberBulk) {
            this.pageNumberBulk = this.pageNumberBulk;
        }
       // console.log('this.records in paginationHelper:', JSON.stringify(this.records));
        console.log('pageNumber>>>'+this.pageNumberBulk);
        console.log('pageSize>>>'+this.pageSizeBulk);
        console.log('totalRecords>>>'+this.totalRecordsBulk);
        // set records to display on current page 
        for (let i = (this.pageNumberBulk - 1) * this.pageSizeBulk; i < this.pageNumberBulk * this.pageSizeBulk; i++) {
            if (i === this.totalRecordsBulk) {
                break;
            }
           // this.bulkServices.push(this.recordsBulk[i]);        
        this.bulkServices.push(displayRecords[i]);    // maendra added for table sorting

        } 
        console.log("🔹 bulkServices in pagination :", JSON.stringify(this.bulkServices));
        this.bulkSelectAllChecked =
                this.bulkServices.length > 0 &&
                this.bulkServices.every(inv => inv.isChecked);

        // Restore Bulk Invoice button
        this.disableBulkInvoice =
            !this.bulkServices.some(inv => inv.isChecked);

        // Restore selected ids
        this.selectedInvoiceIds = this.bulkServices
            .filter(inv => inv.isChecked)
            .map(inv => inv.Id);

        // Restore Export button
        this.showExportCSV =
            this.accountingService === 'Tesseract System' &&
            this.selectedInvoiceIds.length > 0;
            
    }
     handleDeleteConfirmation(event){
            this.ServiceWarningMessage=true;
            this.participantServiceDeleteInfo={};
            this.participantServiceDeleteInfo.partcipantName=event.currentTarget.dataset.participantname;
             this.participantServiceDeleteInfo.serviceId=event.currentTarget.dataset.id;
            console.log('this.participantServiceDeleteInfo '+JSON.stringify(this.participantServiceDeleteInfo))
        
        
          } 
          closeWarningMessage() {
            this.ServiceWarningMessage=false;
           
        }
        handleDeleteService(event){
                 this.isShowSpinner=true;
                // let serviceId=event.currentTarget.dataset.id;
                 deleteRecord(this.participantServiceDeleteInfo.serviceId).then(() => {
                    const evt = new ShowToastEvent({
                        title: 'Success',
                        message: 'Service deleted successfully.',
                        variant: 'success',
                        mode: 'dismissable'
                    });
                    this.dispatchEvent(evt)
                   refreshApex(this.wiredBulkServicesResult);
                    // if (this.accountingService === 'Tesseract System') {
                    //     refreshApex(this.wiredBulkServicesResult);
                    // } else if (this.accountingService === 'Xero') {
                    //     refreshApex(this.wiredBulkServicesResultForXero);
                    // }
                   this.isShowSpinner=false;
                   this.ServiceWarningMessage=false;
                 });
     }
     handleServiceChange(event){
        this.accList= [];
        this.statusService=event.detail.value;
          refreshApex(this.wiredResult);
     }

    enableQtyEdit(event) {
        const recordId = event.currentTarget.dataset.id;
        const status = event.currentTarget.dataset.status;
         this.oldQuantityValue=parseFloat(event.currentTarget.dataset.quantity);
         console.log('oldQuantityValue in enable '+this.oldQuantityValue);
        if (status === 'Invoice Generated') {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Action not allowed',
                    message: 'Billable Hours cannot be edited once an invoice has been generated.',
                    variant: 'error'
                })
            );
            return;
        }
        this.accList =  this.accList.map(acc => {
            return { ...acc, isEditingQty: acc.Id === recordId };
        });
    }

    handleQtyChange(event) {
        const recordId = event.target.dataset.id;
        const valueStr = event.target.value;
        let newValue = parseFloat(valueStr);

        // Check for invalid or negative values
        if ( newValue < 0) {
            console.log('Record Id'+recordId);
            console.log('acc list'+this.oldQuantityValue);
            console.log('acc list'+JSON.stringify(this.accList));
        //   const oldQty = this.accList.find(acc => acc.Id === recordId)?.Qty__c ;
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Invalid Value',
                    message: 'Billable Hours must be a positive number.',
                    variant: 'error'
                })
            );

            // Reset to previous value & exit edit mode
            this.accList = this.accList.map(acc =>
                acc.Id === recordId ? { ...acc, isQtyChanged: false, isQtySaving: false, Qty__c:parseFloat(this.oldQuantityValue).toFixed(2)}: acc
            );

            return;
        }

        // Always fix to 2 decimal places
    //  newValue = parseFloat(newValue).toFixed(2);

        this.accList = this.accList.map(acc =>
            acc.Id === recordId ? { ...acc, Qty__c: newValue ,isQtyChanged: true, isQtySaving: false,} : acc
        );
    }



        handleQtyKeyDown(event) {
            if (event.key === 'Enter') {
                this.saveRow({ currentTarget: { dataset: { id: event.target.dataset.id } } });
            }
        }

    saveRow(event) {
       // this.showProgressBar = true;
        const recordId = event.currentTarget.dataset.id;
        let record = this.accList.find(acc => acc.Id === recordId);

        // Ensure it’s fixed to 2 decimals before sending to Apex
        let fixedQty = parseFloat(record.Qty__c || 0).toFixed(2);
        this.accList = this.accList.map(acc =>
            acc.Id === recordId
                ? {
                    ...acc,
                    isQtyChanged: true,
                    isQtySaving: true
                }
                : acc
        );
        updateQty({ recordId: recordId, newQty: fixedQty })
            .then(() => {
                //this.showProgressBar = false;
                setTimeout(() => {
                    this.accList = this.accList.map(acc =>
                        acc.Id === recordId
                            ? { ...acc, Qty__c: fixedQty, isQtyChanged: false, isQtySaving: false }
                            : acc
                    );

                    this.showToast('Success', 'Billable Hours updated successfully', 'success');
                    this.refreshTimestamp = Date.now();
                    refreshApex(this.wiredResult);
                 }, 500);
            })
            .catch(error => {
                //this.showProgressBar = false;

                this.accList = this.accList.map(acc =>
                    acc.Id === recordId ? { ...acc, isQtyChanged: true , isQtySaving: false} : acc
                );

                this.showToast('Error', 'Failed to update quantity', 'error');
            });
    }


    handleMetricClick(event) {
        const metricId = event.currentTarget.dataset.id;
        this.selectedMetricId = metricId;

        console.log("📌 Metric clicked:", metricId);
        this.servicesPlanType        = '';
        this.invoicePlanType         = '';
        this.partcipantIdList        = [];
        this.invoicePartcipantIdList = [];
        this.searchKey               = '';
        // Filter based on selected metric
        switch (metricId) {
        case "Pending":
            this.totalAmounttask = false;
            this.overdueInvoicestask = false;
            this.generatedInvoicestask = false;
            this.pendingInvoicestask = true;
            this.generatedflag = false;
            this.pendingflag = true;
            this.totalvalueflag = false;
            this.cancelledflag = false;
            this.isPageSizeManuallySet = false; // allow auto sizing on Pending tab
            this.pageSize = 10; // Default pending page size
            this.paginationHelper();
            console.log("✅ Selected Status set to Pending");
            break;
        case "Generated":
            this.totalAmounttask = false;
            this.overdueInvoicestask = false;
            this.generatedInvoicestask = true;
            this.pendingInvoicestask = false;
            this.generatedflag = true;
            this.pendingflag = false;
            this.totalvalueflag = false;
            this.cancelledflag = false;
            console.log("✅ Selected Status set to Generated");
            break;
        case "Overdue":
            this.totalAmounttask = false;
            this.overdueInvoicestask = true;
            this.generatedInvoicestask = false;
            this.pendingInvoicestask = false;
            this.generatedflag = false;
            this.pendingflag = false;
            this.totalvalueflag = false;
            this.cancelledflag = true;
            console.log("✅ Selected Status set to Overdue");
            break;
        case "Total":
            
            this.totalAmounttask = true;
            this.overdueInvoicestask = false;
            this.generatedInvoicestask = false;
            this.pendingInvoicestask = false;
            this.generatedflag = false;
            this.pendingflag = false;
            this.totalvalueflag = true;
            this.cancelledflag = false;
            this.pageSize = 5; // Default Total Values Services Table size (no Auto)
            this.pageSizeBulk = 5; // Default Total Values Invoices Table size (no Auto)
            this.isPageSizeManuallySet = true;
            this.isPageSizeBulkManuallySet = true;
            this.paginationHelper();
            this.paginationHelperBulk();
            console.log("✅ Selected Status set to All");
            break;
        default:
            console.warn("⚠️ Unknown metric clicked:", metricId);
        }

        console.log("🎯 Final selectedMetricId:", this.selectedMetricId);
        console.log("🎯 Final selectedStatus:", this.selectedStatus);
    }


    handleDownload(event) {
        event.preventDefault(); // 🚫 block link navigation
        event.stopPropagation();

        const url = event.currentTarget.dataset.url;
        if (url) {
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', ''); // let browser decide filename
            link.setAttribute('target', '_blank'); // open in new tab if download isn't supported
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            console.error('❌ Download URL not found.');
        }
    }

    handleCancel(event) {
        event.preventDefault(); // 🚫 stop link opening
        event.stopPropagation(); // 🚫 stop bubbling

        const invoiceId = event.currentTarget.dataset.id;
        console.log("🛑 Cancel clicked for Invoice:", invoiceId);

        this.cancelInvoice(invoiceId);
    }

    // Call Apex
    cancelInvoice(invoiceId) {
        cancelInvoiceApex({ invoiceId })
            .then(() => {
                this.showToast("Success", "Invoice cancelled successfully", "success");
                // 🔄 Refresh the table
                return refreshApex(this.wiredBulkServicesResult);
                //  if (this.accountingService === 'Tesseract System') {
                //    return  refreshApex(this.wiredBulkServicesResult);
                // } else if (this.accountingService === 'Xero') {
                //    return refreshApex(this.wiredBulkServicesResultForXero);
                // }
            })
            .catch(error => {
                console.error("❌ Cancel error:", error);
                this.showToast("Error", error.body?.message || "Failed to cancel invoice", "error");
            });
    }


    // updateIssuedPagination() {
    
    //      //  CLEAR bulk button
    //      this.disableBulkInvoice = true;

    //     const start = (this.issuedPageNumber - 1) * this.issuedPageSize;
    //     const end = this.issuedPageNumber * this.issuedPageSize;
    //     this.issuedPageList = this.issuedRecords.slice(start, end);
    // }

    updateIssuedPagination() {
    //manendra added for sorting table
    const state = this.tableSortState.issuedInvoices;
    let displayRecords = [...this.issuedRecords];
    if (state.field) {
        displayRecords = this.sortData(
            displayRecords,
            state.field,
            state.direction
        );
    }
            //  CLEAR bulk button
         // this.bulkSelectAllChecked = false;
            this.disableBulkInvoice = true;
           this.selectedInvoiceIds = [];//manendra
           this.showExportCSV = false;//manendra
        const start = (this.issuedPageNumber - 1) * this.issuedPageSize;
        const end = this.issuedPageNumber * this.issuedPageSize;
       // this.issuedPageList = this.issuedRecords.slice(start, end).map(r => ({
        this.issuedPageList = displayRecords.slice(start, end).map(r => ({ // manendra added for table sorting
            ...r,
            isChecked: false
        }));
    }

    handleRecordsPerPageIssued(event) {
        const selectedValue = event.target.value;
        if (selectedValue === 'Auto') {
            this.isPageSizeIssuedManuallySet = false;
            this.setPageSizeByZoomAndScreen();
        } else {
            this.isPageSizeIssuedManuallySet = true;
            this.issuedPageSize = parseInt(selectedValue, 10);
            this.issuedPageNumber = 1;
            this.issuedTotalPages = Math.ceil(this.issuedTotal / this.issuedPageSize) || 1;
            this.updateIssuedPagination();
        }
    }

    firstPageIssued() {
        this.issuedPageNumber = 1;
        this.updateIssuedPagination();
    }

    previousPageIssued() {
        if (this.issuedPageNumber > 1) {
            this.issuedPageNumber -= 1;
            this.updateIssuedPagination();
        }
    }

    nextPageIssued() {
        if (this.issuedPageNumber < this.issuedTotalPages) {
            this.issuedPageNumber += 1;
            this.updateIssuedPagination();
        }
    }

    lastPageIssued() {
        this.issuedPageNumber = this.issuedTotalPages;
        this.updateIssuedPagination();
    }

    get issuedDisableFirst() {
        return this.issuedPageNumber === 1;
    }
    get issuedDisableLast() {
        return this.issuedPageNumber === this.issuedTotalPages;
    }

    // -------------------------------
    // 🔹 Cancelled Pagination Helpers
    // -------------------------------
    updateCancelledPagination() {
        //manendra added for sorting table
        const state = this.tableSortState.cancelledInvoices;
        let displayRecords = [...this.cancelledRecords];
        if (state.field) {
            displayRecords = this.sortData(
                displayRecords,
                state.field,
                state.direction
            );
        }
        const start = (this.cancelledPageNumber - 1) * this.cancelledPageSize;
        const end = this.cancelledPageNumber * this.cancelledPageSize;
       // this.cancelledPageList = this.cancelledRecords.slice(start, end);
         this.cancelledPageList = displayRecords.slice(start, end);// manendra added for sorting table
    }

    handleRecordsPerPageCancelled(event) {
        const selectedValue = event.target.value;
        if (selectedValue === 'Auto') {
            this.isPageSizeCancelledManuallySet = false;
            this.setPageSizeByZoomAndScreen();
        } else {
            this.isPageSizeCancelledManuallySet = true;
            this.cancelledPageSize = parseInt(selectedValue, 10);
            this.cancelledPageNumber = 1;
            this.cancelledTotalPages = Math.ceil(this.cancelledTotal / this.cancelledPageSize) || 1;
            this.updateCancelledPagination();
        }
    }

    firstPageCancelled() {
        this.cancelledPageNumber = 1;
        this.updateCancelledPagination();
    }

    previousPageCancelled() {
        if (this.cancelledPageNumber > 1) {
            this.cancelledPageNumber -= 1;
            this.updateCancelledPagination();
        }
    }

    nextPageCancelled() {
        if (this.cancelledPageNumber < this.cancelledTotalPages) {
            this.cancelledPageNumber += 1;
            this.updateCancelledPagination();
        }
    }

    lastPageCancelled() {
        this.cancelledPageNumber = this.cancelledTotalPages;
        this.updateCancelledPagination();
    }

    get cancelledDisableFirst() {
        return this.cancelledPageNumber === 1;
    }
    get cancelledDisableLast() {
        return this.cancelledPageNumber === this.cancelledTotalPages;
    }

    /* handleParticipantExtraClick(event) {
        const recordId = event.currentTarget.dataset.id;
        console.log('✅ Clicked record Id:', recordId);

        const record = this.records.find(rec => rec.Id === recordId);

        console.log('✅ Clicked record Id:', record);

        if (record) {
            let breakdownItems = [];

            // Normalize to array
            const shiftRecords = Array.isArray(record.shiftStaffRecord)
                ? record.shiftStaffRecord
                : [record.shiftStaffRecord];

            shiftRecords.forEach(rec => {
                if (rec.Mileage_Bill__c === 'Participant') {
                    breakdownItems.push({
                        label: 'Mileage',
                        details: `${rec.Mileage_Others__c || ''} @ $${rec.Mileage_Amount__c || 0}/km`,
                        amount: rec.Mileage_Amount__c || 0
                    });
                }

                if (rec.Service_Amount__c === 'Participant') {
                    breakdownItems.push({
                        label: 'Service',
                        details: rec.Name || 'Service Charge',
                        amount: rec.Amount__c || 0
                    });
                }
            });


            let formattedDate = '';
            if (record.Date_of_Service__c) {
                const d = new Date(record.Date_of_Service__c);
                const day = String(d.getDate()).padStart(2, '0');
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const year = d.getFullYear();
                formattedDate = `${day}/${month}/${year}`;
            }

            this.selectedRecord = {
                ...record,
                breakdownItems,
                participantExtraAmount: record.participantExtraAmount,
                date: formattedDate,
                participantName: record.Client__r.Name__c
            };

            this.isReimbursementModalOpen = true;
            console.log('🔹 Modal breakdownItems:', JSON.stringify(breakdownItems));
        }
    } */

    handleParticipantExtraClick(event) {
        const recordId = event.currentTarget.dataset.id;
        console.log('✅ Clicked record Id:', recordId);

        const record = this.records.find(rec => rec.Id === recordId);
        console.log('✅ Retrieved record:', JSON.stringify(record));

        if (!record) {
            console.error('❌ Record not found for ID:', recordId);
            return;
        }

        let breakdownItems = [];

        // -----------------------------
        // 1️⃣ Normalize shiftStaffRecord safely
        // -----------------------------
        const shiftRecords = record.shiftStaffRecord
            ? (Array.isArray(record.shiftStaffRecord)
                ? record.shiftStaffRecord
                : [record.shiftStaffRecord])
            : [];

        console.log('📌 shiftRecords:', JSON.stringify(shiftRecords));

        // -----------------------------
        // 2️⃣ Loop safely - prevent undefined crashes
        // -----------------------------
        shiftRecords.forEach(sr => {
            if (!sr) {
                console.warn('⚠️ Found undefined shift record, skipping');
                return;
            }

            console.log('🔍 Processing shift record:', JSON.stringify(sr));

            // Mileage entry
            if (sr.Mileage_Bill__c === 'Participant') {
                breakdownItems.push({
                    label: 'Mileage',
                    details: `${sr.Mileage_Others__c || ''} @ $${sr.Mileage_Amount__c || 0}/km`,
                    amount: sr.Mileage_Amount__c || 0
                });
            }

            // Service entry
            if (sr.Service_Amount__c === 'Participant') {
                breakdownItems.push({
                    label: 'Service',
                    details: sr.Name || 'Service Charge',
                    amount: sr.Amount__c || 0
                });
            }
        });

        // -----------------------------
        // 3️⃣ Format Date
        // -----------------------------
        let formattedDate = '';
        if (record.Date_of_Service__c) {
            const d = new Date(record.Date_of_Service__c);
            formattedDate = `${String(d.getDate()).padStart(2, '0')}/` +
                            `${String(d.getMonth() + 1).padStart(2, '0')}/` +
                            `${d.getFullYear()}`;
        }

        // -----------------------------
        // 4️⃣ Prepare modal record
        // -----------------------------
        this.selectedRecord = {
            ...record,
            breakdownItems,
            participantExtraAmount: record.participantExtraAmount,
            date: formattedDate,
            participantName: record.Client__r?.Name__c || ''
        };

        this.isReimbursementModalOpen = true;

        console.log('🔹 Final breakdownItems:', JSON.stringify(breakdownItems));
    }


    closeReimbursementModal() {
        this.isReimbursementModalOpen = false;  // 👈 close modal
        this.selectedRecord = null;
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }

    @track invoiceEmailFlag = false;
    @track toAddress = '';
    @track ccAddress = '';
    @track invoiceIdforEmail;
    @track urlforEmail;
    @track invoiceDateforEmail;
    //@track invoiceType;
    // @track invoiceStartDate;
    // @track invoiceEndDate;
    handleEmailAction(event) {
        const status = event.currentTarget.getAttribute('data-status'); // Add this in your HTML as a data attribute
        if (status === 'Cancelled') {
            this.showToast('Error', 'Cannot send email for a Cancelled invoice.', 'error');
            return;
        }
        const invoiceId = event.currentTarget.getAttribute('data-id');
        const amazonUrl = event.currentTarget.getAttribute('data-url');
        const invoiceDate = event.currentTarget.getAttribute('data-invoicedate');
      
        // const invoicetype = event.currentTarget.getAttribute('data-invoicetype');
        // const invoiceStartDate = event.currentTarget.getAttribute('data-startdate');

        // const invoiceEndDate = event.currentTarget.getAttribute('data-enddate'); 
        // const entryId = event.currentTarget.getAttribute('data-entryid');   
        // this.invoiceStartDate =  invoiceStartDate;
        // this.invoiceEndDate = invoiceEndDate;    
        //  this.invoiceType = invoicetype;
        //  this.entryId = entryId;
        // console.log('this.invoiceType: '+this.invoiceType);
        // console.log('invoiceStartDate: '+this.invoiceStartDate);
        // console.log('invoiceEndDate: '+this.invoiceEndDate);
        this.invoiceIdforEmail = invoiceId;
        this.urlforEmail = amazonUrl;
        this.invoiceDateforEmail = invoiceDate;
        console.log('Invoice ID:', invoiceId);
        console.log('URL:', amazonUrl);
        console.log('Invoice Date:', invoiceDate);
        this.invoiceEmailFlag = true;
        this.getEmail(this.invoiceIdforEmail);
        this.handleGetEmailBody();
    }
    
    getEmail(invoiceIdforEmail){
        console.log('invoiceId for email: '+invoiceIdforEmail);
        if (this.accountingService === 'Tesseract System') {
            getentityEmailForInvoices({ invoiceId: invoiceIdforEmail }) // Pass your actual invoiceId
                .then(result => {
                     console.log('Invoice Data in getentityEmailForInvoices :', JSON.stringify(result));
                console.log('Fetched Email:', result);

                // to and cc coming from APex json

                 this.toAddress = result?.to || '';
                 this.ccAddress = result?.cc || '';
                })
                .catch(error => {
                    console.error('Error fetching entity email:', error);
                });
        } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
              getentityEmailForXeroInvoices({ invoiceId: invoiceIdforEmail }) // Pass your actual invoiceId
                .then(result => {
                    //console.log('Invoice Data:', JSON.stringify(result));
                    console.log('Fetched Email:', result);
                const entityEmail = result;
                    this.toAddress = entityEmail;
                })
                .catch(error => {
                    console.error('Error fetching entity email:', error);
                });
        }
       
    }
    handleEmailOnChange(event) {
        const fieldName = event.target.name;
        const fieldValue = event.target.value;

        switch (fieldName) {
            case 'toAddress':
                this.toAddress = fieldValue;
                break;
            case 'ccAddress':
                this.ccAddress = fieldValue;
                break;
            case 'emailSubject':
                this.emailSubject = fieldValue;
                break;
            case 'emailBody':
                this.emailBody = fieldValue;
                break;
            default:
                console.warn(`Unhandled field: ${fieldName}`);
                 break;
        }

        console.log(`${fieldName} changed to: ${fieldValue}`);
    }

    handleCloseModal(event){
        this.invoiceEmailFlag = false;
    }
    @track emailCounts = 0;
    @track emailSubject;
    @track emailBody;
    handleGetEmailBody() {
        console.log('handleGetEmailBody');
        console.log('invoiceIdforEmail:', this.invoiceIdforEmail);
        console.log('invoiceDateforEmail:', this.invoiceDateforEmail); 
                                                                               //else if (this.invoiceType == 'Sales')
        // console.log('this.invoiceType in email body:, ', this.invoiceType);

        getEmailBodyServiceInvoice({
            invoiceid: this.invoiceIdforEmail
        // invoiceDate: new Date(this.invoiceDateforEmail)
        })
        .then(result => {
            console.log('Result from Apex in  getEmailBodyServiceInvoice:', result);
            this.emailSubject = result?.subject || 'Default Subject';
            this.emailBody = result?.body ||  'Default Body';
        })
        .catch(error => {
            console.error('Error fetching email content:', error);
        });
        
    }
     handleSendEmail(event){
            if (!this.toAddress) {
                // Show error message using alert or toast
                this.showToast('error', 'To Address is required', 'error');
                return;
            }

            console.log('this.urlforEmail >>>>>', this.urlforEmail);
            sendEmail({
                invoiceid: this.invoiceIdforEmail,
                toAddress: this.toAddress,
                ccAddress: this.ccAddress,
                url: this.urlforEmail,
                subject: this.emailSubject,
                body: this.emailBody,
               
            })
            .then((updatedCount) => {
                console.log('Email sent successfully');
                this.showToast('Success', 'Email sent successfully', 'success');
                this.fromAddress = '';
                this.toAddress = '';
                this.ccAddress = '';
                this.emailSubject = '';
                this.emailBody = '';
                this.invoiceEmailFlag = false;
                // refreshApex(this.wireInvoiceData);
                this.emailCounts = updatedCount;
                this.refreshTimestamp1 = Date.now();
                refreshApex(this.wiredBulkServicesResult);
                console.log('this.emailCounts : ' + this.emailCounts);
            })
            .catch(error => {
                console.error('Error sending email:', error);
                this.showToast('Error', 'Error sending email: ' + error.body?.message || error.message, 'error');
            });
    
        }
        /* handleAddToXero(event) {
            console.log('handleAddToXero calling:');
            const invoiceId = event.currentTarget.dataset.id;
            console.log('➕ Send to Xero for invoiceId:', invoiceId);
            const invoice = this.recordsBulk.find(inv => inv.Id === invoiceId);

            if (!invoice) {
                console.warn('⚠️ Invoice not found in local list!');
                return;
            }

            // ✅ Restrict if invoice already linked to Xero or marked as disabled
            if (invoice.xeroInvoiceId || invoice.addToXeroClass === 'disabled-xero') {
                console.warn('⚠️ Invoice already added to Xero — skipping API call.');
                this.showToast('Error', 'This invoice is already added to Xero.', 'Error');
                return;
            }

            console.log('')

            // Call Apex
            if (this.accountingService === 'Xero') {
                createInvoiceInXero({ invoiceId: invoiceId }) // pass parameters as object
                    .then((result) => {
                        console.log('✅ Xero creation result:', result);
                        invoice.addToXeroClass = 'disabled-xero';
                        
                        if (this.accountingService === 'Xero') {
                            invoice.addToXeroTitle = 'Already added to Xero';
                        } else if (this.accountingService === 'MYOB') {
                            invoice.addToXeroTitle = 'Already added to MYOB';
                        }


                        this.recordsBulk = [...this.recordsBulk]; // Refresh UI
                        
                        this.showToast('Success', 'Invoice has Created in the Xero', 'success');
                        //this.fetchContactsfromXero();
                    })
                    .catch((error) => {
                        console.error('❌ Error creating Entity in Xero:', error);
                        // Optionally, show error toast
                        invoice.addToXeroClass = '';
                        
                        if (this.accountingService === 'Xero') {
                            invoice.addToXeroTitle = 'Send to Xero';
                        } else if (this.accountingService === 'MYOB') {
                            invoice.addToXeroTitle = 'Send to MYOB';
                        }

                        this.recordsBulk = [...this.recordsBulk];

                    });
            }


            if (this.accountingService === 'MYOB') {
                    const savedToken = sessionStorage.getItem('myobAccessToken');
                    const savedCompanyFileUri = sessionStorage.getItem('companyFileUri');
        
                    console.log("📦 Retrieved Token:", savedToken);
                    console.log("📦 Retrieved Company File URI:", savedCompanyFileUri);
        
                    // ---------------------------------------------------------------
                    // ⭐ 1) CHECK IF TOKEN OR COMPANY FILE URI IS MISSING
                    // ---------------------------------------------------------------
                    if (!savedToken || !savedCompanyFileUri || savedToken === 'undefined' || savedCompanyFileUri === 'undefined') {
                        console.log("🔵 Missing MYOB token or companyFileUri — calling loadAuthLink()");
                        
                        this.loadAuthLink();  // ⬅️ redirect user to authenticate MYOB again
                        return; // ⛔ stop here — do NOT call createMyobTimesheet
                    }
        
                    // ---------------------------------------------------------------
                    // ⭐ 2) BOTH VALUES EXIST → CALL createMyobTimesheet
                    // ---------------------------------------------------------------
                    console.log("🟢 Token & CompanyFileUri found — calling createMyobTimesheet()");
                }
        } */

    async handleAddToXero(event) {
        console.log('handleAddToXero calling:');

        const invoiceId = event.currentTarget.dataset.id;
        console.log('➕ Send to Xero/MYOB for invoiceId:', invoiceId);

        const invoice = this.recordsBulk.find(inv => inv.Id === invoiceId);

        if (!invoice) {
            console.warn('⚠️ Invoice not found in local list!');
            return;
        }


        // =====================================
        // XERO CONTACT VALIDATION
        // =====================================
        if (this.accountingService === 'Xero' && !invoice.xeroContactId) {
            this.showToast(
                'Validation Error',
                'Entity is not synced. Please sync it in the Xero module before proceeding.',
                'error'
            );
            return;
        }

        // =====================================
        // MYOB CONTACT VALIDATION
        // =====================================
        if (this.accountingService === 'MYOB' && !invoice.xeroContactId) {
            this.showToast(
                'Validation Error',
                'Entity is not synced. Please sync it in the MYOB module before proceeding.',
                'error'
            );
            return;
        }

        const contactIdresult = await checkEntityInvoice({ invoiceId });

        console.log('Full Response:', contactIdresult);
        console.log('Entity Id:', contactIdresult?.entityId);
        console.log('Contact Id:', contactIdresult?.contactId);

        if (!contactIdresult?.entityId) {
            this.showToast(
                'Validation Error',
                'The Entity is required.',
                'error'
            );
            return;
        }

        if (!contactIdresult?.contactId) {
            this.showToast(
                'Validation Error',
                'Entity is not synced. Please sync it in the MYOB module before proceeding.',
                'error'
            );
            return;
        }

        // ---------------------------------------------------------
        // 1️⃣ VALIDATE — PREVENT DOUBLE SUBMISSION
        // ---------------------------------------------------------
        if (invoice.xeroInvoiceId || invoice.addToXeroClass === 'disabled-xero') {
            console.warn('⚠️ Invoice already added — skipping API call.');
            this.showToast('Error', 'This invoice is already added.', 'error');
            return;
        }

        this.showProgressBar = true;

        // ---------------------------------------------------------
        // 2️⃣ XERO INVOICE CREATION
        // ---------------------------------------------------------
        if (this.accountingService === 'Xero') {
            try {
                console.log('🔍 Fetching Xero accounts for invoice:', invoiceId);
                this.invoiceIdforEmail = invoiceId;
                this.urlforEmail = invoice.amazonUrl;
                this.invoiceDateforEmail = invoice.invoiceDate;
                this.getEmail(this.invoiceIdforEmail);      // populates toAddress / ccAddress
                this.handleGetEmailBody();         
                
                this.showXeroAccountModal = true;
                
                // Fetch Xero accounts
                const accounts = await getXeroAccounts();

                
                console.log('📊 Xero Accounts fetched:', accounts);
                
                // Format accounts
                //this.xeroAccounts = accounts.map(acc => ({
                this.xeroAccounts = accounts
                    .filter(acc => (acc.Type || '').toUpperCase() !== 'BANK')
                    .map(acc => ({
                        AccountID: acc.AccountID,
                        Code: acc.Code,
                        Name: acc.Name,
                        Type: acc.Type,
                        Status: acc.Status,
                        Description: acc.Description || '',
                        TaxType: acc.TaxType,
                        Class: acc.Class,
                        SystemAccount: acc.SystemAccount || false
                    }));
                
                if (this.xeroAccounts.length === 0) {
                    this.showXeroAccountModal = false;
                    this.showToast('Warning', 'No Xero accounts found. Please add accounts in Xero first.', 'warning');
                    this.showProgressBar = false;
                    return;
                }
                
                // Store the current invoice ID
                this.currentInvoiceIdForXero = invoiceId;
                this.selectedXeroAccountId = null;
                this.showProgressBar = false;
                
            } catch (error) {
                console.error('❌ Error fetching Xero accounts:', error);
                this.showXeroAccountModal = false;
                this.isLoadingAccounts = false;
                this.showToast('Error', 'Failed to fetch Xero accounts: ' + error.message, 'error');
                this.showProgressBar = false;
            }
            
            return;
        }

        // ---------------------------------------------------------
        // 3️⃣ MYOB INVOICE CREATION
        // ---------------------------------------------------------
        if (this.accountingService === 'MYOB') {

            const savedToken = sessionStorage.getItem('myobAccessToken');
            const savedCompanyFileUri = sessionStorage.getItem('companyFileUri');
            const savedRefresh = sessionStorage.getItem("myobRefreshToken");

            console.log("📦 Retrieved MYOB Token:", savedToken);
            console.log("📦 Retrieved MYOB Refresh:", savedRefresh);
            console.log("📦 Retrieved MYOB Company File URI:", savedCompanyFileUri);

            // ❌ Missing auth → redirect
            if (!savedToken || !savedCompanyFileUri ||
                savedToken === 'undefined' || savedCompanyFileUri === 'undefined') {

                console.log("🔵 Missing MYOB token or companyFileUri — calling loadAuthLink()");
                this.loadAuthLink();
                this.showProgressBar = false;
                return;
            }

            console.log("🟢 Token OK — creating MYOB invoice...");

            try {

                // ---------------------------------------
                // 1️⃣ CREATE INVOICE
                // ---------------------------------------
                const createResult = await createMyobInvoice({
                    invoiceId: invoiceId,
                    accessToken: savedToken,
                    refreshToken: savedRefresh,
                    companyFileUri: savedCompanyFileUri
                });

                console.log('✅ MYOB Invoice created:', createResult);

                // ---------------------------------------
                // 2️⃣ 🔥 FETCH ALL MYOB INVOICES (NEW)
                // ---------------------------------------
                console.log('🚀 Fetching MYOB invoices after creation...');

                const invoiceResponse = await getMyobInvoicesfromMYOB({
                    accessToken: savedToken,
                    refreshToken: savedRefresh,
                    companyFileUri: savedCompanyFileUri
                });

                console.log('📥 MYOB Invoice List Response:', invoiceResponse);

                let parsed = typeof invoiceResponse === 'string'
                    ? JSON.parse(invoiceResponse)
                    : invoiceResponse;

                // ✅ HANDLE STRUCTURE
                let invoices = [];

                if (Array.isArray(parsed)) {
                    invoices = parsed;
                } else if (parsed?.invoices?.Items) {
                    invoices = parsed.invoices.Items;
                }

                console.log(
                    '📄 MYOB Invoices (Formatted):\n',
                    JSON.stringify(invoices, null, 2)
                );

                // ✅ STORE FOR STATUS MAPPING
                this.myobResponseforInvoiceStatus = invoices;

                // ---------------------------------------
                // 3️⃣ UPDATE UI
                // ---------------------------------------
                invoice.addToXeroClass = 'disabled-xero';
                invoice.addToXeroTitle = 'Already added to MYOB';

                this.recordsBulk = [...this.recordsBulk];

                this.showToast(
                    'Success',
                    'Invoice created & synced from MYOB successfully!',
                    'success'
                );

                // ---------------------------------------
                // 4️⃣ REFRESH DATA (IMPORTANT)
                // ---------------------------------------
                await refreshApex(this.wiredBulkServicesResult);

                console.log('🔄 Invoice list refreshed after MYOB sync');

            } catch (error) {

                console.error('❌ MYOB Error:', error);

                invoice.addToXeroClass = '';
                invoice.addToXeroTitle = 'Send to MYOB';

                this.recordsBulk = [...this.recordsBulk];

                this.showToast(
                    'Error',
                    error?.body?.message || error.message,
                    'error'
                );

            } finally {
                this.showProgressBar = false;
            }
        }
    }

    // Computed getter for confirm button disabled state
    get isConfirmDisabled() {
        return !this.selectedXeroAccountId || this.isLoadingAccounts;
    }
    //@track isConfirmDisabled= false;

    // Computed getter for account options
    get xeroAccountOptions() {
        return this.xeroAccounts.map(acc => ({
            label: `${acc.Code || 'N/A'} - ${acc.Name} (${acc.Type})${acc.Status ? ' - ' + acc.Status : ''}`,
            value: acc.AccountID
        }));
    }

    // Computed getter for selected account label
    get selectedAccountLabel() {
        const account = this.xeroAccounts.find(acc => acc.AccountID === this.selectedXeroAccountId);
        if (account) {
            return `${account.Code || 'N/A'} - ${account.Name}`;
        }
        return 'None';
    }

    // Handle Xero account selection
    handleXeroAccountChange(event) {
        this.selectedXeroAccountId = event.detail.value;
        console.log('📌 Selected Xero Account ID:', this.selectedXeroAccountId);
    }

    // Confirm account selection and proceed with invoice creation
    async handleXeroAccountConfirm() {
        if (!this.selectedXeroAccountId) {
            this.showToast('Warning', 'Please select a Xero account to continue.', 'warning');
            return;
        }
        if (!this.toAddress) {
            // Show error message using alert or toast
            this.showToast('error', 'To Address is required', 'error');
            return;
        }
        
        
        this.showXeroAccountModal = false;
        this.showProgressBar = true;
        
        const invoiceId = this.currentInvoiceIdForXero;
        const invoice = this.recordsBulk.find(inv => inv.Id === invoiceId);
        
        if (!invoice) {
            console.warn('⚠️ Invoice not found!');
            this.showProgressBar = false;
            return;
        }
       
        try {
            const selectedAccount = this.xeroAccounts.find(acc => acc.AccountID === this.selectedXeroAccountId);
            console.log('✅ Creating invoice with account:', selectedAccount);
            
            // Create invoice in Xero with selected account
            const result = await createInvoiceInXero({ 
                invoiceId: invoiceId,
                accountId: this.selectedXeroAccountId
            });

            console.log('✅ Xero creation result:', result);

            const statusResult = await processInoviceStatus();

            if (statusResult) {
                const parsed = JSON.parse(statusResult);
                console.log('✅ Xero Apex Response:', JSON.stringify(parsed, null, 2));
                this.xeroResponseforInvoiceStatus = parsed;
            }

            invoice.addToXeroClass = 'disabled-xero';
            invoice.addToXeroTitle = 'Already added to Xero';
            this.recordsBulk = [...this.recordsBulk];

            this.showToast(
                'Success',
                `Invoice created in Xero successfully with account: ${selectedAccount?.Code || ''} - ${selectedAccount?.Name || ''}`,
                'success'
            );
            console.log('this.urlforEmail >>>>>', this.urlforEmail);
            const updatedCount = await sendEmail({
                invoiceid: this.invoiceIdforEmail,
                toAddress: this.toAddress,
                ccAddress: this.ccAddress,
                url: this.urlforEmail,
                subject: this.emailSubject,
                body: this.emailBody
            });

            console.log('Email sent successfully');
            this.showToast('Success', 'Email sent successfully', 'success');
            this.fromAddress = '';
            this.toAddress = '';
            this.ccAddress = '';
            this.emailSubject = '';
            this.emailBody = '';
            this.invoiceEmailFlag = false;
            this.emailCounts = updatedCount;
            console.log('this.emailCounts : ' + this.emailCounts);

            await refreshApex(this.wiredBulkServicesResult);
            console.log('🔄 Invoice list refreshed');

        } catch (error) {
            console.error('❌ Error creating invoice in Xero:', error);

            invoice.addToXeroClass = '';
            invoice.addToXeroTitle = 'Send to Xero';
            this.recordsBulk = [...this.recordsBulk];

            this.showToast(
                'Error',
                error.body?.message || error.message,
                'error'
            );
        } finally {
            this.showProgressBar = false;
            this.selectedXeroAccountId = null;
            this.currentInvoiceIdForXero = null;
            this.xeroAccounts = [];
        }
    }

    // Cancel account selection
    handleXeroAccountCancel() {
        this.showXeroAccountModal = false;
        this.selectedXeroAccountId = null;
        this.currentInvoiceIdForXero = null;
        this.xeroAccounts = [];
        this.isLoadingAccounts = false;
        this.showProgressBar = false;
        
        const invoice = this.recordsBulk.find(inv => inv.Id === this.currentInvoiceIdForXero);
        if (invoice) {
            invoice.addToXeroClass = '';
            invoice.addToXeroTitle = 'Send to Xero';
            this.recordsBulk = [...this.recordsBulk];
        }
    }

          
    async loadAuthLink() {
        console.log('🌀 [Step 4] Fetching MYOB authorization link from Apex...');
    
        try {
            this.loading = true;
            this.currentUrl = window.location.href;
            console.log('currentUrl >>>>', this.currentUrl);
            const result = await getMyobAuthLink({ redirectUrl: this.currentUrl });
            console.log('✅ [Step 4.1] Apex returned MYOB auth link:', result);

            if (result) {
                console.log('🟩 [Step 4.2] Opening MYOB auth page in new tab...');
                // 🔹 Opens MYOB in NEW TAB (not popup)
                const newTab = window.location.href = result;
                if (newTab) {
                    console.log('✅ [Step 4.3] New tab opened successfully:', newTab.location);
                } else {
                    console.warn('⚠️ [Step 4.3] Popup blocker may have prevented new tab.');
                }
            } else {
                console.error('❌ [Step 4.4] No auth link returned from Apex.');
            }
        } catch (error) {
            console.error('❌ [Step 4.5] Error while fetching MYOB auth link:', error);
        } finally {
            this.loading = false;
            console.log('✅ [Step 4.6] loadAuthLink() completed.');
        }
    }

    async exchangeCodeAndCloseTab(code) {
        try {
            this.loading = true;
            console.log('✅ Access code:', code);

            // Load any saved tokens
            const savedAccess  = sessionStorage.getItem("myobAccessToken");
            const savedRefresh = sessionStorage.getItem("myobRefreshToken");
            const savedUri     = sessionStorage.getItem("companyFileUri");
            const savedGuid    = sessionStorage.getItem("myobcompanyFileGuid");

            console.log('savedAccess >>>>>>', savedAccess);
            console.log('savedRefresh >>>>>>', savedRefresh);
            console.log('companyFileUri >>>>>>', savedUri);
            console.log('companyFileGuid >>>>>>', savedGuid);

            this.token          = savedAccess;
            this.refreshToken   = savedRefresh;
            this.companyFileUri = savedUri;
            this.companyFileGuid = savedGuid;

            // STEP 1: No saved tokens → Exchange code
            if (!savedAccess || !savedRefresh || savedAccess === "undefined" || savedRefresh === "undefined") {
                console.log("🔵 No saved tokens — calling Apex token exchange");

                // Generate redirect URL
                const baseUrl = window.location.origin + '/s/';
                const tokenResponse = await exchangeMyobCodeForToken({
                    code: code,
                    redirectUrl: baseUrl
                });

                const tokenData = JSON.parse(tokenResponse);

                this.token = tokenData.access_token;
                this.refreshToken = tokenData.refresh_token;

                console.log('🔐 Access Token:', this.token);
                console.log('�� Refresh Token:', this.refreshToken);

                // STEP 2: Get refreshed tokens + company file details
                const companyFilesJson = await getMyobCompanyFiles({
                    accessToken: this.token,
                    refreshToken: this.refreshToken,
                    businessId: this.businessId
                });

                const resp = JSON.parse(companyFilesJson);

                // Update refreshed tokens
                this.token = resp.access_token;
                this.refreshToken = resp.refresh_token;

                console.log('🆕 NEW Access Token:', this.token);
                console.log('🆕 NEW Refresh Token:', this.refreshToken);

                const companyFiles = resp.companyFiles;

                // Validate company file structure
                if (!companyFiles || !companyFiles.CompanyFile) {
                    console.error('❌ No CompanyFile returned from MYOB');
                    return;
                }

                // Correct extraction based on MYOB response
                this.companyFileGuid = companyFiles.CompanyFile.Id;
                this.companyFileUri  = companyFiles.CompanyFile.Uri;

                console.log('🏢 Company File GUID:', this.companyFileGuid);
                console.log('🔗 Company File URI:', this.companyFileUri);

                // Save tokens + company file details
                sessionStorage.setItem('myobAccessToken', this.token);
                sessionStorage.setItem('myobRefreshToken', this.refreshToken);
                sessionStorage.setItem('companyFileUri', this.companyFileUri);
                sessionStorage.setItem('myobcompanyFileGuid', this.companyFileGuid);

            } else {
                console.log("🟢 Saved tokens found — skipping code exchange");
            }

            console.log('Final Access Token:', this.token);
            console.log('Final Refresh Token:', this.refreshToken);
            console.log('Final Company File GUID:', this.companyFileGuid);
            console.log('Final Company File URI:', this.companyFileUri);

            // STEP 3: Fetch Company File Details (needs GUID)
            const companyDetails = await getCompanyFileDetails({
                accessToken: this.token,
                companyFileGuid: this.companyFileGuid
            });

            console.log('🏢 Company File Details:', companyDetails);            

        } catch (error) {
            console.error('❌ Error during MYOB integration flow:', error);
        } finally {
            this.loading = false;
        }
    }
  
    @track createCompanyFundTrackerId;
    @track participantId;
    handleOpenCreateCompany(event) {
        this.showProgressBar = true;
        try{
             const facilityId = event.currentTarget.dataset.facilityId;
            const fundTrackerId = event.currentTarget.dataset.fundstrackerid;
            const participantId = event.currentTarget.dataset.participantId;
            const companyEntityId = event.currentTarget.dataset.companyEntityId;
            const entityProfileId = event.currentTarget.dataset.entityProfileId;
            console.log(' Facility Id:', facilityId);
            console.log('Fund Tracker Id:', fundTrackerId);
            console.log('participantId :', participantId);
            console.log('Company Entity Id:', companyEntityId);
            console.log('Service Entity Id:', entityProfileId);
            localStorage.removeItem('facilityRecordId');

            this.createCompanyFacilityId = facilityId;
            this.createCompanyFundTrackerId = fundTrackerId;
            console.log('this.createCompanyFundTrackerId ', this.createCompanyFundTrackerId);
            this.participantId = participantId;
        
            this.tilesflag = true;
            this.isModalRelate = false;
            this.generatedflag = false;
            this.pendingflag = false;
            this.totalvalueflag = false;
            this.cancelledflag = false;
            this.isFromManageInvoice = true;

            // this.createCompanyFlag = true;
            //this.isFromManageInvoice = true;

            // reset
            this.createCompanyFlag = false;
            this.createServiceEntityFlag = false;
            // setTimeout(() => {
            //     this.showProgressBar = false;
            // }, 3000);
            // Case 1:
            // No Company Entity exists
            if (!companyEntityId) {
              
                setTimeout(() => {
                    this.createCompanyFlag = true;
                    this.createServiceEntityFlag = false;
                    this.showProgressBar = false;
                },1000);
               
            }

            // Case 2:
            // Company Entity exists but Service Entity missing
            else if (!entityProfileId) {
               
                setTimeout(() => {
                    this.createServiceEntityFlag = true;
                    this.createCompanyFlag = false;
                    this.showProgressBar = false;
                
                },1000);
               
            }
        } catch (error) {
            console.error('handleOpenCreateCompany Error:', error);
            this.showProgressBar = false;
        } 
       
       
    }
    async  handleCreateCompanyBack() {
        console.log("🔁 handleCreateCompanyBack");
        this.createCompanyFlag = false;
        this.tilesflag = false;
        this.isModalRelate = true;
        this.generatedflag = false;
        this.pendingflag = false;  
        this.totalvalueflag = true;
        this.cancelledflag = false;

        this.isFromManageInvoice = false;
        this.createCompanyFacilityId = null;
        // if(!this.accountingServiceflag){
        //     await this.checkCompanyExist();
        // }
        await this.checkCompanyExist();
        this.accList = this.accList.map(acc => {
            if (acc.Id === this.currentServiceId) {
                return {
                    ...acc,
                    showCreateCompanyIcon: false,
                   // entityProfileId: entityId,
                    //serviceEntityName: entityName
                    //isEditingServiceEntity: false
                };
            }
            return acc;
        });
       
        if (this.isEntityFromAddService) {
             if (this.accountingService === 'Tesseract System') {
                await this.loadEntityProfiles();
            } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                await this.loadXeroEntities();
            }
                    
             await this.fetchNdisServiceLineItems();

            // Add Service flow
            // this.EntityNameOptions = [
            //     ...this.EntityNameOptions.filter(o => o.value !== 'Add New Entity'),
            //     { label: '+ Add New Entity', value: 'Add New Entity' }
            // ];
            this.isAddNewService = true;

        } else {
            // Existing Pending Invoice flow
            this.entityOptions = [
                ...this.entityOptions
            ];
        }
         

        this.currentServiceId = null;
        console.log("✅ Returned to Pending Invoice screen");
    }
    async handleCreateEntityBack(event) {
        const entityId = event.detail.existingEntityId;
        const entityName = event.detail.existingEntityName;
        console.log('Received existingEntityId:', entityId);
        const fundTrackerId = this.createCompanyFundTrackerId;
        console.log('💰 Fund Tracker to update:', fundTrackerId);
        console.log('From Add Service?', this.isEntityFromAddService);

        if (!fundTrackerId || !entityId) {
            console.error('❌ Missing fundTrackerId or entityId');
            return;
        }
        this.createCompanyFlag = false;
        this.tilesflag = false;
        this.isModalRelate = true;
        this.generatedflag = false;
        this.pendingflag = false;  
        this.totalvalueflag = true;
        this.cancelledflag = false;

        this.isFromManageInvoice = false;
        this.createCompanyFacilityId = null;
        //await this.updateFundTrackerWithEntityId(fundTrackerId, entityId);
        const newOption = {
                label: entityName || 'New Entity',
                value: entityId
            };
        if(this.isEntityFromAddService){
            

            // this.EntityNameOptions = [
            //     ...this.EntityNameOptions.filter(o => o.value !== 'Add New Entity'),
            //     newOption
            //    // { label: '+ Add New Entity', value: 'Add New Entity' }
            // ];
             if (this.accountingService === 'Tesseract System') {
                await this.loadEntityProfiles();
            } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                await this.loadXeroEntities();
            }
                    
             await this.fetchNdisServiceLineItems();

            // 🔹 Auto-select newly created entity
            this.EntityNameValue = entityId;

            this.isAddNewService=true;
            this.isEntityFromAddService = false;
            this.createCompanyFundTrackerId = null;

            return; 

        } else {
             await this.checkCompanyExist();
            this.accList = this.accList.map(acc => {
                if (acc.Id === this.currentServiceId) {
                    return {
                        ...acc,
                        showCreateCompanyIcon: false,
                    // entityProfileId: entityId,
                        //serviceEntityName: entityName
                        //isEditingServiceEntity: false
                    };
                }
                return acc;
            });
           this.entityOptions = [
                ...this.entityOptions.filter(o => o.value !== entityId),
                newOption
            ];

            this.currentServiceId = null;
        
        }
       
        console.log("✅ Returned to Pending Invoice screen");
        this.createCompanyFundTrackerId = null;

    }
   
    async checkCompanyExist() {
        if(this.accountingService === 'Xero' || this.accountingService === 'MYOB'){
            return;
        }
        const allKeys = [
            ...new Set(
                Array.from(this.selectedRecordMap.values())
                    .map(v => v.clientId)
                    .filter(Boolean)
            )
        ];

        console.log('🔄 Revalidating participants:', allKeys);

        if (allKeys.length === 0) {
            return;
        }
        const entityIds = [
            ...new Set(
                this.accList
                    .filter(acc => acc.isChecked)
                    .map(acc => acc.entityProfileId)
                    .filter(id => id)
            )
        ];

        console.log('entityIds => ', JSON.stringify(entityIds));

        const result = await getCompanyAndAccountData1({
            participantIdList: allKeys,
            dashboardFacilityId: this.faclist,
            entityIds: entityIds
        });

        console.log('🔄 Revalidation result:', JSON.stringify(result));

        if (!result?.isSuccess) {
            return;
        }

        const companyResponse = result.ClientCompany || {};
        const participantFacilityMap = result.ParticipantFacility || {};
        //const participantEntityMap = result.ParticipantEntity || {};
       // const fundEntityMap = result.FundEntity || {};  
        const entityLedgerMap = result.EntityLedger || {};
        const companyEntityMap = result.CompanyEntity || {};
       // const pendingFundUpdates = [];
        console.log('📦 companyResponse:', JSON.stringify(companyResponse));
        console.log('🏥 participantFacilityMap:', participantFacilityMap);

        Object.keys(companyResponse).forEach(pid => {
            if (!companyResponse[pid]?.startsWith('NoData ')) {
                this.companyByParticipantMap[pid] = companyResponse[pid];
            }
        });
        console.log('🏢 Cached companyByParticipantMap:', this.companyByParticipantMap);

        const missingClientIds = Object.keys(companyResponse)
            .filter(pid => companyResponse[pid]?.startsWith('NoData '));
        console.log('🚫 missingClientIds:', missingClientIds);

        let hasServiceEntityMissing = false;
        /* --------------------------------------------------
        * Update icons ONLY for selected rows
        * -------------------------------------------------- */
        this.accList = this.accList.map(acc => {
            if (!acc.isChecked) {
                return acc;
            }
            const clientId = acc.Client__r?.Id;
       
            const companyId = this.companyByParticipantMap[clientId];
            const fundTrackerId = acc.Funds_Tracker__c;
           // const companyEntityId = companyId ? companyEntityMap[companyId] || null : null;
           // const fundEntityId = fundEntityMap[fundTrackerId] || null;
            const companyEntityId = companyId ? companyEntityMap[companyId] || null : null;
            console.log( 'SERVICE ENTITY CHECK => ', acc.Id,  'entityProfileId => ', acc.entityProfileId, 'serviceEntityName => ',  acc.serviceEntityName);
            const serviceEntityId = acc.entityProfileId || null;
            // const isCompanyMissing       = !companyId;
            // const isCompanyEntityMissing = companyId && !companyEntityId;
            // const isAutoUpdatingEntity   = companyEntityId && !serviceEntityId;
            const isCompanyMissing = !companyId;
            const isCompanyEntityMissing = !companyEntityId;
            console.log('companyId :', companyId);
            console.log('companyEntityId :', companyEntityId);
            // console.log('fundEntityId  :', fundEntityId);
            console.log('serviceEntityId  :', serviceEntityId);
             console.log('fundTrackerId  :',fundTrackerId);
             console.log('isCompanyMissing :', isCompanyMissing);
            console.log('isCompanyEntityMissing  :', isCompanyEntityMissing);
            //console.log('isAutoUpdatingEntity  :',isAutoUpdatingEntity);

            // let showCreateCompanyIcon = false;

            // if (!companyId || missingClientIds.includes(clientId)) {
            //     showCreateCompanyIcon = acc.isChecked === true;
            // } else if (companyId && !companyEntityId) {
            //     showCreateCompanyIcon = acc.isChecked === true;
            // }
            // let showCreateCompanyIcon = false;

            // if (!companyId || missingClientIds.includes(clientId)) {
            //     showCreateCompanyIcon = acc.isChecked === true;
            // } else if (companyId && !companyEntityId) {
            //     showCreateCompanyIcon = acc.isChecked === true;
            // } else if (companyId && companyEntityId && !serviceEntityId) {
            //     showCreateCompanyIcon = acc.isChecked === true;
            //      if (acc.isChecked) {
            //         hasServiceEntityMissing = true;
            //     }
            // }

    let showCreateCompanyIcon = false;

    // Roster Coordinator should NEVER see the create company/entity icon
    if (this.isRosterCoordinator) {
        showCreateCompanyIcon = false;
    } else if (!companyId || missingClientIds.includes(clientId)) {
        showCreateCompanyIcon = acc.isChecked === true;
    } else if (companyId && !companyEntityId) {
        showCreateCompanyIcon = acc.isChecked === true;
    } else if (companyId && companyEntityId && !serviceEntityId) {
        showCreateCompanyIcon = acc.isChecked === true;

        if (acc.isChecked) {
            hasServiceEntityMissing = true;
        }
    }

            //  else if (isAutoUpdatingEntity) {
            //     console.log(
            //         '⚡ Auto-updating Fund with Company Entity',
            //         acc.Funds_Tracker__c,
            //         companyEntityId
            //     );

            //     // this.updateFundTrackerWithEntityId(
            //     //     acc.Funds_Tracker__c,
            //     //     companyEntityId
            //     // );
            //     pendingFundUpdates.push({  fundTrackerId: acc.Funds_Tracker__c, entityId: companyEntityId  });
            //     showCreateCompanyIcon = false;
            // }


            //  Final entity used by UI & invoice
            //const finalEntityId = serviceEntityId;
            console.log(
    'Ledger Mapping',
    acc.entityProfileId,
    entityLedgerMap[acc.entityProfileId]
);

            return {
                ...acc,
                showCreateCompanyIcon,
                companyEntityId, 
                participantId: clientId,
                matchedFacilityId: participantFacilityMap[clientId] || null,
                fundsTrackerId: acc.Funds_Tracker__c || null,

                //  FINAL ENTITY DATA
                // entityProfileId: finalEntityId,
                // entityName: finalEntityId,
                entityProfileId: acc.entityProfileId,
                serviceEntityName: acc.serviceEntityName,
                // accountItemId: finalEntityId
                //     ? entityLedgerMap[finalEntityId]
                //     : null,
                 accountItemId: acc.entityProfileId && entityLedgerMap[acc.entityProfileId]
                        ? entityLedgerMap[acc.entityProfileId]
                        : null,
               // isUpdatingFundEntity:  isAutoUpdatingEntity,
                isCompanyEntityMissing,
                isGenerateAllowed:
                        !showCreateCompanyIcon &&
                        !isCompanyEntityMissing
            };
            
        });
        console.log(
            'accList after checkCompanyExist',
            JSON.stringify(this.accList)
        );
        const pageMap = new Map(this.accList.map(r => [r.Id, r]));

        this.records = this.records.map(rec => {
            const updated = pageMap.get(rec.Id);
            return updated ? { ...updated } : rec;
        });

        // if (pendingFundUpdates.length > 0) {
        //     console.log('🚀 Updating Fund Tracker with Company Entity');

        //     await Promise.all(
        //         pendingFundUpdates.map(u =>
        //             updateFundTrackerWithEntity({
        //                 fundTrackerId: u.fundTrackerId,
        //                 entityId: u.entityId
        //             })
        //         )
        //     );

        //     console.log('✅ Fund Tracker update completed');

        //     await this.checkCompanyExist();
        //     return;
        // }

        /* --------------------------------------------------
        * Show error ONLY if company still missing
        * -------------------------------------------------- */
        // if (missingClientIds.length > 0) {
        //     const noDataNames = Object.values(companyResponse)
        //         .filter(v => typeof v === 'string' && v.startsWith('NoData '))
        //         .map(v => v.replace('NoData ', '').trim());

        //     this.noDataErrorMessage = noDataNames.join(', ');
        //     this.disableBool = true;

        //     this.dispatchEvent(
        //         new ShowToastEvent({
        //              title: `Company details are missing for: ${this.noDataErrorMessage}`,
        //             message: 'Please use the option shown in the Status column to create the company.',
        //             variant: 'error',
        //            // mode: 'sticky'
        //         })
        //     );
        // } 
        if (missingClientIds.length > 0) {
            const noDataNames = Object.values(companyResponse)
                .filter(v => typeof v === 'string' && v.startsWith('NoData '))
                .map(v => v.replace('NoData ', '').trim());

            this.noDataErrorMessage = noDataNames.join(', ');
            this.disableBool = true;

            if (this.isRosterCoordinator) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Action Required',
                        message: 'Please contact Roster Manager or the Org Admin.',
                        variant: 'error'
                    })
                );
            } else {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: `Company details are missing for: ${this.noDataErrorMessage}`,
                        message: 'Please use the option shown in the Status column to create the company.',
                        variant: 'error'
                    })
                );
            }
        }   
        // else if (hasServiceEntityMissing ) {

        //     this.disableBool = true;

        //      if (!this.hideCompanyToast) {
        //         this.dispatchEvent(
        //             new ShowToastEvent({
        //                 title: 'Entity details are missing.',
        //                 message: 'Please use the option shown in the Status column to create the entity.',
        //                 variant: 'error'
        //             })
        //         );
        //     }

        // } 
        else if (hasServiceEntityMissing) {

            this.disableBool = true;

            if (!this.hideCompanyToast) {

                if (this.isRosterCoordinator) {
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Action Required',
                            message: 'Please contact Roster Manager or the Org Admin.',
                            variant: 'error'
                        })
                    );
                } else {
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Entity details are missing.',
                            message: 'Please use the option shown in the Status column to create the entity.',
                            variant: 'error'
                        })
                    );
                }
            }
        }
        else {
            // ✅ Company created successfully
            this.disableBool = false;
            console.log('✅ Company exists — icons cleared');
        }
    }

    // async updateFundTrackerWithEntityId(fundTrackerId, entityId) {
    //     if (!fundTrackerId || !entityId) {
    //         console.error('❌ fundTrackerId or entityId missing');
    //         return;
    //     }

    //     try {
    //         await updateFundTrackerWithEntity({
    //             fundTrackerId: fundTrackerId,
    //             entityId: entityId
    //         });

    //         console.log(
    //             '✅ Fund Tracker updated:',
    //             'FundTrackerId =', fundTrackerId,
    //             'EntityId =', entityId
    //         );
    //     } catch (error) {
    //         console.error('❌ Error updating Fund Tracker:', error);
    //     }
    // }

    //======================Bulk Emails======================//
   // selectedBulkInvoiceIds = new Set();
@track bulkPageList = [];  
//@track bulkSelectAllChecked = false;
@track disableBulkInvoice = true;

updateBulkInvoiceButtonState() {
    // Enable only if at least one valid row is checked
    this.disableBulkInvoice =
        !this.bulkServices.some(row => row.isChecked);
}

get isIssuedHeaderChecked() {
    return (
        this.issuedPageList &&
        this.issuedPageList.length > 0 &&
        this.issuedPageList.every(r => r.isChecked)
    );
}
    // get isBulkHeaderChecked() {
    //     return (
    //         this.bulkServices &&
    //         this.bulkServices.length > 0 &&
    //         this.bulkServices.every(r => r.isChecked)
    //     );
    // }
    get isBulkHeaderChecked() {
        if (!this.bulkServices || this.bulkServices.length === 0) {
            return false;
        }

        const validRows = this.bulkServices.filter(r =>
            r.invoiceEntityName &&
            r.invoiceEntityName.trim() !== '' &&
            r.invoiceEntityName !== 'N/A'
        );

        return (
            validRows.length > 0 &&
            validRows.every(r => r.isChecked)
        );
    }


    checkBulkEntityExist() {
        let hasMissingEntity = false;

        // 🔑 Decide active list (same pattern, no new logic)
        const listName = this.generatedflag
            ? 'issuedPageList'
            : 'bulkServices';
        const currentPageIds = new Set(this[listName].map(r => r.Id));

        this[listName] = this[listName].map(inv => {
            if (inv.isChecked) {
                const hasEntity =
                    inv.invoiceEntityName &&
                    inv.invoiceEntityName.trim() !== '' &&
                    inv.invoiceEntityName !== 'N/A';

                if (!hasEntity) {
                    hasMissingEntity = true;
                    return { ...inv, isChecked: false }; // 🔴 force uncheck
                }
            }
            return inv;
        });
        this.recordsBulk = this.recordsBulk.map(inv => {
            const pageRecord = this[listName].find(r => r.Id === inv.Id);

            if (pageRecord && currentPageIds.has(inv.Id)) {
                return {
                    ...inv,
                    isChecked: pageRecord.isChecked
                };
            }

            return inv;
        });

        // return !hasMissingEntity;

        if (hasMissingEntity) {
            if (this.accountingService === 'Tesseract System') {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Company or Entity details are missing for selected records.',
                        variant: 'error'
                    })
                );
            } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Entity details are missing for selected records.',
                        variant: 'error'
                    })
                );
            }
        
        }

        return !hasMissingEntity;
    }


handleBulkInvoiceCheckboxChange(event) {
    const recordId = event.target.dataset.id;
    const isChecked = event.target.checked;

    // 🔑 Decide active list (NO behavior change)
    const listName = this.generatedflag
        ? 'issuedPageList'
        : 'bulkServices';
    this.recordsBulk = this.recordsBulk.map(inv =>
        inv.Id === recordId
            ? { ...inv, isChecked }
            : inv
    );
    // 1️⃣ Update selection on ACTIVE list only
    this[listName] = this[listName].map(inv =>
        inv.Id === recordId ? { ...inv, isChecked } : inv
    );

    // 2️⃣ Validate entity (existing logic, untouched)
    const isValid = this.checkBulkEntityExist();
    if (!isValid) {
        // 🔴 FORCE UI uncheck
        event.target.checked = false;

        // 🔴 FORCE state uncheck (ACTIVE list only)
        this[listName] = this[listName].map(inv =>
            inv.Id === recordId ? { ...inv, isChecked: false } : inv
        );
    }

    // 3️⃣ Update Bulk button state (page-scoped)
    this.disableBulkInvoice =
        !this[listName].some(i => i.isChecked);
         this.selectedInvoiceIds = this[listName]
        .filter(i => i.isChecked)
        .map(i => i.Id);

    // ⭐ NEW — Show export button if any selected
    this.showExportCSV =  this.accountingService === 'Tesseract System' && this.selectedInvoiceIds.length > 0;


    // 4️⃣ Header checkbox reflects CURRENT PAGE ONLY
    this.bulkSelectAllChecked =
        this[listName].length > 0 &&
        this[listName].every(i => i.isChecked);
}

handleSelectAllInvoices(event) {
    const isChecked = event.target.checked;

    // 🔑 Decide active list (NO behavior change)
    const listName = this.generatedflag
        ? 'issuedPageList'
        : 'bulkServices';

    const currentPageIds = new Set(
        this[listName].map(inv => inv.Id)
    );

    this.recordsBulk = this.recordsBulk.map(inv =>
        currentPageIds.has(inv.Id)
            ? { ...inv, isChecked }
            : inv
    );
    // 1️⃣ Apply selection to CURRENT PAGE ONLY
    this[listName] = this[listName].map(inv => ({
        ...inv,
        isChecked
    }));

    // 2️⃣ Validate entities (existing logic, untouched)
    this.checkBulkEntityExist();

    // 3️⃣ Enable Bulk Invoice only if at least one valid row is checked
    this.disableBulkInvoice =
        !this[listName].some(i => i.isChecked);
         this.selectedInvoiceIds = this[listName]
        .filter(i => i.isChecked)
        .map(i => i.Id);

    // ⭐ NEW — Control Export CSV visibility
    this.showExportCSV = this.accountingService === 'Tesseract System' && this.selectedInvoiceIds.length > 0;

    // 4️⃣ Header checkbox reflects CURRENT PAGE ONLY
    this.bulkSelectAllChecked =
        this[listName].length > 0 &&
        this[listName].every(i => i.isChecked);
}
//manendra csv start
handleExportCSV() {
    const listName = this.generatedflag 
        ? 'issuedPageList' 
        : 'bulkServices';

    const selectedRecords = this[listName].filter(i => i.isChecked);

    const nonIssuedRecords = selectedRecords.filter(
        i => i.Status__c !== 'Issued'
    );

    if (nonIssuedRecords.length > 0) {
        const nonIssuedNames = nonIssuedRecords
            .map(i => i.Name || i.fileReference || i.Id)
            .join(', ');

        this.showToast(
            'Invalid Selection',
            `Please select only Issued invoices to generate CSV. Non-Issued invoice(s) found: ${nonIssuedNames}`,
            'error'
        );
        return;
    }

    if (this.selectedInvoiceIds.length === 0) {
        this.showToast('Error', 'Please select at least one invoice to export.', 'error');
        return;
    }

     this.selectedExportFormat = 'ndia';
    this.showExportPopup = true;

   
}

get isNDIAFormat() {
    return this.selectedExportFormat === 'ndia';
}

get isExtendedFormat() {
    return this.selectedExportFormat === 'extended';
}

get ndiaCardClass() {
    return `export-card ${this.isNDIAFormat ? 'selected' : ''}`;
}

get extendedCardClass() {
    return `export-card ${this.isExtendedFormat ? 'selected' : ''}`;
}

get ndiaRadioClass() {
    return `export-radio ${this.isNDIAFormat ? 'checked' : ''}`;
}

get extendedRadioClass() {
    return `export-radio ${this.isExtendedFormat ? 'checked' : ''}`;
}


selectedExportFormat = 'ndia';
@track showExportPopup = false;

handleExportFormatChange(event) {
    this.selectedExportFormat = event.currentTarget.dataset.format;
    console.log('this.selectedExportFormat',this.selectedExportFormat);
}

closeExportPopup() {
    this.showExportPopup = false;
}



confirmExportCSV() {
    const listName = this.generatedflag
        ? 'issuedPageList'
        : 'bulkServices';

    const isNDIS = this.selectedExportFormat === 'ndia';
    console.log('isNDIS',isNDIS);


 exportInvoicesCSV({ invoiceIds: this.selectedInvoiceIds,  isNDIS: isNDIS })
        .then(result => {
            const element = document.createElement('a');
            element.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(result);
            element.target = '_self';
            element.download = 'NDIS_Invoice_Export.csv';
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);

            // ✅ Reset checkboxes after successful export
            this[listName] = this[listName].map(row => ({
                ...row,
                isChecked: false
            }));
            this.selectedInvoiceIds = [];
            this.showExportCSV = false;
            this.disableBulkInvoice = true;

            this.showToast('Success', 'CSV exported successfully.', 'success');
             this.showExportPopup = false;
        })
        .catch(error => {
            console.error('CSV Export Error:', error);
            this.showToast('Error', error?.body?.message || 'Failed to export CSV.', 'error');
        });

}


    //manendra csv end
    isBulkSending = false;
   // isBulkSending = false;

    // 🔹 Bulk Invoice button click
    handleBulkInvoiceEmail() {

        // 🔑 Decide active list (NO behavior change)
        const listName = this.generatedflag
            ? 'issuedPageList'
            : 'bulkServices';

        // 1️⃣ Collect selected invoice IDs (ACTIVE table only)
        const selectedInvoiceIds = this[listName]
            .filter(row => row.isChecked)
            .map(row => row.Id);

        console.log(
            '✅ Selected Invoice IDs:',
            JSON.parse(JSON.stringify(selectedInvoiceIds))
        );

        if (selectedInvoiceIds.length === 0) {
            this.showToast(
                'Error',
                'Please select at least one invoice.',
                'error'
            );
            return;
        }

        this.isBulkSending = true;
        this.showProgressBar = true;
                
        console.log('⏳ Enqueuing bulk email job...');

        // 2️⃣ Call Apex (unchanged)
        sendBulkServiceInvoiceEmails({
            invoiceIds: selectedInvoiceIds
        })
        .then(result => {
            console.log('Bulk Email Result:', result);
            if (result.failureCount > 0) {

                // this.showToast(
                //     'Error',
                //     `${result.failureCount} invoice(s) do not have a valid recipient email in Entity.`,
                //     'error'
                // );
                
                this.isBulkSending = false;
                this.showProgressBar = false;

                return;
            }
            setTimeout(() => {
                this.showToast(
                    'Success',
                    // `${result.successCount} invoice(s) queued for email delivery.`,
                    // 'Bulk invoices generated successfully',
                    'Bulk invoice emails sent successfully',
                    'success'
                );
                this.isBulkSending = false;
                //this.showProgressBar = false;
            
        
                // 3️⃣ Reset UI selection (ACTIVE table only)
                this[listName] = this[listName].map(row => ({
                    ...row,
                    isChecked: false
                }));
                this.refreshTimestamp1 = Date.now();
                refreshApex(this.wiredBulkServicesResult);
                this.disableBulkInvoice = true;
                this.bulkSelectAllChecked = false;
                this.showProgressBar = false;
            },1000);
        })
        .catch(error => {
            this.showToast(
                'Error',
                error?.body?.message || 'Failed to send bulk invoices.',
                'error'
            );
            this.isBulkSending = false;
            this.showProgressBar = false;
        })
        // .finally(() => {
        //     this.isBulkSending = false;
        //     this.showProgressBar = false;

        // });
    }


    // 🔹 Reusable toast helper
    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }

    handleAddService(){
        this.isAddNewService = true;
        this.serviceGroupName = [];
        this.serviceParticipant = null;
        this.serviceTypeId = null;
        this.serviceQuantity = null;
        this.AddServiceStartDate = null;
        this.stateValue = null;
        this.EntityNameValue = null;
        this.isEntityDisabled = false;
        this.clearStartEndTime();
        // this.loadEntityProfiles();
        this.loadServiceParticipantOptions();
        this.loadStaffOptions();
    }
    cancelAddService(){
        this.isAddNewService = false;
        this.serviceGroupName = [];
        this.serviceParticipant = null;
        this.serviceTypeId = null;
        this.serviceQuantity = null;
        this.AddServiceStartDate = null;
        this.stateValue = null;
        this.EntityNameValue = null;
        this.isEntityDisabled = false;
        this.NdisServiceGroupName = false;
        this.pageSize3 = 5;
        this.addServicePaginationVisible = false;
        this.clearStartEndTime();
    }
    clearStartEndTime(){
        this.startTime = null;
        this.startTime24 = null;
        this.startTimeDisplay = '';
        this.startTimeSelectedHour = null;
        this.startTimeSelectedMinute = null;
        this.startTimeAMPM = null;

        this.endTime = null;
        this.endTime24 = null;
        this.endTimeDisplay = '';
        this.endTimeSelectedHour = null;
        this.endTimeSelectedMinute = null;
        this.endTimeAMPM = null;
    }
    async handleAddServiceChange(event) {
        const fieldName = event.target.name;
        const fieldValue = event.target.value;

        switch (fieldName) {

            case 'serviceParticipant':
                this.serviceParticipant = fieldValue;
                console.log('serviceParticipant >>>', this.serviceParticipant);

                const selectedRec = this.serviceParticipantOptions.find(
                    (opt) => opt.value === fieldValue
                );

                // 3️⃣ update dependent fields
                this.typeOfService = selectedRec?.typeofservice || null;
                this.participantType = selectedRec?.participanttype || null;

                console.log('typeofservice:', this.typeOfService);
                console.log('participanttype:', this.participantType);
                this.ndisflag = false;
                this.individualFlag = false;
                this.companyFlag = false;

                if (this.typeOfService === 'NDIS') {
                    this.ndisflag = true;
                } else if (this.participantType === 'Individual') {
                    this.individualFlag = true;
                } else if (this.participantType === 'Company') {
                    this.companyFlag = true;
                }

                // Reset dependent Service Type
                this.serviceTypeName = null;
                this.serviceTypeId = null;
                this.filteredServiceTypeOptions = [];
                
                this.serviceTypeId = null;
                this.selectedStateForBackend = null;  
                this.serviceGroupName = [];
                this.NdisServiceGroupName = false;
                this.EntityNameOptions = [];
                //this.EntityNameValue = null;
                //this.isEntityDisabled = false;
                this.availableFunds = null;
                //this.clearStartEndTime();
            
                console.log('serviceTypeId111 >>>', this.serviceTypeId);
                console.log('serviceTypeName (LABEL)111 >>>', this.serviceTypeName);
                if (this.serviceParticipant) {
                    this.loadServiceTypesForParticipant(this.serviceParticipant);
                    console.log('serviceTypeId555 >>>', this.serviceTypeId);
                    console.log('serviceTypeName (LABEL)555 >>>', this.serviceTypeName);
                }
                break;

            case 'serviceTypeName':
               
                this.serviceTypeId = fieldValue;

                const selectedService = this.filteredServiceTypeOptions.find(
                    o => o.value === fieldValue
                );

                if (!selectedService) {
                    console.warn('No service type matched');
                    return;
                }
                this.serviceTypeName = selectedService.label;
                this.selectedStateForBackend = selectedService.state;
                this.availableFunds = selectedService.availableFunds ?? 0;

                console.log('serviceTypeId >>>', this.serviceTypeId);
                console.log('serviceTypeName (LABEL) >>>', this.serviceTypeName);
                console.log('Derived State >>>', this.selectedStateForBackend);
                this.serviceGroupName = [];
                this.NdisServiceGroupName = true;
                
                if (this.serviceTypeName && this.selectedStateForBackend) {
                    if (this.accountingService === 'Tesseract System') {
                        await this.loadEntityProfiles();
                    } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                        await this.loadXeroEntities();
                    }
                    
                    await this.fetchNdisServiceLineItems();
                    console.log('serviceTypeId222 >>>', this.serviceTypeId);
                    console.log('serviceTypeName (LABEL)222 >>>', this.serviceTypeName);
                }
                break;

            case 'AddServiceStaffValue':
                this.AddServiceStaffValue = fieldValue;
                break;

             case 'AddServiceStartDate':
               // this.AddServiceStartDate = fieldValue;
                console.log('AddServiceStartDate >>>', this.AddServiceStartDate);
                // const selected = new Date(fieldValue);
                const selected = new Date(fieldValue + 'T00:00:00');
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                if (selected > today) {

                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Error',
                            message: 'Service Date cannot be a future date.',
                            variant: 'error'
                        })
                    );

                    // 🔥 CLEAR
                    event.target.value = null;
                    this.AddServiceStartDate = null;
                    return;
                }
                this.AddServiceStartDate = fieldValue;
                console.log('serviceTypeId333 >>>', this.serviceTypeId);
                console.log('serviceTypeName (LABEL)333>>>', this.serviceTypeName);
                if (this.serviceTypeName && this.selectedStateForBackend) {
                    if (this.accountingService === 'Tesseract System') {
                        await this.loadEntityProfiles();
                    } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                        await this.loadXeroEntities();
                    }
                    
                    await this.fetchNdisServiceLineItems();
                    console.log('serviceTypeId444 >>>', this.serviceTypeId);
                    console.log('serviceTypeName (LABEL)444>>>', this.serviceTypeName);
                }
                break;
            

            default:
                console.warn('Unhandled Add Service field:', fieldName);
        }
        console.log(' Start Time in handleAddServiceChange:', this.startTime);
        console.log(' End Time in handleAddServiceChange:', this.endTime);
    }
    // handleAddServiceEntityChange(event) {
    //     const rowId = event.target.dataset.id;
    //     const value = event.detail.value;

    //     if (value === 'Add New Entity') {

    //         this.selectedServiceRowId = rowId;
    //         console.log('selectedServiceRowId >>>', this.selectedServiceRowId);
    //         console.log('serviceTypeId >>>', this.serviceTypeId);
    //         this.isEntityFromAddService = true;
    //         this.isFromManageInvoice = true;

    //         this.createCompanyFundTrackerId = this.serviceTypeId;
    //         this.createCompanyFacilityId = this.faclist; 
    //         this.participantId = this.serviceParticipant;
    //         console.log('createCompanyFundTrackerId >>>', this.createCompanyFundTrackerId);
    //         console.log('createCompanyFacilityId >>>', this.createCompanyFacilityId);
    //         console.log('participantId >>>', this.participantId);

    //         this.createCompanyFlag = true;
    //         this.isAddNewService = false;
    //         this.tilesflag = true;
    //         this.isModalRelate = false;
    //         this.generatedflag = false;
    //         this.pendingflag = false;
    //         this.totalvalueflag = false;
    //         this.cancelledflag = false;
    //         return;
    //     }
    //     const selectedOption = this.EntityNameOptions.find(
    //         option => option.value === value
    //     );

    //     this.records3 = this.records3.map(row => {
    //         if (row.Id === rowId) {
    //             return {
    //                 ...row,
    //                 entityId: value,
    //                 entityName: selectedOption?.label || '',
    //                 showEntityDropdown: false
    //             };
    //         }
    //         return row;
    //     });
    // }
    async handleAddServiceEntityChange(event) {
        const rowId = event.target.dataset.id;
        const value = event.detail.value;

       if (value === 'Add New Entity') {

            this.selectedServiceRowId = rowId;

            this.isEntityFromAddService = true;
            this.isFromManageInvoice = true;

            this.createCompanyFundTrackerId = this.serviceTypeId;
            this.participantId = this.serviceParticipant;

            try {

                const result = await getCompanyAndAccountData1({
                    participantIdList: [this.serviceParticipant],
                    dashboardFacilityId: this.faclist,
                    entityIds: []
                });

                if (!result?.isSuccess) {
                    return;
                }

                const companyResponse = result.ClientCompany || {};
                const participantFacilityMap = result.ParticipantFacility || {};
                const companyEntityMap = result.CompanyEntity || {};

                const companyId = companyResponse[this.serviceParticipant];
                const facilityId = participantFacilityMap[this.serviceParticipant];

                const companyEntityId =
                    companyId && !companyId.startsWith('NoData ')
                        ? companyEntityMap[companyId]
                        : null;

                this.createCompanyFacilityId = facilityId;

                this.createCompanyFlag = false;
                this.createServiceEntityFlag = false;

                // Company missing
                if (!companyId || companyId.startsWith('NoData ')) {

                    this.createCompanyFlag = true;

                }
                // Company exists but Company Entity missing
                else if (!companyEntityId) {

                    this.createCompanyFlag = true;

                }
                // Company Entity exists -> Create Service Entity
                else {

                    this.createServiceEntityFlag = true;

                }

                this.isAddNewService = false;
                this.tilesflag = true;
                this.isModalRelate = false;
                this.generatedflag = false;
                this.pendingflag = false;
                this.totalvalueflag = false;
                this.cancelledflag = false;

            } catch (e) {
                console.error(e);
            }

            return;
        }
        const selectedOption = this.EntityNameOptions.find(
            option => option.value === value
        );

        this.records3 = this.records3.map(row => {
            if (row.Id === rowId) {
                return {
                    ...row,
                    entityId: value,
                    entityName: selectedOption?.label || '',
                    showEntityDropdown: false
                };
            }
            return row;
        });
    }

    loadServiceTypesForParticipant(participantId) {
        getClientFunds({ clientId: participantId })
            .then(fetchedServiceTypes => {
                if (!fetchedServiceTypes || fetchedServiceTypes.length === 0) {
                    this.filteredServiceTypeOptions = [];
                    this.serviceTypeId = null;
                    this.serviceTypeName = null;
                    this.selectedStateForBackend = null;
                    this.NdisServiceGroupName = false;
                    this.serviceGroupName = [];
                    this.EntityNameOptions = [];
                    // this.EntityNameValue = null;
                    // this.isEntityDisabled = false;

                    // this.dispatchEvent(
                    //     new ShowToastEvent({
                    //         title: 'Error',
                    //        // message: 'No funds or Service Type records are available for the selected Participant.',
                    //        message: 'No funds are allocated for this Participant. To continue, please allocate funds.',
                    //         variant: 'error',
                           
                    //     })
                    // );
                    this.showNoFundsModal=true;
                    this.isAddNewService=false;
                    return; 
                }

                this.filteredServiceTypeOptions = fetchedServiceTypes.map(rec => {
                    
                    return {
                        label: rec.Registration_Group__c,
                        value: rec.Id,
                        planType: rec.Plan_Type__c,
                        state: rec.State__c,
                        status: rec.Status__c,
                        availableFunds: rec.Available_Funds__c
                    };
                });
                console.log(
                    'Filtered Service Type Options:',
                    JSON.stringify(this.filteredServiceTypeOptions)
                );
            })
            .catch(error => {
                console.error(error);
                this.filteredServiceTypeOptions = [];
            });
    }
    loadStaffOptions() {
        const contractorOption = {
            label: 'Contractor',
            value: 'CONTRACTOR'
        };
        
        console.log('this.orgid  loadStaffOptions>>>', this.orgid);
        console.log('this.faclist  loadStaffOptions>>>', this.faclist);
       
        getStaffsByOrg({
            recordId: this.orgid,
            FacilityId: this.faclist
        })
            .then(result => {
                const staffOptions = (result || []).map(staff => ({
                    label: staff.Display_Nickname__c,  
                    value: staff.Id
                }));

                this.AddServiceStaffOptions = [
                    contractorOption,
                    ...staffOptions
                ];
                console.log('AddServiceStaffOptions >>>', JSON.stringify(this.AddServiceStaffOptions));
                this.AddServiceStaffValue = this.AddServiceStaffOptions[0].value;
                
            })
            .catch(error => {
                console.error(error);
                this.AddServiceStaffOptions = [contractorOption];

            });
    }
    handleTimeChange(event) {
        console.log('handleTimeChange');
        event.preventDefault();

        const timeType = event.target.dataset.timetype; // START or END
        const { displaytime, twentyFourHourFormat } = event.detail || {};
        console.log(' Time Type:', timeType);
        console.log(' Display Time:', displaytime);
        console.log(' 24h Format:', twentyFourHourFormat);

        if (!displaytime || !twentyFourHourFormat) {
            console.warn(' Missing time data, exiting handleTimeChange');
            return;
        }

        // Split display time → "9:15 AM"
        const [time, ampm] = displaytime.split(" ");
        const [hour, minute] = time.split(":");
        console.log(' Parsed Time:', { hour, minute, ampm });

        if (timeType === "START") {
            console.log(' Processing START time');
            this.startTimeSelectedHour = hour;
            this.startTimeSelectedMinute = minute;
            this.startTimeAMPM = ampm;
            this.startTimeDisplay = displaytime;
            this.startTime24 = twentyFourHourFormat;
            this.startTime = this.startTime24;
            console.log(' START time set:', {
                startTimeDisplay: this.startTimeDisplay,
                startTime24: this.startTime24
            });

        }

        if (timeType === "END") {
            console.log(' Processing END time');
            this.endTimeSelectedHour = hour;
            this.endTimeSelectedMinute = minute;
            this.endTimeAMPM = ampm;
            this.endTimeDisplay = displaytime;
            this.endTime24 = twentyFourHourFormat;
            this.endTime = this.endTime24; 
            console.log(' END time set:', {
                endTimeDisplay: this.endTimeDisplay,
                endTime24: this.endTime24
            });
           
        }
        console.log(' Current Times State:', {
            starttime: this.startTime,
            endTime: this.endTime
        });
        if (this.startTime && this.endTime) {
            console.log(' Both times available → calling calculateDuration');
            this.calculateDuration();
        }
    } 
    timeToMinutes(time24) {
        // "07:30:00Z" → 450
        const clean = time24.replace('Z', '');
        const [h, m] = clean.split(':').map(Number);
        return h * 60 + m;
    }
    async fetchNdisServiceLineItems() {
        try {
            console.log('🚀 Fetching catalogue data');
            console.log('Service Type (Id):', this.serviceTypeId);
            console.log('Client:', this.serviceParticipant);

            // Clear previous results (NO MERGE)
            this.serviceGroupName = [];
            this.records3 = [];
            this.pageNumber3 = 1;
            this.EntityNameOptions = [];
            console.log('AddServiceStartDate : ',this.AddServiceStartDate);
            const result = await getCatalogueData({
                serviceType: this.serviceTypeId,     
                clientId: this.serviceParticipant,
                accountingService: this.accountingService,
                dateOfService:this.AddServiceStartDate ||''
            });

            console.log('getCatalogueData ==> ', JSON.stringify(result));

            const catalogueData = result.catalogueData || [];
            const stateField = result.statesCombined;    
            this.stateValue = stateField;

            this.EntityNameOptions = [...(this.entityOptions || [])];

            // Always add Add New Entity option

           // if (!this.EntityNameOptions.some(opt => opt.value === 'Add New Entity')) {
               if (this.accountingService === 'Tesseract System') {
                    this.EntityNameOptions.push({
                        label: '+ Add New Entity',
                        value: 'Add New Entity'
                    });
                }
           // }

            console.log(
                'EntityNameOptions ==> ',
                JSON.stringify(this.EntityNameOptions)
            );

            console.log('Derived State from backend:', this.stateValue);

            this.records3 = catalogueData.map((rec) => {
                let unitPrice;
                let displayName;

                if (
                    this.otherThanNdis === true ||
                    (
                        this.otherThanNdis === false &&
                        catalogueData[0]?.Name?.includes('Miscellaneous')
                    )
                ) {
                    unitPrice = result.clientJunctionMapAmount?.[rec.Id] || 0;
                    displayName =
                        result.clientJunctionMapName?.[rec.Id] ||
                        rec.Support_Item_Name__c;
                } else {
                    unitPrice = rec[stateField] || 0;
                    displayName = rec.Support_Item_Name__c;
                }
                const entityId = result.entityIdMap?.[rec.Id] || '';
                const entityName = result.entityNameMap?.[rec.Id] || '';
                const entityExists = this.EntityNameOptions?.some(
                    option => option.value === entityId
                );

                return {
                    ...rec,
                    isSelected: false,
                    serviceSupportItem: displayName,
                    amount: unitPrice,        //  used by table
                    unit: unitPrice,          // keep if needed elsewhere
                    //entityId: result.entityIdMap?.[rec.Id] || '',
                    //entityName: result.entityNameMap?.[rec.Id] || '',
                    // entityId,
                    // entityName,
                    entityId: entityExists ? entityId : '',
                    entityName: entityExists ? entityName : '',
                    showEntityDropdown: !entityExists,
                    label: displayName,
                    value: rec.Id,
                    eachUnitService: rec.Unit__c === 'E'
                };
            });
           
            console.log(
                'Mapped records3 ==> ',
                JSON.stringify(this.records3)
            );
            // const entityMap = new Map();

            // this.records3.forEach(row => {
            //     if (row.entityId && !entityMap.has(row.entityId)) {
            //         entityMap.set(row.entityId, {
            //             label: row.entityName,
            //             value: row.entityId
            //         });
            //     }
            // });

            // this.EntityNameOptions = [...entityMap.values()];
           
             this.totalRecords3 = this.records3.length;
            console.log('totalRecords3 ==> ', this.totalRecords3);
            this.pageNumber3 = 1;
           
            // if(this.totalRecords3 > 0){
            //     this.addServicePaginationVisible = true;
            //     console.log('addServicePaginationVisible ==> ', this.addServicePaginationVisible);
            // }
            this.paginationHelper3();
            console.log('addServicePaginationVisible after==> ', this.addServicePaginationVisible);
            this.NdisServiceGroupName = true;

        } catch (error) {
            console.error('❌ Error fetching catalogue data:', error);
            this.serviceGroupName = [];
            this.NdisServiceGroupName = false;
            this.EntityNameOptions = [];
            this.records3 = [];
            this.addServicePaginationVisible = false;
            
        }
    }
    calculateDuration() {
        console.log(' ENTER calculateDuration');

        // Guard checks
        if (!this.AddServiceStartDate) {
            console.warn(' Missing Service Date');
            return;
        }
        if (!this.startTime || !this.endTime) {
            console.warn(' Missing start or end time', {
                starttime: this.startTime,
                endTime: this.endTime
            });
            return;
        }

        console.log(' Service Date:', this.AddServiceStartDate);
        console.log(' Start Time:', this.startTime);
        console.log(' End Time:', this.endTime);

        let startDateChange = new Date();
        let endDateChange = new Date();

        const dateParts = this.AddServiceStartDate.split("-");
        const startParts = this.startTime.split(":");
        const endParts = this.endTime.split(":");

        startDateChange.setFullYear(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1,
            Number(dateParts[2])
        );
        startDateChange.setHours(
            Number(startParts[0]),
            Number(startParts[1]),
            0,
            0
        );

        endDateChange.setFullYear(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1,
            Number(dateParts[2])
        );
        endDateChange.setHours(
            Number(endParts[0]),
            Number(endParts[1]),
            0,
            0
        );

        console.log(' Start DateTime:', startDateChange);
        console.log(' End DateTime:', endDateChange);

        const durationInMs = endDateChange - startDateChange;
        console.log(' Duration (ms):', durationInMs);

        const durationInMinutes = durationInMs / (1000 * 60);
        console.log(' Duration (minutes):', durationInMinutes);

        let hours = durationInMinutes / 60;
        console.log(' Raw Hours:', hours);

        
        if (hours <= 0 || isNaN(hours)) {
            console.warn(' Invalid duration, resetting quantity');
            this.serviceQuantity = 0;
            this.recalculateServiceTotals();
            return;
        }

        // ✅ STORE quantity (same for all rows)
        this.serviceQuantity = Number(hours.toFixed(2));

        console.log(' Final Quantity (hours):', this.serviceQuantity);

        // ✅ Recalculate totals for all rows
        this.recalculateServiceTotals();
    }

    recalculateServiceTotals() {
        console.log('  recalculateServiceTotals');
       if (!this.records3?.length) {
            console.warn(' No service rows to recalculate');
            return;
        }
        console.log(' Rows before calculation:', JSON.stringify(this.records3));
       // this.serviceGroupName = this.serviceGroupName.map(row => {
        this.records3 = this.records3.map(row => {
            
            const unitPrice = Number(row.amount || 0);
            //const total = unitPrice * this.serviceQuantity;
            const quantity = row.eachUnitService === true
                                ? 1
                                : this.serviceQuantity;

            const total = unitPrice * quantity;
            console.log(' Row Calc:', {
                serviceId: row.Id,
                unitPrice,
                //quantity: this.serviceQuantity,
                quantity: quantity,
                total
            });

            return {
                ...row,
                //quantity: this.serviceQuantity,
                quantity: quantity,
                serviceTotalAmount: total.toFixed(2),
                showHelpText: row.eachUnitService === true
            };
        });
         console.log(
            'Rows after calculation:',
            JSON.stringify(this.serviceGroupName)
        );
        this.paginationHelper3();
    }
    // handleCheckboxSelection(event) {
    //     const recordId = event.target.dataset.id;
    //     const checked = event.target.checked;

    //     console.log('☑️ Checkbox toggled:', { recordId, checked });

    //     this.serviceGroupName = this.serviceGroupName.map(row => {
    //         if (row.Id === recordId) {
    //             return {
    //                 ...row,
    //                 isSelected: checked
    //             };
    //         }
    //         return row;
    //     });

    //     const selectedCount = this.serviceGroupName.filter(r => r.isSelected).length;
    //     console.log('✅ Selected rows count:', selectedCount);  
    // }
    handleCheckboxSelection(event) {
        const recordId = event.target.dataset.id;
        const checked = event.target.checked;

        console.log('☑️ Checkbox toggled (catalogue):', { recordId, checked });
        this.records3 = this.records3.map(row =>
            row.Id === recordId
                ? { ...row, isSelected: checked }
                : row
        );
        this.serviceGroupName = this.serviceGroupName.map(row =>
            row.Id === recordId
                ? { ...row, isSelected: checked }
                : row
        );
        //this.recalculateServiceTotals();
        const isValid = this.validateFundsForSelectedServices();
        if (!isValid) {
            console.warn('❌ Funds exceeded – reverting selection');
            this.records3 = this.records3.map(row =>
                row.Id === recordId
                    ? { ...row, isSelected: false }
                    : row
            );
            this.serviceGroupName = this.serviceGroupName.map(row =>
                row.Id === recordId
                    ? { ...row, isSelected: false }
                    : row
            );
            return;
        }
        const selectedCount = this.serviceGroupName.filter(r => r.isSelected).length;
        console.log('✅ Selected service rows:', selectedCount);
          this.paginationHelper3();
    }

    saveAddService() {
        if (!this.serviceParticipant) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select a Participant.',
                    variant: 'error'
                })
            );
            return;
        }

        // 2️⃣ Service Type
        if (!this.serviceTypeId) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select a Service Type.',
                    variant: 'error'
                })
            );
            return;
        }
        // 4️⃣ Service Date
        if (!this.AddServiceStartDate) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select a Service Date.',
                    variant: 'error'
                })
            );
            return;
        }

        // 5️⃣ Start Time
        if (!this.startTime) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select a Start Time.',
                    variant: 'error'
                })
            );
            return;
        }
        if (!this.endTime) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select a End Time.',
                    variant: 'error'
                })
            );
            return;
        }
        console.log(' Start Time in save :', this.startTime);
        console.log(' End Time in save :', this.endTime);
         if (this.startTime && this.endTime) {
            console.log(' Both times available → calling calculateDuration');
           
            const startMinutes = this.timeToMinutes(this.startTime);
            const endMinutes = this.timeToMinutes(this.endTime);

            //  End before or equal to Start
            if (endMinutes <= startMinutes) {
                console.log('startMinutes: ',startMinutes);
                console.log('endMinutes: ',endMinutes);

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Invalid Time',
                        message: 'End time cannot be earlier than start time.',
                        variant: 'error'
                    })
                );

                console.log(' END time set:', {
                    endTimeDisplay: this.endTimeDisplay,
                    endTime24: this.endTime24,
                    endTime:this.endTime ,
                    endTimeSelectedHour:this.endTimeSelectedHour,
                    endTimeSelectedMinute:this.endTimeSelectedMinute ,
                    endTimeAMPM:this.endTimeAMPM 
                });
                return;
            }
        }

       // const selectedRows = this.serviceGroupName.filter(r => r.isSelected);
       const selectedRows = this.records3.filter(r => r.isSelected);
       
        console.log('selectedRows length : ',selectedRows.length);
        console.log(
            '✅ ALL selectedRows (across pages):',
            JSON.stringify(selectedRows)
        );

        if (!selectedRows.length) {
            console.warn('❌ No rows selected');
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select at least one Service Support Items .',
                    variant: 'error',
                    mode: 'dismissable'
                })
            );
            return;
        }

        console.log('🟢 Saving selected services:', JSON.stringify(selectedRows));
        const participantLabel =
            this.serviceParticipantOptions.find(
                p => p.value === this.serviceParticipant
            )?.label || '';

        let staffLabel = '';
        if (this.AddServiceStaffValue === 'CONTRACTOR') {
            staffLabel = 'Contractor';
        } else {
            staffLabel =
                this.AddServiceStaffOptions.find(
                    s => s.value === this.AddServiceStaffValue
                )?.label || '';
        }

        console.log('Resolved participantLabel:', participantLabel);
        console.log('Resolved staffLabel:', staffLabel);
        const payload = selectedRows.map(row => {
             const quantity = row.eachUnitService === true
                                ? 1
                                : this.serviceQuantity;
            const record = {
                Client__c: this.serviceParticipant,
                Funds_Tracker__c: this.serviceTypeId,
                Service_Type__c: row.Id,
                Services__c: row.serviceSupportItem,
                //Qty__c: this.serviceQuantity,
                Qty__c: quantity,
                Edited_Unit_Price__c: row.amount,
                Status__c: 'Not Yet Invoiced',
                Date_of_Service__c: this.AddServiceStartDate,
                Start_Time_24_Format__c: this.startTime,
                End_Time_24_Format__c: this.endTime,
                State__c: this.stateValue ,
                entityId: row.entityId || null,
                manual_Service__c: true,
                E_Unit_Service__c: row.eachUnitService === true
                
            };

            // 👇 STAFF LOGIC
            if (this.AddServiceStaffValue === 'CONTRACTOR') {
                record.Contractor_Name__c = 'Contractor'; 
            } else {
                //record.Service_Users__c = this.AddServiceStaffValue || ''; 
                record['Service_Users__c'] = this.AddServiceStaffValue || '';
            }

            return record;
        });

        console.log('📦 Final save payload:', JSON.stringify(payload));

         this.showProgressBar = true;
         saveServiceSupportPlans({ services: payload ,accountingService: this.accountingService})
        .then(savedServices => {
            console.log('savedServices : ',JSON.stringify(savedServices));
            // ---------- FORMAT UI DATA ----------
            const formattedServiceDate = new Date(this.AddServiceStartDate)
                .toLocaleDateString('en-GB');

           // const formattedQty = parseFloat(this.serviceQuantity).toFixed(2);
            //console.log('formattedQty : ',formattedQty);
            console.log('formattedServiceDate : ',formattedServiceDate);
            console.log('selectedRows : ',JSON.stringify(selectedRows));
          

            // ---------- BUILD UI ROWS USING REAL IDs ----------
            const manualRows = savedServices.map((svc, index) => ({
                Id: svc.Id, 

                Status__c: svc.Status__c,
                Client__c: svc.Client__c,
                Client__r: {
                    Id: svc.Client__r.Id,
                    First_Name__c: svc.Client__r.First_Name__c,
                    Last_Name__c: svc.Client__r.Last_Name__c,
                    Facility__c: svc.Client__r.Facility__c
                },
                participantFullName: participantLabel,
                fundsTrackerId: svc.Funds_Tracker__c,
                Funds_Tracker__c: svc.Funds_Tracker__c,
                Funds_Tracker__r: {
                    Id: svc.Funds_Tracker__r.Id,
                    //Entity_Profile__c:  svc.Funds_Tracker__r.Entity_Profile__c || ''
                },
                // entityProfileId:svc.Funds_Tracker__r.Entity_Profile__c,
                // Client__r: { Id: svc.Client__c },

               
                Resource_Name__c: staffLabel,
                Service_Type_Name__c: selectedRows[index].serviceSupportItem,
                Services__c: svc.Services__c,

                ServiceDate: formattedServiceDate,
                Date_of_Service__c: svc.Date_of_Service__c,
                //Qty__c: formattedQty,
                 Qty__c: selectedRows[index].eachUnitService === true
                            ? 1
                            : this.serviceQuantity,

                unitprice: selectedRows[index].amount,
                //amount: (formattedQty * selectedRows[index].amount).toFixed(2),
                amount: (
                        (selectedRows[index].eachUnitService === true
                            ? 1
                            : this.serviceQuantity) *
                        Number(selectedRows[index].amount || 0)
                    ).toFixed(2),
                eachUnitService: selectedRows[index].eachUnitService === true,
                E_Unit_Service__c: selectedRows[index].eachUnitService === true,
                Lineitem__c: svc.Lineitem__c,
                Description__c: svc.Description__c,
            
                uistatus: 'Pending',
                isManualService: true,

                // participantTitle: 'Created via Add Service',
               // participantTitle: 'This invoice is raised independently and is not generated from a shift .',
               participantTitle: 'This invoice is raised independently\nand is not generated from a shift.',
                
                participantExtraAmount: 0,
                GST__c: 'No',

                Bill_Participant__c: svc.Bill_Participant__c,
                bill: svc.Bill_Participant__c
            }));
                 console.log('manualRows : ',JSON.stringify(manualRows));

                // Add to table list
               // this.accList = [...manualRows, ...this.accList];

                this.serviceGroupName = [];
                this.serviceParticipant = null;
                this.serviceTypeId = null;
                this.serviceQuantity = null;
                this.AddServiceStartDate = null;
                this.stateValue = null;
                this.EntityNameValue = null;
                this.isEntityDisabled = false;
                this.isAddNewService = false;
                
                this.clearStartEndTime();
                this.records = [...manualRows, ...this.records];
                this.totalRecords = this.records.length;
                this.paginationHelper();
                this.pendingInvoices = this.records.length;
                this.NdisServiceGroupName = false;
                this.addServicePaginationVisible = false;
                this.refreshTimestamp = Date.now();
                //this.totalRecords = serviceList.length;
                setTimeout(() => {
                   refreshApex(this.wiredResult);
                }, 1000);
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Service saved successfully.',
                        variant: 'success'
                    })
                ); 
               
            })
            .catch(error => {
                console.error('❌ Save failed:', error);
                
            })
            .finally(() => {
                this.showProgressBar = false;
            });
    }
    loadServiceParticipantOptions() {
        return fetchFacilitiess({ cname: '', isTrue: false })
            .then((response) => {
                //const selectedFacilityId = this.addShiftData.AddShiftFacilityValue;
               // const selectedFacilityId = this.faclist;
                console.log('this.faclist Id:', this.faclist);

                this.serviceParticipantOptions = response
                    .filter((rec) => {
                        // check active child facility match
                        const hasActiveFacility =
                            rec.Participant_Facilities__r &&
                            rec.Participant_Facilities__r.some(
                                (pf) =>
                                    pf.Active__c === true &&
                                    this.faclist.includes(pf.Facility__c)
                            );

                        return (
                            rec.Status__c === true &&
                            rec.Facility__r?.Status__c === true &&
                            hasActiveFacility
                        );
                    })
                    .map((rec) => ({
                        value: rec.Id,
                        label: rec.Display_Nickname__c,
                        typeofservice: rec.Facility__r?.Type_of_Service__c,
                        participanttype: rec.ParticipantType__c
                    }));

                console.log(  'serviceParticipantOptions:', JSON.stringify(this.serviceParticipantOptions));
                console.log('serviceParticipantOptions  length '+this.serviceParticipantOptions.length);
            })
            .catch((error) => {
                console.error('Error fetching participants', error);
            });
    }
  
    validateFundsForSelectedServices() {
        
        if (!this.serviceGroupName?.length || !this.serviceQuantity) {
            return true;
        }

        const selectedRows = this.serviceGroupName.filter(r => r.isSelected);

        if (!selectedRows.length) {
            return true;
        }

        const totalSelectedAmount = selectedRows.reduce((sum, row) => {
            const unitPrice = Number(row.amount || 0);
            return sum + (unitPrice * this.serviceQuantity);
        }, 0);

        console.log('💰 Total Selected Amount:', totalSelectedAmount);
        console.log('💰 Available Funds:', this.availableFunds);

        if (this.availableFunds != null && totalSelectedAmount > this.availableFunds) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                     //message: 'The selected Service Support Items amount exceeds the available fundsof the service .',
                    message: 'All allocated funds for this service have been fully utilised. Add funds in the Funds Tracker to continue.',
                    variant: 'error',
                    
                })
            );
            return false;
        }

        return true;
    }
    get bDisableFirst3() {
        return this.pageNumber3 === 1;
    }

    get bDisableLast3() {
        return this.pageNumber3 === this.totalPages3;
    }
    handleRecordsPerPage3(event) {
        const selectedValue = event.target.value;
        this.isPageSize3ManuallySet = true;
        this.pageSize3 = parseInt(selectedValue, 10);
        this.pageNumber3 = 1;
        this.paginationHelper3();
        console.log('pageSize3 in handleRecordsPerPage3:', this.pageSize3);
    }

    previousPage3() {
        this.pageNumber3 = this.pageNumber3 - 1;
        this.paginationHelper3();
    }

    nextPage3() {
        this.pageNumber3 = this.pageNumber3 + 1;
        this.paginationHelper3();
    }

    firstPage3() {
        this.pageNumber3 = 1;
        this.paginationHelper3();
    }

    lastPage3() {
        this.pageNumber3 = this.totalPages3;
        this.paginationHelper3();
    }

    get pageSizeOptions() {
        return [
            { label: 'Auto', value: 'Auto', selected: !this.isPageSizeManuallySet },
            { label: '5', value: 5, selected: this.isPageSizeManuallySet && this.pageSize === 5 },
            { label: '10', value: 10, selected: this.isPageSizeManuallySet && this.pageSize === 10 },
            { label: '25', value: 25, selected: this.isPageSizeManuallySet && this.pageSize === 25 },
            { label: '50', value: 50, selected: this.isPageSizeManuallySet && this.pageSize === 50 },
            { label: '75', value: 75, selected: this.isPageSizeManuallySet && this.pageSize === 75 },
            { label: '100', value: 100, selected: this.isPageSizeManuallySet && this.pageSize === 100 }
        ];
    }

    get pageSizeOptionsTotalServices() {
        return [
            { label: '5', value: 5, selected: this.pageSize === 5 },
            { label: '10', value: 10, selected: this.pageSize === 10 },
            { label: '25', value: 25, selected: this.pageSize === 25 },
            { label: '50', value: 50, selected: this.pageSize === 50 },
            { label: '75', value: 75, selected: this.pageSize === 75 },
            { label: '100', value: 100, selected: this.pageSize === 100 }
        ];
    }

    get pageSizeOptionsBulk() {
        return [
            { label: '5', value: 5, selected: this.pageSizeBulk === 5 },
            { label: '10', value: 10, selected: this.pageSizeBulk === 10 },
            { label: '25', value: 25, selected: this.pageSizeBulk === 25 },
            { label: '50', value: 50, selected: this.pageSizeBulk === 50 },
            { label: '75', value: 75, selected: this.pageSizeBulk === 75 },
            { label: '100', value: 100, selected: this.pageSizeBulk === 100 }
        ];
    }

    get issuedPageSizeOptions() {
        return [
            { label: 'Auto', value: 'Auto', selected: !this.isPageSizeIssuedManuallySet },
            { label: '5', value: 5, selected: this.isPageSizeIssuedManuallySet && this.issuedPageSize === 5 },
            { label: '10', value: 10, selected: this.isPageSizeIssuedManuallySet && this.issuedPageSize === 10 },
            { label: '20', value: 20, selected: this.isPageSizeIssuedManuallySet && this.issuedPageSize === 20 },
            { label: '50', value: 50, selected: this.isPageSizeIssuedManuallySet && this.issuedPageSize === 50 }
        ];
    }

    get cancelledPageSizeOptions() {
        return [
            { label: 'Auto', value: 'Auto', selected: !this.isPageSizeCancelledManuallySet },
            { label: '5', value: 5, selected: this.isPageSizeCancelledManuallySet && this.cancelledPageSize === 5 },
            { label: '10', value: 10, selected: this.isPageSizeCancelledManuallySet && this.cancelledPageSize === 10 },
            { label: '20', value: 20, selected: this.isPageSizeCancelledManuallySet && this.cancelledPageSize === 20 },
            { label: '50', value: 50, selected: this.isPageSizeCancelledManuallySet && this.cancelledPageSize === 50 }
        ];
    }

    get pageSizeOptions3() {
        return [
            { label: '5', value: 5, selected: this.pageSize3 === 5 },
            { label: '10', value: 10, selected: this.pageSize3 === 10 },
            { label: '20', value: 20, selected: this.pageSize3 === 20 },
            { label: '50', value: 50, selected: this.pageSize3 === 50 }
        ];
    }
    paginationHelper3() {

        this.serviceGroupName = [];
        this.NdisServiceGroupName = true;

        if (!this.records3 || this.records3.length === 0) {
            this.totalRecords3 = 0;
            this.totalPages3 = 0;
            this.pageNumber3 = 1;
            this.addServicePaginationVisible= false;
            return;
        }

        this.totalRecords3 = this.records3.length;
        this.totalPages3 = Math.ceil(this.totalRecords3 / this.pageSize3);
        console.log('pageSize3:', this.pageSize3);
        console.log('totalRecords3:', this.totalRecords3);
        console.log(' this.totalPages3:', this.totalPages3);
       
        if (this.pageNumber3 <= 1) {
            this.pageNumber3 = 1;
        } else if (this.pageNumber3 >= this.totalPages3) {
            this.pageNumber3 = this.totalPages3;
        }
        console.log('pageNumber3:', this.pageNumber3);
        console.log('pageSize3:', this.pageSize3);
        console.log('totalRecords3:', this.totalRecords3);
    
     
        for (let i = (this.pageNumber3 - 1) * this.pageSize3; i < this.pageNumber3 * this.pageSize3; i++) {
            console.log('i =', i);
            if (i === this.totalRecords3) {
                break;
            }
            console.log('Pushing:', JSON.stringify(this.records3[i]));
            this.serviceGroupName.push(this.records3[i]);            
        } 
         
        // this.addServicePaginationVisible = this.totalPages3 > 0;
        this.addServicePaginationVisible = this.totalPages3 > 0;
        console.log('this.serviceGroupName length :', this.serviceGroupName.length);

        console.log('serviceGroupName (paginated) >>>',  JSON.stringify(this.serviceGroupName));

    }
    handleNoFunds(){
        this.showNoFundsModal=false;
        this.isAddNewService=true;
        this.serviceParticipant = null;
    }
    handleCreateFunds(){
        this.showCreateFundsFlag=true;
        this.isAddNewService = false;
        this.isFromManageInvoice=true;
        this.tilesflag = true;
        this.isModalRelate = false;
        this.generatedflag = false;
        this.pendingflag = false;
        this.totalvalueflag = false;
        this.cancelledflag = false;
        this.showNoFundsModal=false;
    }
    handleBackToManageInvoice(event) {
         const { fundTrackerId, cancelled, isEditFromManageInvoice } = event.detail;

        console.log( '⬅️ Returning to Manage Invoice' );
       // this.isAddNewService = true;
        this.isFromManageInvoice = false;
        this.tilesflag = false;
        this.isModalRelate = true;
        this.generatedflag = false;
        this.pendingflag = false;
        this.totalvalueflag = true;
        this.createServiceEntityFlag = false;
        this.showNoFundsModal = false;
        this.showCreateFundsFlag = false;
        this.createCompanyFlag = false;
       
        if (cancelled) {
            console.log('Cancel → return without refresh',  cancelled );
            console.log(' this.isAddNewService IN CANCEL ', this.isAddNewService );
            if (this.isEntityFromAddService) {
                this.isAddNewService = true;
                this.isEntityFromAddService = false;

                // Optional if required
                this.loadServiceTypesForParticipant(this.serviceParticipant);
            }
           // this.cancelledflag = true;
            return; // ⛔ do nothing else
        }
        if (this.isEntityFromAddService) {

             console.log(' this.isAddNewService  IN isEntityFromAddService', this.isAddNewService );

            this.isAddNewService = true;
            this.showNoFundsModal = false;
            this.isEntityFromAddService = false;
            this.loadServiceTypesForParticipant(this.serviceParticipant);
        }
        else if (isEditFromManageInvoice) {
            console.log(' this.isAddNewService  IN isEditFromManageInvoice', this.isAddNewService );
            console.log( 'calling refreshApex for this.wiredResult 111 ');
            this.refreshTimestamp = Date.now();
            setTimeout(() => {
                refreshApex(  this.wiredResult );
            }, 1000);
        } else {
             console.log( 'else block  ');
              console.log(' this.isAddNewService  IN else block  ', this.isAddNewService );
            //this.showCreateFundsFlag = false;
            this.isAddNewService = true;
            this.showNoFundsModal = false;
            if (this.isEntityFromAddService) {

               // this.isAddNewService = true;
                this.isEntityFromAddService = false;

                this.loadServiceTypesForParticipant(this.serviceParticipant);

            } else {

                // Existing flow (unchanged)
                this.loadServiceTypesForParticipant(this.serviceParticipant);
            }
        }
        // 🔹 SAVE FLOW
        console.log(
            'Save → refresh funds for FundTrackerId:',
            fundTrackerId
        );

        this.cancelledflag = false;
          console.log(' this.isAddNewService  AT the end ', this.isAddNewService );
            //this.showCreateFundsFlag = false;
       
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    get tableContainerClass() {
        return this.accountingServiceflag
            ? 'table-container issuedInvoiceTable accounting'
            : 'table-container issuedInvoiceTable no-accounting';
    }

    get ndisContainerClass() {
        return this.ndisflag
            ? 'table-container ndis-table-container with-ndis'
            : 'table-container ndis-table-container no-ndis';
    }

    get accountingStatusLabel() {
        return `${this.accountingService} Status`;
    }

    async enableEntityEdit(event) {
        try {
            event.preventDefault();

            const recordId = event.currentTarget.dataset.id;
            const storedFacilityId = localStorage.getItem("defaultFacilityId");

            console.log('Clicked row:', recordId);
            console.log('FacilityId:', storedFacilityId);

            if (!recordId) return;

            // 🔥 EXISTING LOGIC (unchanged)
            if(this.generatedflag === true){
                this.issuedPageList = this.issuedPageList.map(inv => {
                    return {
                        ...inv,
                        isEditingEntity: inv.Id === recordId
                    };
                });
            } else if(this.totalvalueflag === true){
                this.bulkServices = this.bulkServices.map(inv => {
                    return {
                        ...inv,
                        isEditingEntity: inv.Id === recordId
                    };
                });

            }

            // ✅ ONLY ADD THIS (no other changes)
            if (storedFacilityId) {
                if (this.accountingService === 'Tesseract System') {
                    await this.loadEntityProfiles();
                } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                    await this.loadXeroEntities();
                }
            }

        } catch (error) {
            console.error('enableEntityEdit Error:', error);
        }
    }

    loadXeroEntities() {
        console.log('this.orgId  in loadXeroEntities >>> ', this.orgId);

       return fetchEntityList()
        .then((result) => {
            console.log("✅ Xero Entities  :", JSON.stringify(result));

            // ✅ Check if result has data
           // if (result && result.length > 0) {
                this.entityOptions = (result || [])
                    .filter(profile => profile.Xero_Contact_Id__c) // ✅ Only valid Xero contacts
                    .map((profile) => ({
                        label: `${profile.First_Name__c || ""} ${profile.Last_Name__c || ""}`.trim(),
                        value: profile.Id
                }));
            
           // }

            console.log("🔹 Xero entityOptions (with Add option):", JSON.stringify(this.entityOptions));
        })
        .catch((error) => {
            console.error("❌ Error fetching Entity Profiles:", error);
            this.error = error;
            this.entityOptions = []; 
        });
    }

    loadEntityProfiles() {
        console.log('this.faclist >>> loadEntityProfiles', this.faclist);
    
        return fetchEntity({ facilityId: this.faclist })
            .then((result) => {
                console.log("✅ Entity Profiles:", JSON.stringify(result));
                console.log('result length : ',result.length);
    
                // 1️⃣ CASE: Entities exist → use first entity's company
                if (result && result.length > 0) {
                    this.companyname = result[0].Company__r?.Company_Name__c || '';
                    this.companyId = result[0].Company__c || '';
    
                    console.log('this.companyname >>>', this.companyname);
                    console.log('this.companyId >>>', this.companyId);
                } 
                
                // 2️⃣ CASE: No entities → fetch company directly
                else {
                    console.log('No entities → checking company directly from facility');
    
                    // Clear existing values
                    this.companyname = '';
                    this.companyId = '';
    
                    // Combined logic: fetch company if entity list is empty
                    return fetchCompanyByFacility({ facilityId: this.faclist })
                        .then((company) => {
                            if (company) {
                                this.companyId = company.Id;
                                this.companyname = company.Company_Name__c;
    
                                console.log(
                                    'Fallback company found →',
                                    this.companyId,
                                    this.companyname
                                );
                            } else {
                                console.log(' No company found for this facility');
                            }
                            this.entityOptions = [];
                            console.log("🔹 entityOptions:", JSON.stringify(this.entityOptions));
                            console.log('entityOptions length : ', this.entityOptions.length);
                        })
                        .catch((error) => {
                            console.error('Error in fallback company fetch:', error);
                        });
                }
    
                // 3️⃣ Prepare dropdown entity list (unchanged)
                this.entityOptions = (result || []).map((profile) => ({
                    label: `${profile.First_Name__c || ""} ${profile.Last_Name__c || ""}`.trim() 
                            || profile.Name__c,
                    value: profile.Id
                }));
    
                console.log("🔹 entityOptions:", JSON.stringify(this.entityOptions));
                  console.log('entityOptions length : ',this.entityOptions.length);

            })
            .catch((error) => {
                console.error("❌ Error fetching Entity Profiles:", error);
                this.error = error;
            });
    }

     handleEntityChange(event) {
        const recordId = event.currentTarget.dataset.id;
        const value = event.detail.value;

        console.log('Record Id:', recordId);
        console.log('Selected (Draft):', value);
        console.log("🔹 issuedPageList:", JSON.stringify(this.issuedPageList));

        
        if (this.generatedflag === true) {
            // ✅ store as draft (DO NOT update actual field)
            this.issuedPageList = this.issuedPageList.map(inv => {
                console.log('🔹 Current inv.Id =>', inv.Id);
                console.log('🔹 Current invoiceEntityName =>', inv.invoiceEntityName);
                console.log('🔹 RecordId to Match =>', recordId);

                if (inv.Id === recordId) {
                    console.log('✅ MATCH FOUND');
                    console.log('✅ Returning Updated Object =>', JSON.parse(JSON.stringify({
                        ...inv,
                        draftEntityName: value
                        //invoiceEntityName: value
                    })));
                    return {
                        ...inv,
                        draftEntityName: value   // 🔥 TEMP VALUE
                        //invoiceEntityName:value
                    };
                }
                console.log(
                    '➡️ Returning Original inv =>',
                    JSON.parse(JSON.stringify(inv))
                );
                return inv;
            });
        } else if(this.totalvalueflag === true){
             this.bulkServices = this.bulkServices.map(inv => {
                console.log('🔹 Current inv.Id =>', inv.Id);
                console.log('🔹 Current invoiceEntityName =>', inv.invoiceEntityName);
                console.log('🔹 RecordId to Match =>', recordId);

                if (inv.Id === recordId) {
                    console.log('✅ MATCH FOUND');
                    console.log('✅ Returning Updated Object =>', JSON.parse(JSON.stringify({
                        ...inv,
                        draftEntityName: value
                        //invoiceEntityName: value
                    })));
                    return {
                        ...inv,
                        draftEntityName: value   // 🔥 TEMP VALUE
                        //invoiceEntityName:value
                    };
                }
                console.log(
                    '➡️ Returning Original inv =>',
                    JSON.parse(JSON.stringify(inv))
                );
                return inv;
            });
        }
    }

    saveentityRow(event) {
        const recordId = event.currentTarget.dataset.id;

        let currentList = [];

        if (this.generatedflag === true) {
            currentList = this.issuedPageList;

            this.issuedPageList = this.issuedPageList.map(inv => {
                return {
                    ...inv,
                    isEditingEntity: inv.Id === recordId
                };
            });
         console.log("🔹 issuedPageList 11:", JSON.stringify(this.issuedPageList));

        } else if (this.totalvalueflag === true) {
            currentList = this.bulkServices;

            this.bulkServices = this.bulkServices.map(inv => {
                return {
                    ...inv,
                    isEditingEntity: inv.Id === recordId
                };
            });
        }
         console.log("🔹 bulkServices:", JSON.stringify(this.bulkServices));

        // ✅ NOW safely find row
        const row = currentList.find(inv => inv.Id === recordId);

        if (!row) {
            console.warn('⚠️ Row not found for Id:', recordId);
            return;
        }

        console.log('✅ Selected Row:',   JSON.parse(JSON.stringify(row)));

        if (!row) return;

        // ✅ Fallback logic
        const finalValue = row.draftEntityName 
            ? row.draftEntityName 
            : row.invoiceEntityName;

         console.log('📌 draftEntityName =>', row.draftEntityName);
        console.log('📌 invoiceEntityName =>', row.invoiceEntityName);
        console.log('📌 Final Value =>', finalValue);
        const finalValue1 = finalValue;

        // 🔥 find label
        const selectedOption = this.entityOptions.find(
            opt => opt.value === finalValue
        );

        const selectedLabel = selectedOption ? selectedOption.label : finalValue;

        console.log('Saving...');
        console.log('RecordId:', recordId);
        console.log('Value:', finalValue);
        console.log('Label:', selectedLabel);
        console.log('Accounting Service:', this.accountingService);

        // ✅ UPDATE UI
        if (this.generatedflag === true) {
            this.issuedPageList = this.issuedPageList.map(inv => {
                if (inv.Id === recordId) {
                    return {
                        ...inv,
                        invoiceEntityName: selectedLabel,
                        draftEntityName: null,
                        isEditingEntity: false
                    };
                }
                return inv;
            });

        } else if (this.totalvalueflag === true) {
            this.bulkServices = this.bulkServices.map(inv => {
                if (inv.Id === recordId) {
                    return {
                        ...inv,
                        invoiceEntityName: selectedLabel,
                        draftEntityName: null,
                        isEditingEntity: false
                    };
                }
                return inv;
            });
        }

        // ✅ SEND TO APEX
        updateEntityApex({
            recordId: recordId,
            entityValue: finalValue1,
            accountingService: this.accountingService
        })
        .then(result => {
            console.log('✅ Apex Success:', result);
            
             setTimeout(() => {
                //this.refreshTimestamp = Date.now();
                this.refreshTimestamp1 = Date.now();
                refreshApex(this.wiredBulkServicesResult);
                refreshApex(this.wiredResult);
            }, 1000); 
        })
        .catch(error => {
            console.error('❌ Apex Error:', error);
        });
    }
       cancelEntityRow(event) {
        const recordId = event.currentTarget.dataset.id;
        if (this.generatedflag === true) {

            this.issuedPageList = this.issuedPageList.map(inv => {
                if (inv.Id === recordId) {
                    return {
                        ...inv,
                        draftEntityName: null,
                        invoiceEntityName: 'N/A',
                        isEditingEntity: false
                    };
                }
                return inv;
            });

        } else if (this.totalvalueflag === true) {

            this.bulkServices = this.bulkServices.map(inv => {
                if (inv.Id === recordId) {
                    return {
                        ...inv,
                        draftEntityName: null,
                        invoiceEntityName: 'N/A',
                        isEditingEntity: false
                    };
                }
                return inv;
            });
        }
        updateEntityApex({
            recordId: recordId,
            entityValue: null,
            accountingService: this.accountingService
        })
        .then(() => {

            console.log('Entity cleared.');
             //this.refreshTimestamp = Date.now();
            this.refreshTimestamp1 = Date.now();
            refreshApex(this.wiredBulkServicesResult);
            refreshApex(this.wiredResult);

        })
        .catch(error => {
            console.error(error);
        });
    }
    handleCloseGenerateInvoicePopup() {
        this.showGenerateInvoicePopup = false;
        this.isInvoiceflag = true;
        this.showProgressBar = false;
        this.progressValue = 0;
       // this.disableBool = true;
    }
    handleEntitySelection(event) {
        const entityId = event.target.dataset.entityid;
        const checked = event.target.checked;
        this.groupedEntities = this.groupedEntities.map(entity => {
            if (entity.entityId === entityId) {
                entity.checked = checked;
                entity.allSelected = checked;
                entity.services = entity.services.map(service => ({
                    ...service,
                    checked
                }));
            }
            return {
                ...entity
            };
        });
        console.log('Entity Selection:', JSON.stringify(this.groupedEntities) );
    }

    handleEntityServiceSelectAll(event) {
        const entityId = event.target.dataset.entityid;
        const checked = event.target.checked;
        this.groupedEntities = this.groupedEntities.map(entity => {
            if (entity.entityId === entityId) {
                entity.checked = checked;
                entity.allSelected = checked;
                entity.services = entity.services.map(service => ({
                    ...service,
                    checked
                }));
            }
            return {
                ...entity
            };
        });
        console.log('Entity Service Select All:', JSON.stringify(this.groupedEntities) );
    }

    handleServiceSelection(event) {
        const entityId = event.target.dataset.entityid;
        const serviceId = event.target.dataset.serviceid;
        const checked = event.target.checked;

        this.groupedEntities = this.groupedEntities.map(entity => {
            if (entity.entityId === entityId) {
                entity.services = entity.services.map(service => {
                    if (service.Id === serviceId) {
                        return {
                            ...service,
                            checked
                        };
                    }
                    return service;
                });
                // Header/Entity checkbox becomes checked
                //  if any service is checked
                entity.checked = entity.services.some(
                    service => service.checked
                );
                entity.allSelected = entity.services.every(
                    service => service.checked
                );
            }
            return {
                ...entity
            };
        });
        console.log('Service Selection:',JSON.stringify(this.groupedEntities));
    }
    @track currentServiceId;
    @track hideCompanyToast=false;
    // async enableServiceEntityEdit(event) {
    //     try {
    //         event.preventDefault();
    //         const recordId = event.currentTarget.dataset.id;
    //         this.currentServiceId = recordId;
    //         if (!recordId) return;

    //         let row = this.accList.find(acc => acc.Id === recordId);

    //         console.log('Before checkCompanyExist', JSON.parse(JSON.stringify(row)));

    //         // ---------------------------------------------------
    //         // If details are not available, populate them first
    //         // ---------------------------------------------------

    //         if (
    //             !row.matchedFacilityId ||
    //             !row.participantId ||
    //             !row.companyEntityId
    //         ) {

    //             // Temporarily mark row as selected
    //             this.accList = this.accList.map(acc => ({
    //                 ...acc,
    //                 isChecked: acc.Id === recordId
    //             }));

    //             this.selectedRecordMap.clear();

    //             this.selectedRecordMap.set(recordId, {
    //                 clientId: row.Client__r.Id,
    //                 status: row.Status__c,
    //                 bill: row.Bill_Participant__c,
    //                 fundsTrackerId: row.Funds_Tracker__c
    //             });
    //             this.hideCompanyToast = true;
    //             await this.checkCompanyExist();
    //             this.hideCompanyToast = false;
    //             // fetch updated row
    //             row = this.accList.find(acc => acc.Id === recordId);

    //             console.log('After checkCompanyExist', JSON.parse(JSON.stringify(row)));
    //         }

    //         console.log('Facility Id:', row.matchedFacilityId);
    //         console.log('Fund Tracker Id:', row.fundsTrackerId);
    //         console.log('participantId:', row.participantId);
    //         console.log('Company Entity Id:', row.companyEntityId);
    //         console.log('Service Entity Id:', row.entityProfileId);
            
    //         const storedFacilityId = localStorage.getItem("defaultFacilityId");
    //         console.log('Clicked row in enableServiceEntityEdit :', recordId);
    //         console.log('FacilityId in enableServiceEntityEdit:', storedFacilityId);
    //         //if (!recordId) return;

    //         // if (this.pendingflag || this.totalvalueflag) {
    //         //     this.accList  = this.accList.map(acc => {
    //         //         return {
    //         //             ...acc,
    //         //             isEditingServiceEntity: acc.Id === recordId
    //         //         };
    //         //     });
    //         // } 
    //         // ✅ ONLY ADD THIS (no other changes)
    //         if (storedFacilityId) {
    //             if (this.accountingService === 'Tesseract System') {
    //                 await this.loadEntityProfiles();
    //             } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
    //                 await this.loadXeroEntities();
    //             }
    //         }
    //         //setTimeout(() => {
    //             const hasEntityOptions =
    //                 this.entityOptions &&
    //                 this.entityOptions.length > 0;
    //             if (this.pendingflag || this.totalvalueflag) {
    //                 this.accList = this.accList.map(acc => {
    //                     if (acc.Id !== recordId) {
    //                         return {
    //                             ...acc,
    //                             isEditingServiceEntity: false
    //                         };
    //                     }
    //                     return {
    //                         ...acc,
    //                         isEditingServiceEntity: hasEntityOptions,
    //                         showCreateCompanyIcon: !hasEntityOptions
    //                     };
    //                 });
    //             }
    //             // if (!hasEntityOptions) {

    //             //     this.dispatchEvent(
    //             //         new ShowToastEvent({
    //             //             title: 'Entity details are missing.',
    //             //             message: 'Please use the option shown in the Status column to create the entity.',
    //             //             variant: 'warning'
    //             //         })
    //             //     );
    //             //     this.resetSelectionState();
    //             //     return;
    //             // }
    //             if (!hasEntityOptions) {

    //                 this.dispatchEvent(
    //                     new ShowToastEvent({
    //                         title: this.isRosterCoordinator
    //                             ? 'Action Required'
    //                             : 'Entity details are missing.',
    //                         message: this.isRosterCoordinator
    //                             ? 'Please contact Roster Manager or the Org Admin.'
    //                             : 'Please use the option shown in the Status column to create the entity.',
    //                         variant: 'warning'
    //                     })
    //                 );

    //                 this.resetSelectionState();
    //                 return;
    //             }
    //             // if(hasEntityOptions &&  !row.entityProfileId) {
    //             //      this.dispatchEvent(
    //             //         new ShowToastEvent({
    //             //             title: 'Warning',
    //             //             message: 'Entity details are missing.',
    //             //             variant: 'warning'
    //             //         })
    //             //     );
    //             // }
    //             if (hasEntityOptions && !row.entityProfileId) {
    //                 this.dispatchEvent(
    //                     new ShowToastEvent({
    //                         title: this.isRosterCoordinator
    //                             ? 'Action Required'
    //                             : 'Warning',
    //                         message: this.isRosterCoordinator
    //                             ? 'Please contact Roster Manager or the Org Admin.'
    //                             : 'Entity details are missing.',
    //                         variant: 'warning'
    //                     })
    //                 );
    //             }
    //            this.resetSelectionState();
    //        // }, 250);
    //     } catch (error) {
    //         console.error('enableServiceEntityEdit  Error:', error);
    //         this.resetSelectionState();
    //     }
    // }
    resetSelectionState() {
        this.accList = this.accList.map(acc => ({
            ...acc,
            isChecked: false
        }));

        this.selectedRecordMap.clear();
        this.partcipantServicesMap.clear();
        this.checkStatus = '';
        this.isAllSelected = false;
        this.disableBool = true;
    }
    @track entitySavingId;
    // async  handleServiceEntityChange(event) {
    //     const recordId = event.currentTarget.dataset.id;
    //     const value = event.detail.value;

    //     console.log('Record Id:', recordId);
    //     console.log('Selected (Draft):', value);
    //    // console.log(" acclist:", JSON.stringify(this.accList));
    //     console.log('Accounting Service:', this.accountingService);
    //     if (!recordId) {
    //         console.warn('No record Id found.');
    //         return;
    //     }

    //     if (!value) {
    //         console.warn('No entity selected.');
    //         return;
    //     }
    //     //let currentList = [];

    //     // if (this.pendingflag || this.totalvalueflag) {
    //     //     currentList = this.accList;
    //     // } else {
    //     //     currentList = this.accList;
    //     // }
    //     // const currentList = this.accList || [];
    //     // const row = currentList.find(acc => acc.Id === recordId);

    //     // if (!row) {
    //     //     console.warn('Row not found:', recordId);
    //     //     return;
    //     // }
    //     // console.log(" row:", JSON.stringify(row));
    //     // const selectedOption = this.entityOptions.find(
    //     //     opt => opt.value === value
    //     // );

    //     // const selectedLabel = selectedOption
    //     //     ? selectedOption.label
    //     //     : '';

    //     // console.log('Selected Entity Label:', selectedLabel);
    //     // console.log('Fund Tracker:', row.Funds_Tracker__c);
    //     // console.log('Service Type:', row.Service_Type__c);
    //     // this.entitySavingId = recordId;
    //     // SHOW SPINNER
    //    // this.showProgressBar = true;
    //     this.accList = this.accList.map(acc => {
    //         if (acc.Id === recordId) {
    //             return {
    //                 ...acc,
    //                 entityProfileId: value,
    //                 isEntityChanged: true,
    //                 isEntitySaving: false
    //             };
    //         }

    //         return acc;
    //     });

    //     // try {
    //     //      await updateServiceEntity({
    //     //         serviceId: row.Id,
    //     //         entityId: value,
    //     //         accountingService: this.accountingService
    //     //     });

    //     //     console.log(' Service Entity updated successfully');
        
    //     // // if (this.pendingflag || this.totalvalueflag) {
    //     // //     // ✅ store as draft (DO NOT update actual field)
    //     // //     this.accList = this.accList.map(acc => {
    //     // //         console.log('🔹 Current acc.Id =>', acc.Id);
    //     // //         console.log('🔹 Current serviceEntityId =>', acc.serviceEntityId);
    //     // //         console.log('🔹 RecordId to Match =>', recordId);

    //     // //         if (acc.Id === recordId) {
    //     // //             console.log('✅ MATCH FOUND');
    //     // //             console.log('✅ Returning Updated Object =>', JSON.parse(JSON.stringify({
    //     // //                 ...acc,
    //     // //                 draftServiceEntity: value
    //     // //                 //invoiceEntityName: value
    //     // //             })));
    //     // //             return {
    //     // //                 ...acc,
    //     // //                 draftServiceEntity: value   // 🔥 TEMP VALUE
    //     // //                 //invoiceEntityName:value
    //     // //             };
    //     // //         }
    //     // //         console.log(
    //     // //             '➡️ Returning Original acc =>',
    //     // //             JSON.parse(JSON.stringify(acc))
    //     // //         );
    //     // //         return acc;
    //     // //     });
    //     // // } 
    //     // this.accList = this.accList.map(acc => {
    //     //         if (acc.Id === recordId) {
    //     //             return {
    //     //                 ...acc,
    //     //                 entityProfileId: value,
    //     //                 serviceEntityName: selectedLabel,
    //     //                 isEntitySaving: true
    //     //             };
    //     //         }
    //     //         return acc;
    //     //     });

    //     //     this.refreshTimestamp = Date.now();
    //     //     // Refresh wired data if available
    //     //     if (this.wiredResult) {
    //     //         await refreshApex(this.wiredResult);
    //     //     }
    //     //     console.log(' UI updated successfully');
    //     // } catch (error) {
    //     //     console.error(' updateServiceEntity Error:', error );
    //     //     this.showToast(
    //     //         'Error',
    //     //         error?.body?.message ||
    //     //         'Failed to update Service Entity.',
    //     //         'error'
    //     //     );
    //     // } finally {
    //     //     //this.showProgressBar = false;
    //     //     this.entitySavingId = null;
    //     //     this.accList = (this.accList || []).map(acc => {

    //     //         if (acc.Id === recordId) {
    //     //             return {
    //     //                 ...acc,
    //     //                 isEntitySaving: false
    //     //             };
    //     //         }

    //     //         return acc;
    //     //     });
    //     //     console.log( ' handleServiceEntityChange END ' );
    //     // }
    // }
    async  handleServiceEntityChange(event) {
        const recordId = event.currentTarget.dataset.id;
        const value = event.detail.value;

        console.log('Record Id:', recordId);
        console.log('Selected (Draft):', value);
       // console.log(" acclist:", JSON.stringify(this.accList));
        console.log('Accounting Service:', this.accountingService);
        if (!recordId) {
            console.warn('No record Id found.');
            return;
        }

        if (!value) {
            console.warn('No entity selected.');
            return;
        }
        //let currentList = [];

        // if (this.pendingflag || this.totalvalueflag) {
        //     currentList = this.accList;
        // } else {
        //     currentList = this.accList;
        // }
         const currentList = this.accList || [];
         const row = currentList.find(acc => acc.Id === recordId);

        if (!row) {
            console.warn('Row not found:', recordId);
            return;
        }
        console.log(" row:", JSON.stringify(row));
        const selectedOption = this.entityOptions.find(
            opt => opt.value === value
        );

        const selectedLabel = selectedOption
            ? selectedOption.label
            : '';

        console.log('Selected Entity Label:', selectedLabel);
        console.log('Fund Tracker:', row.Funds_Tracker__c);
        console.log('Service Type:', row.Service_Type__c);
        // this.entitySavingId = recordId;
        // SHOW SPINNER
       // this.showProgressBar = true;
        this.accList = this.accList.map(acc => {
            if (acc.Id === recordId) {
                return {
                    ...acc,
                    entityProfileId: value,
                    //isEntityChanged: true,
                    isEntitySaving: false
                };
            }

            return acc;
        });

        try {
             await updateServiceEntity({
                serviceId: row.Id,
                entityId: value,
                accountingService: this.accountingService
            });

            console.log(' Service Entity updated successfully');
        
        // if (this.pendingflag || this.totalvalueflag) {
        //     // ✅ store as draft (DO NOT update actual field)
        //     this.accList = this.accList.map(acc => {
        //         console.log('🔹 Current acc.Id =>', acc.Id);
        //         console.log('🔹 Current serviceEntityId =>', acc.serviceEntityId);
        //         console.log('🔹 RecordId to Match =>', recordId);

        //         if (acc.Id === recordId) {
        //             console.log('✅ MATCH FOUND');
        //             console.log('✅ Returning Updated Object =>', JSON.parse(JSON.stringify({
        //                 ...acc,
        //                 draftServiceEntity: value
        //                 //invoiceEntityName: value
        //             })));
        //             return {
        //                 ...acc,
        //                 draftServiceEntity: value   // 🔥 TEMP VALUE
        //                 //invoiceEntityName:value
        //             };
        //         }
        //         console.log(
        //             '➡️ Returning Original acc =>',
        //             JSON.parse(JSON.stringify(acc))
        //         );
        //         return acc;
        //     });
        // } 
        setTimeout(() => {
            this.accList = this.accList.map(acc => {
                    if (acc.Id === recordId) {
                        return {
                            ...acc,
                            entityProfileId: value,
                            serviceEntityName: selectedLabel,
                            isEntitySaving: true
                        };
                    }
                    return acc;
                });

                this.refreshTimestamp = Date.now();
                // Refresh wired data if available
                if (this.wiredResult) {
                 refreshApex(this.wiredResult);
                }
            }, 500); 
            console.log(' UI updated successfully');
        } catch (error) {
            console.error(' updateServiceEntity Error:', error );
            this.showToast(
                'Error',
                error?.body?.message ||
                'Failed to update Service Entity.',
                'error'
            );
        } finally {
            //this.showProgressBar = false;
            this.entitySavingId = null;
            this.accList = (this.accList || []).map(acc => {

                if (acc.Id === recordId) {
                    return {
                        ...acc,
                        isEntitySaving: false
                    };
                }

                return acc;
            });
            console.log( ' handleServiceEntityChange END ' );
        }
    }
    // saveServiceEntityRow(event) {
    //     console.log('========== saveServiceEntityRow START ==========');
    //     const recordId = event.currentTarget.dataset.id;
    //     console.log('Clicked Record Id:', recordId);

    //     let currentList = [];
    //     if (this.pendingflag || this.totalvalueflag) {
    //         currentList = this.accList;
    //     }
    //     console.log('Current List Size:', currentList.length);
    //     const row = currentList.find(acc => acc.Id === recordId);
    //     if (!row) {
    //         console.warn('Row not found:', recordId);
    //         return;
    //     }
    //     const finalValue = row.draftServiceEntity
    //         ? row.draftServiceEntity
    //         : row.serviceEntityId;
    //     console.log('Final Entity Id:', finalValue);

    //     const selectedOption = this.entityOptions.find(
    //         opt => opt.value === finalValue
    //     );
    //     const selectedLabel = selectedOption
    //         ? selectedOption.label
    //         : '';
    //     console.log('Selected Entity Label:', selectedLabel);
    //     console.log('Saving Service Entity');
    //     console.log('Fund Tracker:', row.Funds_Tracker__c);
    //     console.log('Service Type:', row.Service_Type__c);
    //     console.log('Accounting Service:', this.accountingService);

    //     // updateServiceEntity({
    //     //     fundTrackerId: row.Funds_Tracker__c,
    //     //     supportCatalogueId: row.Service_Type__c,
    //     //     entityId: finalValue,
    //     //     accountingService: this.accountingService
    //     // })
    //     updateServiceEntity({
    //         serviceId: row.Id,
    //         entityId: finalValue,
    //         accountingService: this.accountingService
    //     })
    //     .then(()  => {
    //         // console.log('Raw Apex Result:', result);
    //         // console.log('JSON:', JSON.stringify(result));
    //         // console.log('Type:', typeof result);

    //         // const junctionId = result;
    //         // console.log('Returned Junction Id:', junctionId);
    //         // if (!junctionId) {

    //         //     this.accList = this.accList.map(acc => {
    //         //         if (acc.Id === recordId) {
    //         //             return {
    //         //                 ...acc,
    //         //                 serviceEntityId: null,
    //         //                 serviceEntityName: 'N/A',
    //         //                 draftServiceEntity: null,
    //         //                 isEditingServiceEntity: false
    //         //             };
    //         //         }
    //         //         return acc;
    //         //     });

    //         //     // this.showToast(
    //         //     //     'Error',
    //         //     //     'No matching Service Entity mapping found.',
    //         //     //     'error'
    //         //     // );

    //         //     return;
    //         // }
    //         this.accList = this.accList.map(acc => {
    //             if (acc.Id === recordId) {
    //                 return {
    //                     ...acc,
    //                     serviceEntityId: finalValue,
    //                     serviceEntityName: selectedLabel,
    //                     draftServiceEntity: null,
    //                     isEditingServiceEntity: false
    //                 };
    //             }
    //             return acc;
    //         });
    //         console.log('Service Entity Updated');
    //         this.refreshTimestamp = Date.now();
    //         refreshApex(this.wiredResult);
    //         console.log('========== saveServiceEntityRow END  ==========');

    //     })
    //     .catch(error => {
    //         console.error('updateServiceEntity Error', error);
    //          this.accList = this.accList.map(acc => {
    //             if (acc.Id === recordId) {
    //                 return {
    //                     ...acc,
    //                     draftServiceEntity: null,
    //                     isEditingServiceEntity: false
    //                 };
    //             }
    //             return acc;
    //         });
    //         console.log('========== saveServiceEntityRow FAILED ==========');
    //     });
    // }
    // saveServiceEntityRow(event) {     //NEW WORKING METHOD WITH SPINNER
    //     console.log('========== saveServiceEntityRow START ==========');
    //     const recordId = event.currentTarget.dataset.id;
    //     console.log('Clicked Record Id:', recordId);

    //     // let currentList = [];
        
    //     // if (this.pendingflag || this.totalvalueflag) {
    //     //     currentList = this.accList;
    //     // }
    //     const currentList = this.accList || [];
    //     console.log('Current List Size:', currentList.length);
    //     const row = currentList.find(acc => acc.Id === recordId);
    //     if (!row) {
    //         console.warn('Row not found:', recordId);
    //         return;
    //     }
    //     // const finalValue = row.draftServiceEntity
    //     //     ? row.draftServiceEntity
    //     //     : row.serviceEntityId;
    //     const finalValue = row.entityProfileId;
    //     console.log('Final Entity Id:', finalValue);

    //     const selectedOption = this.entityOptions.find(
    //         opt => opt.value === finalValue
    //     );
    //     const selectedLabel = selectedOption
    //         ? selectedOption.label
    //         : '';
    //     console.log('Selected Entity Label:', selectedLabel);
    //     console.log('Saving Service Entity');
    //     console.log('Fund Tracker:', row.Funds_Tracker__c);
    //     console.log('Service Type:', row.Service_Type__c);
    //     console.log('Accounting Service:', this.accountingService);

    //     // updateServiceEntity({
    //     //     fundTrackerId: row.Funds_Tracker__c,
    //     //     supportCatalogueId: row.Service_Type__c,
    //     //     entityId: finalValue,
    //     //     accountingService: this.accountingService
    //     // })
    //     this.accList = this.accList.map(acc => {
    //         if (acc.Id === recordId) {
    //             return {
    //                 ...acc,
    //                 isEntityChanged: true,
    //                 isEntitySaving: true
    //             };
    //         }
    //         return acc;
    //     });
    //     updateServiceEntity({
    //         serviceId: row.Id,
    //         entityId: finalValue,
    //         accountingService: this.accountingService
    //     })
    //     .then(()  => {
    //         // console.log('Raw Apex Result:', result);
    //         // console.log('JSON:', JSON.stringify(result));
    //         // console.log('Type:', typeof result);

    //         // const junctionId = result;
    //         // console.log('Returned Junction Id:', junctionId);
    //         // if (!junctionId) {

    //         //     this.accList = this.accList.map(acc => {
    //         //         if (acc.Id === recordId) {
    //         //             return {
    //         //                 ...acc,
    //         //                 serviceEntityId: null,
    //         //                 serviceEntityName: 'N/A',
    //         //                 draftServiceEntity: null,
    //         //                 isEditingServiceEntity: false
    //         //             };
    //         //         }
    //         //         return acc;
    //         //     });

    //         //     // this.showToast(
    //         //     //     'Error',
    //         //     //     'No matching Service Entity mapping found.',
    //         //     //     'error'
    //         //     // );

    //         //     return;
    //         // }
    //         setTimeout(() => {
    //             this.accList = this.accList.map(acc => {
    //                 if (acc.Id === recordId) {
    //                     return {
    //                         ...acc,
    //                         // serviceEntityId: finalValue,
    //                         // serviceEntityName: selectedLabel,
    //                         // draftServiceEntity: null,
    //                         // isEditingServiceEntity: false
    //                         entityProfileId: finalValue,
    //                         serviceEntityName: selectedLabel,
    //                         isEntityChanged: false,
    //                         isEntitySaving: false
    //                     };
    //                 }
    //                 return acc;
    //             });
    //              //this.showToast('Success', 'Entity updated successfully', 'success'); 
    //             console.log('Service Entity Updated');
    //             this.refreshTimestamp = Date.now();
    //             refreshApex(this.wiredResult);
    //         }, 500);  
            
    //         console.log('========== saveServiceEntityRow END  ==========');

    //     })
    //     .catch(error => {
    //         console.error('updateServiceEntity Error', error);
    //          this.accList = this.accList.map(acc => {
    //             if (acc.Id === recordId) {
    //                 return {
    //                     ...acc,
    //                     // draftServiceEntity: null,
    //                     // isEditingServiceEntity: false
    //                     isEntityChanged: true,
    //                     isEntitySaving: false
    //                 };
    //             }
    //             return acc;
    //         });
    //         console.log('========== saveServiceEntityRow FAILED ==========');
    //     });
    // }
    enableStatusEdit(event) {

        const rowId = event.currentTarget.dataset.id;
        console.log('statusOptions11', JSON.stringify(this.statusOptions));
        console.log('length11', this.statusOptions.length);
        if(this.generatedflag === true){
            this.issuedPageList = this.issuedPageList.map(inv => {
                return {
                    ...inv,
                    isEditingStatus: inv.Id === rowId
                };
            });
        } else if(this.totalvalueflag === true){
            this.bulkServices = this.bulkServices.map(inv => {
                return {
                    ...inv,
                    isEditingStatus: inv.Id === rowId
                };
            });

        }
        console.log('statusOptions', JSON.stringify(this.statusOptions));
        console.log('length', this.statusOptions.length);
    }
    handleStatusChange(event) {

        const rowId = event.target.dataset.id;
        const value = event.detail.value;

        if (this.generatedflag === true) {

            this.issuedPageList = this.issuedPageList.map(inv => {

                if (inv.Id === rowId) {
                    return {
                        ...inv,
                        Status__c: value
                    };
                }

                return inv;
            });

        } else if (this.totalvalueflag === true) {

            this.bulkServices = this.bulkServices.map(inv => {

                if (inv.Id === rowId) {
                    return {
                        ...inv,
                        Status__c: value
                    };
                }

                return inv;
            });
        }
    }
    async saveStatusRow(event) {
            
        const rowId = event.currentTarget.dataset.id;
        let currentList = [];
        if (this.generatedflag === true) {
            currentList = this.issuedPageList;

            this.issuedPageList = this.issuedPageList.map(inv => {
                return {
                    ...inv,
                    isEditingStatus: inv.Id === rowId
                };
            });
         console.log("🔹 issuedPageList 11:", JSON.stringify(this.issuedPageList));

        } else if (this.totalvalueflag === true) {
            currentList = this.bulkServices;

            this.bulkServices = this.bulkServices.map(inv => {
                return {
                    ...inv,
                    isEditingStatus: inv.Id === rowId
                };
            });
        }
         console.log("🔹 bulkServices:", JSON.stringify(this.bulkServices));

        const row = currentList.find(inv => inv.Id === rowId);

        if (!row) {
            console.warn('⚠️ Row not found for Id:', rowId);
            return;
        }

        console.log('✅ Selected Row:',   JSON.parse(JSON.stringify(row)));

        if (!row) return;

        try {

            await updateInvoiceStatus({
                invoiceId: rowId,
                status: row.Status__c,
                accountingService: this.accountingService
            });

           
            if (this.generatedflag === true) {
                this.issuedPageList = this.issuedPageList.map(inv => {
                    if (inv.Id === rowId) {
                        return {
                            ...inv,
                           isEditingStatus: false
                        };
                    }
                    return inv;
                });

            } else if (this.totalvalueflag === true) {
                this.bulkServices = this.bulkServices.map(inv => {
                    if (inv.Id === rowId) {
                        return {
                            ...inv,
                            isEditingStatus: false
                        };
                    }
                    return inv;
                });
            }
            
               this.refreshTimestamp1 = Date.now();
            setTimeout(() => {
           
            refreshApex(this.wiredBulkServicesResult);
        }, 1000); 
            

        } catch (error) {
            console.error(error);
        }
    }
    //manendra added for sorting
    handleSort(event) { 
    console.log('Table:', event.currentTarget.dataset.table);
    console.log('Field:', event.currentTarget.dataset.field);
        const table = event.currentTarget.dataset.table;
        const field = event.currentTarget.dataset.field;

        if (!table || !field) return;

        let state = this.tableSortState[table];

        if (state.field === field) {
            state.direction = state.direction === 'asc' ? 'desc' : 'asc';
        } else {
            state.field = field;
            state.direction = 'asc';
        }

        Object.keys(state.icons).forEach(key => {
            state.icons[key] = '';
        });

        state.icons[field] =
            state.direction === 'asc'
                ? 'arrow_upward'
                : 'arrow_downward';

        // Refresh tracked object
        this.tableSortState = {
            ...this.tableSortState
        };
        // Reset page based on table
        switch (table) {

            case 'pendingServices':
                console.log('Inside services case');
                this.pageNumber = 1;
                this.paginationHelper();
                break;

            case 'totalInvoices':
                this.pageNumberBulk = 1;
                this.paginationHelperBulk();
                break;

            case 'issuedInvoices':
                this.issuedPageNumber = 1;
                this.updateIssuedPagination();
                break;

            case 'cancelledInvoices':
                this.cancelledPageNumber = 1;
                this.updateCancelledPagination();
                break;
        }
    }
    sortData(data, sortField, sortDirection) {
        if (!sortField) {
            return data;
        }
        return [...data].sort((a, b) => {
            let valueA = a[sortField];
            let valueB = b[sortField];
            // Empty values always last
            const emptyA =
                valueA === null ||
                valueA === undefined ||
                valueA === '' ||
                valueA === 'N/A';
            const emptyB =
                valueB === null ||
                valueB === undefined ||
                valueB === '' ||
                valueB === 'N/A';
            if (emptyA && emptyB) return 0;
            if (emptyA) return 1;
            if (emptyB) return -1;
            // Service Date (dd/MM/yyyy)
            if (sortField === 'ServiceDate') {
                const [d1, m1, y1] = String(valueA).split('/');
                const [d2, m2, y2] = String(valueB).split('/');
                valueA = new Date(y1, m1 - 1, d1);
                valueB = new Date(y2, m2 - 1, d2);
                return sortDirection === 'asc'
                    ? valueA - valueB
                    : valueB - valueA;
            }
            // Numeric values
            if (!isNaN(valueA) && !isNaN(valueB)) {
                return sortDirection === 'asc'
                    ? Number(valueA) - Number(valueB)
                    : Number(valueB) - Number(valueA);
            }
            // Text values
            const result = String(valueA).localeCompare(
                String(valueB),
                undefined,
                {
                    numeric: true,
                    sensitivity: 'base'
                }
            );
            return sortDirection === 'asc'
                ? result
                : -result;
        });
    }

     @track isOpen = false;
     @track isHome =true;
     @track invoiceformatFlag = false;
     selectedFormat;

     get dropdownClass() {
    return `dropdown-menu ${this.isOpen ? "show" : "hide"}`;
  }

/*     get formatsWithSelection() {
        return this.formats.map(format => ({
            ...format,
            checked: format.id === this.selectedFormat
        }));
    } */

    get formattedFormats() {
    return this.formats.map(format => ({
        ...format,
        cardClass: format.isDefault
            ? 'invoice-card selected'
            : 'invoice-card'
    }));
}


    toggleDropdown(event) {
    if (event) {
      event.stopPropagation(); // ⛔️ Prevents document click from firing
    }
    this.isOpen = !this.isOpen;
    console.log("🔁 toggleDropdown called. isOpen before toggle:", this.isOpen);
    console.log(' this.isParticipanTViewEnable ==>'+this.isParticipanTViewEnable);

    if (this.isOpen) {
      // Add event listeners when dropdown opens
      setTimeout(() => {
        console.log(
          "🟢 Dropdown opened. Event listeners added (mousedown, keydown)"
        );

        document.addEventListener("click", this.handleClickOutside);
        document.addEventListener("keydown", this.handleEscapeKey);
      }, 0);
    } else {
      console.log("🔴 Dropdown closed. Event listeners removed");

      // Remove event listeners when dropdown closes
      document.removeEventListener("mousedown", this.handleClickOutside);
      document.removeEventListener("keydown", this.handleEscapeKey);
    }
  }

    // formats = [
    //     {
    //         id: 'format1',
    //         name: 'Default Invoice',
    //         image: `${InvoiceFormats}/1.png`,
    //         isDefault: true
    //     },
    //     {
    //         id: 'format2',
    //         name: 'Sample Invoice One',
    //         image: `${InvoiceFormats}/2.png`,
    //         isDefault: false
    //     },
    //     {
    //         id: 'format3',
    //         name: 'Sample Invoice Two',
    //         image: `${InvoiceFormats}/3.png`,
    //         isDefault: false
    //     },
    //     {
    //         id: 'format4',
    //         name: 'Sample Invoice Three',
    //         image: `${InvoiceFormats}/4.png`,
    //         isDefault: false
    //     },
    //     {
    //         id: 'format5',
    //         name: 'Sample Invoice Four',
    //         image: `${InvoiceFormats}/5.png`,
    //         isDefault: false
    //     },
    //     {
    //         id: 'format6',
    //         name: 'Sample Invoice Five',
    //         image: `${InvoiceFormats}/6.png`,
    //         isDefault: false
    //     },
    
    // ];

    
    formats = [
        {
            id: 'format1',
            name: 'Default Invoice',
            image: `${InvoiceNewFormats}/1n.png`,
            isDefault: true
        },
        {
            id: 'format2',
            name: 'Sample Invoice One',
            image: `${InvoiceNewFormats}/2n.png`,
            isDefault: false
        },
        {
            id: 'format3',
            name: 'Sample Invoice Two',
            image: `${InvoiceNewFormats}/3n.png`,
            isDefault: false
        },
        {
            id: 'format4',
            name: 'Sample Invoice Three',
            image: `${InvoiceNewFormats}/4n.png`,
            isDefault: false
        },
        {
            id: 'format5',
            name: 'Sample Invoice Four',
            image: `${InvoiceNewFormats}/5n.png`,
            isDefault: false
        },
        {
            id: 'format6',
            name: 'Sample Invoice Five',
            image: `${InvoiceNewFormats}/6n.png`,
            isDefault: false
        },
         {
            id: 'format7',
            name: 'Sample Invoice Six',
            image: `${InvoiceNewFormats}/7n.png`,
            isDefault: false
        },
    
    ];
    handleMenuItemClick(event){
        this.invoiceformatFlag = true;
        this.isOpen = false;
        this.isHome = false;

    }

    selectedPreview = null;
    showPreview = false;

handlePreview(event) {
    event.stopPropagation();

    const formatId = event.currentTarget.dataset.id;

    const format = this.formats.find(
        item => item.id === formatId
    );

    if (!format) {
        return;
    }

    this.selectedPreview = {
        ...format
    };

    this.showPreview = true;
}

closePreview() {
    this.showPreview = false;
    this.selectedPreview = null;
}


 get invoiceClass(){
        return (this.invoiceformatFlag ) ? 'menu-item1' : 'menu-item'; 
    
    }

 BacktoHome(event){
    this.isHome=true;
    this.invoiceformatFlag = false;

 }   

 handleDefaultChange(event) {
    const selectedFormatId = event.target.dataset.id;

     // Check current format before changing it
    const selectedFormat = this.formats.find(
        format => format.id === selectedFormatId
    );

    // If already default, don't do anything
    if (selectedFormat?.isDefault === true) {
        event.target.checked = true;
        return;
    }

    console.log('Organisation Id:', this.orgid);
    console.log('Selected Invoice Format:', selectedFormatId);

    // Update UI
    this.formats = this.formats.map(format => ({
        ...format,
        isDefault: format.id === selectedFormatId
    }));

     if (this.selectedPreview && this.selectedPreview.id === selectedFormatId) {
        this.selectedPreview = {
            ...this.selectedPreview,
            isDefault: true
        };
    }


    this.selectedFormat = selectedFormatId;

    // Update Organisation
     updateOrgInvoiceFormat({
        orgId: this.orgid,
        invoiceFormat: selectedFormatId
    })
        .then(result => {
            console.log('Invoice format updated:', result);

            this.showToast(
                'Success',
                'Invoice format updated successfully.',
                'success'
            );
        })
        .catch(error => {
            console.error('Error updating invoice format:', error);

            this.showToast(
                'Error',
                error?.body?.message || 'Failed to update invoice format.',
                'error'
            );
        }); 
}

 

    @track selectedInvoiceIdForEdit=null;
    @track showCreateEditInvoice=false;

    handleCreateInvoiceClick() {    
        this.selectedInvoiceIdForEdit = null;  
        //this.accountingService = 'Tesseract System';    //temp
        this.showCreateEditInvoice = true;
        this.isHome = false;
    }
    
    handleCreateEditInvoiceClose(event) {
        const { invoiceId, isUpdate, cancelled } = event.detail || {};
        this.showProgressBar = false; 
        this.showCreateEditInvoice = false;
        this.selectedInvoiceIdForEdit = null;
        this.isHome = true;
        if (cancelled) {
            return;
        }
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Success',
                message: isUpdate ? 'Invoice updated successfully' : 'Invoice created successfully',
                variant: 'success'
            })
        );
        this.refreshTimestamp = Date.now();
        this.refreshTimestamp1 = Date.now();
        refreshApex(this.wiredBulkServicesResult);
        refreshApex(this.wiredResult);
    }
    handleInvoiceRowClick(event) {
        this.showProgressBar = true;
        //this.selectedInvoiceIdForEdit = event.currentTarget.dataset.id;
         const invoiceId = event.currentTarget.dataset.id;

        const invoice = this.recordsBulk.find(
            inv => inv.Id === invoiceId
        );

        if (!invoice) {
            console.warn('⚠️ Invoice not found:', invoiceId);
            return;
        }

        // Prevent editing if already sent to Xero/MYOB
        if (invoice.addToXeroClass === 'disabled-xero') {
            this.showProgressBar = false;
            this.showToast(
                'Error','This invoice has already been added to Xero and cannot be edited.',
                'error'
            );

            return;
        }
        this.selectedInvoiceIdForEdit = invoiceId;
        //this.showCreateEditInvoice = true;
        //this.isHome = false;
        //this.showProgressBar = false;
        setTimeout(() => {

            this.showCreateEditInvoice = true;
            this.isHome = false;
            this.showProgressBar = false;

        }, 500);
    }
    handleInvoiceSaveStart() {
        this.showProgressBar = true;
    }
    handleInvoiceSaveError(event) {
        this.showProgressBar = false;
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: event.detail?.message || 'Invoice save failed.',
                variant: 'error'
            })
        );
    }
 
    get filteredXeroAccounts() {
 
    const search = (this.xeroAccountSearch || '')
        .trim()
        .toLowerCase();
 
    return this.xeroAccounts
        .filter(account => {
 
            if (!search) {
                return true;
            }
 
            const code = account.Code || '';
            const name = account.Name || '';
            const type = account.Type || '';
 
            return (
                code.toLowerCase().includes(search) ||
                name.toLowerCase().includes(search) ||
                type.toLowerCase().includes(search)
            );
 
        })
        .map(account => ({
 
            ...account,
 
            isSelected:
                account.AccountID === this.selectedXeroAccountId,
 
            accountRowClass:
                account.AccountID === this.selectedXeroAccountId
                    ? 'xero-account-row selected'
                    : 'xero-account-row'
 
        }));
 
}
handleXeroAccountSearch(event) {

    this.xeroAccountSearch = event.target.value;

}
clearXeroAccountSearch() {

    this.xeroAccountSearch = '';

}
handleXeroAccountChange(event) {
    this.selectedXeroAccountId = event.detail.value;
}
 handleXeroAccountRowClick(event) {

    // Don't interfere with native radio interactionif (event.target.type === 'radio') {
       // return;
    //}

    const accountId =event.currentTarget.dataset.id;

    this.selectedXeroAccountId = accountId;

}
handleXeroEmailChange(event) {

    const field = event.target.dataset.field;

    this[field] = event.target.value;

}
handleXeroEmailBodyChange(event) {

    this.emailBody = event.detail.value;

}
       // Duplicate as Draft (listing) - new Draft invoice, PDF to AWS, then open it in the edit screen
    async handleDuplicateInvoice(event) {
        event.preventDefault();
        const invoiceId = event.currentTarget.dataset.id;
        console.log('Duplicate as Draft clicked (listing) - invoiceId: ' + invoiceId + ' | accountingService: ' + this.accountingService);
        this.isShowSpinner = true;
        try {
            const newInvoiceId = await createDuplicateInvoiceById({ invoiceId, accountingService: this.accountingService });
            console.log('Duplicate created - newInvoiceId: ' + newInvoiceId);

            // PDF for the new invoice - same steps as after UpdateDataFromInvoice / createUpdateXeroInvoice
            try {
                let response;
                if (this.accountingService === 'Tesseract System') {
                    response = await getAccountingInvoiceById({ invoiceId: newInvoiceId });
                } else if (this.accountingService === 'Xero' || this.accountingService === 'MYOB') {
                    response = await getAccountingInvoiceByIdXero({ invoiceId: newInvoiceId });
                }
                this.invRecords = response;
                console.log('Duplicate - invoice data for PDF: ' + JSON.stringify(this.invRecords));
                await this.generateBase64Data();
                console.log('Duplicate - PDF generation completed');
            } catch (pdfError) {
                // draft is already created - PDF is made again on Save / Submit
                console.error('Duplicate - PDF generation failed', JSON.stringify(pdfError));
            }

            this.dispatchEvent(new ShowToastEvent({
                title: 'Success',
                message: 'Invoice duplicated as Draft.',
                variant: 'success'
            }));

            // >>> CHANGED: wait for the listing refresh, then open the edit screen and wait for it too
            this.refreshTimestamp1 = Date.now();
            await refreshApex(this.wiredBulkServicesResult);
            console.log('Duplicate - listing refreshed, opening edit for ' + newInvoiceId);
            this.handleInvoiceRowClick({ currentTarget: { dataset: { id: newInvoiceId } }, preventDefault() {} });
        } catch (error) {
            console.error('Duplicate invoice failed', JSON.stringify(error));
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: error?.body?.message || 'Could not duplicate the invoice.',
                variant: 'error'
            }));
        } finally {
            // >>> CHANGED: every spinner the listing uses - refresh / PDF / edit opening can each turn one on
            this.isShowSpinner = false;
            this.isShowSpinner1 = false;
            this.showProgressBar = false;
            console.log('Duplicate - spinners off');
        }
    }

    // edit screen duplicated an invoice - refresh the listing so the new Draft shows
    handleInvoiceDuplicated(event) {
        console.log('Invoice duplicated from edit - new: ' + event.detail?.invoiceId + ' | from: ' + event.detail?.sourceInvoiceId);
        this.refreshTimestamp1 = Date.now();
        refreshApex(this.wiredBulkServicesResult);
    }



}
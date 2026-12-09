import { LightningElement, wire, api, track } from 'lwc';
import fetchStaff from '@salesforce/apex/StaffController.fetchStaff';
import getStaffById1 from '@salesforce/apex/StaffController.getStaffById1';
import { CurrentPageReference } from "lightning/navigation";
import { NavigationMixin } from 'lightning/navigation';
import My_Resource from "@salesforce/resourceUrl/myResource";
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import uploadFile from '@salesforce/apex/AWSS3FileUploadController.uploadFile';
import insertPreTax from '@salesforce/apex/StaffController.insertPreTax';
import { refreshApex } from '@salesforce/apex';
import getShadAwards from '@salesforce/apex/StaffController.getShadAwards';
import organizationDetailsForRoster from '@salesforce/apex/InvoiceHandler.organizationDetailsForRoster';
import GOOGLE_API_KEY from '@salesforce/label/c.Google_Geocode_API_Key';
import getStaffAssignmentsbyId from '@salesforce/apex/HRTraining.getStaffAssignmentsbyId';
import getStaffHistory from '@salesforce/apex/StaffController.getStaffHistory';
import getstaffId2 from '@salesforce/apex/UserAccessController.getstaffId2';
import Loading_Logo from '@salesforce/resourceUrl/Loading_Logo';
import userId from '@salesforce/user/Id';
import getfacilityById from '@salesforce/apex/FacilityController.getfacilityById';
import getNursingAwrds from '@salesforce/apex/StaffController.getNursingAwrds';
import getRoleOptions from '@salesforce/apex/StaffController.getRoleOptions';
import createStaffRoles from '@salesforce/apex/StaffRoleController.createStaffRoles';
import getStaffRoles from '@salesforce/apex/StaffRoleController.getStaffRoles';
import getStaffRoleWithRates from '@salesforce/apex/StaffRoleController.getStaffRoleWithRates';
import getSelectedRole from '@salesforce/apex/StaffRoleController.getSelectedRole';
import getActiveStaffRoles from '@salesforce/apex/StaffRoleController.getActiveStaffRoles';
import getChildcareAwrds from '@salesforce/apex/StaffController.getChildcareAwrds';
import updateDocumentStatus from '@salesforce/apex/StaffController.updateDocumentStatus';
import getFacilityData from '@salesforce/apex/HrHomeHandler.fetchFacilitiess';
import upsertStaffFacilities from '@salesforce/apex/staffFacilityHandler.upsertStaffFacilities';
import getFacilityIdentityDocuments from '@salesforce/apex/FacilityDocumentController.getFacilityIdentityDocuments';
import getRoleOptionsByFacility from '@salesforce/apex/StaffController.getRoleOptionsByFacility';
import generateOtp from '@salesforce/apex/StaffController.generateOtp';
import saveStaffContacts from '@salesforce/apex/StaffContactController.saveStaffContacts';
import verifyOtp from '@salesforce/apex/StaffController.verifyOtp';
// Fixed values
import FIXED_ONE from '@salesforce/label/c.SCHADS_BrokenShift_1_Break_Fixed';
import FIXED_TWO from '@salesforce/label/c.SCHADS_BrokenShift_2_Break_Fixed';

// Percentages
import PERCENT_ONE from '@salesforce/label/c.SCHADS_BrokenShift_1_Break_Percent';
import PERCENT_TWO from '@salesforce/label/c.SCHADS_BrokenShift_2_Break_Percent';
import checkFutureShifts from '@salesforce/apex/StaffController.checkFutureShifts';
import isStaffLimitReached from '@salesforce/apex/LimitCheckService.isStaffLimitReached';
import archiveChildStaffDocument from '@salesforce/apex/StaffController.archiveChildStaffDocument';
import getArchivedAttachments from '@salesforce/apex/StaffController.getArchivedAttachments';
import restoreDocument from '@salesforce/apex/StaffController.restoreDocument';
import uploadMVR from '@salesforce/apex/OZEDIController.uploadMVR';
import {
    deleteRecord,
    getRecord,
    getFieldValue,
    notifyRecordUpdateAvailable
} from 'lightning/uiRecordApi';

import OZEDI_RESPONSE from '@salesforce/schema/Staff__c.OZEDI_Response__c';
import OZEDI_UPLOAD_UUID from '@salesforce/schema/Staff__c.OZEDI_Upload_UUID__c';
import OZEDI_UPLOAD_DATE_TIME from '@salesforce/schema/Staff__c.OZEDI_Upload_Date_Time__c';
import createOrUpdateXeroEmployee from '@salesforce/apex/XeroIntegrationController.createOrUpdateXeroEmployee';

const MVR_FIELDS = [OZEDI_RESPONSE, OZEDI_UPLOAD_UUID, OZEDI_UPLOAD_DATE_TIME];

const ICON_DOWN = {
  icon: 'navigation',
  class: 'material-symbols material-symbols-filled rotate-icon rotate-down'
};

const ICON_LEFT = {
  icon: 'navigation',
  class: 'material-symbols material-symbols-filled rotate-icon rotate-left'
};


const actions = [
    { label: 'View Document', name: 'view_details' },   
    { label: 'Edit', name: 'edit' }   ,
    { label: 'Delete', name: 'delete' } ,]

    const AWS_BASE = 'https://tesseractapps.com'; // no trailing slash
    const ENDPOINTS = {
        delete: `${AWS_BASE}/delete-file`
    };

    const WEEKLY_HOURS = 38;

export default class CreateEditStaffLwc extends NavigationMixin(LightningElement){
    primary = My_Resource + '/myResource/images/Primary.svg';
    secondary = My_Resource + '/myResource/images/Secondary.svg';
    admin = My_Resource + '/myResource/images/admin.svg';
    infoicon = My_Resource + '/myResource/images/Info_Icon.png';
    infoiconhover = My_Resource + '/myResource/images/Info_Icon_Hover.png';
   
    @api staffId;
     @track ictUserType=false;
    @track employeeflag=true;
    @track invoiceFlag=false;
    @track taxationFlag=false;
    @track emergencyFlag=false;
    @track bankFlag=false;
    @track voluntaryFlag=false;
    @track historyFlag=false;
    roleEmploymentData = {};// manendra added for role memory storage
    currentEmploymentRoleKey = '';// manendra added for role memory storage
    _employeeeditflag = false;
    _invoiceeditFlag = false;
    _taxationeditFlag = false;
    _emergencyeditFlag = false;
    _bankeditFlag = false;
    _voluntaryeditFlag = false;    
    @track clientData=[];
    @track isattachError=false;
    @track isFileAttached=false
    @track selectedFilesToUpload = []; //store selected files
    @track showSpinner = false; //used for when to show spinner
    @track fileName;
    @track doc;
    @track fileSize;
    @track file; //holding file instance
    @track myFile;    
    @track fileType;//holding file type
    @track fileReaderObj;
    @track base64FileData; 
    @track totalPretaxvalue="Pre Tax Deduction - Total ";
    @track preTaxForSubmit;
    @track postTaxlabel='Post Tax Deduction - Total '
    @track postTaxLabelvalue=0;
    @track pretaxOne=0;
    @track  pretaxtwo=0;
    @track  pretaxThree=0;
    @track  pretaxFour=0;
    @track  pretaxFive=0;
    @track ShowPretaxModal;
    @track parentStaffId;
    @track preTaxRecId='';
    @track accountRecList = [];
    @track image;
    @track isHome=true;
    @track individualstaffassigments=[];
    @track fieldErrorMap = {};
    @track points;
    @track totalPoints;
    @track key;
    @track uploadedFiles1;
    @track documentedit=false;
    @track roleoptions = [];
    @track selectedRoleValues = [];
    @track selectedRoleEmploymentValues = [];

    @track selectedRoleValueLabels = [];
    @track selectedPrimaryRole = null;
    @track selectedEmploymentRole = '';//manendra
    @track leaveLoadingRateVal; // manendra added for leave loading rate
    
 @track categoryType;
    @track jobType;
    @track classificationLevel;
    @track classificationPayType;
    @track genralHourlyRate=0;
    @track sturdayHourlyRate=0;
    @track sundayhourlyRate=0;
    @track publicHolidayRate=0;
    @track afterNoonShiftRate=0;
    @track nightShiftRate=0;
    @track sleepoverAllowance=0;
    @track isFixedcategory=true; //praveen chnages
    @track standardWeeklyRate=0;
    @track setHoursAccess =false;
    @track allowanceMethod = 'Fixed';
    @track oneBreakAllowance = 0;
    @track twoBreakAllowance = 0;
    @track accountingServices = '';



    staffRoleComboboxValueSet = [];
    @track activeRoles = [];
    @track SelectedRole;
    @track isOpen = false;//manendra for custombox
    @track options = [];
    @track DisplayRole;
    @track DisplayLanguages;
    
    @track showPreTaxRecordEditForm=false;

    @track showStaffDocumentSection=false;
    activeSections = ['StaffDetails', 'EmploymentDetails', 'staffDocumentation', 'Address', 'ApproversDetails', 'Leaves'];
    activeSections1 = ['TaxationDetails', 'PreTaxDetails', 'PostTax'];
    @track staffDocumentMap={};
    @track showDocumentTable;
    @track  DocumentTableData=[];
    @track AddDocButtonDisable= false;
    @track selected = [];
    @track OrgNisationRoles=[{}];
    //@track createdShiftRole;
    @track paidBreak=true;
    @track editstaffflag = false;
    @track showDescription2 = false;
    @track showDescription3 = false;
    @track showDescription4 = false;
    @track showDescription5 = false;
    @track delete2 = false;
    @track delete3 = false;
    @track delete4 = false;
    @track descriptionone;
    @track descriptiontwo;
    @track descriptionthree;
    @track descriptionfour;
    @track descriptionfive;
    @track trainingFlag = false;
    @track orgId;
    @track StaffFacility='';
    @track noRecordsFlag=false;
    @track toggleValue;
    @track previousToggleValue;
    @track toggleValueGeolocation;
    @track previousToggleValueGeolocation;
    @track showLoadingSpinner=false;
    @track successmessage;
    @track facilityPreferredName;
    @track participantPreferredName;
    @track staffPreferredName;
    @track Nationality;
    @track Languages = [];
    @track multiFacilityDroDownList=[];
    @track selctedMultipleFcailityValues=[];
    @track facilityDropDownOpen=false;
    @track activeFaciltyDisplay='';
    @track selectedDropDownFacilityValue='';
    @track selectedEmploymentRoleDisplayVlaue='';

     /*  praveen changes for nursing awards start*/
    @track typeOfService;
    @track isSchadsAwards=false;
    @track isNursingAwards=false;
     /*  praveen changes for nursing awards end*/

    //Maheswari changes for child care awards
    @track isChildCareAwards=false;
    @track latestSelctedRoleAndFacility=''
    @track isFirstNameEntered = false;
    //manendra notes
    @track internalNotesFlag = false;

    // 🔷 Raw values (from DB)
    @track tfn = '';
    @track abn = '';

    // 🔷 UI control
    @track isTfnVisible = false;
    @track isAbnVisible = false;

    // @track showOtpModal = false;
    _showOtpModal = false;
    
    @track currentField = ''; // 'TFN' or 'ABN'
    @track otp = '';

    @track isAbnInitialized = false;
    @track isTfnInitialized = false;

    @track shiftDatesMessage = '';
    // @track hasFutureShifts = false;
    _hasFutureShifts = false;
    @track staffname;

    @track contactList = [
        {
            id: Date.now(),
            recordId: null,

            firstName: '',
            lastName: '',
            relationship: '',   // ✅ NEW
            contactNumber: '',
            email: '',
            contactType: '',
            notify: false,

            // ✅ Placeholders
            firstNamePlaceholder: 'Enter First Name',
            lastNamePlaceholder: 'Enter Last Name',
            relationshipPlaceholder: 'Enter Relationship', // ✅ NEW
            phonePlaceholder: 'Enter Contact Number',
            emailPlaceholder: 'Enter Email Address',

            showAdd: true,
            addButtonClass: 'add-visible'
        }
    ];

    @track contactTypeOptions = [
        { label: 'Emergency', value: 'Emergency' },
        { label: 'Add New', value: 'Add New Contact Type' }
    ];

    @track LeaveLoadingEnable;
    @track permanentLeaveLoadingRate;
    @track temporaryLeaveLoadingRate;

    tLogoUrl = `${Loading_Logo}/TLogo.png`;
    tImageUrl = `${Loading_Logo}/T.png`;
    
    get logoUrl() {
        return this.tLogoUrl;
    }

    get imageUrl() {
        return this.tImageUrl;
    }
    @track DocumentColumns = [
        {
            label: 'Doc No',
            fieldName: 'Name',
            initialWidth: 150
            
        },
        {
            label: 'Type of Document',
            fieldName: 'Document_Type__c',
            initialWidth: 200
            
          },{
          label: 'Comments',
          fieldName: 'Comments__c',
          initialWidth: 200
        },{
            label: 'Expiry Date',
            fieldName: 'Expiry_Date__c',
            type: 'date',
            typeAttributes:{month: "2-digit",day: "2-digit",year: "numeric"}, initialWidth: 150
            
          },/* {
            label: 'View File',
            fieldName: 'View_File__c',
            type: 'url',
            initialWidth: 150
            
          }, */
           {
            label: 'Status',
            fieldName: 'Status__c',
            cellAttributes: { class: { fieldName: 'statusClass' } },
            initialWidth: 120
        },

        {
            type: 'button',
            label: 'Approve',
            initialWidth: 100,
            typeAttributes: {
                label: 'Approve',
                name: 'approve',
                variant: 'success',
                disabled: { fieldName: 'disableApprove' }
            }
        },

        {
            type: 'button',
            label: 'Reject',
            initialWidth: 100,
            typeAttributes: {
                label: 'Reject',
                name: 'reject',
                variant: 'destructive',
                disabled: { fieldName: 'disableReject' }
            }
        },
          
        {            
            type: 'action',
            label: 'Action',  
            initialWidth: 100,          
            typeAttributes: {
                rowActions: actions,
            }
        }
        ];

        @track sectionFlags = {
            staffDetails: true,
            Addressdetails: false,
            EmploymentDetails: false,
            InvoiceDetails: false,
            TaxationDetails: true,
            PreTaxDeduction: false,
            PostTaxDeduction: false,
            EmergencyDetails: false,
            BankDetails: false,
            SuperannuationDetails: false,
            Leaves: false,
            ApproversDetails: false,
            staffDocumentation: false,
            staffDetails1: true,
            Addressdetails1: false,
            EmploymentDetails1: false,
            InvoiceDetails1: false,
            TaxationDetails1: true,
            PreTaxDeduction1: false,
            PostTaxDeduction1: false,
            EmergencyDetails1: false,
            BankDetails1: false,
            SuperannuationDetails1: false,
            Leaves1: false,
            ApproversDetails1: false,
            staffDocumentation1: false,
            StaffTrainingStatus: false,
            staffhistory: true,
        };
        
        // Icons for the toggle buttons
        // @track sectionIcons = {
        //     staffDetails: '\u2B9F', 
        //     Addressdetails: '\u2B9C',
        //     EmploymentDetails: '\u2B9C',
        //     InvoiceDetails: '\u2B9C',
        //     TaxationDetails: '\u2B9F',
        //     PreTaxDeduction: '\u2B9C',
        //     PostTaxDeduction: '\u2B9C',
        //     EmergencyDetails: '\u2B9C',
        //     BankDetails: '\u2B9C',
        //     SuperannuationDetails: '\u2B9C', 
        //     Leaves: '\u2B9C',
        //     ApproversDetails: '\u2B9C',
        //     staffDocumentation: '\u2B9C', 
        //     staffDetails1: '\u2B9F', 
        //     Addressdetails1: '\u2B9C',
        //     EmploymentDetails1: '\u2B9C',
        //     InvoiceDetails1: '\u2B9C',
        //     TaxationDetails1: '\u2B9F',
        //     PreTaxDeduction1: '\u2B9C',
        //     PostTaxDeduction1: '\u2B9C',
        //     EmergencyDetails1: '\u2B9C',
        //     BankDetails1: '\u2B9C',
        //     SuperannuationDetails1: '\u2B9C', 
        //     Leaves1: '\u2B9C',
        //     ApproversDetails1: '\u2B9C',
        //     staffDocumentation1: '\u2B9C', 
        //     StaffTrainingStatus: '\u2B9C',
        //     staffhistory: '\u2B9F',
            
        // };

        @track sectionIcons = {
        staffDetails: { ...ICON_DOWN },
        Addressdetails: { ...ICON_LEFT },
        EmploymentDetails: { ...ICON_LEFT },
        InvoiceDetails: { ...ICON_LEFT },

        TaxationDetails: { ...ICON_DOWN },
        PreTaxDeduction: { ...ICON_LEFT },
        PostTaxDeduction: { ...ICON_LEFT },

        EmergencyDetails: { ...ICON_LEFT },
        BankDetails: { ...ICON_LEFT },
        SuperannuationDetails: { ...ICON_LEFT },
        Leaves: { ...ICON_LEFT },
        ApproversDetails: { ...ICON_LEFT },
        staffDocumentation: { ...ICON_LEFT },

        // SECOND PANEL
        staffDetails1: { ...ICON_DOWN },
        Addressdetails1: { ...ICON_LEFT },
        EmploymentDetails1: { ...ICON_LEFT },
        InvoiceDetails1: { ...ICON_LEFT },

        TaxationDetails1: { ...ICON_DOWN },
        PreTaxDeduction1: { ...ICON_LEFT },
        PostTaxDeduction1: { ...ICON_LEFT },
        EmergencyDetails1: { ...ICON_LEFT },
        BankDetails1: { ...ICON_LEFT },
        Leaves1: { ...ICON_LEFT },
        SuperannuationDetails1: { ...ICON_LEFT },
        ApproversDetails1: { ...ICON_LEFT },
        staffDocumentation1: { ...ICON_LEFT },

        StaffTrainingStatus: { ...ICON_LEFT },
        staffhistory: { ...ICON_DOWN }
        };



        @track showDropdown = false;
        @track filteredOptions = [];
        @track noResults = false;

    allNationalities = [
        'Afghan', 'American', 'Argentinian', 'Armenian', 'Australian', 'Azerbaijani', 'Bahraini', 'Bangladeshi', 
        'Bhutanese', 'Brazilian', 'British', 'Bruneian', 'Burmese', 'Cambodian', 'Canadian', 'Chilean', 'Chinese', 
        'Colombian', 'Cuban', 'Egyptian', 'Emirati', 'Fijian', 'Filipino', 'French', 'German', 'Ghanaian', 'Greek', 
        'Indian', 'Indonesian', 'Iranian', 'Iraqi', 'Israeli', 'Italian', 'Jamaican', 'Japanese', 'Jordanian', 'Kazakhstani', 
        'Kenyan', 'Kuwaiti', 'Kyrgyzstani', 'Laotian', 'Lebanese', 'Malaysian', 'Maldivian', 'Mexican', 'Mongolian', 'Moroccan', 
        'Nepali', 'New Zealander', 'Nigerian', 'North Korean', 'Norwegian', 'Omani', 'Pakistani', 'Peruvian', 'Portuguese', 'Qatari', 
        'Russian', 'Samoan', 'Saudi', 'Singaporean', 'South African', 'South Korean', 'Spanish', 'Sri Lankan', 'Swedish', 'Syrian', 
        'Taiwanese', 'Tajikistani', 'Thai', 'Tongan', 'Turkish', 'Uzbekistani', 'Vietnamese', 'Yemeni'
    ];
    @track selectedLangs = [];
    @track isExpanded = false;
    @track showSchadsCategoryValues=false;
    @track showNursingCategoryValues=false;
    @track showChildCategoryValues=false;

    //Sai Eswar
    @track archiveSearchKey = '';
    @track allArchivedRecords = [];

    // @track archiveModal = false;
        _archiveModal = false;
    @track archivedRecords = [];
    @track _stepSetFromUrl = false;
    // 🔷 Xero Integration Popup
    @track showXeroPopup = false;
    @track xeroSyncOption = '';
    @track pendingSubmitEvent = null;
    @track xeroSyncChoice = '';
    @track xeroEmployeeId = '';

    get xeroSyncOptions() {
        return [
            { label: 'Only in System',           value: 'Only in System' },
            { label: 'Both in System and Xero',  value: 'Both in System and Xero' }
        ];
    }


    // @track createCurrentStep = 'createstep1';
    _createCurrentStep = 'createstep1';

    street; city; country; province; postalcode;

    // STEP CLASSES
    get step1Class() { return this.createCurrentStep === 'createstep1' ? '' : 'slds-hide'; }
    get step2Class() { return this.createCurrentStep === 'createstep2' ? '' : 'slds-hide'; }
    get step3Class() { return this.createCurrentStep === 'createstep3' ? '' : 'slds-hide'; }
    get step4Class() { return this.createCurrentStep === 'createstep4' ? '' : 'slds-hide'; }
    get step5Class() { return this.createCurrentStep === 'createstep5' ? '' : 'slds-hide'; }

    // BUTTONS
    get showPrevious() { return this.createCurrentStep !== 'createstep1'; }
    get showNext() { return this.createCurrentStep !== 'createstep5'; }
    // get showSave() { return this.createCurrentStep === 'createstep5'; }
    get showSave() {
        return true;
    }
    get showSkip() { return this.createCurrentStep === 'createstep3'; }

    // NAVIGATION
/*     handleCreateNext() {

        const errors = this.validateStepFields(this.createCurrentStep);

        if (errors.length) {
            this.showError(`Please fill required fields: ${errors.join(', ')}`);
            return;
        }

        if (this.createCurrentStep === 'createstep1') this.createCurrentStep = 'createstep2';
        else if (this.createCurrentStep === 'createstep2') this.createCurrentStep = 'createstep3';
        else if (this.createCurrentStep === 'createstep3') this.createCurrentStep = 'createstep4';
        else if (this.createCurrentStep === 'createstep4') this.createCurrentStep = 'createstep5';
    }

    handleCreatePrevious() {
        if (this.createCurrentStep === 'createstep5') this.createCurrentStep = 'createstep4';
        else if (this.createCurrentStep === 'createstep4') this.createCurrentStep = 'createstep3';
        else if (this.createCurrentStep === 'createstep3') this.createCurrentStep = 'createstep2';
        else if (this.createCurrentStep === 'createstep2') this.createCurrentStep = 'createstep1';
    } */

   readStepFromUrl() {
    const hash = window.location.hash || '';
    const stepMatch = hash.match(/\/step(\d+)/);
    if (stepMatch) {
        const stepNumber = stepMatch[1];
        const stepMap = {
            '1': 'createstep1',
            '2': 'createstep2',
            '3': 'createstep3',
            '4': 'createstep4',
            '5': 'createstep5'
        };
        if (stepMap[stepNumber]) {
            this.createCurrentStep = stepMap[stepNumber];
            this._stepSetFromUrl = true;
            console.log(`✅ Step set to: ${this.createCurrentStep} from URL`);
            return true;
        }
    }
    this._stepSetFromUrl = false;
    return false;
}


languageSearchTerm = '';

handleLanguageSearch(event) {
    this.languageSearchTerm = event.target.value;
}

get filteredLanguages() {
    const search = (this.languageSearchTerm || '')
        .trim()
        .toLowerCase();

    if (!search) {
        return this.Languages;
    }

    return this.Languages.filter(lang =>
        lang.label.toLowerCase().includes(search)
    );
}

get noLanguagesFound() {
    return this.filteredLanguages.length === 0;
}


handleCreateNext() {
console.log('🚀 handleCreateNext fired');
console.log('📌 Current Step:', this.createCurrentStep);
    const errors = this.validateStepFields(this.createCurrentStep);

    if (errors.length) {
        this.showError(`Please fill required fields: ${errors.join(', ')}`);
        return;
    }

    if (this.createCurrentStep === 'createstep1') {
        
        //manendra added condition to check at least one role is selected in step 2 before moving to step 3 27-5
        const activeRoles = (this.selectedRoleValues || []).filter(
        role =>
            this.selctedMultipleFcailityValues.includes(role.facilityValue)
    );

    console.log('📌 Active Roles:', JSON.stringify(activeRoles));
     if(!this.ictUserType){
        if (activeRoles.length === 0) {
            this.showError('Please select a role');
            return;
        }
    }
//end
        this.createCurrentStep = 'createstep2';

    } else if (this.createCurrentStep === 'createstep2') {


        // Skip Step 3 if ictUserType is not available
        if (this.ictUserType) {
            this.createCurrentStep = 'createstep4';
        } else {
            this.createCurrentStep = 'createstep3';
        }

    } else if (this.createCurrentStep === 'createstep3') {
        this.createCurrentStep = 'createstep4';

    } else if (this.createCurrentStep === 'createstep4') {
        this.createCurrentStep = 'createstep5';
    }
}

handleCreatePrevious() {

    if (this.createCurrentStep === 'createstep5') {
        this.createCurrentStep = 'createstep4';

    } else if (this.createCurrentStep === 'createstep4') {

        // Skip Step 3 while going back
        if ( this.ictUserType) {
            this.createCurrentStep = 'createstep2';
        } else {
            this.createCurrentStep = 'createstep3';
        }

    } else if (this.createCurrentStep === 'createstep3') {
        this.createCurrentStep = 'createstep2';

    } else if (this.createCurrentStep === 'createstep2') {
        this.createCurrentStep = 'createstep1';
    }
}
    handleSkipStep3() {
        this.createCurrentStep = 'createstep4';
    }

    handleCancel() {
        this.createCurrentStep = 'createstep1';
    }

    // VALIDATION
// validateStepFields(stepName) {
//     let missing = [];

//     const step = this.template.querySelector(`[data-step="${stepName}"]`);
//     if (!step) return missing;

//     // Standard LWC field validation (lightning-input, lightning-input-field, lightning-combobox)
//     const fields = step.querySelectorAll('lightning-input, lightning-input-field, lightning-combobox');
//     fields.forEach(f => {
//         if (f.required && !f.reportValidity()) {
//             let label = f.dataset.label || f.label || f.fieldName || 'Field';
//             missing.push(label);
//         }
//     });

//     // Address validation
//     const addr = step.querySelector('[data-id="mandatory-address"]');
//     if (addr) {
//         if (!this.street || !this.city || !this.province || !this.postalcode || !this.country) {
//             missing.push('Address');
//         }
//     }

//     // ── STEP 1 CUSTOM VALIDATIONS ──────────────────────────────────────
//     if (stepName === 'createstep1') {

//         // Facility must be selected
//         if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
//             missing.push('Facility (please select at least one)');
//         }

//         // Contact Number required (when not ICT user)
//         if (!this.ictUserType && !this.taxationeditFlag) {
//             const contactField = step.querySelector('[field-name="ContactNumberc"]');
//             // If the field exists on the step but isn't caught by reportValidity above
//             // we do an explicit check via tracked state after form loads
//         }

//         // Prefer Nickname validation
//         const preferNickname = step.querySelector('[field-name="PreferNicknamec"]');
//         const nickname = step.querySelector('[field-name="Nicknamec"]');
//         if (preferNickname?.value === true && (!nickname?.value || !nickname.value.trim())) {
//             missing.push('Nickname (required when Prefer Nickname is selected)');
//         }
//     }

//     // ── STEP 3 CUSTOM VALIDATIONS ──────────────────────────────────────
//     if (stepName === 'createstep3') {

//         // At least one Role must be selected (from the custom role picker)
//         if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
//             missing.push('Role (please select at least one Role)');
//         }

//         // Employment Role dropdown must be selected
//         if (!this.selectedEmploymentRole) {
//             missing.push('Employment Role (please select a Role in the Employment section)');
//         }

//         // Hourly Rate required for non-ICT users
//         if (!this.ictUserType) {
//             if (
//                 this.genralHourlyRate === null ||
//                 this.genralHourlyRate === undefined ||
//                 Number.isNaN(this.genralHourlyRate)
//             ) {
//                 missing.push('Hourly Rate (required in Employment section)');
//             }
//         }
//     }

//     return [...new Set(missing)];
// }

// validateStepFields() {
//     let missingFields = [];

//     const currentStepEl = this.template.querySelector(
//         `[data-step="${this.createCurrentStep}"]`
//     );

//     if (!currentStepEl) return missingFields;

//     // 🔹 STANDARD FIELDS
//     const fields = currentStepEl.querySelectorAll(
//         'lightning-input, lightning-input-field, lightning-combobox, lightning-textarea'
//     );

//     fields.forEach(field => {
//         if (field.required) {
//             const isValid = field.reportValidity();

//             if (!isValid) {
//                 let label = field.dataset.label || field.label || field.fieldName || 'Field';
//                 label = label.replace(/__c/g, '').replace(/_/g, ' ');
//                 missingFields.push(label);
//             }
//         }
//     });

//     // 🔹 CUSTOM MULTI COMBOBOX (Facility)
//     const customFields = currentStepEl.querySelectorAll('[data-id="mandatory"]');

//     customFields.forEach(field => {
//         if (field.tagName.includes('C-TESSERACT-APPS-MULTI-COMBOBOX')) {

//             if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {

//                 let label = field.dataset.label || 'Facility';
//                 missingFields.push(label);

//                 field.classList.add('error-border');
//             } else {
//                 field.classList.remove('error-border');
//             }
//         }
//     });

//     // 🔥 ADDRESS VALIDATION (ADDED)
//     const addressCmp = currentStepEl.querySelector('[data-id="mandatory-address"]');

//     if (addressCmp) {
//         if (!this.street) missingFields.push('Street');
//         if (!this.city) missingFields.push('Suburb');
//         if (!this.province) missingFields.push('State');
//         if (!this.postalcode) missingFields.push('Post Code');
//         if (!this.country) missingFields.push('Country');
//     }
//     // 🔥 CONDITIONAL NICKNAME VALIDATION
//     const preferNickname = currentStepEl.querySelector('[data-id="preferNickname"]');
//     const nicknameField = currentStepEl.querySelector('[data-id="nicknameField"]');

//     if (preferNickname?.value === true) {
//         if (!nicknameField?.value || !nicknameField.value.trim()) {
//             missingFields.push('Preferred Name');

//             // force UI error
//             nicknameField.reportValidity();

//             // optional border
//             // nicknameField.classList.add('slds-has-error');
//         } else {
// // clear UI error
//     // nicknameField.classList.remove('slds-has-error');

//         // force refresh validity UI
//         setTimeout(() => {
//             nicknameField.reportValidity();
//         }, 0);        }
//         }


//     // ✅ REMOVE DUPLICATES
//     return [...new Set(missingFields)];
// }



// validateStepFields(stepName) {
//     let missing = [];

//     const step = this.template.querySelector(`[data-step="${stepName}"]`);
//     if (!step) return missing;

//     // 🔹 STANDARD FIELDS — lightning-input, lightning-input-field, lightning-combobox, lightning-textarea
//     const fields = step.querySelectorAll(
//         'lightning-input, lightning-input-field, lightning-combobox, lightning-textarea'
//     );
//     fields.forEach(f => {
//         if (f.required) {
//             const isValid = f.reportValidity();
//             if (!isValid) {
//                 let label = f.dataset.label || f.label || f.fieldName || 'Field';
//                 label = label.replace(/__c/g, '').replace(/_/g, ' ');
//                 missing.push(label);
//             }
//         }
//     });

//     // 🔹 CUSTOM MULTI COMBOBOX (Facility) — requires data-id="mandatory" on the component
//     const customFields = step.querySelectorAll('[data-id="mandatory"]');
//     customFields.forEach(field => {
//         if (field.tagName.includes('C-TESSERACT-APPS-MULTI-COMBOBOX')) {
//             if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
//                 let label = field.dataset.label || 'Facility';
//                 missing.push(label);
//                 field.classList.add('error-border');
//             } else {
//                 field.classList.remove('error-border');
//             }
//         }
//     });

//     // 🔹 STEP 1 CUSTOM VALIDATIONS
//     if (stepName === 'createstep1') {

//         // Facility — fallback if data-id="mandatory" not set on component
//         // Only validate in CREATE flow (edit staff already has facility assigned)
//         if (!this.staffId) {
//             if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
//                 if (!missing.includes('Facility')) missing.push('Facility');
//             }
//         }

//         // 🔥 ROLES — c-tesseract-apps-primary-multi-combobox has no data-id,
//         // so querySelectorAll cannot catch it. Validate via tracked JS prop directly.
//         if (!this.ictUserType) {
//             if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
//                 // Add visual error border on the component
//                 const rolesCmp = step.querySelector('c-tesseract-apps-primary-multi-combobox');
//                 if (rolesCmp) rolesCmp.classList.add('error-border');
//                 missing.push('Roles');
//             } else {
//                 const rolesCmp = step.querySelector('c-tesseract-apps-primary-multi-combobox');
//                 if (rolesCmp) rolesCmp.classList.remove('error-border');
//             }
//         }
        
//         // Address — unconditional, DOM-first then tracked prop fallback
//         const addressField = step.querySelector('lightning-input-address')
//                           || step.querySelector('[data-id="mandatory-address"]')
//                           || step.querySelector('[data-id*="address"]');

//         const street   = addressField ? addressField.street?.trim()    : this.street?.trim();
//         const city     = addressField ? addressField.city?.trim()       : this.city?.trim();
//         const province = addressField ? addressField.province?.trim()   : this.province?.trim();
//         const postal   = addressField ? addressField.postalCode?.trim() : this.postalcode?.trim();
//         const country  = addressField ? addressField.country?.trim()    : this.country?.trim();

//         if (!street)    missing.push('Street');
//         if (!city)      missing.push('Suburb');
//         if (!province)  missing.push('State');
//         if (!postal)    missing.push('Post Code');
//         if (!country)   missing.push('Country');

//         // 🔥 CONDITIONAL NICKNAME VALIDATION
//         const preferNickname = step.querySelector('[data-id="preferNickname"]')
//                             || step.querySelector('[field-name="Prefer_Nickname__c"]');
//         const nicknameField  = step.querySelector('[data-id="nicknameField"]')
//                             || step.querySelector('[field-name="Nickname__c"]');

//         if (preferNickname?.value === true) {
//             if (!nicknameField?.value || !nicknameField.value.trim()) {
//                 missing.push('Preferred Name');
//                 nicknameField?.reportValidity();
//             } else {
//                 setTimeout(() => nicknameField.reportValidity(), 0);
//             }
//         }
//     }

//     // 🔹 STEP 2 CUSTOM VALIDATIONS — Employment Role dropdown
//     // (Employment_type__c is labeled "Frequency" in HTML — caught by standard fields above via data-label)
//     if (stepName === 'createstep2' && !this.ictUserType) {

//         // Employment Role custom dropdown (selectedEmploymentRoleDisplayVlaue)
//         if (!this.selectedEmploymentRole) {
//             missing.push('Roles');
//         }

//         // Hourly Rate required for non-ICT users
//         if (
//             this.genralHourlyRate === null ||
//             this.genralHourlyRate === undefined ||
//             Number.isNaN(this.genralHourlyRate)
//         ) {
//             missing.push('Hourly Rate');
//         }
//     }

//     // 🔹 STEP 3 CUSTOM VALIDATIONS — Role picker (Create flow only)
//     if (stepName === 'createstep3' && !this.ictUserType) {

//         // Role custom dropdown — only required in create flow
//         if (!this.staffId) {
//             if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
//                 missing.push('Role');
//             }
//         }
//     }

//     // 🔹 STEP 4 CUSTOM VALIDATIONS — TFT only when staff is NOT on ABN
//     if (stepName === 'createstep4') {
//         // ABN check — use tracked this.abn (field is hidden behind OTP, no data-id)
//         const abnValue = (this.abn || '').toString().trim();
//         const isABNStaff = !!abnValue;

//         // TFT required only when not ABN staff
//         // Tax_free_threshold__c has required="true" in HTML but we guard it here too
//         if (!isABNStaff) {
//             const tftField = step.querySelector('[field-name="Tax_free_threshold__c"]');
//             if (tftField && !tftField.value && tftField.value !== false) {
//                 missing.push('TFT (Tax Free Threshold)');
//             }
//         }
//     }

//     // ✅ REMOVE DUPLICATES
//     return [...new Set(missing)];
// }


/* validateStepFields(stepName) {
    let missing = [];

    const step = this.template.querySelector(`[data-step="${stepName}"]`);
    if (!step) return missing;

    // 🔹 STANDARD FIELDS — lightning-input, lightning-input-field, lightning-combobox, lightning-textarea
    const fields = step.querySelectorAll(
        'lightning-input, lightning-input-field, lightning-combobox, lightning-textarea'
    );
    fields.forEach(f => {
        if (f.required) {
            const isValid = f.reportValidity();
            if (!isValid) {
                let label = f.dataset.label || f.label || f.fieldName || 'Field';
                label = label.replace(/__c/g, '').replace(/_/g, ' ');
                missing.push(label);
            }
        }
    });

    // 🔹 CUSTOM MULTI COMBOBOX (Facility) — requires data-id="mandatory" on the component
    const customFields = step.querySelectorAll('[data-id="mandatory"]');
    customFields.forEach(field => {
        if (field.tagName.includes('C-TESSERACT-APPS-MULTI-COMBOBOX')) {
            if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
                let label = field.dataset.label || 'Facility';
                missing.push(label);
                field.classList.add('error-border');
            } else {
                field.classList.remove('error-border');
            }
        }
    });

    // 🔹 STEP 1 CUSTOM VALIDATIONS
    if (stepName === 'createstep1') {

        // Facility — fallback if data-id="mandatory" not set on component
        // Only validate in CREATE flow (edit staff already has facility assigned)
        if (!this.staffId) {
            if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
                if (!missing.includes('Facility')) missing.push('Facility');
            }
        }

        // 🔥 ROLES — c-tesseract-apps-primary-multi-combobox has no data-id,
        // so querySelectorAll cannot catch it. Validate via tracked JS prop directly.
        if (!this.ictUserType) {
            if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
                const rolesCmp = step.querySelector('c-tesseract-apps-primary-multi-combobox');
                if (rolesCmp) rolesCmp.classList.add('error-border');
                missing.push('Roles');
            } else {
                const rolesCmp = step.querySelector('c-tesseract-apps-primary-multi-combobox');
                if (rolesCmp) rolesCmp.classList.remove('error-border');
            }
        }

        // Address — unconditional, DOM-first then tracked prop fallback
        const addressField = step.querySelector('lightning-input-address')
                          || step.querySelector('[data-id="mandatory-address"]')
                          || step.querySelector('[data-id*="address"]');

        const street   = addressField ? addressField.street?.trim()    : this.street?.trim();
        const city     = addressField ? addressField.city?.trim()       : this.city?.trim();
        const province = addressField ? addressField.province?.trim()   : this.province?.trim();
        const postal   = addressField ? addressField.postalCode?.trim() : this.postalcode?.trim();
        const country  = addressField ? addressField.country?.trim()    : this.country?.trim();

        if (!street)    missing.push('Street');
        if (!city)      missing.push('Suburb');
        if (!province)  missing.push('State');
        if (!postal)    missing.push('Post Code');
        if (!country)   missing.push('Country');

          const contactField = step.querySelector('[data-id="contact"]');
         console.log('Contact Field:', contactField);

        if (contactField) {
            console.log('Contact Value:', contactField.value);
            const contact = (contactField.value || '').trim();

            // Validate only if user entered a value.
            // Required validation is already handled above.
            if (contact && !/^\d{10}$/.test(contact)) {
                missing.push('Contact Number must be exactly 10 digits');
            }
        }

        // 🔥 CONDITIONAL NICKNAME VALIDATION
        const preferNickname = step.querySelector('[data-id="preferNickname"]')
                            || step.querySelector('[field-name="Prefer_Nickname__c"]');
        const nicknameField  = step.querySelector('[data-id="nicknameField"]')
                            || step.querySelector('[field-name="Nickname__c"]');

        if (preferNickname?.value === true) {
            if (!nicknameField?.value || !nicknameField.value.trim()) {
                missing.push('Preferred Name');
                nicknameField?.reportValidity();
            } else {
                setTimeout(() => nicknameField.reportValidity(), 0);
            }
        }
    }

    // // 🔹 STEP 2 CUSTOM VALIDATIONS — Employment Role dropdown
    // if (stepName === 'createstep2' && !this.ictUserType) {

    //     // Employment Role custom dropdown
    //     if (!this.selectedEmploymentRole) {
    //         missing.push('Roles');
    //     }

    //     // Hourly Rate required for non-ICT users
    //     if (
    //         this.genralHourlyRate === null ||
    //         this.genralHourlyRate === undefined ||
    //         Number.isNaN(this.genralHourlyRate)
    //     ) {
    //         missing.push('Hourly Rate');
    //     }
    // }

    // 🔹 STEP 2 CUSTOM VALIDATIONS
    if (stepName === 'createstep2' && !this.ictUserType) {

        // Employment Role custom dropdown — no lightning-combobox, uses custom div/button
        const employmentRoleDropdown = step.querySelector('.employment-role-dropdown');

        if (!this.selectedEmploymentRole) {
            missing.push('Roles');
            // ✅ Add visual red border on the custom dropdown container
            if (employmentRoleDropdown) {
                employmentRoleDropdown.classList.add('error-border');
            }
        } else {
            // ✅ Remove red border when valid
            if (employmentRoleDropdown) {
                employmentRoleDropdown.classList.remove('error-border');
            }
        }

        // Hourly Rate required for non-ICT users
        if (
            this.genralHourlyRate === null ||
            this.genralHourlyRate === undefined ||
            Number.isNaN(this.genralHourlyRate)
        ) {
            missing.push('Hourly Rate');

            // Optional: highlight hourly rate input
            const hourlyRateInput = step.querySelector('[data-id="hourlyRate"]') 
                                || step.querySelector('lightning-input[name="hourlyRate"]');
            if (hourlyRateInput) hourlyRateInput.reportValidity?.();
        }
    }
        // 🔹 STEP 3 CUSTOM VALIDATIONS — Role picker (Create flow only)
        if (stepName === 'createstep3' && !this.ictUserType) {

            // Role custom dropdown — only required in create flow
            if (!this.staffId) {
                if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
                    missing.push('Role');
                }
            }
        }

        // 🔹 STEP 4 CUSTOM VALIDATIONS — TFT only when staff is NOT on ABN
        // if (stepName === 'createstep4') {
        //     const abnValue = (this.abn || '').toString().trim();
        //     const isABNStaff = !!abnValue;

        //     if (!isABNStaff) {
        //         const tftField = step.querySelector('[field-name="Tax_free_threshold__c"]');
        //         if (tftField && !tftField.value && tftField.value !== false) {
        //             missing.push('TFT (Tax Free Threshold)');
        //         }
        //     }
        // }


    // if (stepName === 'createstep4') {
    //     const tfnInput = step.querySelector('lightning-input[data-id="tfnInput"]');
    //     const abnInput = step.querySelector('lightning-input[data-id="abnInput"]');

    //     const rawTfn = tfnInput ? (tfnInput.value || '').toString().trim() : '';
    //     const rawAbn = abnInput ? (abnInput.value || '').toString().trim() : '';

    //     const tfnDigits = rawTfn.replace(/\D/g, '');
    //     const abnDigits = rawAbn.replace(/\D/g, '');

    //     if (!rawAbn && !rawTfn) {
    //         missing.push('Please enter ABN or TFN');
    //         return [...new Set(missing)];
    //     }

    //     if (rawAbn && abnDigits.length !== 11) {
    //         missing.push('Please enter a valid ABN (11 digits)');
    //         return [...new Set(missing)];
    //     }

    //     if (rawTfn && tfnDigits.length !== 9) {
    //         missing.push('Please enter a valid TFN (9 digits)');
    //         return [...new Set(missing)];
    //     }

    //     const isABNStaff = !!abnDigits;
    //     if (!isABNStaff) {
    //         const tftField = step.querySelector('[field-name="Taxfreethresholdc"]');
    //         if (tftField && (tftField.value === undefined || tftField.value === null || tftField.value === '')) {
    //             missing.push('Please select TFT / Tax Free Threshold');
    //             tftField.reportValidity?.();
    //             return [...new Set(missing)];
    //         }
    //     }
    // }


    if (stepName === 'createstep4') {

        // Use component values
        const rawTfn = (this.tfn || '').toString().trim();
        const rawAbn = (this.abn || '').toString().trim();

        const tfnDigits = rawTfn.replace(/\D/g, '');
        const abnDigits = rawAbn.replace(/\D/g, '');

        // Only ONE required (ABN OR TFN)
        if (!abnDigits && !tfnDigits) {
            missing.push('ABN or TFN');
            return [...new Set(missing)];
        }

        // Validate ABN only if entered
        if (abnDigits && abnDigits.length !== 11) {
            missing.push('Valid ABN (11 digits)');
            return [...new Set(missing)];
        }

        // Validate TFN only if entered
        if (tfnDigits && tfnDigits.length !== 9) {
            missing.push('Valid TFN (9 digits)');
            return [...new Set(missing)];
        }

        // TFT required only for TFN staff
        if (!abnDigits) {
            const tftField = step.querySelector(
                'lightning-input-field[field-name="Tax_free_threshold__c"]'
            );

            if (
                tftField &&
                (tftField.value === undefined ||
                tftField.value === null ||
                tftField.value === '')
            ) {
                missing.push('TFT / Tax Free Threshold');
                tftField.reportValidity?.();
                return [...new Set(missing)];
            }
        }
    }
        // ✅ REMOVE DUPLICATES
        return [...new Set(missing)];
} */

/* validateStepFields(stepName) {
    let missing = [];

    const step = this.template.querySelector(`[data-step="${stepName}"]`);
    if (!step) return missing;

    // 🔹 STANDARD FIELDS — lightning-input, lightning-input-field, lightning-combobox, lightning-textarea
    const fields = step.querySelectorAll(
        'lightning-input, lightning-input-field, lightning-combobox, lightning-textarea'
    );
    fields.forEach(f => {
        if (f.required) {
            const isValid = f.reportValidity();
            if (!isValid) {
                let label = f.dataset.label || f.label || f.fieldName || 'Field';
                label = label.replace(/__c/g, '').replace(/_/g, ' ');
                missing.push(label);
            }
        }
    });

    // 🔹 CUSTOM MULTI COMBOBOX (Facility) — requires data-id="mandatory" on the component
    const customFields = step.querySelectorAll('[data-id="mandatory"]');
    customFields.forEach(field => {
        if (field.tagName.includes('C-TESSERACT-APPS-MULTI-COMBOBOX')) {
            if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
                let label = field.dataset.label || 'Facility';
                missing.push(label);
                field.classList.add('error-border');
            } else {
                field.classList.remove('error-border');
            }
        }
    });

    // 🔹 STEP 1 CUSTOM VALIDATIONS
    if (stepName === 'createstep1') {
        // ... existing code ...
    }

    // 🔹 STEP 2 CUSTOM VALIDATIONS
    if (stepName === 'createstep2' && !this.ictUserType) {
        // ... existing code ...
    }

    // 🔹 STEP 3 CUSTOM VALIDATIONS
    if (stepName === 'createstep3' && !this.ictUserType) {
        if (!this.staffId) {
            if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
                missing.push('Role');
            }
        }
    }

    // 🔹 STEP 4 CUSTOM VALIDATIONS — ABN / TFN / ESA / USI / Super ABN
    if (stepName === 'createstep4') {

        // Get field values from tracked properties
        const rawTfn = (this.tfn || '').toString().trim();
        const rawAbn = (this.abn || '').toString().trim();

        const tfnDigits = rawTfn.replace(/\D/g, '');
        const abnDigits = rawAbn.replace(/\D/g, '');

        // ✅ FIX: Query ALL lightning-input-field elements in the step and filter by field-name
        const allFields = step.querySelectorAll('lightning-input-field');
        
        // Find the specific fields
        let esaField = null;
        let usiField = null;
        let superAbnField = null;
        
        allFields.forEach(field => {
            const fieldName = field.fieldName || field.getAttribute('field-name');
            if (fieldName === 'ESA__c') {
                esaField = field;
            } else if (fieldName === 'Unique_Superannuation_Identifier__c') {
                usiField = field;
            } else if (fieldName === 'Super_ABN__c') {
                superAbnField = field;
            }
        });

        // Get the actual values from the fields
        const rawEsa = esaField?.value ? String(esaField.value).trim() : '';
        const rawUsi = usiField?.value ? String(usiField.value).trim() : '';
        const rawSuperAbn = superAbnField?.value ? String(superAbnField.value).trim() : '';
        const superAbnDigits = rawSuperAbn.replace(/\D/g, '');

        console.log('🔍 ESA Value:', rawEsa);
        console.log('🔍 USI Value:', rawUsi);
        console.log('🔍 Super ABN Value:', rawSuperAbn);

        // ⭐ Validate ESA and USI cannot both be filled
        if (rawEsa && rawUsi) {
            // Add error class to both fields and their containers
            if (esaField) {
                esaField.classList.add('slds-has-error');
                const esaParent = esaField.closest('.floating-label');
                if (esaParent) esaParent.classList.add('slds-has-error');
            }
            if (usiField) {
                usiField.classList.add('slds-has-error');
                const usiParent = usiField.closest('.floating-label');
                if (usiParent) usiParent.classList.add('slds-has-error');
            }
            missing.push('ESA and USI cannot both be filled. Please enter only one.');
            return [...new Set(missing)];
        } else {
            // Remove error classes
            if (esaField) {
                esaField.classList.remove('slds-has-error');
                const esaParent = esaField.closest('.floating-label');
                if (esaParent) esaParent.classList.remove('slds-has-error');
            }
            if (usiField) {
                usiField.classList.remove('slds-has-error');
                const usiParent = usiField.closest('.floating-label');
                if (usiParent) usiParent.classList.remove('slds-has-error');
            }
        }

        // ⭐ Validate Super ABN if provided
        if (superAbnDigits && superAbnDigits.length !== 11) {
            if (superAbnField) {
                superAbnField.classList.add('slds-has-error');
                const superParent = superAbnField.closest('.floating-label');
                if (superParent) superParent.classList.add('slds-has-error');
            }
            missing.push('Valid Super Fund ABN (11 digits)');
            return [...new Set(missing)];
        } else {
            if (superAbnField) {
                superAbnField.classList.remove('slds-has-error');
                const superParent = superAbnField.closest('.floating-label');
                if (superParent) superParent.classList.remove('slds-has-error');
            }
        }

        // Only ONE required (ABN OR TFN)
        if (!abnDigits && !tfnDigits) {
            missing.push('ABN or TFN');
            return [...new Set(missing)];
        }

        // Validate ABN only if entered
        if (abnDigits && abnDigits.length !== 11) {
            missing.push('Valid ABN (11 digits)');
            return [...new Set(missing)];
        }

        // Validate TFN only if entered
        if (tfnDigits && tfnDigits.length !== 9) {
            missing.push('Valid TFN (9 digits)');
            return [...new Set(missing)];
        }

        // TFT required only for TFN staff
        if (!abnDigits) {
            let tftField = null;
            allFields.forEach(field => {
                const fieldName = field.fieldName || field.getAttribute('field-name');
                if (fieldName === 'Tax_free_threshold__c') {
                    tftField = field;
                }
            });

            if (
                tftField &&
                (tftField.value === undefined ||
                 tftField.value === null ||
                 tftField.value === '')
            ) {
                missing.push('TFT / Tax Free Threshold');
                tftField.reportValidity?.();
                return [...new Set(missing)];
            }
        }
    }

    // ✅ REMOVE DUPLICATES
    return [...new Set(missing)];
}
 */

validateStepFields(stepName) {
    let missing = [];

    const step = this.template.querySelector(
        `[data-step="${stepName}"]`
    );

    if (!step) {
        return missing;
    }

    // =========================================================
    // 1. STANDARD REQUIRED FIELDS
    // =========================================================
    const fields = step.querySelectorAll(
        'lightning-input, lightning-input-field, lightning-combobox, lightning-textarea'
    );

    fields.forEach(field => {
        if (field.required) {
            const isValid = field.reportValidity();

            if (!isValid) {
                let label =
                    field.dataset.label ||
                    field.label ||
                    field.fieldName ||
                    'Field';

                label = label
                    .replace(/__c/g, '')
                    .replace(/_/g, ' ');

                missing.push(label);
            }
        }
    });

    // =========================================================
    // 2. FACILITY VALIDATION
    // =========================================================
    const customFields = step.querySelectorAll(
        '[data-id="mandatory"]'
    );

    customFields.forEach(field => {
        if (
            field.tagName.includes(
                'C-TESSERACT-APPS-MULTI-COMBOBOX'
            )
        ) {
            if (
                !this.selctedMultipleFcailityValues ||
                this.selctedMultipleFcailityValues.length === 0
            ) {
                const label =
                    field.dataset.label || 'Facility';

                missing.push(label);
                field.classList.add('error-border');
            } else {
                field.classList.remove('error-border');
            }
        }
    });

    // =========================================================
    // 3. STEP 1 - ROLE AND CONTACT
    // =========================================================
    if (
        stepName === 'createstep1' &&
        !this.ictUserType
    ) {
        // ROLE
        if (
            !this.selectedRoleValues ||
            this.selectedRoleValues.length === 0
        ) {
            missing.push('Role');
        }

        // CONTACT NUMBER
        const contactField = step.querySelector(
            '[data-id="contact"]'
        );

        if (contactField) {
            const contact =
                (contactField.value || '').trim();

            if (
                contact &&
                !/^\d{10}$/.test(contact)
            ) {
                missing.push(
                    'Contact Number must be exactly 10 digits'
                );
            }
        }
    }

    // =========================================================
    // 4. STEP 1 - ADDRESS
    // =========================================================
    if (stepName === 'createstep1') {
        const addressField =
            step.querySelector('lightning-input-address') ||
            step.querySelector(
                '[data-id="mandatory-address"]'
            ) ||
            step.querySelector(
                '[data-id*="address"]'
            );

        const street = addressField
            ? addressField.street?.trim()
            : this.street?.trim();

        const city = addressField
            ? addressField.city?.trim()
            : this.city?.trim();

        const province = addressField
            ? addressField.province?.trim()
            : this.province?.trim();

        const postal = addressField
            ? addressField.postalCode?.trim()
            : this.postalcode?.trim();

        const country = addressField
            ? addressField.country?.trim()
            : this.country?.trim();

        if (!street) {
            missing.push('Street');
        }

        if (!city) {
            missing.push('Suburb');
        }

        if (!province) {
            missing.push('State');
        }

        if (!postal) {
            missing.push('Post Code');
        }

        if (!country) {
            missing.push('Country');
        }
    }

    // =========================================================
    // 5. STEP 2 - EMPLOYMENT ROLE AND HOURLY RATE
    // =========================================================
    if (
        stepName === 'createstep2' &&
        !this.ictUserType &&
        !this.supportCoordintionflag
    ) {
        // EMPLOYMENT ROLE
        if (!this.selectedEmploymentRole) {
            missing.push('Roles');
        }

        // HOURLY RATE
        if (
            this.genralHourlyRate === null ||
            this.genralHourlyRate === undefined ||
            this.genralHourlyRate === '' ||
            Number.isNaN(
                Number(this.genralHourlyRate)
            )
        ) {
            missing.push('Hourly Rate');
        }
    }

    // =========================================================
    // 6. STEP 3 - ROLE
    // =========================================================
    if (
        stepName === 'createstep3' &&
        !this.ictUserType
    ) {
        if (!this.staffId) {
            if (
                !this.selectedRoleValues ||
                this.selectedRoleValues.length === 0
            ) {
                missing.push('Role');
            }
        }
    }

    // =========================================================
    // 7. STEP 4 - ABN / TFN / SUPER FUND / ESA / USI / TFT
    // =========================================================
    // =========================================================
// 7. STEP 4 - ABN / TFN / SUPER FUND / ESA / USI / TFT
// =========================================================
if (
    stepName === 'createstep4' &&
    !this.supportCoordintionflag
) {
    // ---------------------------------------------------------
    // FIND ALL STEP 4 FIELDS
    // ---------------------------------------------------------
    const allFields = step.querySelectorAll(
        'lightning-input, lightning-input-field'
    );

    let abnField = null;
    let tfnField = null;
    let esaField = null;
    let usiField = null;
    let superAbnField = null;
    let tftField = null;

    allFields.forEach(field => {
        const fieldName =
            field.fieldName ||
            field.getAttribute('field-name');

        const dataId =
            field.dataset?.id;

        // ABN
        if (
            fieldName === 'ABN__c' ||
            dataId === 'ABN'
        ) {
            abnField = field;
        }

        // TFN
        if (
            fieldName === 'TFN__c' ||
            dataId === 'TFN'
        ) {
            tfnField = field;
        }

        // ESA
        if (fieldName === 'ESA__c') {
            esaField = field;
        }

        // USI
        if (
            fieldName ===
            'Unique_Superannuation_Identifier__c'
        ) {
            usiField = field;
        }

        // Super Fund ABN
        if (
            fieldName === 'Super_ABN__c'
        ) {
            superAbnField = field;
        }

        // Tax Free Threshold
        if (
            fieldName ===
            'Tax_free_threshold__c'
        ) {
            tftField = field;
        }
    });

    // ---------------------------------------------------------
    // GET VALUES
    // ---------------------------------------------------------
    const rawAbn =
        abnField?.value !== undefined
            ? String(abnField.value || '').trim()
            : String(this.abn || '').trim();

    const rawTfn =
        tfnField?.value !== undefined
            ? String(tfnField.value || '').trim()
            : String(this.tfn || '').trim();

    const rawEsa =
        esaField?.value !== undefined
            ? String(esaField.value || '').trim()
            : '';

    const rawUsi =
        usiField?.value !== undefined
            ? String(usiField.value || '').trim()
            : '';

    const rawSuperAbn =
        superAbnField?.value !== undefined
            ? String(superAbnField.value || '').trim()
            : '';

    const tftValue =
        tftField?.value !== undefined
            ? tftField.value
            : null;

    // Remove spaces, hyphens and other non-numeric characters
    const abnDigits = rawAbn.replace(/\D/g, '');
    const tfnDigits = rawTfn.replace(/\D/g, '');
    const superAbnDigits =
        rawSuperAbn.replace(/\D/g, '');

    // ---------------------------------------------------------
    // CLEAR PREVIOUS ERROR CLASSES
    // ---------------------------------------------------------
    [
        abnField,
        tfnField,
        esaField,
        usiField,
        superAbnField,
        tftField
    ].forEach(field => {
        if (field) {
            field.classList.remove(
                'slds-has-error'
            );
        }
    });

    // =========================================================
    // ABN / TFN VALIDATION
    // =========================================================

    // ---------------------------------------------------------
    // BOTH ABN AND TFN CANNOT BE ENTERED
    // ---------------------------------------------------------
    if (abnDigits && tfnDigits) {

        if (abnField) {
            abnField.classList.add(
                'slds-has-error'
            );
        }

        if (tfnField) {
            tfnField.classList.add(
                'slds-has-error'
            );
        }

        missing.push(
            'TFN or ABN only one field is required.'
        );
    }

    // ---------------------------------------------------------
    // ONE OF ABN OR TFN IS REQUIRED
    // ---------------------------------------------------------
    if (!abnDigits && !tfnDigits) {

        if (abnField) {
            abnField.classList.add(
                'slds-has-error'
            );
        }

        if (tfnField) {
            tfnField.classList.add(
                'slds-has-error'
            );
        }

        missing.push('ABN or TFN');
    }

    // ---------------------------------------------------------
    // ABN MUST BE 11 DIGITS
    // ---------------------------------------------------------
    if (
        abnDigits &&
        abnDigits.length !== 11
    ) {

        if (abnField) {
            abnField.classList.add(
                'slds-has-error'
            );
        }

        missing.push(
            'Valid ABN (11 digits)'
        );
    }

    // ---------------------------------------------------------
    // TFN MUST BE 9 DIGITS
    // ---------------------------------------------------------
    if (
        tfnDigits &&
        tfnDigits.length !== 9
    ) {

        if (tfnField) {
            tfnField.classList.add(
                'slds-has-error'
            );
        }

        missing.push(
            'Valid TFN (9 digits)'
        );
    }

    // =========================================================
    // ESA / USI VALIDATION
    // =========================================================

    // ESA and USI cannot both be entered
    if (rawEsa && rawUsi) {

        if (esaField) {
            esaField.classList.add(
                'slds-has-error'
            );
        }

        if (usiField) {
            usiField.classList.add(
                'slds-has-error'
            );
        }

        missing.push(
            'ESA and USI cannot both be filled. Please enter only one.'
        );
    }

    // =========================================================
    // SUPER FUND ABN VALIDATION
    // =========================================================

    if (
        superAbnDigits &&
        superAbnDigits.length !== 11
    ) {

        if (superAbnField) {
            superAbnField.classList.add(
                'slds-has-error'
            );
        }

        missing.push(
            'Valid Super Fund ABN (11 digits)'
        );
    }

    // =========================================================
    // TFT VALIDATION
    // =========================================================

    // TFT is required only when TFN is being used
    if (
        tfnDigits &&
        !abnDigits
    ) {

        if (
            tftField &&
            (
                tftValue === null ||
                tftValue === undefined ||
                tftValue === ''
            )
        ) {
            missing.push(
                'TFT / Tax Free Threshold'
            );

            tftField.reportValidity();
        }
    }
}

    // =========================================================
    // 8. PREFERRED NAME
    // =========================================================
    const preferNickname =
        step.querySelector(
            '[data-id="preferNickname"]'
        );

    const nicknameField =
        step.querySelector(
            '[data-id="nicknameField"]'
        );

    if (preferNickname?.value === true) {
        if (
            !nicknameField?.value ||
            !nicknameField.value.trim()
        ) {
            missing.push('Preferred Name');

            nicknameField?.reportValidity();
        } else {
            setTimeout(() => {
                nicknameField.reportValidity();
            }, 0);
        }
    }

// =========================================================
// BANK FIELD VALIDATION — Account Name / BSB / Account Number
// =========================================================
if (
    stepName === 'createstep4' &&
    !this.supportCoordintionflag
) {
    // const rawAccName =
    //     String(this.accountNameValue || '').trim();

    const rawBsb =
        String(this.bsbValue || '').trim();

    const rawAccNumber =
        String(this.accountNumberValue || '').trim();

    // Account Name is optional
    // If entered, only letters, spaces, hyphens and apostrophes are allowed
    // if (
    //     rawAccName &&
    //     !/^[A-Za-z0-9\s'-]+$/.test(rawAccName)
    // ) {
    //     this.showError(
    //         'Account Name must contain only letters, digits, spaces, hyphens or apostrophes.'
    //     );
    //     return;
    // }

    // BSB is optional
    // If entered, it must be exactly 6 digits
    if (
        rawBsb &&
        !/^\d{6}$/.test(rawBsb)
    ) {
        this.showError(
            'BSB must be exactly 6 digits.'
        );
        return;
    }

    // Account Number is optional
    // If entered, it must contain 6–10 digits
    if (
        rawAccNumber &&
        !/^\d{6,10}$/.test(rawAccNumber)
    ) {
        this.showError(
            'Account Number must be 6 to 10 digits.',
        );
        return;
    }
}

    // =========================================================
    // 9. REMOVE DUPLICATES
    // =========================================================
    return [...new Set(missing)];
}

    // TOAST
    showError(msg) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: msg,
                variant: 'error'
            })
        );
    }

resetWizard() {
    this.createCurrentStep = 'createstep1';


    // 👉 if you have other tracked fields, reset them here
}    

// handleCreateStepClick(event) {
//     const targetStep = event.target.value;

//     const stepOrder = {
//         createstep1: 1,
//         createstep2: 2,
//         createstep3: 3,
//         createstep4: 4,
//         createstep5: 5
//     };

//     const current = stepOrder[this.createCurrentStep];
//     const target = stepOrder[targetStep];

//     // Prevent skipping ahead
//     if (target > current + 1) {
//         const missingFields = this.validateStepFields(this.createCurrentStep);

//         if (missingFields.length > 0) {
//             this.dispatchEvent(
//                 new ShowToastEvent({
//                     title: 'Error',
//                     message: `Please fill required fields: ${missingFields.join(', ')}`,
//                     variant: 'error'
//                 })
//             );
//         }
//         return;
//     }

//     // Validate before moving forward
//     if (target > current) {
//         const missingFields = this.validateStepFields(this.createCurrentStep);

//         if (missingFields.length > 0) {
//             this.dispatchEvent(
//                 new ShowToastEvent({
//                     title: 'Error',
//                     message: `Please fill required fields: ${missingFields.join(', ')}`,
//                     variant: 'error'
//                 })
//             );
//             return;
//         }
//     }

//     // backward / valid next
//     this.createCurrentStep = targetStep;
// }

handleCreateStepClick(event) {
    const targetStep = event.target.value;

    const stepOrder = {
        createstep1: 1,
        createstep2: 2,
        createstep3: 3,
        createstep4: 4,
        createstep5: 5
    };

    const current = stepOrder[this.createCurrentStep];
    const target = stepOrder[targetStep];

    // ✅ Allow free backward navigation
    if (target <= current) {
        this.createCurrentStep = targetStep;
        return;
    }

    // ✅ Moving FORWARD: validate ALL steps between current and target
    const stepKeys = Object.keys(stepOrder); // ['createstep1','createstep2',...]

    for (let i = current; i < target; i++) {
        const stepToValidate = stepKeys[i - 1]; // stepOrder is 1-indexed, array is 0-indexed
        const missingFields = this.validateStepFields(stepToValidate);

        if (missingFields && missingFields.length > 0) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: `Step ${i} - Missing Required Fields`,
                    message: `Please fill required fields: ${missingFields.join(', ')}`,
                    variant: 'error'
                })
            );
            // Navigate user to the failing step
            this.createCurrentStep = stepToValidate;
            return;
        }
    }

    // ✅ All intermediate steps passed → allow the jump
    this.createCurrentStep = targetStep;
}

       
        handleSectionToggle(event) {
            const sectionId = event.currentTarget.dataset.id;
            const sectionElement = this.template.querySelector(`[data-section="${sectionId}"]`);
        
            if (!this.sectionFlags[sectionId]) {
                // First click: Set the section to true so it loads in the DOM
                this.sectionFlags[sectionId] = true;
            } else {
                // From second click onwards: Just toggle the hidden-section class
                sectionElement.classList.toggle('hidden-section');
            }
        
            // Toggle the icon dynamically
            // this.sectionIcons[sectionId] = sectionElement.classList.contains('hidden-section') ? '\u2B9C' : '\u2B9F';
            this.sectionIcons[sectionId] =
            sectionElement.classList.contains('hidden-section')
                ? { ...ICON_LEFT }
                : { ...ICON_DOWN };

        }
    // @track showRejectModal = false;
        _showRejectModal = false;
    @track comments = '';
    @track currentDocumentId = '';
    @api faclist=[];
    @track isExpiryRequired = false;
    @track LeaveEnable;
    @track taxValue = '';
    @track isVisible = false;
    @api
    showStaffForm(staffId) {
        this.staffId = staffId;
        this.isModalOpen = true; // ✅ Open modal or section
        console.log('CreateEditStaff: Form opened for Staff ID', staffId);
    }

    @wire(CurrentPageReference)
    currentPageRef;
  
    @api propertyValue;
    get propertyValue() {
      return this.currentPageRef.state.c__propertyValue;
    }
  
    @api orgnisationId;
    get orgnisationId() {
      return this.currentPageRef.state.c__orgID;
    }
    @api pagename;
    get pagename() {
      return this.currentPageRef.state.c__page;
    }
    /* @api typeOfUser; */
    @track Typeofuser;
    @track typeOfDocument;
    get bDisableFirst() {
        return this.pageNumber == 1;
    }
    get bDisableLast() {
        return this.pageNumber == this.totalPages;
    }
    @track pageSizeOptions = [5, 10, 25, 50];
    @track pageSize;
    @track totalPages;
    @track pageNumber = 1;
    @track records = [];
     @track roleDropDownForEmployment=false;
        allowanceMethodOptions = [
        { label: 'Use Pay Guide Rate', value: 'Fixed' },
        { label: 'Use Percentage Rule', value: 'Percentage' }
    ];

    get bDisableFirst() {
        return this.pageNumber == 1;
    }
    get bDisableLast() {
        return this.pageNumber == this.totalPages;
    }
  
     jobTypeOptions = [
       /*  { label: 'Full-time and part-time', value: 'Full-time and part-time' }, */
        { label: 'Full-time', value: 'Full-time' },
        { label: 'Part-time', value: 'Part-time' },
         { label: 'Casual', value: 'Casual' },
        { label: 'Contract', value: 'Contract' },
    ];
    schadsCategoryOptions = [
        { label: 'Social and community services employee', value: 'Social and community services employee' },
        { label: 'Crisis accommodation employee', value: 'Crisis accommodation employee' },
        { label: 'Family day care employee', value: 'Family day care employee' },
        { label: 'Home care employee-Disability care', value: 'Home care employee' }
    ];
    schadsLevelOptions = [
        { label: 'Level 1', value: 'Level 1' },
        { label: 'Level 2', value: 'Level 2' },
        { label: 'Level 3', value: 'Level 3' },
        { label: 'Level 4', value: 'Level 4' },
        { label: 'Level 5', value: 'Level 5' },
        { label: 'Level 6', value: 'Level 6' },
        { label: 'Level 7', value: 'Level 7' },
        { label: 'Level 8', value: 'Level 8' }
    ];

    schadsPayPointOptions = [
        { label: 'Pay Point 1', value: 'Pay Point 1' },
        { label: 'Pay Point 2', value: 'Pay Point 2' },
        { label: 'Pay Point 3', value: 'Pay Point 3' },
        { label: 'Pay Point 4', value: 'Pay Point 4' }
    ];
    //Child Care
    childCareCategoryOptions = [
        { label: 'Adult', value: 'Adult' }        
    ];
    childCareLevelOptions = [
        { label: 'Level 1', value: 'Level 1' },
        { label: 'Level 2', value: 'Level 2' },
        { label: 'Level 3', value: 'Level 3' },
        { label: 'Level 4', value: 'Level 4' },
        { label: 'Level 5', value: 'Level 5' },
        { label: 'Level 6', value: 'Level 6' },
        { label: 'Level 7', value: 'Level 7' },
        { label: 'Level 8', value: 'Level 8' }
    ];

    childCarePayPointOptions = [
        { label: 'Pay Point 1', value: 'Pay Point 1' },
        { label: 'Pay Point 2', value: 'Pay Point 2' },
        { label: 'Pay Point 3', value: 'Pay Point 3' }
    ];
    // Nursing Picklist Options
    nursingCategoryOptions = [
        { label: 'Nursing Care', value: 'Nursing Care' }
    ];

    nursingLevelOptions = [
        { label: 'Nursing Assistant', value: 'Nursing Assistant' },
        { label: 'Student Enroller Nurse', value: 'Student Enroller Nurse' },
        { label: 'Enrolled Nurse', value: 'Enrolled Nurse' },
        { label: 'Registered Nurse with 4 year degree', value: 'Registered Nurse with 4 year degree' },
        { label: 'Registered Nurse with a master degree', value: 'Registered Nurse with a master degree' },
        { label: 'Register Nurse - level 1', value: 'Register Nurse - level 1' },
        { label: 'Register Nurse - level 2', value: 'Register Nurse - level 2' },
        { label: 'Register Nurse - level 3', value: 'Register Nurse - level 3' },
        { label: 'Register Nurse - level 4', value: 'Register Nurse - level 4' },
        { label: 'Register Nurse - level 5', value: 'Register Nurse - level 5' },
        { label: 'Nurse Practitioner', value: 'Nurse Practitioner' },
        { label: 'Occupational Health Nurse - level 1', value: 'Occupational Health Nurse - level 1' },
        { label: 'Occupational Health Nurse - level 2', value: 'Occupational Health Nurse - level 2' },
        { label: 'Senior Occupational Health Clinical Nurse', value: 'Senior Occupational Health Clinical Nurse' },
        { label: 'Occupational Health Nurse - level 3', value: 'Occupational Health Nurse - level 3' },
        { label: 'AIN Level 2', value: 'AIN Level 2' },
        { label: 'AIN Level 3', value: 'AIN Level 3' },
        { label: 'Chef Level 5', value: 'Chef Level 5' },
        { label: 'Chef', value: 'Chef' },
        { label: 'Ajit Level 1', value: 'Ajit Level 1' },
        { label: 'Catering Assistant Level 3', value: 'Catering Assistant Level 3' },
        { label: 'Cleaner Level 3', value: 'Cleaner Level 3' },
        { label: 'Enrolled Nurse 1', value: 'Enrolled Nurse 1' },
        { label: 'Enrolled Nurse 2', value: 'Enrolled Nurse 2' },
        { label: 'Enrolled Nurse 3', value: 'Enrolled Nurse 3' },
        { label: 'Registered Nurse 1 to 3 years', value: 'Registered Nurse 1 to 3 years' },
        { label: 'Registered Nurse 2', value: 'Registered Nurse 2' },
        { label: 'Registered Nurse 4 to 7 years', value: 'Registered Nurse 4 to 7 years' },
        { label: 'Registered Nurse 8 years', value: 'Registered Nurse 8 years' },
        { label: 'ICU - Calvery Rate', value: 'ICU - Calvery Rate' }
    ];

    nursingPayPointOptions = [
        { label: '1st Year', value: '1st Year' },
        { label: '2nd Year', value: '2nd Year' },
        { label: '3rd Year', value: '3rd Year' },
        { label: 'Experienced', value: 'Experienced' },
        { label: 'Less than 21 years age', value: 'Less than 21 years age' },
        { label: '21 years of age and over', value: '21 years of age and over' },
        { label: 'Pay Point 1', value: 'Pay Point 1' },
        { label: 'Pay Point 2', value: 'Pay Point 2' },
        { label: 'Pay Point 3', value: 'Pay Point 3' },
        { label: 'Pay Point 4', value: 'Pay Point 4' },
        { label: 'Pay Point 5', value: 'Pay Point 5' },
        { label: 'Entry Rate', value: 'Entry Rate' },
        { label: 'Pay Point 6', value: 'Pay Point 6' },
        { label: 'Pay Point 7', value: 'Pay Point 7' },
        { label: 'Pay Point 8', value: 'Pay Point 8' },
        { label: 'Grade 1', value: 'Grade 1' },
        { label: 'Grade 2', value: 'Grade 2' },
        { label: 'Grade 3', value: 'Grade 3' },
        { label: 'Grade 4', value: 'Grade 4' },
        { label: 'Grade 5', value: 'Grade 5' },
        { label: 'Grade 6', value: 'Grade 6' },
        { label: 'No Cert / pay point 1', value: 'No Cert / pay point 1' },
        { label: 'Cert III', value: 'Cert III' }
    ];

    
    toggleDropdown(event) {
        event.stopPropagation(); // prevent bubbling from the button
        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            // Bind ensures 'this' refers to the component
            this._boundHandleClickOutside = this.handleClickOutside.bind(this);
            window.addEventListener('click', this._boundHandleClickOutside);
        } else {
            window.removeEventListener('click', this._boundHandleClickOutside);
        }
    }
    //manendra fr customcombobox
     get chevronIcon1() {
        return this.isOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }
     get chevronIcon() {
        return this.facilityDropDownOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }
     get chevronIcon2() {
        return this.isExpanded ? 'utility:chevrondown' : 'utility:chevronright';
    }


    get selectedOptionClass() {
        return this.selectedRoleValues.length > 0 ? 'selected-text slds-truncate' : 'placeholder-text slds-truncate';
    }

    get displayText() {
    const roles = this.selectedRoleValues;

    console.log('selectedRoleValues ==> ', JSON.stringify(roles));

    if (!roles || roles.length === 0) {
        return 'Select Roles';
    }

    const displayLabels = roles
        .filter(role =>
            this.selctedMultipleFcailityValues.includes(role.facilityValue)
        )
        .map(role => role.displaylabel)
        .filter(label => label); // safety guard

    const result = displayLabels.join(', ');

    console.log('displayText ==> ', result);

    return result;
 }
  
    
async fetchOptions() {
    console.log("[fetchOptions] START");
    console.log("staffId received:", this.staffId);

    if (!this.staffId) {
        console.warn("[fetchOptions] No staffId provided — aborting fetch");
        return;
    }

    try {
        // Step 1: Fetch available Role options
        console.log("Step 1: Fetching all available Role options from Facility...");
        console.log('selected facilities =>'+JSON.stringify(this.selctedMultipleFcailityValues));
        const allRoles = await getRoleOptions({ staffId: this.staffId });
        console.log("[getRoleOptions] Response received:", JSON.stringify(allRoles, null, 2));

        if (!allRoles || allRoles.length === 0) {
            console.warn("[getRoleOptions] Returned empty or null data");
        }

        // Step 2: Fetch already assigned Staff Roles
        console.log("Step 2: Fetching already assigned (Active) Staff Roles...");
        const activeRoles = await getStaffRoles({ staffId: this.staffId });
        console.log("[getStaffRoles] Response received:", JSON.stringify(activeRoles, null, 2));

      const activeRoleMap = new Map(
            (activeRoles || []).map(ar => [
                `${ar.RoleName__c}__${ar.Facility__c}`,
                ar.Id
            ])
      );
      const primaryRoleMap = new Map(
            (activeRoles || []).map(ar => [
                `${ar.RoleName__c}__${ar.Facility__c}`,
                ar.Primary__c === true
            ])
        );

     console.log('[ActiveRoleMap]', Array.from(activeRoleMap.entries()));
      //  this.selectedRoleValues = activeRoles || [];
      //  console.log("[selectedRoleValues] Active roles:", JSON.stringify(this.selectedRoleValues, null, 2));
        console.log("Step 3: Mapping role options and setting checked status...");
        const filteredRoles = allRoles.filter(role =>
            this.selctedMultipleFcailityValues.includes(role.Facility__c)
        );

        console.log('[Filtered Roles]', JSON.stringify(filteredRoles));

        this.roleoptionsforFacility = filteredRoles.map((role, index) => {

            const roleKey = `${role.Role_Name__c}__${role.Facility__c}`;
            const matchedStaffRoleId = activeRoleMap.get(roleKey);

            const isActive = Boolean(matchedStaffRoleId);
            const isPrimary = primaryRoleMap.get(roleKey) === true;

            return {
                id: role.Id,
                roleId: matchedStaffRoleId || null, // StaffRole__c Id
                label: role.Role_Name__c,
                value: role.Role_Name__c,
                facilityValue: role.Facility__c,
                facilityName: role.Facility__r?.Name,
                displaylabel: `${role.Role_Name__c} - ${role.Facility__r?.Name}`,

                checked: isActive,
                isActive: isActive,
                isPrimary: isPrimary,

                statusText: isActive ? 'Active' : 'Inactive',
                buttonClassRoles: this.getOptionButtonClassRoles(isActive),
                badgeClass: this.getBadgeClass(isActive),
                toggleTrackClass: this.getToggleTrackClass({ checked: isActive }),
                isDisabled: false,
                typeOfService: role.Facility__r.Type_of_Service__c
            };
        });

                // Build Selected Role Labels
        this.selectedRoleValueLabels = this.roleoptionsforFacility
            .filter(role => role.checked)
            .map(role => role.displaylabel);

        console.log('Selected Roles ==> ', JSON.stringify(this.selectedRoleValueLabels));


        /* Get Primary Role */
        const primaryRoleObj = this.roleoptionsforFacility
            .find(role => role.checked && role.isPrimary);

        this.selectedPrimaryRole = primaryRoleObj ? primaryRoleObj.displaylabel : null;

        console.log('Primary Role ==> ', this.selectedPrimaryRole);
     /*    console.log("[options] Final mapped options:", JSON.stringify(this.roleoptionsforFacility, null, 2)); */


        this.selectedRoleEmploymentValues = this.roleoptionsforFacility
        .filter(option => option.checked);
          this.selectedRoleValues = this.roleoptionsforFacility
                .filter(option => option.checked);
     /*    console.log(" [selectedRoleEmploymentValues] Populated:", JSON.stringify(this.selectedRoleEmploymentValues, null, 2)); */

        console.log("[selectedRoleValues] :", JSON.stringify(this.selectedRoleValues, null, 2));
          console.log(" latestSelctedRoleAndFacility:", this.latestSelctedRoleAndFacility);
        // Step 5: Fetch rates if selected role exists
        this.checkAndApplyTrackedRole();
        if (this.latestSelctedRoleAndFacility) {
            console.log("Step 5: Fetching rates for selectedEmploymentRole:", this.selectedEmploymentRole);
            console.log("Waiting 1.5s before fetching rates...");
            await new Promise(resolve => setTimeout(async () => {
                console.log("Calling fetchDropdownRoleWithRates() now...");
                await this.fetchDropdownRoleWithRates();
                console.log("[fetchDropdownRoleWithRates] Completed");
                resolve();
            }/* , 1500 */));
        } else {
            console.warn("[fetchOptions] No selectedEmploymentRole found, skipping rate fetch");
        }

    } catch (error) {
        console.error("[fetchOptions] Error occurred:", error);
        console.error("Stack trace:", error?.stack);
    } finally {
        console.log("[fetchOptions] END");
    }
}

 handleToggleActive(e) {
    const optionId = e.target.dataset.optionId;
    const isChecked = e.target.checked; // true/false from UI

    console.log("🔀 Toggle changed:", { optionId, isChecked });

    this.roleoptionsforFacility = this.roleoptionsforFacility.map(option => {
        if (option.id === optionId) {
            return {
                ...option,
                checked: isChecked,     // 👈 update checked so UI reflects toggle
                isActive: isChecked,    // 👈 keep isActive in sync
                buttonClass: this.getOptionButtonClass(isChecked),
                badgeClass: this.getBadgeClass(isChecked),
                statusText: isChecked ? "Active" : "Inactive",
                isDisabled: !isChecked,
                isPrimary: isChecked ? option.isPrimary : false, // ✅ NEW
            };
        }
        return option;
    });

    // If currently selected option becomes inactive → clear selection
    if (this.selectedOption && this.selectedOption.id === optionId && !isChecked) {
        this.selectedOption = null;
        this.dispatchEvent(new CustomEvent("selectionchange", {
            detail: { selectedOption: null }
        }));
    }

    // Dispatch toggle event for parent
    this.dispatchEvent(new CustomEvent("optiontoggled", {
        detail: { optionId, isChecked }
    }));

    this.updateSelectedRoles();
}
handlePrimaryToggle(event) {

    const optionId = event.target.dataset.optionId;
    const isChecked = event.target.checked;

    // 🔎 Get clicked option
    const clickedOption = this.roleoptionsforFacility.find(
        opt => opt.id === optionId
    );

    /* =====================================================
       ✅ NEW VALIDATION — Primary allowed only if Active
    ====================================================== */
    if (isChecked && !clickedOption.isActive) {

        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Warning',
                message: 'Primary Role can only be selected for an Active role.',
                variant: 'Warning'
            })
        );

        // revert UI toggle
        event.target.checked = false;
        return;
    }

    // count existing primary
    const alreadyPrimary = this.roleoptionsforFacility.find(
        opt => opt.isPrimary === true
    );

    // ❌ Prevent multiple primary roles
    if (isChecked && alreadyPrimary && alreadyPrimary.id !== optionId) {

        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Warning',
                message: 'Only one Primary Role can be selected.',
                variant: 'warning'
            })
        );

        event.target.checked = false;
        return;
    }

    // ✅ Apply selection
    this.roleoptionsforFacility =
        this.roleoptionsforFacility.map(opt => {

            if (opt.id === optionId) {
                return { ...opt, isPrimary: isChecked };
            }

            // auto-remove primary from others
            if (isChecked) {
                return { ...opt, isPrimary: false };
            }

            return opt;
        });

    this.updateSelectedRoles();
}



    handleSelectOption(e) {
        const optionId = e.target.dataset.optionId;
        const option = this.roleoptionsforFacility.find(opt => opt.id === optionId);
        if (!option) return;

        this.updateSelectedRoles();
    }

    //manendra fr custom combo
   updateSelectedRoles() {
    // Preserve original objects
            this.selectedRoleValues = this.roleoptionsforFacility
                .filter(option => option.checked);
        
        this.selectedRoleEmploymentValues = this.roleoptionsforFacility
                .filter(option => option.checked);
            // Preserve original objects here as wel

            // Reset selection if nothing active
            if (this.selectedRoleValues.length === 0) {
                this.selectedEmploymentRole = '';
            }

            console.log(
                '🔄 Active Role Objects:',
                JSON.stringify(this.selectedRoleValues)
            );

   
  }

    async fetchActiveRoles() {
    console.log(" [fetchActiveRoles] START");
    try {
        if (!this.staffId) {
            console.warn(" [fetchActiveRoles] No staffId provided.");
            return;
        }
        const result = await getActiveStaffRoles({ staffId: this.staffId });
        console.log(" Active Roles fetched:", JSON.stringify(result, null, 2));
          this.activeRoles = result.map(role => {
            return {
                RoleName: role.RoleName ? String(role.RoleName) : '--',
                CategoryType: role.CategoryType ? String(role.CategoryType) : '--',
                ClassificationLevel: role.ClassificationLevel ? String(role.ClassificationLevel) : '--',
                ClassificationPayType: role.ClassificationPayType ? String(role.ClassificationPayType) : '--',
                JobType: role.JobType ? String(role.JobType) : '--',
                HourlyRate: role.HourlyRate != null ? Number(role.HourlyRate).toFixed(2) : '--',
                SaturdayRate: role.SaturdayRate != null ? Number(role.SaturdayRate).toFixed(2) : '--',
                SundayRate: role.SundayRate != null ? Number(role.SundayRate).toFixed(2) : '--',
                PublicHolidayRate: role.PublicHolidayRate != null ? Number(role.PublicHolidayRate).toFixed(2) : '--',
                AfternoonShiftRate: role.AfternoonShiftRate != null ? Number(role.AfternoonShiftRate).toFixed(2) : '--',
                NightShiftRate: role.NightShiftRate != null ? Number(role.NightShiftRate).toFixed(2) : '--',
                SleepoverAllowance: role.SleepoverAllowance != null ? Number(role.SleepoverAllowance).toFixed(2) : '--'
            };
        });
    } catch (error) {
        console.error("[fetchActiveRoles] Error fetching active roles:", error);
    } finally {
        console.log(" [fetchActiveRoles] END");
    }
}
    async fetchDropdownRoleWithRates() {
        console.log(" [fetchDropdownRoleWithRates] START");
        console.log("staffId received:", this.staffId);
    

        if (!this.staffId) {
            console.warn("⚠️ [fetchDropdownRoleWithRates] No staffId provided, aborting fetch");
            return;
        }
        let roleAndFacility=this.latestSelctedRoleAndFacility.split('-');
        try {
            console.log(" Step 1: Fetching Staff Role with Rates...");
            const result = await getStaffRoleWithRates({
                staffId: this.staffId,
                roleName: roleAndFacility[0],
                facility:roleAndFacility[1]
            });
        /*     console.log("[getStaffRoleWithRates] Response received:", JSON.stringify(result, null, 2));
            console.log('result.facilityName ', result.facilityName);
            this.selectedDropDownFacilityValue=roleAndFacility[1];
            this.selectedEmploymentRole=roleAndFacility[0];
            this.selectedEmploymentRoleDisplayVlaue=roleAndFacility[0]+'-'+result.facilityName; */
            //manendra added to handle scenario when rates are not found for selected role but role details are returned 27-5
            if (!result) {

                console.warn('❌ No rates found for selected role');

                this.selectedDropDownFacilityValue = roleAndFacility[1];
                this.selectedEmploymentRole = roleAndFacility[0];
                this.selectedEmploymentRoleDisplayVlaue = roleAndFacility[0];

                // clear dropdowns
                this.jobType = '';
                this.categoryType = '';
                this.classificationLevel = '';
                this.classificationPayType = '';

                // clear rates
                this.genralHourlyRate = 0;
                this.sturdayHourlyRate = 0;
                this.sundayhourlyRate = 0;
                this.publicHolidayRate = 0;
                this.afterNoonShiftRate = 0;
                this.nightShiftRate = 0;
                this.sleepoverAllowance = 0;
                this.standardWeeklyRate = 0;
                /* this.oneBreakAllowance = 0;
                this.twoBreakAllowance = 0; */

                this.allowanceMethod = 'Fixed';

                console.log('✅ Old rate values cleared');

                return;
            }

            console.log('result.facilityName ', result.facilityName);
            console.log('Role name'+ roleAndFacility[0]);
             console.log('fac value'+roleAndFacility[1]);

            this.selectedDropDownFacilityValue = roleAndFacility[1];
            this.selectedEmploymentRole = roleAndFacility[0];
            this.selectedEmploymentRoleDisplayVlaue = roleAndFacility[0] + '-' + result.facilityName;
            this.currentEmploymentRoleKey = `${ roleAndFacility[0]}_${roleAndFacility[1]}`;

                //manendra added to handle scenario when rates are not found for selected role but role details are returned 27-5
            if (result && result.RoleName === roleAndFacility[0]) {
                console.log(" Matching Role Found:", result.RoleName);
                this.selectedEmploymentRole = result.RoleName;
                this.genralHourlyRate = result.HourlyRate || 0;
                this.sturdayHourlyRate = result.SaturdayRate || 0;
                this.sundayhourlyRate = result.SundayRate || 0;
                this.publicHolidayRate = result.PublicHolidayRate || 0;
                this.afterNoonShiftRate = result.AfternoonShiftRate || 0;
                this.nightShiftRate = result.NightShiftRate || 0;
                this.sleepoverAllowance = result.SleepoverAllowance || 0;
                this.oneBreakAllowance=result.alloawanceOnepaidbrerak ||0;
                this.twoBreakAllowance=result.allowanceTwoUnpaidbreak ||0;
                this.allowanceMethod=result.brokenShiftAllowance;
                this.standardWeeklyRate=result.standardWeeklyRate ||0
                this.jobType = result.jobType;
                this.categoryType = result.categoryType;
                this.classificationLevel = result.classificationLevel;
                this.classificationPayType = result.classificationPayType;


                console.log("[Rates Updated]");
                console.log("HourlyRate:", this.genralHourlyRate);
                console.log("SaturdayRate:", this.sturdayHourlyRate);
                console.log("SundayRate:", this.sundayhourlyRate);
                console.log("PublicHolidayRate:", this.publicHolidayRate);
                console.log("AfternoonShiftRate:", this.afterNoonShiftRate);
                console.log("NightShiftRate:", this.nightShiftRate);
                console.log("SleepoverAllowance:", this.sleepoverAllowance);
                 console.log("classificationPayType:", this.classificationPayType);
                console.log("oneBreakAllowance:", this.oneBreakAllowance);
                console.log("twoBreakAllowance:",  this.twoBreakAllowance);
                console.log("allowanceMethod:", this.allowanceMethod);
                console.log("standardWeeklyRate:", this.standardWeeklyRate);
                 console.log("this.jobType:",this.jobType);
                this.fetchFacility(roleAndFacility[1]);

                console.log(" [Combobox Values] Rebuilt for all selected roles:", JSON.stringify(this.selectedRoleEmploymentValues, null, 2));
            } else {
                console.warn(" [fetchDropdownRoleWithRates] No matching role found or rates unavailable");
                console.log("  Expected Role:", this.selectedEmploymentRole);
                console.log("  Returned Role:", result ? result.RoleName : " None");
            }

        } catch (error) {
            console.error(" [fetchDropdownRoleWithRates] Error occurred:", error);
        } finally {
            console.log(" [fetchDropdownRoleWithRates] END");
        }
    }//manendra

   /*  handleHourlyRateChange(event) {
    const value = event.target.value;
    this.genralHourlyRate = value ? parseFloat(value) : 0;
    console.log('Hourly Rate entered:', this.genralHourlyRate);
}*///manendra
// handleHourlyRateChange(event) {
//     const fieldName = event.target.name;
//     const value = event.target.value;
//     console.log(`Raw value from input ${fieldName}:`, value, typeof value);

//     // Convert to decimal
//     const decimalValue = value !== undefined && value !== null && value !== '' ? parseFloat(value) : null;
//     console.log(`Converted decimal ${fieldName}:`, decimalValue, typeof decimalValue);

//     switch(fieldName) {
//         case 'genralHourlyRate':
//             this.genralHourlyRate = decimalValue;
//             break;
//         case 'sturdayHourlyRate':
//             this.sturdayHourlyRate = decimalValue;
//             break;
//         case 'sundayhourlyRate':
//             this.sundayhourlyRate = decimalValue;
//             break;
//         case 'publicHolidayRate':
//             this.publicHolidayRate = decimalValue;
//             break;
//         case 'afterNoonShiftRate':
//             this.afterNoonShiftRate = decimalValue;
//             break;
//         case 'nightShiftRate':
//             this.nightShiftRate = decimalValue;
//             break;
//         case 'sleepoverAllowance':
//             this.sleepoverAllowance = decimalValue;
//             break;
//     }
//     console.log('Hourly Rate entered:', this.genralHourlyRate );
// }

// ===================================================================
// RATE CALCULATION / OVERRIDE (F2 + F3)
// ===================================================================
// Multipliers applied to the base hourly rate (move to org config if they must be configurable)
multipliers = {
    afternoon: 1.125,
    night: 1.15,
    saturday: 1.5,
    sunday: 2.0,
    holiday: 2.5
};
ordinaryWeeklyHours = 38;

// Popup state
@track showHourlyRateConfirmPopup = false;   // F2 - Confirm Hourly Rate Change
@track showAwardRatePopup = false;           // F3 - Award Rate Available
pendingHourlyRate = null;                    // value typed by user, waiting for F2 confirm
pendingAwardRates = null;                    // award rates fetched, waiting for F3 choice
manualRateBeforeAward = false;               // true when manual rate typed before award complete
_awardLookupSeq = 0;                         // ignore stale award lookups

// Award classification fully selected (Category + Employment Type + Level + Pay Point)
get isAwardClassificationComplete() {
    return !this.isFixedcategory &&
        (this.isSchadsAwards || this.isNursingAwards || this.isChildCareAwards) &&
        !!this.categoryType &&
        !!this.jobType &&
        !!this.classificationLevel &&
        !!this.classificationPayType;
}

handleHourlyRateChange(event) {
    const fieldName = event.target.name;
    const value = event.target.value;
    const decimalValue =
        value !== undefined && value !== null && value !== ''
            ? parseFloat(value)
            : null;

    // Base hourly rate has its own flow (recalculate + popups)
    if (fieldName === 'genralHourlyRate') {
        this.handleBaseHourlyRateChange(decimalValue);
        return;
    }

    // Any other rate = plain manual override, nothing else recalculated
    switch (fieldName) {
        case 'sturdayHourlyRate':
            this.sturdayHourlyRate = decimalValue;
            break;
        case 'sundayhourlyRate':
            this.sundayhourlyRate = decimalValue;
            break;
        case 'publicHolidayRate':
            this.publicHolidayRate = decimalValue;
            break;
        case 'afterNoonShiftRate':
            this.afterNoonShiftRate = decimalValue;
            break;
        case 'nightShiftRate':
            this.nightShiftRate = decimalValue;
            break;
        case 'sleepoverAllowance':
            this.sleepoverAllowance = decimalValue;
            break;
    }
    this.saveCurrentRoleDraft();
}

handleBaseHourlyRateChange(newRate) {
    // Empty / invalid -> keep empty, required validation will flag it
    if (newRate === null || Number.isNaN(newRate)) {
        this.genralHourlyRate = null;
        this.saveCurrentRoleDraft();
        return;
    }

    // Same value -> nothing to do
    if (Number(this.genralHourlyRate) === newRate) {
        return;
    }

    // F2: award classification already selected -> ask before recalculating
    if (this.isAwardClassificationComplete) {
        this.pendingHourlyRate = newRate;
        this.showHourlyRateConfirmPopup = true;
        this.restoreHourlyRateInput();  
        return;
    }

    // F3 / non-award: keep manual rate, remember it, recalc dependents
    this.genralHourlyRate = newRate;
    this.manualRateBeforeAward = true;
    this.recalculateRatesFromHourly();
    this.saveCurrentRoleDraft();
}

// Recalculate all dependent rates from the base hourly rate
recalculateRatesFromHourly() {
    const base = Number(this.genralHourlyRate);
    if (!base || Number.isNaN(base)) {
        return;
    }
    const m = this.multipliers;
    const r = n => parseFloat((base * n).toFixed(2));

    this.afterNoonShiftRate = r(m.afternoon);
    this.nightShiftRate     = r(m.night);
    this.sturdayHourlyRate  = r(m.saturday);
    this.sundayhourlyRate   = r(m.sunday);
    this.publicHolidayRate  = r(m.holiday);

    if (this.isSchadsAwards) {
        // Weekly rate = hourly x 38 (still editable by user afterwards)
        this.standardWeeklyRate = r(this.ordinaryWeeklyHours);
        this.applyAllowanceLogic();
    }
}

// ---------- F2 popup: Confirm Hourly Rate Change ----------
handleHourlyRateConfirm() {
    const newRate = this.pendingHourlyRate;
    this.showHourlyRateConfirmPopup = false;
    this.pendingHourlyRate = null;
    if (newRate === null || newRate === undefined) {
        return;
    }
    // Award classification fields are NOT touched
    this.genralHourlyRate = newRate;
    this.recalculateRatesFromHourly();
    this.saveCurrentRoleDraft();
}

handleHourlyRateCancel() {
    this.showHourlyRateConfirmPopup = false;
    this.pendingHourlyRate = null;
    this.restoreHourlyRateInput();
}

// Input still shows what user typed (property never changed) -> push old value back
restoreHourlyRateInput() {
    const input = this.template.querySelector('lightning-input[name="genralHourlyRate"]');
    if (input) {
        input.value = this.genralHourlyRate;
    }
}

// ---------- F3 popup: Award Rate Available ----------
handleKeepManualRate() {
    this.showAwardRatePopup = false;
    this.pendingAwardRates = null;
    this.manualRateBeforeAward = false;
    this.recalculateRatesFromHourly();
    this.saveCurrentRoleDraft();
}

handleUseAwardRate() {
    const rates = this.pendingAwardRates;
    this.showAwardRatePopup = false;
    this.pendingAwardRates = null;
    this.manualRateBeforeAward = false;
    if (rates) {
        this.applyAwardRates(rates);
    }
}

// ---------- Award lookup ----------
fetchAwardRates(jobTypeValue) {
    const params = {
        categoryType: this.categoryType,
        jobType: jobTypeValue,
        classificationType: this.classificationLevel,
        classificationPayType: this.classificationPayType
    };
    const seq = ++this._awardLookupSeq;

    let call;
    let normalise;

    if (this.isSchadsAwards) {
        call = getShadAwards(params);
        normalise = rec => ({
            hourly: rec.General_Hourly_pay_rate__c,
            night: rec.Night_shift_Hourly_Rate__c,
            publicHoliday: rec.Public_holiday_Hourly_Rate__c,
            saturday: rec.Saturday_Hourly_Rate__c,
            afternoon: rec.Afternoon_shift_Hourly_Rate__c,
            sunday: rec.Sunday_Hourly_Rate__c,
            sleepover: rec.Sleepover_Allowance__c,
            weekly: rec.Weekly_Pay_Rate__c
        });
    } else if (this.isNursingAwards) {
        call = getNursingAwrds(params);
        normalise = rec => ({
            hourly: rec.General_Hourly_Pay_Rate__c,
            night: rec.Night_Shift_Hourly_Rate__c,
            publicHoliday: rec.Public_Holiday_Hourly_Rate__c,
            saturday: rec.Saturday_Hourly_Rate__c,
            afternoon: rec.Afternoon_Shift_Hourly_Rate__c,
            sunday: rec.Sunday_Hourly_Rate__c,
            sleepover: 0
        });
    } else if (this.isChildCareAwards) {
        call = getChildcareAwrds(params);
        normalise = rec => ({
            hourly: rec.General_Hourly_Pay_Rate__c,
            night: rec.Night_Shift_Hourly_Rate__c,
            publicHoliday: rec.Public_Holiday_Hourly_Rate__c,
            saturday: rec.Saturday_Hourly_Rate__c,
            afternoon: rec.Afternoon_Shift_Hourly_Rate__c,
            sunday: rec.Sunday_Hourly_Rate__c,
            sleepover: 0
        });
    } else {
        return;
    }

    call
        .then(result => {
            if (seq !== this._awardLookupSeq) {
                return; // newer selection already in flight
            }
            console.log('Award lookup result', JSON.stringify(result));
            const rates = result && result.length > 0 ? normalise(result[0]) : null;
            this.handleAwardLookupResult(rates);
        })
        .catch(error => {
            console.error('Award lookup error:', error);
        });
}

handleAwardLookupResult(rates) {
    const hasAwardRate = !!rates && Number(rates.hourly) > 0;
    const hasManualRate = this.manualRateBeforeAward && Number(this.genralHourlyRate) > 0;

    // F3: manual rate typed before award + award rate exists -> ask user
    if (hasManualRate && hasAwardRate) {
        this.pendingAwardRates = rates;
        this.showAwardRatePopup = true;
        return;
    }

    // Manual rate exists but award has no configured rate -> keep manual untouched
    if (hasManualRate && !hasAwardRate) {
        this.manualRateBeforeAward = false;
        this.saveCurrentRoleDraft();
        return;
    }

    // No manual rate: normal award auto-populate (zeros when nothing configured)
    this.manualRateBeforeAward = false;
    this.applyAwardRates(rates || {
        hourly: 0, night: 0, publicHoliday: 0, saturday: 0,
        afternoon: 0, sunday: 0, sleepover: 0, weekly: 0
    });
}

applyAwardRates(rates) {
    this.genralHourlyRate = rates.hourly;
    this.nightShiftRate = rates.night;
    this.publicHolidayRate = rates.publicHoliday;
    this.sturdayHourlyRate = rates.saturday;
    this.afterNoonShiftRate = rates.afternoon;
    this.sundayhourlyRate = rates.sunday;
    this.sleepoverAllowance = rates.sleepover;

    if (this.isSchadsAwards) {
        this.standardWeeklyRate =
            rates.weekly !== undefined && rates.weekly !== null
                ? rates.weekly
                : parseFloat((Number(rates.hourly || 0) * this.ordinaryWeeklyHours).toFixed(2));
        this.applyAllowanceLogic();
    }
    this.saveCurrentRoleDraft();
}

resetRateOverrideState() {
    this.showHourlyRateConfirmPopup = false;
    this.showAwardRatePopup = false;
    this.pendingHourlyRate = null;
    this.pendingAwardRates = null;
    this.manualRateBeforeAward = false;
}

//manendra
    @track documentPointsMap = {};
    documentMetaMap = {}; 
   get options() {
        return [
        { label: 'Visa Status', value: 'Visa Status' },
        { label: 'Drivers Licence', value: 'Drivers Licence' },
        { label: 'Working With Vulnerable People', value: 'Working With Vulnerable People' },
        { label: 'Covid Immunisation', value: 'Covid Immunisation' },
        { label: 'Registration', value: 'Registration' },
        { label: 'Certificate', value: 'Certificate' },
      
        { label: 'Working With Children Check (WWCC)', value: 'Working With Children Check (WWCC)' },
        { label: 'NDIS Worker Screening', value: 'NDIS Worker Screening' },
        { label: 'NDIS Worker Orientation Certificate', value: 'NDIS Worker Orientation Certificate' },
        { label: 'Signed Code of Conduct', value: 'Signed Code of Conduct' },
        { label: 'Infection Control Training', value: 'Infection Control Training' },
        { label: 'First Aid Certificate', value: 'First Aid Certificate' },
        { label: 'Qualifications', value: 'Qualifications' },
        { label: 'Police Check', value: 'Police Check' },
        { label: 'Australian Passport', value: 'Australian Passport' },
        { label: 'Foreign Passport', value: 'Foreign Passport' },
        { label: 'Medicare Card', value: 'Medicare Card' },
        { label: 'Birth Certificate', value: 'Birth Certificate' },
        { label: 'Certificate of Identity', value: 'Certificate of Identity' },
        { label: 'Photo ID', value: 'Photo ID' },
        { label: 'Proof of Age Card', value: 'Proof of Age Card' },
        { label: 'Rating Authority', value: 'Rating Authority' },
        { label: 'Citizenship Certificate', value: 'Citizenship Certificate' },
        { label: 'Change of Name Certificate', value: 'Change of Name Certificate' },
        { label: 'Bank Statement 1', value: 'Bank Statement 1' },
        { label: 'Bank Statement 2', value: 'Bank Statement 2' },
        { label: 'Centrelink Card', value: 'Centrelink Card' },
        { label: 'DVA Card', value: 'DVA Card' },
        { label: 'Lease Agreement', value: 'Lease Agreement' },
        { label: 'Marriage Certificate', value: 'Marriage Certificate' },
        { label: 'Utility Bill 1', value: 'Utility Bill 1' },
        { label: 'Utility Bill 2', value: 'Utility Bill 2' },
        { label: 'Foreign Birth Certificate', value: 'Foreign Birth Certificate' },
        { label: 'Indigenous Reference', value: 'Indigenous Reference' },
        { label: 'Other', value: 'Other' },
    ];
    }
        @track dynamicDocumentTypes = [];



    handleErrorCss(event) {
    const field = event.target.fieldName;
    const isValid = event.target.reportValidity();
    console.log('isValid',isValid);

    this.fieldErrorMap[field] = !isValid;
}

    getFieldClass(fieldName) {
        return this.fieldErrorMap[fieldName] ? 'floating-label1' : 'floating-label';
    }
    get emailClass() {
        return this.getFieldClass('Email__c');
    }
     get DateOfBirthClass() {
        return this.getFieldClass('Date_Of_Birth__c');
    }

    handleMouseOver(event) {
        const img = event.target;
        img.style.transition = 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out'; // Add dissolve effect
        img.style.opacity = '0'; // Start fade-out for the current image
    
        setTimeout(() => {
            img.src = this.infoiconhover; // Change the image
            img.style.opacity = '1'; // Fade-in the new image
        }, 150); // Wait for the fade-out to complete
    }
    
    handleMouseOut(event) {
        const img = event.target;
        img.style.transition = 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out'; // Add dissolve effect
        img.style.opacity = '0'; // Start fade-out for the current image
    
        setTimeout(() => {
            img.src = this.infoicon; // Change back to the default image
            img.style.opacity = '1'; // Fade-in the default image
        }, 150); // Wait for the fade-out to complete
    }
    

    backTostaff(event){
         localStorage.removeItem('activeAdminStaffTab');
        const customEvent = new CustomEvent('staffevent', {
            detail: { message: 'Hello from Child!' }
        });
        this.dispatchEvent(customEvent);
    
      }
    @track disableedit = true;
   
    handleEmployee(event){
    this.employeeflag=true;
    this.invoiceFlag=false;
    this.taxationFlag=false;
    this.emergencyFlag=false;
    this.bankFlag=false;
    this.voluntaryFlag=false;
    this.employeeeditflag=false;
    this.invoiceeditFlag=false;
    this.taxationeditFlag=false;
    this.emergencyeditFlag=false;
    this.bankeditFlag=false;
    this.voluntaryeditFlag=false;
     this.trainingFlag = false;
     this.disableedit = true;
     this.historyFlag = false;
    localStorage.setItem('activeAdminStaffTab', 'staffEmployee');
     this.internalNotesFlag=false;
     this.notifyActivePopup();
    }
    handleInvoice(event){
        this.employeeflag=false;
        this.invoiceFlag=true;
        this.taxationFlag=false;
        this.emergencyFlag=false;
        this.bankFlag=false;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
         this.trainingFlag = false;
         this.disableedit = true;
         this.historyFlag = false;
            this.internalNotesFlag=false;
     this.notifyActivePopup();
            
    }
    handleTax(event){
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=true;
        this.emergencyFlag=false;
        this.bankFlag=false;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
        this.trainingFlag = false;
        this.disableedit = true;
        this.historyFlag = false;
         this.internalNotesFlag=false;
       
        localStorage.setItem('activeAdminStaffTab', 'staffTax');
         this.voluntaryMethod();
     this.notifyActivePopup();
    }
    handleVoluntary(event){
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=false;
        this.emergencyFlag=false;
        this.bankFlag=false;
        this.voluntaryFlag=true;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
         this.trainingFlag = false;
         this.disableedit = true;
         this.historyFlag = false;
            this.internalNotesFlag=false;
        this.voluntaryMethod();
     this.notifyActivePopup();
    }
    handleEmergency(event){
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=false;
        this.emergencyFlag=true;
        this.bankFlag=false;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
         this.trainingFlag = false;
         this.disableedit = true;
         this.historyFlag = false;
          this.internalNotesFlag=false;
     this.notifyActivePopup();
    }
    handleBank(event){
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=false;
        this.emergencyFlag=false;
        this.bankFlag=true;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
         this.trainingFlag = false;
         this.disableedit = true;
         this.historyFlag = false;
          this.internalNotesFlag=false;
     this.notifyActivePopup();
    }
    handletraining(event){
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=false;
        this.emergencyFlag=false;
        this.bankFlag=false;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
        this.trainingFlag = true;
        this.disableedit = false;
        this.historyFlag = false;
        this.internalNotesFlag=false;
        this.notifyActivePopup();
    }
     handleHistory(event){
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=false;
        this.emergencyFlag=false;
        this.bankFlag=false;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
        this.trainingFlag = false;
        this.historyFlag = true;
        this.disableedit = false;
        this.internalNotesFlag=false;
        localStorage.setItem('activeAdminStaffTab', 'staffHistory');
         this.loadHistory();
         this.notifyActivePopup();
    }

    handleInternalNotes(event){
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=false;
        this.emergencyFlag=false;
        this.bankFlag=false;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
        this.trainingFlag = false;
        this.historyFlag = false;
        this.internalNotesFlag=true;
        this.disableedit = false;
         localStorage.setItem('activeAdminStaffTab', 'staffInternalNotes');
         this.notifyActivePopup();
    }

handleRoleinEmploymentChange(event) {
    this.selectedEmploymentRole = event.detail.value; //manendra
    console.log('selected staff role 3 ==>'+this.selectedEmploymentRole);
    console.log('Role picked for hourly rate:', this.selectedEmploymentRole);
    this.fetchDropdownRoleWithRates();

}
    // @track supportCoordintorflag = false;
    _supportCoordintorflag = false;
    handleEditEmployee() {
        this.languageSearchTerm='';
            if (!this._stepSetFromUrl) {
            // Try reading from URL as fallback
            this.readStepFromUrl();
        }
        
        // ✅ Step 2: Only set default step if NOT set from anywhere
        if (!this._stepSetFromUrl) {
            this.createCurrentStep = this.taxationFlag ? 'createstep4' : 'createstep1';
        }
        
    // ❌ REMOVE THE DUPLICATE BLOCK BELOW
    // if (!this._stepSetFromUrl) {
    //     this.createCurrentStep = this.taxationFlag ? 'createstep4' : 'createstep1';
    // }
    
        this.fieldErrorMap = {};
        if (this.employeeflag) {
            if(this.supportCoordintionflag === false){
                this.employeeeditflag = true;
            } else {
                this.supportCoordintorflag = true;
            }
            this.successmessage='Employee Details updated successfully.';
            //this.ShowDocumentSection();
            this.totalfiles=[];
            this.parentStaffId=this.staffId; 
            this.disableedit = true;
            
            // this.primaryApproverValue=this.clientData[0].Make_Primary_as_Approver__c;
            // this.secondaryApproverValue=this.clientData[0].Make_Secondary_as_Approver__c; 
            // this.leaveLoadingRateVal = this.clientData[0].Leave_Loading_Rate__c;
            // console.log('Loaded custom/saved leaveLoadingRateVal ==>', this.leaveLoadingRateVal);
            // this.Nationality=this.clientData[0].Nationality__c;
            // const savedLangs = this.clientData[0].Languages__c;

            const clientRec = (this.clientData && this.clientData.length > 0) ? this.clientData[0] : {};
            this.primaryApproverValue = clientRec.Make_Primary_as_Approver__c;
            this.secondaryApproverValue = clientRec.Make_Secondary_as_Approver__c; 
            this.leaveLoadingRateVal = clientRec.Leave_Loading_Rate__c;
            console.log('Loaded custom/saved leaveLoadingRateVal ==>', this.leaveLoadingRateVal);
            this.Nationality = clientRec.Nationality__c;
            const savedLangs = clientRec.Languages__c;

            if (savedLangs) {
                // Handle both comma and semicolon separated values
                this.selectedLangs = savedLangs.split(/[;,]+/)
                    .map(lang => lang.trim())
                    .filter(Boolean);
            } else {
                this.selectedLangs = [];
            }

            this.Languages = this.LANGUAGE_OPTIONS.map(lang => {
                const isSelected = this.selectedLangs.includes(lang);
                return {
                    id: lang,
                    label: lang,
                    checked: isSelected,
                    buttonClass: 'option-button',
                    badgeClass: isSelected ? 'status-badge active' : 'status-badge inactive',
                    statusText: isSelected ? 'Active' : 'Inactive'
                };
            });

            console.log('📋 Selected Languages:', JSON.stringify(this.selectedLangs));
            console.log('✅ Updated Languages State:', JSON.stringify(this.Languages));
            console.log('✅ Parsed Selected Languages:', this.selectedLangs);
            console.log('Nationality123456:', this.clientData[0].Nationality__c);
            console.log('Languages:', this.clientData[0].Languages__c);
            this.hasRecords = this.DocumentTableData.length > 0;
            console.log('hasRecords:', this.hasRecords);
            console.log('📋 DocumentTableData:', JSON.stringify(this.DocumentTableData));
            


            this.fetchOptions();
            // this.voluntaryMethod();
             console.log(' this.secondaryApproverValue,this.primaryApproverValue',this.secondaryApproverValue+this.primaryApproverValue)

        } else if (this.invoiceFlag) {
            this.invoiceeditFlag = true;
        } else if (this.taxationFlag) {
            console.log('taxtype',this.taxationFlag);
            console.log('sathourrate', this.saturdayHourlyRate);
             console.log('employeetype', this.classificationPayType);
            console.log('HourlyRate', this.genralHourlyRate);
            this.successmessage='Tax updated successfully.';
             this.fetchOptions();
            this.taxationeditFlag = false;
            this.employeeeditflag = true;
            this.taxationFlag = false;
            // this.createCurrentStep = 'createstep4'
            this.pretaxOne=this.clientData[0].Pre_Tax_One_Value__c;
        this.pretaxtwo=this.clientData[0].Pre_Tax_Two_Value__c;
        this.pretaxThree=this.clientData[0].Pre_Tax_Three_Value__c;
        this.pretaxFour=this.clientData[0].Pre_Tax_Four_Value__c;
        this.pretaxFive=this.clientData[0].Pre_Tax_Five_Value__c;
        this.preTaxForSubmit=this.clientData[0].Pre_Tax_Calculator__c;
        this.postTaxLabelvalue=this.clientData[0].Post_Tax__c;
        } else if (this.emergencyFlag) {
            this.emergencyeditFlag = true;
        } else if (this.bankFlag) {
            this.bankeditFlag = true;
        } else if (this.voluntaryFlag) {
            this.voluntaryeditFlag = true;
            this.voluntaryMethod();
        } 
        this.fileName = '';
    }

    handleback() {
        this.isHome=true;
        this.isModalOpen=false;
        this.currentUrl='';
        this.employeeflag=true;
        if(this.editflag){
             this.employeeeditflag=true;
        }
        this.editflag=false;
    }

    handlereturn() {
        this.isHome=true;
        this.isViewDoc=false;
        this.currentUrl='';
        this.employeeflag=true;
         if(this.editflag){
             this.employeeeditflag=true;
        }
        this.editflag=false;
    }
    //  loadStaffAssignment() {
    //             getStaffAssignmentsbyId({ staffId: this.staffId })
    //                 .then(result => {
    //                     this.individualstaffassigments = result.map(assign => ({
    //                         ...assign,
    //                         modulename: this.capitalizeFirstLetter(assign.Module_Name__r?.Name ?? ''),
    //                         fullName: `${assign.Staff__r?.Name ?? 'N/A'} ${assign.Staff__r?.Last_Name__c ?? ''}`,
    //                         description: this.capitalizeFirstLetter(assign.Module_Name__r?.description__c ?? ''),
    //                         Dueby: assign.Due_Date__c ? new Date(assign.Due_Date__c).toLocaleDateString('en-GB') : '',
    //                         completeddate:assign.Completed_Date__c ? new Date(assign.Completed_Date__c).toLocaleDateString('en-GB') : '',
    //                         uiStatus: assign.Status__c=="Inprogress" ?"In Progress":assign.Status__c
                            
    //                     }));
    //                     console.log('Assign records', JSON.stringify(this.staffassigments));
    //                     console.log('individual records', JSON.stringify(this.individualstaffassigments));
    //                 })
    //                 .catch(error => {
    //                     console.error('Error fetching modules:', error);
    //                 });
    //         }

loadStaffAssignment() {
    getStaffAssignmentsbyId({ staffId: this.staffId })
        .then(result => {
            this.individualstaffassigments = result.map(assign => {
                
                const status = assign.Status__c;

                return {
                    ...assign,

                    modulename: this.capitalizeFirstLetter(assign.Module_Name__r?.Name ?? ''),
                    fullName: `${assign.Staff__r?.Name ?? 'N/A'} ${assign.Staff__r?.Last_Name__c ?? ''}`,
                    description: this.capitalizeFirstLetter(assign.Module_Name__r?.description__c ?? ''),
                    Dueby: assign.Due_Date__c 
                        ? new Date(assign.Due_Date__c).toLocaleDateString('en-GB') 
                        : '',
                    completeddate: assign.Completed_Date__c 
                        ? new Date(assign.Completed_Date__c).toLocaleDateString('en-GB') 
                        : '',

                    // ✅ UI LABEL
                    uiStatus: status === "Inprogress" ? "In Progress" : status,

                    // ✅ BADGE CLASS (NEW)
                    statusClass:
                        status === 'Completed'
                            ? 'status-pill status-success'
                        : status === 'Pending'
                            ? 'status-pill status-warning'
                        : status === 'Inprogress'
                            ? 'status-pill status-info'
                        : 'status-pill'
                };
            });

            console.log('individual records', JSON.stringify(this.individualstaffassigments));
        })
        .catch(error => {
            console.error('Error fetching modules:', error);
        });
}
            capitalizeFirstLetter(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

   /*  preTaxCalMethod(){
        if(this.clientData[0].Pre_Tax_One_Value__c){
            this.pretaxOne=this.clientData[0].Pre_Tax_One_Value__c;
        }else{
            this.pretaxOne=0;
        }

        if(this.clientData[0].Pre_Tax_Two_Value__c){
            this.pretaxtwo=this.clientData[0].Pre_Tax_Two_Value__c;
        }else{
            this.pretaxtwo=0;
        }
       
        if(this.clientData[0].Pre_Tax_Three_Value__c){
            this.pretaxThree=this.clientData[0].Pre_Tax_Three_Value__c;
        }else{
            this.pretaxThree=0;
        }
       
        if(this.clientData[0].Pre_Tax_Four_Value__c){
            this.pretaxFour=this.clientData[0].Pre_Tax_Four_Value__c;
        }else{
            this.pretaxFour=0;
        }
       
        if(this.clientData[0].Pre_Tax_Five_Value__c){
            this.pretaxFive=this.clientData[0].Pre_Tax_Five_Value__c;
        }else{
            this.pretaxFive=0;
        }
       
        if(this.clientData[0].Pre_Tax_Calculator__c){
            this.preTaxForSubmit=this.clientData[0].Pre_Tax_Calculator__c;
        }else{
            this.preTaxForSubmit=0;
        }
       

    }
    */
   /*  voluntaryMethod() {
        if (!this.clientData || !Array.isArray(this.clientData) || this.clientData.length === 0) {
            console.warn('⚠️ voluntaryMethod skipped: clientData not ready', this.clientData);
            return;
        }

        const client = this.clientData[0];

        const voluntaryContribution =
            client.Voluntary_Contribution__c ?? null;

        this.voluntaryContributionCureencyVal =
            client.Voluntary_Contribution_Fixed__c ?? null;

        this.voluntaryContributionPercentVal =
            client.Voluntary_Contribution_Percent__c ?? null;

        console.log(
            '💰 Voluntary Contribution (JSON):',
            JSON.stringify(
                {
                    voluntaryContribution,
                    currency: this.voluntaryContributionCureencyVal,
                    percent: this.voluntaryContributionPercentVal
                },
                null,
                2
            )
        );
    }
 */
   

    // @wire (organizationDetails)
    // wiredOrDetails(result){
    //     const { data, error } = result;
    //     if(data){
    //     this.orgId = data.listofPriceBook.Id;
    //     this.Typeofuser = data.listofPriceBook.Type_of_User__c;

    //     this.permanentLeaveLoadingRate = data.listofPriceBook.Leave_Loading_Rate__c;
    //     this.temporaryLeaveLoadingRate = data.listofPriceBook.Part_Time_Leave_Loading_Rate__c;
    //     this.LeaveLoadingEnable = !data.listofPriceBook.Leave_Loading__c;
    //     console.log(
    //         'Leave Loading Enabled:',
    //         data.listofPriceBook.Leave_Loading__c,
    //         'Field Disabled:',
    //         this.LeaveLoadingEnable
    //     );
    //     console.log('Permanent Leave Loading Rate:', this.permanentLeaveLoadingRate);
    //     console.log('Temporary Leave Loading Rate:', this.temporaryLeaveLoadingRate);
        
    //     console.log('UseerCheckTYpe', this.Typeofuser);
    //     if(this.Typeofuser=='ICT User'){
    //         this.ictUserType=true;
    //         this.LeaveEnable=false;
    //         console.log('Checkusertypee',this.Typeofuser);
    //     }else{
    //         this.ictUserType=false;
    //             this.LeaveEnable=true;
    //         console.log('Checkusertypee2',this.Typeofuser);
    //     }

    //     this.loadStaffAssignment();
    //    // console.log('orgdata roles '+JSON.stringify(this.OrgNisationRoles));
      
    //     } else if (error) {
           
    //     }
    // }

    loadOrganizationDetails() {
        organizationDetailsForRoster()
            .then((data) => {
                this.orgId = data.listofPriceBook.Id;
                this.Typeofuser = data.listofPriceBook.Type_of_User__c;
                this.accountingServices = data.listofPriceBook.Accounting_Services__c;

                this.permanentLeaveLoadingRate =
                    data.listofPriceBook.Leave_Loading_Rate__c;

                this.temporaryLeaveLoadingRate =
                    data.listofPriceBook.Part_Time_Leave_Loading_Rate__c;

                this.LeaveLoadingEnable =
                    !data.listofPriceBook.Leave_Loading__c;

                console.log(
                    'Leave Loading Enabled:',
                    data.listofPriceBook.Leave_Loading__c,
                    'Field Disabled:',
                    this.LeaveLoadingEnable
                );

                console.log(
                    'Permanent Leave Loading Rate:',
                    this.permanentLeaveLoadingRate
                );

                console.log(
                    'Temporary Leave Loading Rate:',
                    this.temporaryLeaveLoadingRate
                );

                console.log('User Type:', this.Typeofuser);

                if (this.Typeofuser === 'ICT User') {
                    this.ictUserType = true;
                    this.LeaveEnable = false;
                    console.log('ICT User');
                } else {
                    this.ictUserType = false;
                    this.LeaveEnable = true;
                    console.log('Non-ICT User');
                }

                this.loadStaffAssignment();
            })
            .catch((error) => {
                console.error('Error fetching organization details:', error);
            });
    }

    @track noimage;
    historyData = [];
    wiredHistoryResult;
   // @track isICtUserInViewForm=true;
    @track isFixedcategoryInViewForm=false;

    async fetchStaffImperatively() {
        try {
            console.log("🔥 IMPERATIVE CALL → getStaffById");

            const data = await getStaffById1({ recordId: this.staffId });

            console.log("✔ Imperative result:", JSON.parse(JSON.stringify(data)));
           this.clientData = data.map(rec => {
             const facilities = rec.Staff_Facilities__r || [];

                return {
                    ...rec,

                    activeRoles: rec.StaffRoles__r
                        ? rec.StaffRoles__r.map(r => r.RoleName__c)
                        : [],

                    activeRolesDisplay:
                        rec.StaffRoles__r && rec.StaffRoles__r.length
                            ? rec.StaffRoles__r.map(r => r.RoleName__c).join(', ')
                            : '',

                    activeFaciltyDisplay: facilities
                        .map(f => f.Facility__r?.Name)
                        .filter(Boolean)
                        .join(', '),

                    selectedFacilityIds: facilities
                        .map(f => f.Facility__c)
                        .filter(Boolean)
                };
            });

            // Image
            this.image = this.clientData[0].picture__c;
            this.xeroEmployeeId = this.clientData[0].Xero_Employee_ID__c || '';
            this.noimage = !this.image;
             this.voluntaryMethod();
            this.preTaxCalMethod();

            // Basic fields
            if (!sessionStorage.getItem('configureHourlyRateTrackedData')) {
                this.latestSelctedRoleAndFacility = this.clientData[0].SelectedRole__c;
            }
            this.superannuationValue=this.clientData[0].Superannuation_Inc_or_Exc__c;
            this.Nationality = this.clientData[0].Nationality__c;
            // this.genralHourlyRate=this.clientData[0].Hourly_Rate__c;//bug fix 05-12//MANENDRA COMMENTED AGAIN BCZ IN UPDATE METHOD HOURLY RATE WAS PREPOPULATING WITH OLD VALUE
            this.toggleValue = this.clientData[0].Status__c;
            this.toggleValueGeolocation=this.clientData[0].Enable_Geolocation__c;
             this.toggleValueShiftNotication=this.clientData[0].Shift_Notifications__c;
            // Address
            this.city = this.clientData[0].Address__City__s;
            this.country = this.clientData[0].Address__CountryCode__s;
            this.province = this.clientData[0].Address__StateCode__s;
            this.postalcode = this.clientData[0].Address__PostalCode__s;
            this.street = this.clientData[0].Address__Street__s;
            this.paidBreak=this.clientData[0].Paid_Break__c;

            this.tfn = this.clientData[0].TFN_number__c || '';
            this.abn = this.clientData[0].ABN_Number__c || '';
            // ✅ ONLY mark initialized if value exists
            this.isTfnInitialized = !!(this.tfn && this.tfn.replace(/\s/g, '').length);
            this.isAbnInitialized = !!(this.abn && this.abn.replace(/\s/g, '').length);

            console.log("TFN:", this.tfn);
            console.log("ABN:", this.abn);

            this.lastName = this.clientData[0].Last_Name__c;
            this.firstName = this.clientData[0].First_Name__c;
            this.Typeofuser = this.clientData[0].Type_of_User__c;
            console.log('Usertypechecking',this.Typeofuser);
            //this.StaffFacility = this.clientData[0].Facility__c;
            this.StaffFacility = this.clientData[0].Staff_Facilities__r
                ? this.clientData[0].Staff_Facilities__r
                    .map(f => f.Facility__c)
                    .filter(Boolean)
                : [];
            this.DisplayRole = this.clientData[0].activeRolesDisplay;
            this.activeFaciltyDisplay=this.clientData[0].activeFaciltyDisplay
          //  this.selectedRoleValues = this.clientData[0].activeRoles || [];//bug fix 05-12
          const staff = data[0];

        console.log('🔥 Contacts from backend:', staff.Staff_Contacts__r);

        if (staff.Staff_Contacts__r && staff.Staff_Contacts__r.length > 0) {

        this.contactList = staff.Staff_Contacts__r.map(con => {

            const firstName = con.First_Name__c || '';

            return {
                id: Date.now() + Math.random(),
                recordId: con.Id,

                firstName: firstName,
                lastName: con.Last_Name__c || '',
                relationship: con.Relationship__c || '',
                contactNumber: con.Phone__c || '',
                email: con.Email__c || '',
                contactType: con.Name || '',

                notify: false,

                firstNamePlaceholder: 'Enter First Name',
                lastNamePlaceholder: 'Enter Last Name',
                relationshipPlaceholder: 'Enter Relationship',

                // 🔥 FIX HERE
                phonePlaceholder: firstName.trim()
                    ? '* Enter Contact Number'
                    : 'Enter Contact Number',

                emailPlaceholder: 'Enter Email Address',

                showAdd: true,
                addButtonClass: 'add-visible'
            };
        });

    } else {

            console.warn('⚠ No contacts found, creating default row');

            this.contactList = [{
                id: Date.now(),
                recordId: null,

                firstName: '',
                lastName: '',
                relationship: '',
                contactNumber: '',
                email: '',
                contactType: '',

                notify: false,

                firstNamePlaceholder: 'Enter First Name',
                lastNamePlaceholder: 'Enter Last Name',
                relationshipPlaceholder: 'Enter Relationship',
                phonePlaceholder: 'Enter Contact Number',
                emailPlaceholder: 'Enter Email Address',

                showAdd: true,
                addButtonClass: 'add-visible'
            }];
        }

        const existingOptions = this.contactTypeOptions || [];

        const typeSet = new Set();

        // 👉 Add existing options (except "Add New")
        existingOptions.forEach(opt => {
            if (opt.value && opt.value !== 'Add New Contact Type') {
                typeSet.add(opt.value);
            }
        });

        // 👉 Add backend contact types
        if (staff.Staff_Contacts__r) {
            staff.Staff_Contacts__r.forEach(con => {
                if (con.Name) {
                    typeSet.add(con.Name);
                }
            });
        }

        // 👉 Convert to dropdown format (sorted)
        const sortedTypes = Array.from(typeSet).sort();

        // 👉 Final dropdown
        this.contactTypeOptions = [
            ...sortedTypes.map(type => ({
                label: type,
                value: type
            })),
            { label: 'Add New', value: 'Add New Contact Type' }
        ];

        console.log('✅ Final contactTypeOptions:', this.contactTypeOptions);


        // 🔹 Use Set to avoid duplicates
        const allTypes = new Set();

        // Collect from backend
        if (staff.Staff_Contacts__r) {
            staff.Staff_Contacts__r.forEach(con => {
                if (con.Name) {
                    allTypes.add(con.Name);
                }
            });
        }

        // 🔹 Separate types
        const customTypes = [];
        const defaultTypes = new Set(['Emergency']); // only default

        allTypes.forEach(type => {
            if (!defaultTypes.has(type)) {
                customTypes.push({
                    label: type,
                    value: type,
                    cssClass: 'slds-text-body_regular'
                });
            }
        });

        // 🔹 Assign customContactTypes (ONLY non-default values)
        this.customContactTypes = customTypes;

        // 🔹 Build main dropdown options
        this.contactTypeOptions = [
            { label: 'Emergency', value: 'Emergency' }, // always present
            ...customTypes.map(t => ({
                label: t.label,
                value: t.value
            })),
            { label: 'Add New', value: 'Add New Contact Type' } // always last
        ];

        console.log('✅ contactTypeOptions:', this.contactTypeOptions);
        console.log('✅ customContactTypes:', this.customContactTypes);
            this.DisplayLanguages = this.clientData[0].Languages__c;
            this.selectedLangs = this.clientData[0].Languages__c
                ? this.clientData[0].Languages__c.split(";")
                : [];//bug fix 05-12
                        this.loadDocumentTypes();
                        this.fetchFacility(this.StaffFacility);

                        // 🔥 Child Docs Processing (same as wire)
                        const childRec = this.clientData[0].Child_Staffs__r || [];
                        let processedDocs = [];
                        let totalPoints = 0;

                        childRec.forEach(rec => {
                            const status = rec.Status__c || 'Pending';
                            totalPoints += Number(rec.Points__c) || 0;

                            let row = {
                                ...rec,
                                Status__c: status,
                                statusClass:
                                    status === 'Approved'
                                        ? 'status-approved'
                                        : status === 'Rejected'
                                        ? 'status-rejected'
                                        : 'status-pending',

                                isPending: status === 'Pending',
                                isApproved: status === 'Approved',
                                isRejected: status === 'Rejected',

                                disableApprove: status !== 'Pending',
                                disableReject: status !== 'Pending',

                                FormattedDate: rec.Expiry_Date__c
                                    ? new Date(rec.Expiry_Date__c).toLocaleDateString('en-GB')
                                    : '',

                                //ComplianceFormatted: rec.Compliance__c,

                            //     ComplianceFormatted:
                            //         rec.Compliance__c === true ? 'True' :
                            //         rec.Compliance__c === false ? 'False' :
                            //         rec.Compliance__c ? String(rec.Compliance__c) : '',

                            //     KeyVal: rec.key__c || ''
                            // };

                            ComplianceFormatted:
                                rec.Compliance__c === true ? 'Yes' :
                                rec.Compliance__c === false ? 'No' :
                                rec.Compliance__c ? String(rec.Compliance__c) : '',

                            complianceClass:
                                rec.Compliance__c === true
                                    ? 'status-pill status-active'
                                    : rec.Compliance__c === false
                                    ? 'status-pill status-inactive'
                                    : '',

                            KeyVal: rec.key__c || '' 
                            };


                            processedDocs = [...processedDocs, row];
                        });

                        this.totalPoints = totalPoints;

                        console.log("📄 Imperative processed docs:", processedDocs);

                        this.fetchMultiFaciltyOptions();

                        // 🔥 Pagination same as wire
                        this.initializePagination(processedDocs);
                        
                        if(this.Typeofuser== 'ICT User'){
                            this.ictUserType=true;
                            console.log('checkUsertype1',this.ictUserType);
                            }else{
                            this.ictUserType=false;
                            console.log('checkUsertype2',this.ictUserType);
                            }
                    } catch (error) {
                        console.error("❌ Imperative error:", error);
                        this.handleError(error);
                    }
                    
                }

                initializePagination(docList) {
                    console.log("🟦 INITIALIZING PAGINATION");

                    // Store full list
                    this.records = [...docList];
                    this.totalRecords = this.records.length;

                    // Set default page size if not set
                    if (!this.pageSize) {
                        this.pageSize = 5;
                    }

                    console.log("📘 Total Records:", this.totalRecords);
                    console.log("📏 Page Size:", this.pageSize);

                    // Reset to first page
                    this.pageNumber = 1;

                    // Set flags for UI
                    this.hasRecords = this.totalRecords > 0;
                    this.noRecordsFlag = this.totalRecords === 0;
                    
                    console.log("✅ hasRecords:", this.hasRecords);
                    console.log("✅ noRecordsFlag:", this.noRecordsFlag);

                    // Run pagination
                    this.paginationHelper();
                }

            /*   @wire(getStaffHistory, { staffId: '$staffId' })
                wiredHistory(result) {
                    this.wiredHistoryResult = result; // 🔁 Save wire result to use for refresh

                    const { data, error } = result;
                    console.log('STAFFID-------------------->' + this.staffId);
                    console.log('HISTORY DATA-------------------->', JSON.stringify(result));

                    if (data) {

                        const filtered = data.filter(item => {
                                const isIdValue = (val) =>
                                    val && typeof val === 'string' && /^[a-zA-Z0-9]{15,18}$/.test(val);

                                // If both old and new values are IDs => skip this record
                                if (isIdValue(item.OldValue) && isIdValue(item.NewValue)) {
                                    return false;
                                }
                                return true;
                            });
                        this.historyData = filtered.map(item => {
                            const fieldName = item.Field === 'Facility__c'
                                ? 'Facility'
                                : (item.Field === 'created' ? 'Created' : item.Field);

                            return {
                                id: item.Id,
                                field: fieldName,
                                field1: fieldName === 'Facility' ? this.facilityPreferredName : '', // ✅ set field1
                                oldValue: item.OldValue,
                                newValue: item.NewValue,
                                changedBy: item.CreatedBy.Name,
                                date: this.formatDate(item.CreatedDate)
                            };
                        });
                    } else if (error) {
                        this.error = error;
                    }
                } */
            //MANENDRA ADDED FOR HISTORY FACILITY CHANGE
                loadHistory() {
                console.log('Calling history API with staffId:', this.staffId);

                getStaffHistory({ staffId: this.staffId })
                    .then(data => {
                        console.log('History Data:', JSON.stringify(data));

                        // 🔥 IMPORTANT CHANGE HERE
                        this.processHistoryData(data);

                    })
                    .catch(error => {
                        console.error('History Error:', error);
                    });
                }
                processHistoryData(data) {

                let grouped = {};
                let finalList = [];

                data.forEach(item => {

                    let key = item.CreatedDate; // 🔥 group by timestamp

                    if (!grouped[key]) {
                        grouped[key] = {
                            added: [],
                            removed: [],
                            user: item.CreatedBy,
                            date: item.CreatedDate
                        };
                    }

                    if (item.Source === 'Facility') {

                        // CREATED → ADDED
                        if (item.Field.includes('created')) {
                            grouped[key].added.push(item.FacilityName);
                        }

                        // ACTIVE FIELD
                        else if (item.Field.includes('Active')) {

                            if (item.NewValue === 'true') {
                                grouped[key].added.push(item.FacilityName);
                            }

                            if (item.NewValue === 'false') {
                                grouped[key].removed.push(item.FacilityName);
                            }
                        }
                    }
                });

                // 🔥 Convert grouped data to rows
                Object.keys(grouped).forEach(key => {

                    let record = grouped[key];

                    finalList.push({
                        id: 'facility-' + key, // ✅ unique per change
                        field: 'Facilities',

                        oldValue: record.removed.length
                            ? record.removed.join(', ')
                            : '',

                        newValue: record.added.length
                            ? record.added.join(', ')
                            : '',

                        changedBy: record.user,
                        date: this.formatDate(record.date)
                    });
                });

                this.historyData = finalList;
            }//MANENDRA ADDED FOR HISTORY FACILITY CHANGE
            formatDate(dateStr) {
            const dateObj = new Date(dateStr);
            const options = {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            };
            return new Intl.DateTimeFormat('en-GB', options).format(dateObj);
        }

    

     onFileUpload(event) {        
        this.isattachError=false;
        if (event.target.files.length > 0) {
            this.selectedFilesToUpload = event.target.files;      
            this.file = this.selectedFilesToUpload[0];
            this.fileName = this.selectedFilesToUpload[0].name.split(" ").join("");
            this.fileType = this.selectedFilesToUpload[0].type;
            this.fileSize = this.selectedFilesToUpload[0].size;     
            
            if (this.file.size > this.MAX_FILE_SIZE || this.file.size < this.MIN_FILE_SIZE) {  
                this.isattachError=true;
            }
            //create an intance of File
            this.fileReaderObj = new FileReader();

            //this callback function in for fileReaderObj.readAsDataURL
            this.fileReaderObj.onloadend = (() => {        
                //get the uploaded file in base64 format
                let fileContents = this.fileReaderObj.result;
                fileContents = fileContents.substr(fileContents.indexOf(',')+1);
                
                //read the file chunkwise
                let sliceSize = 1024;           
                let byteCharacters = atob(fileContents);
                let bytesLength = byteCharacters.length;
                let slicesCount = Math.ceil(bytesLength / sliceSize);                
                let byteArrays = new Array(slicesCount);
                for (let sliceIndex = 0; sliceIndex < slicesCount; ++sliceIndex) {
                    let begin = sliceIndex * sliceSize;
                    let end = Math.min(begin + sliceSize, bytesLength);                    
                    let bytes = new Array(end - begin);
                    for (let offset = begin, i = 0 ; offset < end; ++i, ++offset) {
                        bytes[i] = byteCharacters[offset].charCodeAt(0);         
                    }
                    byteArrays[sliceIndex] = new Uint8Array(bytes);
                }
                
                //from arraybuffer create a File instance
                this.myFile =  new File(byteArrays, this.fileName, { type: this.fileType });
                
                //callback for final base64 String format
                let reader = new FileReader();
                reader.onloadend = (() => {
                    let base64data = reader.result;
                    this.base64FileData = base64data.substr(base64data.indexOf(',')+1);
                });
                reader.readAsDataURL(this.myFile);                                 
            });
            this.fileReaderObj.readAsDataURL(this.file);
        }
        this.showSpinner = false;
        console.log('fileName>>',this.fileName);
        console.log('file prepared');
      
       
    }   


    /* async handleSubmit(event) {
        console.log("🚀 SUBMIT STARTED");
        if (this.toggleValue &&  this.previousToggleValue === false) {
            console.log('toggleValue ==>'+this.toggleValue);
            try {
                const limitReached = await isStaffLimitReached(); 
                if (limitReached) { 
                    //  BLOCK ACTIVATION
                    this.showToast(
                        'Limit reached',
                        'Staff limit reached. Please upgrade your plan.',
                        'error'
                    ); 
                    return; // ❗ STOP HERE
                } 
            } catch (error) {
                console.error('Limit check error:', error);
                return;
            }
        }

        event.preventDefault(); // stop default submit
        console.log('taxflag',this.taxationFlag);
        console.log('taxflag',this.taxationeditFlag);
        console.log(' Roles to sync:', JSON.stringify(this.selectedRoleValues));
        console.log(' Dropdown Selected Role:', this.selectedEmploymentRole);
        console.log('Hourly Rate entered IN SUBMIT:', this.genralHourlyRate );
        const fields = event.detail.fields;
        // -----------------------------------
        // 1️⃣ VALIDATION BEFORE FIELDS CREATION
        // -----------------------------------

        
        if(this.selctedMultipleFcailityValues.length===0){
            this.dispatchEvent(
                new ShowToastEvent({
                     title: 'Error',
                     message: 'Please select at least one Facility.',
                    variant: 'error',
                })
            );
            return;  
        }

        if(!this.ictUserType){
            const activeRoles = (this.selectedRoleValues || []).filter(
            role =>
                this.selctedMultipleFcailityValues.includes(role.facilityValue)
            );
            
            console.log('Selected Roles:', JSON.stringify(this.selectedRoleValues));
            console.log('Selected Facilities:', JSON.stringify(this.selctedMultipleFcailityValues));
            console.log('Active Roles:', JSON.stringify(activeRoles));
            
            if (activeRoles.length === 0) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Please select at least one Role.',
                        variant: 'error',
                    })
                );
                return;
            }
        }
        if (!this.ictUserType  && this.taxationeditFlag == false){
           // console.log('  this.selectedRoleValues  in submit : ',JSON.stringify(this.selectedRoleValues));
            //console.log('  this.selectedRoleValues length in submit : ',this.selectedRoleValues.length);
            
            if ( !this.selectedEmploymentRole) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Please select a Role in Employment section.',
                        variant: 'error',
                    })
                );
                return;  
            }

        }

        if (this.ictUserType==false && this.taxationeditFlag == false) {
            //if (this.ictUserType==false ) {
            if (this.genralHourlyRate === null || this.genralHourlyRate === undefined || Number.isNaN(this.genralHourlyRate)) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Hourly Rate is required in Employment Section.',
                        variant: 'error',
                    })
                );
                return; 
            } 
        }
        if (fields.Prefer_Nickname__c === true &&(!fields.Nickname__c || fields.Nickname__c.trim() === '')) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please enter a Nickname when Prefer Nickname is selected.',
                    variant: 'error'
                })
            );
            return; 
        }
        if (this.taxationeditFlag == false && !fields.Contact_Number__c) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: ' Contact Number is required.',
                    variant: 'error',
                })
            );
            return; 
        }

        for (let i = 0; i < this.contactList.length; i++) {

            const row = this.contactList[i];

            const firstName = row.firstName ? row.firstName.trim() : '';
            const phoneRaw = row.contactNumber ? row.contactNumber.toString() : '';
            const email = row.email ? row.email.trim() : '';

            // 🔹 Clean phone
            const phone = phoneRaw.replace(/\D/g, '');

            // 🔥 Rule 1: FirstName entered but phone empty
            if (firstName && !phone) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: `Row ${i + 1}: Contact Number is required when First Name is entered.`,
                        variant: 'error'
                    })
                );
                return;
            }

            // 🔥 Rule 2: Phone must be exactly 10 digits
            if (phone && phone.length !== 10) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: `Row ${i + 1}: Contact Number must be exactly 10 digits.`,
                        variant: 'error'
                    })
                );
                return;
            }

            // 🔥 Rule 3: Email format validation
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: `Row ${i + 1}: Please enter a valid Email address.`,
                        variant: 'error'
                    })
                );
                return;
            }
        }
        // -----------------------------------
        // 4️⃣ POPULATE FIELDS
        // -----------------------------------

        fields.Address__Street__s = this.street;
        fields.Address__City__s = this.city;
        fields.Address__StateCode__s = this.province;
        fields.Address__CountryCode__s = "AU";
        fields.Address__PostalCode__s = this.postalcode;

    
        fields.TFN_number__c = this.tfn;
        fields.ABN_Number__c = this.abn;

       fields.SelectedRole__c = this.selectedEmploymentRole+'-'+this.selectedDropDownFacilityValue;
       fields.Facility__c=this.selctedMultipleFcailityValues[0];

        // Pre-tax
        fields.Pre_Tax_One_Value__c = this.pretaxOne;
        fields.Pre_Tax_Two_Value__c = this.pretaxtwo;
        fields.Pre_Tax_Three_Value__c = this.pretaxThree;
        fields.Pre_Tax_Four_Value__c = this.pretaxFour;
        fields.Pre_Tax_Five_Value__c = this.pretaxFive;

        fields.Pre_Tax_Two_Description__c = this.descriptiontwo;
        fields.Pre_Tax_Three_Description__c = this.descriptionthree;
        fields.Pre_Tax_Four_Description__c = this.descriptionfour;
        fields.Pre_Tax_Five_Description__c = this.descriptionfive;
         fields.Superannuation_Inc_or_Exc__c=this.superannuationValue;

        // Toggles
        fields.Status__c = this.toggleValue;
        fields.Enable_Geolocation__c = this.toggleValueGeolocation;
        fields.Paid_Break__c=this.paidBreak;
        // User fields
        fields.Nationality__c = this.Nationality;
        fields.Languages__c = this.selectedLangs.join(";");
        const stateMapAU = {
            NSW: 'New South Wales',
            VIC: 'Victoria',
            QLD: 'Queensland',
            WA: 'Western Australia',
            SA: 'South Australia',
            TAS: 'Tasmania',
            ACT: 'Australian Capital Territory',
            NT: 'Northern Territory'
        };
        fields.State__c = stateMapAU[this.province];


        // Voluntary contributions
        fields.Voluntary_Contribution_Fixed__c = this.voluntaryContributionCureencyVal || 0;
        fields.Voluntary_Contribution_Percent__c = this.voluntaryContributionPercentVal || 0;

        fields.Type_of_User__c = this.Typeofuser;

        console.log("📌 FINAL FIELDS BEFORE SUBMIT:", JSON.stringify(fields));

        // -----------------------------------
        // 5️⃣ GOOGLE GEO-CODING BEFORE SUBMIT
        // -----------------------------------

        const fullAddress = `${this.street}, ${this.city} ${this.postalcode}, AU`;
        const apiKey = GOOGLE_API_KEY;
        const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${apiKey}`;

        console.log("🌍 Calling Geocode:", endpoint);

        fetch(endpoint)
            .then((response) => response.json())
            .then((data) => {
                console.log("📍 Geocode Response:", data);

                if (data.status === "OK" && data.results.length > 0) {
                    const loc = data.results[0].geometry.location;
                    fields.Location__Latitude__s = loc.lat;
                    fields.Location__Longitude__s = loc.lng;
                    console.log("✔ Coordinates:", loc.lat, loc.lng);
                } else {
                    console.warn("⚠ No geocode results found");
                }
                
                if (!this.ictUserType) {
                    if (fields.Name__c && fields.Name__c.trim()) {

                        if (!fields.Emergency_Phone_Number__c) {
                            this.dispatchEvent(
                                new ShowToastEvent({
                                    title: 'Validation Error',
                                    message: 'Emergency: Contact Number is required when First Name is entered.',
                                    variant: 'error'
                                })
                            );
                            return;
                        }
                        if (fields.Emergency_Phone_Number__c && !/^\d{1,10}$/.test(fields.Emergency_Phone_Number__c)) {
                            this.showToast(
                                'Error',
                                'Emergency: Contact Number must contain only digits and not exceed 10 digits.',
                                'error'
                            );
                            return;
                        }                        
                    }

                    if (fields.Emergency_Phone_Number__c && fields.Emergency_Phone_Number__c.replace(/\D/g, '').length > 10) {
                        this.showToast(
                            'Error',
                            'Emergency: Contact Number should not exceed 10 digits.',
                            'error'
                        );
                        return;
                    }
                }
                
                // FINAL SUBMIT AFTER API
                this.template.querySelector("lightning-record-edit-form").submit(fields);
            })
            .catch((error) => {
                console.error("❌ Geocode Error:", error);

                // Submit anyway if API failed
                this.template.querySelector("lightning-record-edit-form").submit(fields);
            });

            // Leave Loading Rate
            if (
                fields.Leave_Loading_Rate__c === null ||
                fields.Leave_Loading_Rate__c === undefined ||
                fields.Leave_Loading_Rate__c === ''
            ) {
                switch (this.jobType) {
                    case 'Full-time':
                        fields.Leave_Loading_Rate__c = this.permanentLeaveLoadingRate;
                        break;

                    case 'Part-time':
                        fields.Leave_Loading_Rate__c = this.temporaryLeaveLoadingRate;
                        break;
                }
            }

        // Refresh staff data after save
    } */

    /* async handleSubmit(event) {
    console.log("🚀 SUBMIT STARTED");
    if (this.toggleValue && this.previousToggleValue === false) {
        console.log('toggleValue ==>'+this.toggleValue);
        try {
            const limitReached = await isStaffLimitReached(); 
            if (limitReached) { 
                this.showToast(
                    'Limit reached',
                    'Staff limit reached. Please upgrade your plan.',
                    'error'
                ); 
                return;
            } 
        } catch (error) {
            console.error('Limit check error:', error);
            return;
        }
    }

    event.preventDefault();
    console.log('taxflag',this.taxationFlag);
    console.log('taxflag',this.taxationeditFlag);
    console.log(' Roles to sync:', JSON.stringify(this.selectedRoleValues));
    console.log(' Dropdown Selected Role:', this.selectedEmploymentRole);
    console.log('Hourly Rate entered IN SUBMIT:', this.genralHourlyRate);
    const fields = event.detail.fields;

    // -----------------------------------
    // 1️⃣ VALIDATION
    // -----------------------------------

    if (this.selctedMultipleFcailityValues.length === 0) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: 'Please select at least one Facility.',
                variant: 'error',
            })
        );
        return;  
    }

    if (!this.ictUserType) {
        const activeRoles = (this.selectedRoleValues || []).filter(
            role => this.selctedMultipleFcailityValues.includes(role.facilityValue)
        );
        
        console.log('Selected Roles:', JSON.stringify(this.selectedRoleValues));
        console.log('Selected Facilities:', JSON.stringify(this.selctedMultipleFcailityValues));
        console.log('Active Roles:', JSON.stringify(activeRoles));
        
        if (activeRoles.length === 0) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select at least one Role.',
                    variant: 'error',
                })
            );
            return;
        }
    }

    if (!this.ictUserType && this.taxationeditFlag == false) {
        if (!this.selectedEmploymentRole) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select a Role in Employment section.',
                    variant: 'error',
                })
            );
            return;  
        }
    }

    if (this.ictUserType == false && this.taxationeditFlag == false) {
        if (this.genralHourlyRate === null || this.genralHourlyRate === undefined || Number.isNaN(this.genralHourlyRate)) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Hourly Rate is required in Employment Section.',
                    variant: 'error',
                })
            );
            return; 
        } 
    }

    if (fields.Prefer_Nickname__c === true && (!fields.Nickname__c || fields.Nickname__c.trim() === '')) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: 'Please enter a Nickname when Prefer Nickname is selected.',
                variant: 'error'
            })
        );
        return; 
    }

    if (this.taxationeditFlag == false && !fields.Contact_Number__c) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: 'Contact Number is required.',
                variant: 'error',
            })
        );
        return; 
    }

    // ⭐ NEW: ESA and USI Validation
    const esaValue = fields.ESA__c || '';
    const usiValue = fields.Unique_Superannuation_Identifier__c || '';

    if (esaValue && usiValue) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: 'ESA and USI cannot both be filled. Please enter only one.',
                variant: 'error',
            })
        );
        return;
    }

    // ⭐ NEW: Super ABN Validation
    const superAbnValue = fields.Super_ABN__c || '';
    console.log('superAbnValue==>', superAbnValue);
    console.log('Type of superAbnValue:', typeof superAbnValue);

    // Convert to string before using replace
    const superAbnStr = String(superAbnValue);
    const superAbnDigits = superAbnStr.replace(/\D/g, '');

    if (superAbnDigits && superAbnDigits.length !== 11) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: 'Please enter a valid Super Fund ABN (11 digits).',
                variant: 'error',
            })
        );
        return;
    }

    const bankAccName = (fields.Account_Name__c || '').toString().trim();
    const bankBsb = (fields.BSB__c || '').toString().trim();
    const bankAccNum = (fields.Account_Number__c || '').toString().trim();

    if (bankAccName && !/^[A-Za-z\s'-]{1,100}$/.test(bankAccName)) {
        this.dispatchEvent(new ShowToastEvent({
            title: 'Error',
            message: 'Account Name must contain only letters, spaces, hyphens or apostrophes.',
            variant: 'error',
        }));
        return;
    }

    if (bankBsb && !/^\d{6}$/.test(bankBsb)) {
        this.dispatchEvent(new ShowToastEvent({
            title: 'Error',
            message: 'BSB must be exactly 6 digits.',
            variant: 'error',
        }));
        return;
    }

    if (bankAccNum && !/^\d{6,10}$/.test(bankAccNum)) {
        this.dispatchEvent(new ShowToastEvent({
            title: 'Error',
            message: 'Account Number must be 6 to 10 digits.',
            variant: 'error',
        }));
        return;
    }

    // Contact validation
    for (let i = 0; i < this.contactList.length; i++) {
        const row = this.contactList[i];
        const firstName = row.firstName ? row.firstName.trim() : '';
        const phoneRaw = row.contactNumber ? row.contactNumber.toString() : '';
        const email = row.email ? row.email.trim() : '';
        const phone = phoneRaw.replace(/\D/g, '');

        if (firstName && !phone) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `Row ${i + 1}: Contact Number is required when First Name is entered.`,
                    variant: 'error'
                })
            );
            return;
        }

        if (phone && phone.length !== 10) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `Row ${i + 1}: Contact Number must be exactly 10 digits.`,
                    variant: 'error'
                })
            );
            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `Row ${i + 1}: Please enter a valid Email address.`,
                    variant: 'error'
                })
            );
            return;
        }
    }

    // -----------------------------------
    // 2️⃣ POPULATE FIELDS
    // -----------------------------------

    fields.Address__Street__s = this.street;
    fields.Address__City__s = this.city;
    fields.Address__StateCode__s = this.province;
    fields.Address__CountryCode__s = "AU";
    fields.Address__PostalCode__s = this.postalcode;

    fields.TFN_number__c = this.tfn;
    fields.ABN_Number__c = this.abn;

    fields.SelectedRole__c = this.selectedEmploymentRole + '-' + this.selectedDropDownFacilityValue;
    fields.Facility__c = this.selctedMultipleFcailityValues[0];

    // Pre-tax
    fields.Pre_Tax_One_Value__c = this.pretaxOne;
    fields.Pre_Tax_Two_Value__c = this.pretaxtwo;
    fields.Pre_Tax_Three_Value__c = this.pretaxThree;
    fields.Pre_Tax_Four_Value__c = this.pretaxFour;
    fields.Pre_Tax_Five_Value__c = this.pretaxFive;

    fields.Pre_Tax_Two_Description__c = this.descriptiontwo;
    fields.Pre_Tax_Three_Description__c = this.descriptionthree;
    fields.Pre_Tax_Four_Description__c = this.descriptionfour;
    fields.Pre_Tax_Five_Description__c = this.descriptionfive;
    fields.Superannuation_Inc_or_Exc__c = this.superannuationValue;

    // Toggles
    fields.Status__c = this.toggleValue;
    fields.Enable_Geolocation__c = this.toggleValueGeolocation;
    fields.Paid_Break__c = this.paidBreak;

    // User fields
    fields.Nationality__c = this.Nationality;
    fields.Languages__c = this.selectedLangs.join(";");
    const stateMapAU = {
        NSW: 'New South Wales',
        VIC: 'Victoria',
        QLD: 'Queensland',
        WA: 'Western Australia',
        SA: 'South Australia',
        TAS: 'Tasmania',
        ACT: 'Australian Capital Territory',
        NT: 'Northern Territory'
    };
    fields.State__c = stateMapAU[this.province];

    // Voluntary contributions
    fields.Voluntary_Contribution_Fixed__c = this.voluntaryContributionCureencyVal || 0;
    fields.Voluntary_Contribution_Percent__c = this.voluntaryContributionPercentVal || 0;

    fields.Type_of_User__c = this.Typeofuser;

    console.log("📌 FINAL FIELDS BEFORE SUBMIT:", JSON.stringify(fields));

    // -----------------------------------
    // 3️⃣ GOOGLE GEO-CODING BEFORE SUBMIT
    // -----------------------------------

    const fullAddress = `${this.street}, ${this.city} ${this.postalcode}, AU`;
    const apiKey = GOOGLE_API_KEY;
    const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${apiKey}`;

    console.log("🌍 Calling Geocode:", endpoint);

    fetch(endpoint)
        .then((response) => response.json())
        .then((data) => {
            console.log("📍 Geocode Response:", data);

            if (data.status === "OK" && data.results.length > 0) {
                const loc = data.results[0].geometry.location;
                fields.Location__Latitude__s = loc.lat;
                fields.Location__Longitude__s = loc.lng;
                console.log("✔ Coordinates:", loc.lat, loc.lng);
            } else {
                console.warn("⚠ No geocode results found");
            }
            
            if (!this.ictUserType) {
                if (fields.Name__c && fields.Name__c.trim()) {
                    if (!fields.Emergency_Phone_Number__c) {
                        this.dispatchEvent(
                            new ShowToastEvent({
                                title: 'Validation Error',
                                message: 'Emergency: Contact Number is required when First Name is entered.',
                                variant: 'error'
                            })
                        );
                        return;
                    }
                    if (fields.Emergency_Phone_Number__c && !/^\d{1,10}$/.test(fields.Emergency_Phone_Number__c)) {
                        this.showToast(
                            'Error',
                            'Emergency: Contact Number must contain only digits and not exceed 10 digits.',
                            'error'
                        );
                        return;
                    }                        
                }

                if (fields.Emergency_Phone_Number__c && fields.Emergency_Phone_Number__c.replace(/\D/g, '').length > 10) {
                    this.showToast(
                        'Error',
                        'Emergency: Contact Number should not exceed 10 digits.',
                        'error'
                    );
                    return;
                }
            }
            
            // FINAL SUBMIT AFTER API
            this.template.querySelector("lightning-record-edit-form").submit(fields);
        })
        .catch((error) => {
            console.error("❌ Geocode Error:", error);
            // Submit anyway if API failed
            this.template.querySelector("lightning-record-edit-form").submit(fields);
        });

    // Leave Loading Rate
    if (
        fields.Leave_Loading_Rate__c === null ||
        fields.Leave_Loading_Rate__c === undefined ||
        fields.Leave_Loading_Rate__c === ''
    ) {
        switch (this.jobType) {
            case 'Full-time':
                fields.Leave_Loading_Rate__c = this.permanentLeaveLoadingRate;
                break;
            case 'Part-time':
                fields.Leave_Loading_Rate__c = this.temporaryLeaveLoadingRate;
                break;
        }
    }
} */

    async handleSubmit(event) {
        console.log('🚀 handleSubmit fired');
        console.log('accountingServices =', this.accountingServices);
        console.log('Xero_Employee_ID__c =', this.xeroEmployeeId);

        // ✅ Only open popup when:
        // 1. accountingServices === 'Xero'  AND
        // 2. Xero_Employee_ID__c is NOT empty (staff already exists in Xero)
        if (this.accountingServices !== 'Xero' || !this.xeroEmployeeId) {
            return this.handleSubmitInternal(event);   // ← No popup, direct submit
        }

        // ✅ accountingServices === 'Xero' AND Xero_Employee_ID__c has a value → open popup
        event.preventDefault();
        this.pendingSubmitEvent = event;
        this.xeroSyncOption = '';
        this.showXeroPopup = true;

        console.log('🟡 Xero popup opened.');
    }

    async handleSubmitInternal(event) {
        console.log("🚀 SUBMIT STARTED");
        if (this.toggleValue && this.previousToggleValue === false) {
            console.log('toggleValue ==>'+this.toggleValue);
            try {
                const limitReached = await isStaffLimitReached(); 
                if (limitReached) { 
                    this.showToast(
                        'Limit reached',
                        'Staff limit reached. Please upgrade your plan.',
                        'error'
                    ); 
                    return;
                } 
            } catch (error) {
                console.error('Limit check error:', error);
                return;
            }
        }

        event.preventDefault();
        console.log('taxflag',this.taxationFlag);
        console.log('taxflag',this.taxationeditFlag);
        console.log(' Roles to sync:', JSON.stringify(this.selectedRoleValues));
        console.log(' Dropdown Selected Role:', this.selectedEmploymentRole);
        console.log('Hourly Rate entered IN SUBMIT:', this.genralHourlyRate);
        const fields = event.detail.fields;

        // -----------------------------------
        // 1️⃣ VALIDATION
        // -----------------------------------

        if (this.selctedMultipleFcailityValues.length === 0) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select at least one Facility.',
                    variant: 'error',
                })
            );
            return;  
        }

        if (!this.ictUserType) {
            const activeRoles = (this.selectedRoleValues || []).filter(
                role => this.selctedMultipleFcailityValues.includes(role.facilityValue)
            );
            
            console.log('Selected Roles:', JSON.stringify(this.selectedRoleValues));
            console.log('Selected Facilities:', JSON.stringify(this.selctedMultipleFcailityValues));
            console.log('Active Roles:', JSON.stringify(activeRoles));
            
            if (activeRoles.length === 0) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Please select at least one Role.',
                        variant: 'error',
                    })
                );
                return;
            }
        }

        if (!this.ictUserType && this.taxationeditFlag == false) {
            if (!this.selectedEmploymentRole) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Please select a Role in Employment section.',
                        variant: 'error',
                    })
                );
                return;  
            }
        }

        if (this.ictUserType == false && this.taxationeditFlag == false) {
            if (this.genralHourlyRate === null || this.genralHourlyRate === undefined || Number.isNaN(this.genralHourlyRate)) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Hourly Rate is required in Employment Section.',
                        variant: 'error',
                    })
                );
                return; 
            } 
        }

        if (fields.Prefer_Nickname__c === true && (!fields.Nickname__c || fields.Nickname__c.trim() === '')) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please enter a Nickname when Prefer Nickname is selected.',
                    variant: 'error'
                })
            );
            return; 
        }

        if (this.taxationeditFlag == false && !fields.Contact_Number__c) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Contact Number is required.',
                    variant: 'error',
                })
            );
            return; 
        }

        // ⭐ ESA and USI Validation
        const esaValue = fields.ESA__c || '';
        const usiValue = fields.Unique_Superannuation_Identifier__c || '';

        if (esaValue && usiValue) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'ESA and USI cannot both be filled. Please enter only one.',
                    variant: 'error',
                })
            );
            return;
        }

        // ⭐ Super ABN Validation
        const superAbnValue = fields.Super_ABN__c || '';
        console.log('superAbnValue==>', superAbnValue);
        console.log('Type of superAbnValue:', typeof superAbnValue);

        const superAbnStr = String(superAbnValue);
        const superAbnDigits = superAbnStr.replace(/\D/g, '');

        if (superAbnDigits && superAbnDigits.length !== 11) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please enter a valid Super Fund ABN (11 digits).',
                    variant: 'error',
                })
            );
            return;
        }

        // const bankAccName = (fields.Account_Name__c || '').toString().trim();
        const bankBsb = (fields.BSB__c || '').toString().trim();
        const bankAccNum = (fields.Account_Number__c || '').toString().trim();

        // if (bankAccName && !/^[A-Za-z0-9\s'-]+$/.test(bankAccName)) {
        //     this.dispatchEvent(new ShowToastEvent({
        //         title: 'Error',
        //         message: 'Account Name must contain only letters, digits, spaces, hyphens or apostrophes.',
        //         variant: 'error',
        //     }));
        //     return;
        // }

        if (bankBsb && !/^\d{6}$/.test(bankBsb)) {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: 'BSB must be exactly 6 digits.',
                variant: 'error',
            }));
            return;
        }

        if (bankAccNum && !/^\d{6,10}$/.test(bankAccNum)) {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: 'Account Number must be 6 to 10 digits.',
                variant: 'error',
            }));
            return;
        }

        // Contact validation
        for (let i = 0; i < this.contactList.length; i++) {
            const row = this.contactList[i];
            const firstName = row.firstName ? row.firstName.trim() : '';
            const phoneRaw = row.contactNumber ? row.contactNumber.toString() : '';
            const email = row.email ? row.email.trim() : '';
            const phone = phoneRaw.replace(/\D/g, '');

            if (firstName && !phone) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: `Row ${i + 1}: Contact Number is required when First Name is entered.`,
                        variant: 'error'
                    })
                );
                return;
            }

            if (phone && phone.length !== 10) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: `Others Section Row ${i + 1}: Contact Number must be exactly 10 digits.`,
                        variant: 'error'
                    })
                );
                return;
            }

            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: `Row ${i + 1}: Please enter a valid Email address.`,
                        variant: 'error'
                    })
                );
                return;
            }
        }

        // -----------------------------------
        // 2️⃣ POPULATE FIELDS
        // -----------------------------------

        fields.Address__Street__s = this.street;
        fields.Address__City__s = this.city;
        fields.Address__StateCode__s = this.province;
        fields.Address__CountryCode__s = "AU";
        fields.Address__PostalCode__s = this.postalcode;

        fields.TFN_number__c = this.tfn;
        fields.ABN_Number__c = this.abn;

        fields.SelectedRole__c = this.selectedEmploymentRole + '-' + this.selectedDropDownFacilityValue;
        fields.Facility__c = this.selctedMultipleFcailityValues[0];

        // Pre-tax
        fields.Pre_Tax_One_Value__c = this.pretaxOne;
        fields.Pre_Tax_Two_Value__c = this.pretaxtwo;
        fields.Pre_Tax_Three_Value__c = this.pretaxThree;
        fields.Pre_Tax_Four_Value__c = this.pretaxFour;
        fields.Pre_Tax_Five_Value__c = this.pretaxFive;

        fields.Pre_Tax_Two_Description__c = this.descriptiontwo;
        fields.Pre_Tax_Three_Description__c = this.descriptionthree;
        fields.Pre_Tax_Four_Description__c = this.descriptionfour;
        fields.Pre_Tax_Five_Description__c = this.descriptionfive;
        fields.Superannuation_Inc_or_Exc__c = this.superannuationValue;

        // Toggles
        fields.Status__c = this.toggleValue;
        fields.Enable_Geolocation__c = this.toggleValueGeolocation;
          fields.Shift_Notifications__c = this.toggleValueShiftNotication;
        fields.Paid_Break__c = this.paidBreak;

        // User fields
        fields.Nationality__c = this.Nationality;
        fields.Languages__c = this.selectedLangs.join(";");
        const stateMapAU = {
            NSW: 'New South Wales',
            VIC: 'Victoria',
            QLD: 'Queensland',
            WA: 'Western Australia',
            SA: 'South Australia',
            TAS: 'Tasmania',
            ACT: 'Australian Capital Territory',
            NT: 'Northern Territory'
        };
        fields.State__c = stateMapAU[this.province];

        // Voluntary contributions
        fields.Voluntary_Contribution_Fixed__c = this.voluntaryContributionCureencyVal || 0;
        fields.Voluntary_Contribution_Percent__c = this.voluntaryContributionPercentVal || 0;

        fields.Type_of_User__c = this.Typeofuser;

        console.log("📌 FINAL FIELDS BEFORE SUBMIT:", JSON.stringify(fields));

        // -----------------------------------
        // 3️⃣ GOOGLE GEO-CODING BEFORE SUBMIT
        // -----------------------------------

        const fullAddress = `${this.street}, ${this.city} ${this.postalcode}, AU`;
        const apiKey = GOOGLE_API_KEY;
        const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${apiKey}`;

        console.log("🌍 Calling Geocode:", endpoint);

        fetch(endpoint)
            .then((response) => response.json())
            .then((data) => {
                console.log("📍 Geocode Response:", data);

                if (data.status === "OK" && data.results.length > 0) {
                    const loc = data.results[0].geometry.location;
                    fields.Location__Latitude__s = loc.lat;
                    fields.Location__Longitude__s = loc.lng;
                    console.log("✔ Coordinates:", loc.lat, loc.lng);
                } else {
                    console.warn("⚠ No geocode results found");
                }
                
                if (!this.ictUserType) {
                    if (fields.Name__c && fields.Name__c.trim()) {
                        if (!fields.Emergency_Phone_Number__c) {
                            this.dispatchEvent(
                                new ShowToastEvent({
                                    title: 'Validation Error',
                                    message: 'Emergency: Contact Number is required when First Name is entered.',
                                    variant: 'error'
                                })
                            );
                            return;
                        }
                        if (fields.Emergency_Phone_Number__c && !/^\d{1,10}$/.test(fields.Emergency_Phone_Number__c)) {
                            this.showToast(
                                'Error',
                                'Emergency: Contact Number must contain only digits and not exceed 10 digits.',
                                'error'
                            );
                            return;
                        }                        
                    }

                    if (fields.Emergency_Phone_Number__c && fields.Emergency_Phone_Number__c.replace(/\D/g, '').length > 10) {
                        this.showToast(
                            'Error',
                            'Emergency: Contact Number should not exceed 10 digits.',
                            'error'
                        );
                        return;
                    }
                }
                
                // FINAL SUBMIT AFTER API
                this.template.querySelector("lightning-record-edit-form").submit(fields);
            })
            .catch((error) => {
                console.error("❌ Geocode Error:", error);
                this.template.querySelector("lightning-record-edit-form").submit(fields);
            });

        // Leave Loading Rate
        if (
            fields.Leave_Loading_Rate__c === null ||
            fields.Leave_Loading_Rate__c === undefined ||
            fields.Leave_Loading_Rate__c === ''
        ) {
            switch (this.jobType) {
                case 'Full-time':
                    fields.Leave_Loading_Rate__c = this.permanentLeaveLoadingRate;
                    break;
                case 'Part-time':
                    fields.Leave_Loading_Rate__c = this.temporaryLeaveLoadingRate;
                    break;
            }
        }
    }

    // ✅ Radio change inside popup
    handleXeroOptionChange(event) {
        this.xeroSyncOption = event.target.value;
        console.log('🟢 Selected Xero Option:', this.xeroSyncOption);
    }

    // ✅ Cancel → discard submit
    handleXeroPopupCancel() {
        this.showXeroPopup = false;
        this.xeroSyncOption = '';
        this.pendingSubmitEvent = null;
        console.log('❌ Xero popup cancelled');
    }

    // ✅ Continue → resume the original submit with selection
    handleXeroPopupContinue() {
        if (!this.xeroSyncOption) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Selection Required',
                    message: 'Please select an option before continuing.',
                    variant: 'error'
                })
            );
            return;
        }

        console.log('✅ Proceeding with Xero option:', this.xeroSyncOption);

        this.xeroSyncChoice = this.xeroSyncOption;

        this.showXeroPopup = false;

        const evt = this.pendingSubmitEvent;
        this.pendingSubmitEvent = null;

        if (!evt) {
            console.warn('⚠️ No pending submit event found.');
            return;
        }

        // Resume the original submit logic (saves to System)
        this.handleSubmitInternal(evt);
    }

    saveContacts(staffRecID) {

        console.log('📤 Saving contacts for:', staffRecID);
        console.log('📤 Contact List:', JSON.stringify(this.contactList));

        return saveStaffContacts({
            staffId: staffRecID,
            contactsJson: JSON.stringify(this.contactList)
        })
        .then(result => {

            console.log('✅ Contacts saved:', result);

            let updatedList = [...this.contactList];

            result.forEach((rec, index) => {
                if (rec.Id) {
                    updatedList[index].recordId = rec.Id;
                }
            });

            this.contactList = updatedList;

        })
        .catch(error => {
            console.error('❌ Error saving contacts:', error);
        });
    }


    /* handleSuccess(event) { 
        const toastEvent = new ShowToastEvent({
            title: "Success",
            message: this.successmessage,
            variant: "success"
        });
        this.dispatchEvent(toastEvent);
        const returnUrl = sessionStorage.getItem('returnToRosterCreationUrl');
        if (returnUrl) {
            sessionStorage.removeItem('returnToRosterCreationUrl');
            console.log('[Return Navigation] Redirecting back to Roster Creation:', returnUrl);
            setTimeout(() => {
                window.location.href = returnUrl;
            }, 1200);
        }        
        this.handleflag();
        this.staffEditFlag=false;
        this.supportCoordintorflag=false;
        this.toggleflag = false;
        this.toggleflagGeolocation = false;
        this.employeeeditflag = false;
        this.taxationeditFlag = false;
        this.invoiceeditFlag = false;
        this.emergencyeditFlag = false;
        this.bankeditFlag = false;
        this.voluntaryeditFlag = false;
        this.createCurrentStep = 'createstep1';
        
        let staffRecID=event.detail.id;
        console.log(' Staff saved, Id:', staffRecID);
        console.log(' Roles to sync:', JSON.stringify(this.selectedRoleValues));
        console.log(' Dropdown Selected Role:', this.selectedEmploymentRole);
        console.log('selected staff role 4 ==>'+this.selectedEmploymentRole);
       // console.log(' Hourly Rate to save BEFORE Apex call:', this.hourlyRate); 
        console.log(' Hourly Rate to save BEFORE Apex call:', this.genralHourlyRate);  
        console.log(' Hourly Rate to save BEFORE Apex call:', this.saturdayHourlyRate);
        console.log(' checkclassificationpay before:', this.classificationPayType);
        console.log('Usertypee',this.ictUserType);
         console.log('Tagflag',this.taxationeditFlag);
                 // 🔗 Call Apex to sync StaffRoles
       if (this.ictUserType==false && this.taxationeditFlag == false) {
                console.log('UsertypeeinIF',this.ictUserType);
                    console.log('this.selectedRoleValues brfore update==>', JSON.stringify(this.selectedRoleValues));
                    this.saveCurrentRoleDraft();

                console.log(
                    'FINAL Role Employment Data before update ==>',
                    JSON.stringify(this.roleEmploymentData)
                );

                console.log(
                    'this.selectedRoleValues before update ==>',
                    JSON.stringify(this.selectedRoleValues)
                );
       
           createStaffRoles({ 
                   staffId: staffRecID, 
                   selectedRoles: JSON.stringify(this.selectedRoleValues),
                   hourlyRate: this.genralHourlyRate,
                   saturdayHourlyRate:this.sturdayHourlyRate,
                   sundayHourlyRate:this.sundayhourlyRate,
                   publicHolidayHourlyRate:this.publicHolidayRate,
                   afternoonShiftRate:this.afterNoonShiftRate,
                   nightShiftRate:this.nightShiftRate,
                   sleepoverAllowance:this.sleepoverAllowance,
                   dropdownSelectedRole: this.selectedEmploymentRole || '',
                   categoryType: this.categoryType || '',
                   classificationLevel: this.classificationLevel || '',
                   classificationPayType: this.classificationPayType || '',
                   jobType: this.jobType || '',
                   selectedDropDownFacilityValue :  this.selectedDropDownFacilityValue,
                   allowanceMethod:this.allowanceMethod,
                   twoBreakAllowance:this.twoBreakAllowance,
                   oneBreakAllowance:this.oneBreakAllowance,
                   standardWeeklyRate:this.standardWeeklyRate,
                    roleEmploymentData: JSON.stringify(this.roleEmploymentData)////manendra added for role memory storage

               })
               .then(() => {               
                })
                .catch(error => {
                    console.error('Error:', error);
                });

    }

    this.saveContacts(staffRecID);

    const payload = {
        staffId: staffRecID,
        selectedFacilityIds: this.selctedMultipleFcailityValues
         }
        upsertStaffFacilities({
            wrapperJson: JSON.stringify(payload)
        }).then(reult=>{
            console.log('reult in multi facility ==>'+JSON.stringify(reult));
     })
    
        this.confirmEmailError='';
        this.primaryEmailError=false;
        this.secondaryEmailError=false;
        console.log('file base64 in success=>'+JSON.stringify(this.base64FileData));
        console.log('Record in success=>'+this.preTaxRecId);
        console.log('File in success=>'+this.fileName);
       // Refresh the data after success
       //refreshApex(this.wiredClientResult);
       this.fetchStaffImperatively();
        refreshApex(this.wiredHistoryResult); 
        console.log('after success +')
       
            
             // console.log('file length'+this.fileName.length);
             // console.log('base64Data>>', JSON.stringify(this.base64FileData ));
             if(this.fileName.length>0){
                uploadFile({base64: JSON.stringify(this.base64FileData), filename:this.fileName, recordId:staffRecID,obj:'staff'}).then(result => {
                    console.log('Upload result = ' +result);
                    //this.fileName = this.fileName + ' - Uploaded Successfully';       
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Success!!',
                            message: this.file.name + ' - Uploaded Successfully!!!',
                            variant: 'success',
                        }),
                    );
                    refreshApex(this.refreshTable);
                   
                }).catch(error => {
                    console.log('ERROR'+JSON.stringify(error));
                      window.console.log(error);
                      this.dispatchEvent(
                          new ShowToastEvent({
                              title: 'Error in uploading File',
                              message: error.message,
                              variant: 'error',
                          }),
                      );
                      this.showSpinner = false;
                  });
            }
            
            setTimeout(() => {
                //refreshApex(this.wiredClientResult);
                this.fetchStaffImperatively();
                this.fetchActiveRoles();
            }, 2000);
             
            
    } */

    handleSuccess(event) {
        // =====================================================
        // 🔹 Success Toast
        // =====================================================
        const toastEvent = new ShowToastEvent({
            title: "Success",
            message: this.successmessage,
            variant: "success"
        });
        this.dispatchEvent(toastEvent);

        // =====================================================
        // 🔹 Return to Roster Creation (if applicable)
        // =====================================================
        const returnUrl = sessionStorage.getItem('returnToRosterCreationUrl');
        if (returnUrl) {
            sessionStorage.removeItem('returnToRosterCreationUrl');
            console.log('[Return Navigation] Redirecting back to Roster Creation:', returnUrl);
            setTimeout(() => {
                window.location.href = returnUrl;
            }, 1200);
        }

        // =====================================================
        // 🔹 Reset flags / close edit mode
        // =====================================================
        this.handleflag();
        this.staffEditFlag = false;
        this.supportCoordintorflag = false;
        this.toggleflag = false;
        this.toggleflagGeolocation = false;
        this.employeeeditflag = false;
        this.taxationeditFlag = false;
        this.invoiceeditFlag = false;
        this.emergencyeditFlag = false;
        this.bankeditFlag = false;
        this.voluntaryeditFlag = false;
        this.createCurrentStep = 'createstep1';

        // =====================================================
        // 🔹 Get saved Staff Id
        // =====================================================
        let staffRecID = event.detail.id;
        console.log('✅ Staff saved, Id:', staffRecID);
        console.log(' Roles to sync:', JSON.stringify(this.selectedRoleValues));
        console.log(' Dropdown Selected Role:', this.selectedEmploymentRole);
        console.log('selected staff role 4 ==>' + this.selectedEmploymentRole);
        console.log(' Hourly Rate to save BEFORE Apex call:', this.genralHourlyRate);
        console.log(' Hourly Rate to save BEFORE Apex call:', this.sturdayHourlyRate);
        console.log(' checkclassificationpay before:', this.classificationPayType);
        console.log('Usertypee', this.ictUserType);
        console.log('Tagflag', this.taxationeditFlag);

        // =====================================================
        // 🔹 Save Staff Roles (non-ICT, non-taxation edit)
        // =====================================================
        if (this.ictUserType == false && this.taxationeditFlag == false) {
            console.log('UsertypeeinIF', this.ictUserType);
            console.log('this.selectedRoleValues brfore update==>', JSON.stringify(this.selectedRoleValues));
            this.saveCurrentRoleDraft();

            console.log(
                'FINAL Role Employment Data before update ==>',
                JSON.stringify(this.roleEmploymentData)
            );

            console.log(
                'this.selectedRoleValues before update ==>',
                JSON.stringify(this.selectedRoleValues)
            );

            createStaffRoles({
                staffId: staffRecID,
                selectedRoles: JSON.stringify(this.selectedRoleValues),
                hourlyRate: this.genralHourlyRate,
                saturdayHourlyRate: this.sturdayHourlyRate,
                sundayHourlyRate: this.sundayhourlyRate,
                publicHolidayHourlyRate: this.publicHolidayRate,
                afternoonShiftRate: this.afterNoonShiftRate,
                nightShiftRate: this.nightShiftRate,
                sleepoverAllowance: this.sleepoverAllowance,
                dropdownSelectedRole: this.selectedEmploymentRole || '',
                categoryType: this.categoryType || '',
                classificationLevel: this.classificationLevel || '',
                classificationPayType: this.classificationPayType || '',
                jobType: this.jobType || '',
                selectedDropDownFacilityValue: this.selectedDropDownFacilityValue,
                allowanceMethod: this.allowanceMethod,
                twoBreakAllowance: this.twoBreakAllowance,
                oneBreakAllowance: this.oneBreakAllowance,
                standardWeeklyRate: this.standardWeeklyRate,
                roleEmploymentData: JSON.stringify(this.roleEmploymentData) // manendra added for role memory storage
            })
            .then(() => {
                // success handled silently
            })
            .catch(error => {
                console.error('Error:', error);
            });
        }

        // =====================================================
        // 🔹 Save Contacts
        // =====================================================
        this.saveContacts(staffRecID);

        // =====================================================
        // 🔹 Save Staff Facilities
        // =====================================================
        const payload = {
            staffId: staffRecID,
            selectedFacilityIds: this.selctedMultipleFcailityValues
        };

        upsertStaffFacilities({
            wrapperJson: JSON.stringify(payload)
        })
        .then(result => {
            console.log('result in multi facility ==>' + JSON.stringify(result));
        })
        .catch(error => {
            console.error('Error upserting staff facilities:', error);
        });

        // =====================================================
        // 🔹 Reset email validation state
        // =====================================================
        this.confirmEmailError = '';
        this.primaryEmailError = false;
        this.secondaryEmailError = false;

        // =====================================================
        // 🔹 Debug logging (files / base64)
        // =====================================================
        console.log('file base64 in success=>' + JSON.stringify(this.base64FileData));
        console.log('Record in success=>' + this.preTaxRecId);
        console.log('File in success=>' + this.fileName);

        // =====================================================
        // 🔹 Refresh data (staff + history)
        // =====================================================
        this.fetchStaffImperatively();
        refreshApex(this.wiredHistoryResult);
        console.log('after success +');

        // =====================================================
        // 🔹 Upload Profile Picture (if selected)
        // =====================================================
        if (this.fileName.length > 0) {
            uploadFile({
                base64: JSON.stringify(this.base64FileData),
                filename: this.fileName,
                recordId: staffRecID,
                obj: 'staff'
            })
            .then(result => {
                console.log('Upload result = ' + result);
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success!!',
                        message: this.file.name + ' - Uploaded Successfully!!!',
                        variant: 'success',
                    })
                );
                refreshApex(this.refreshTable);
            })
            .catch(error => {
                console.log('ERROR' + JSON.stringify(error));
                window.console.log(error);
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error in uploading File',
                        message: error.message,
                        variant: 'error',
                    })
                );
                this.showSpinner = false;
            });
        }

        // =====================================================
        // 🔥 XERO SYNC — only when user picked "Both in System and Xero"
        // =====================================================
        if (this.xeroSyncChoice === 'Both in System and Xero') {
            console.log('🌐 Syncing staff to Xero...');
            console.log('staffRecID for Xero sync:', staffRecID);

            this.showLoadingSpinner = true;

            createOrUpdateXeroEmployee({ staffId: staffRecID })
                .then(result => {
                    console.log('✅ Xero sync success:', JSON.stringify(result));

                    /* this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Xero Sync Successful',
                            message: result || 'Staff synced to Xero successfully.',
                            variant: 'success'
                        })
                    ); */

                    // ✅ Refresh so the new Xero_Employee_ID__c is reflected
                    this.fetchStaffImperatively();
                })
                .catch(error => {
                    console.error('❌ Xero sync failed:', JSON.stringify(error));

                    let message = 'Failed to sync staff to Xero.';
                    if (error?.body?.message) {
                        message = error.body.message;
                    } else if (error?.message) {
                        message = error.message;
                    }

                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Xero Sync Failed',
                            message: message,
                            variant: 'error'
                        })
                    );
                })
                .finally(() => {
                    this.showLoadingSpinner = false;
                    // ✅ Reset the choice so next submit doesn't re-trigger
                    this.xeroSyncChoice = '';
                    console.log('🔁 xeroSyncChoice reset to empty');
                });
        } else {
            // User chose "Only in System" (or popup was skipped)
            console.log('ℹ️ Xero sync skipped — user chose "Only in System".');
            this.xeroSyncChoice = '';
        }

        // =====================================================
        // 🔹 Delayed refresh (roles + staff data)
        // =====================================================
        setTimeout(() => {
            this.fetchStaffImperatively();
            this.fetchActiveRoles();
        }, 2000);
    }

    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title,
            message,
            variant
        });
        this.dispatchEvent(event);
    }
    checkShiftsAndProceed() {
        console.log('this.staffId in checkShiftsAndProceed : ', this.staffId);
         checkFutureShifts({ staffId: this.staffId })
            .then(shifts => {
                if (shifts && shifts.length > 0) {

                    let dates = shifts.map(shift => {
                        const rawDate = new Date(shift.Date__c);

                        const formattedDate = `${String(rawDate.getDate()).padStart(2, "0")}/${
                            String(rawDate.getMonth() + 1).padStart(2, "0")
                        }/${rawDate.getFullYear()}`;

                        return formattedDate;
                    });

                    this.shiftDatesMessage = dates.join(', ');
                    this.hasFutureShifts = true;
                    this.toggleValue = true;
                    console.log('  this.toggleValue in checkFutureShifts : ',this.toggleValue);
                   
                } else {
                     this.toggleValue = false;
                    console.log('  this.toggleValue in checkFutureShifts else : ',this.toggleValue);
                } 
                    })
            .catch(error => {
                console.error('Error:', error);
            });

    }
    handleFutureShiftClose(){
        
        this.hasFutureShifts=false;  
    }
    handleflag(){
        if (this.employeeeditflag) {
          this.employeeeditflag = false; 
          this.employeeflag = true;  
      } else if (this.taxationeditFlag) {
          this.taxationeditFlag = false; 
          this.taxationFlag = true; 
      } else if (this.invoiceeditFlag) {
          this.invoiceeditFlag = false; 
          this.invoiceFlag = true; 
      } else if (this.emergencyeditFlag) {
          this.emergencyeditFlag = false; 
          this.emergencyFlag= true; 
      } else if (this.bankeditFlag) {
          this.bankeditFlag = false; 
          this.bankFlag= true; 
      } else if (this.voluntaryeditFlag) {
          this.voluntaryeditFlag = false; 
          this.voluntaryFlag = true; 
      } else if (this.supportCoordintorflag) {
          this.supportCoordintorflag = false; 
          this.employeeflag = true;  
      }
      
  }

  handleChange1(event){
    let inputValue = event.target.value;
    inputValue = inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
    event.target.value = inputValue;
}

/*   handleeditClose(event){
      if(this.toggleflag){
          this.toggleValue = this.previousToggleValue;
          console.log('toggleflag'+this.toggleflag);
          console.log('Toggle status INSIDE IF:', this.toggleValue);
       }
       console.log('Toggle status OUTSIDE IF:', this.toggleValue);
       this.toggleflag = false;
       if(this.toggleflagGeolocation){
            this.toggleValueGeolocation = this.previousToggleValueGeolocation;
            console.log('toggleflagGeolocation'+this.toggleflagGeolocation);
            console.log('Toggle Geolocation status INSIDE IF:', this.toggleValueGeolocation);
       }
       console.log('Toggle Geolocation status OUTSIDE IF:', this.toggleValueGeolocation);
       this.toggleflagGeolocation = false;
       this.handleflag();
  } */
 handleeditClose(event){
    this.createCurrentStep = 'createstep1';
    this._stepSetFromUrl = false;
    this.resetRateOverrideState();
    if(this.toggleflag){
        this.toggleValue = this.previousToggleValue;
        console.log('toggleflag'+this.toggleflag);
        console.log('Toggle status INSIDE IF:', this.toggleValue);
    }
    console.log('Toggle status OUTSIDE IF:', this.toggleValue);
    this.toggleflag = false;
    if(this.toggleflagGeolocation){
        this.toggleValueGeolocation = this.previousToggleValueGeolocation;
        console.log('toggleflagGeolocation'+this.toggleflagGeolocation);
        console.log('Toggle Geolocation status INSIDE IF:', this.toggleValueGeolocation);
    }
    console.log('Toggle Geolocation status OUTSIDE IF:', this.toggleValueGeolocation);
    this.toggleflagGeolocation = false;
    this.handleflag();

    // ✅ FIX: Reset facility dropdown to saved state on Cancel
    const savedIds = (this.clientData && this.clientData[0] && this.clientData[0].selectedFacilityIds) || [];
    this.selctedMultipleFcailityValues = [...savedIds];
    this.multiFacilityDroDownList = this.multiFacilityDroDownList.map(fac => {
        const isActive = savedIds.includes(fac.value);
        return {
            ...fac,
            checked: isActive,
            isActive: isActive,
            statusText: isActive ? 'Active' : 'Inactive',
            badgeClass: this.getBadgeClass(isActive),
            buttonClass: this.getOptionButtonClass(isActive),
            isDisabled: !isActive
        };
    });
     localStorage.removeItem('configureHourlyRateTrackedData');
}//manendra added this method for stale data issue in multi select picklist of facility
  get employeeClass(){
    return (this.employeeflag || this.employeeeditflag) ? 'menu-item1' : 'menu-item'; 

}
get taxClass(){
  return (this.taxationFlag || this.taxationeditFlag) ? 'menu-item1' : 'menu-item'; 

}
get invoiceClass(){
  return this.invoiceFlag ? 'menu-item1' : 'menu-item'; 

}
get emergencyClass(){
  return (this.emergencyFlag || this.emergencyeditFlag) ? 'menu-item1' : 'menu-item'; 

}
get bankClass(){
  return (this.bankFlag || this.bankeditFlag) ? 'menu-item1' : 'menu-item'; 

}
get TrainingClass(){
  return (this.trainingFlag) ? 'menu-item1' : 'menu-item'; 

}
get HistoryClass(){
  return (this.historyFlag) ? 'menu-item1' : 'menu-item'; 

}
get internalNotesClass(){
  return (this.internalNotesFlag) ? 'menu-item1' : 'menu-item'; 

}
get voluntaryClass(){
    return (this.voluntaryFlag || this.voluntaryeditFlag) ? 'menu-item1' : 'menu-item'; 
  
  }

  
  addressInputChange(event) { 
       
    const address = event.detail;
    if (!address.street || !address.city || !address.postalCode || !address.province) {
        this.errorMessage = 'Please provide complete address information.';
        this.saveButtonDisable = true;
    }
    else{
        this.errorMessage = '';
        this.saveButtonDisable = false;
        console.log('event detail'+JSON.stringify(event.detail)); 
        this.street=event.detail.street;
        this.city=event.detail.city;
        this.postalcode=event.detail.postalCode;
        this.province=event.detail.province;
        this.country=event.detail.country;
        console.log('poscid', this.province);
        console.log('poscid2', this.postalcode);
        console.log('poscid3', this.city);

       
    }
}
handleAddDescription() {
    this.delete2 = false;
    this.delete3 = false;
    this.delete4 = false;
    if (!this.showDescription2) {
        this.showDescription2 = true;
        this.delete2 = true;
    } else if (!this.showDescription3) {
        this.showDescription3 = true;
        this.delete3 = true;
    } else if (!this.showDescription4) {
        this.showDescription4 = true;
        this.delete4 = true;
    } else if (!this.showDescription5) {
        this.showDescription5 = true;
        this.delete5 = true;
    }
}
handleDeleteDescription(event) {
    this.delete2 = false;
    this.delete3 = false;
    this.delete4 = false;
    this.delete5 = false;
    const index = event.target.dataset.index;

    if (index === "2") {
        this.showDescription2 = false;
        this.pretaxtwo = 0;
        this.descriptiontwo = '';
        
    } else if (index === "3") {
        this.showDescription3 = false;
        this.delete2 = true;
        this.pretaxThree = 0;
        this.descriptionthree = '';
        
    } else if (index === "4") {
        this.showDescription4 = false;
        this.delete3 = true;
        this.pretaxFour = 0;
        this.descriptionfour = '';
        
    } else if (index === "5") {
        this.showDescription5 = false;
        this.delete4 = true;
        this.pretaxFive = 0;
        this.descriptionfive = '';
        
        
    }
    this.handlePreTaxChange({ target: { name: '' } });
}


handlePreTaxChange(event){
        
    if (event.target.name == 'name') {
        this.name = event.detail.value;
    }
    if (event.target.name == 'lastname1') {
        this.lastname1 = event.detail.value;
    }
    if(event.target.name == 'PreTaxonevalue'){
        this.pretaxOne=event.target.value;
       
    }
    if(event.target.name == 'PreTaxTwovalue'){
        this.pretaxtwo=event.target.value;
     
    }
    if(event.target.name == 'pretaxthreevalue'){
        this.pretaxThree=event.target.value;
       
    }
    if(event.target.name == 'pretaxFourvalue'){
        this.pretaxFour=event.target.value;
        
    }
    if(event.target.name == 'pretaxFivevalue'){
        this.pretaxFive=event.target.value;
       
    }
    if(event.target.name == 'descriptionone'){
        this.descriptionone=event.target.value;
        console.log('this.descriptionone'+this.descriptionone);
       
    }
    if(event.target.name == 'descriptiontwo'){
        this.descriptiontwo=event.target.value;
        console.log('this.descriptiontwo'+this.descriptiontwo);
       
    }
    if(event.target.name == 'descriptionthree'){
        this.descriptionthree=event.target.value;
        console.log('this.descriptionthree'+this.descriptionthree);
    }
    if(event.target.name == 'descriptionfour'){
        this.descriptionfour=event.target.value;
        console.log('this.descriptionthree'+this.descriptionfour);
       
    }
    if(event.target.name == 'descriptionfive'){
        this.descriptionfive=event.target.value;
        console.log('this.descriptionthree'+this.descriptionfive);
    }


    if(this.pretaxOne==''|| this.pretaxOne== undefined  || this.pretaxOne== null){
        this.pretaxOne=0; 
    }
    if(this.pretaxtwo==''|| this.pretaxtwo== undefined  || this.pretaxtwo== null){
        this.pretaxtwo=0; 
    }
    if(this.pretaxThree==''|| this.pretaxThree== undefined  || this.pretaxThree== null){
        this.pretaxThree=0; 
    }
    if(this.pretaxFour==''|| this.pretaxFour== undefined  || this.pretaxFour== null){
        this.pretaxFour=0; 
    }
    if(this.pretaxFive==''|| this.pretaxFive== undefined  || this.pretaxFive== null){
        this.pretaxFive=0; 
    }

     this.preTaxForSubmit=parseFloat(this.pretaxOne)+parseFloat(this.pretaxtwo)+parseFloat(this.pretaxThree)+parseFloat(this.pretaxFour)+parseFloat(this.pretaxFive);

    this.totalPretaxvalue= "Pre Tax Deduction - Total " +this.preTaxForSubmit;

    if(event.target.name == 'totalPreTax'){
        this.preTaxForSubmit=event.target.value;
       
    }
    if(this.preTaxForSubmit==''|| this.preTaxForSubmit== undefined  || this.preTaxForSubmit== null){
        this.preTaxForSubmit=0;
    }  
    
    
} 
handlePosttaxChange(event){
   
    if(event.target.name == 'posttax'){
        this.postTaxLabelvalue=event.target.value;
    }
    if(this.postTaxLabelvalue ==''||this.postTaxLabelvalue ==undefined||this.postTaxLabelvalue ==null ){
        this.postTaxLabelvalue=0;
    }
    this.postTaxlabel='Post Tax Deduction - Total '+parseFloat(this.postTaxLabelvalue);

}
handlePaidbreakChange(event){
    this.paidBreak=event.target.value;
}

@track primaryApproverValue=false;
@track secondaryApproverValue=false;
@track VoluntaryContributionCurrency=false;
@track VoluntaryContributionPercent=false;
@track voluntaryContributionCureencyVal=0;
@track voluntaryContributionPercentVal=0;
@track confirmEmailError;
@track saveButtonDisable=false;
@track secondaryEmailError=false;
@track primaryEmailError=false;

primaryHandleApprover(event){
        this.primaryApproverValue = event.target.value; 
        if( this.primaryApproverValue==true){
                this.secondaryApproverValue=false;
        }
        if(this.primaryApproverValue==false){
                this.secondaryApproverValue=true;
        }   
} 
secondaryHandleApprover(event){

    this.secondaryApproverValue = event.target.value; 
    if(this.secondaryApproverValue==true){
            this.primaryApproverValue=false;
        } 
    if(this.secondaryApproverValue==false){
            this.primaryApproverValue=true ;
    }     
}
EmailChangeHandler(event){

  this.ValidateEmail(event) ;
}

ValidateEmail(event) {
   if(event.target.name=='primary'){
        this.emailCheckFunction(event);
        this.primaryEmailError=true;
        this.secondaryEmailError=false;
   
   }else{
        this.emailCheckFunction(event);
        this.primaryEmailError=false;
        this.secondaryEmailError=true;
   }
   
}

  emailCheckFunction(event){
    // var validRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    var validRegex = /^\w+([\.-]?\w+)*@[a-zA-Z0-9-]+(\.[a-zA-Z]{2,3})+(\.(gov|com|org|co)(\.au)?)?$/;


    if (!event.target.value) {
        // If it's empty, reset error message and enable the save button
        this.confirmEmailError = '';
        this.saveButtonDisable = false;
        return; // Exit the function
    }
        if (event.target.value.match(validRegex)) {
            this.confirmEmailError='';
            this.saveButtonDisable=false;
        console.log('valid email')
        } else {
    
            console.log(' in valid  email');
            this.confirmEmailError='Please Enter valid Email';
            this.saveButtonDisable=true;
    
        }
  }

    VoluntaryChange(event){
        if(event.target.value=='Fixed'){

            this.VoluntaryContributionCurrency=true;
            this.VoluntaryContributionPercent=false;
        console.log('Contribution fixed : '+ event.target.value);
        }
        if(event.target.value=='Percentage'){
            this.VoluntaryContributionPercent=true;
            this.VoluntaryContributionCurrency=false;
        console.log('Contribution Percentage : '+ event.target.value);

        }
        else {
            // '--None--' or any unexpected value
            // this.VoluntaryContributionCurrency = false;
            // this.VoluntaryContributionPercent = false;
            this.voluntaryContributionCureencyVal = 0;
            this.voluntaryContributionPercentVal = 0;
        }
        if(event.target.name=='contributionFixed'){
            this.voluntaryContributionCureencyVal=event.target.value;
        }
        if(event.target.name=='contributionPercent'){
            this.voluntaryContributionPercentVal=event.target.value;
        }
        console.log( this.voluntaryContributionPercentVal);
    }
  handleInputChange(event) {
        let index = event.target.dataset.id;
        let fieldName = event.target.name;
        let value = event.target.value;
        for(let i = 0; i < this.accountRecList.length; i++) {
            if(this.accountRecList[i].index === parseInt(index)) {
                this.accountRecList[i][fieldName] = value;
            }
        }
    }

    createRow(accountRecList) {
        let accountObject = {};
        if(accountRecList.length > 0) {
            accountObject.index = accountRecList[accountRecList.length - 1].index + 1;
        } else {
            accountObject.index = 1;
        }
        accountObject.Description = null;
        accountObject.Quantity = null;
        accountObject.preTaxDate = null;
        accountObject.comment = null;
        accountRecList.push(accountObject);
       
    }
   
    addDocumentRow(){
        this.createRow(this.accountRecList);
    }
    removeRow(event) {
        let toBeDeletedRowIndex = event.target.name;
        console.log(toBeDeletedRowIndex);
        let accountRecList = [];
        for(let i = 0; i < this.accountRecList.length; i++) {
            let tempRecord = Object.assign({}, this.accountRecList[i]); //cloning object
            console.log(tempRecord);
            if(tempRecord.index !== toBeDeletedRowIndex) {
                accountRecList.push(tempRecord);
            }
        }
        for(let i = 0; i < accountRecList.length; i++) {
            accountRecList[i].index = i + 1;
        }
        this.accountRecList = accountRecList;
    }

    ShowDocumentSection(event){
        this.showStaffDocumentSection= true;
        this.ShowDataTable=false;
        this.parentStaffId=event.currentTarget.dataset.id; 
        console.log('parent Id=>'+this.parentStaffId);

    }
    closeDocumentSection(){
        this.showStaffDocumentSection= false;
        this.ShowDataTable=true;
        this.accountRecList=[];
    }

    handleDocumentchange(event) {
        let index = event.target.dataset.id;
        let fieldName = event.target.name;
        let value = event.target.value;
        if(fieldName=='file'){
            this.onDocumentUpload(event).then(filedata => {
                 for (let i = 0; i < this.accountRecList.length; i++) {
                        if (this.accountRecList[i].index === parseInt(index)) {
                            this.accountRecList[i]['fileName'] = filedata.fileName;
                            this.accountRecList[i]['base64Data'] = JSON.stringify(filedata.base64Data);
                            }
                        }
                        console.log('file data 11=>' + JSON.stringify(this.accountRecList));
                    }).catch(error => {
                        console.error('Error:', error);
                    });
                }else{
                    for (let i = 0; i < this.accountRecList.length; i++) {
                        if (this.accountRecList[i].index === parseInt(index)) {
                            this.accountRecList[i][fieldName] = value;
                        }
                    }  
            }
        console.log('file data=>'+JSON.stringify(this.accountRecList));
    }
          
        onDocumentUpload(event) {
            return new Promise((resolve, reject) => {
                this.isattachError = false;
                this.showSpinner = true;
                let selectedFilesToUpload = event.target.files;
                let file = selectedFilesToUpload[0];
                let fileName = selectedFilesToUpload[0].name.split(" ").join("");
                let fileType = selectedFilesToUpload[0].type;
                let fileSize = selectedFilesToUpload[0].size;
        
                if (file.size > this.MAX_FILE_SIZE || file.size < this.MIN_FILE_SIZE) {
                    this.isattachError = true;
                    reject('File size out of range');
                    return;
                }
        
                let fileReaderObj = new FileReader();
                fileReaderObj.onloadend = () => {
                    let fileContents = fileReaderObj.result;
                    fileContents = fileContents.substr(fileContents.indexOf(',') + 1);
        
                    let sliceSize = 1024;
                    let byteCharacters = atob(fileContents);
                    let bytesLength = byteCharacters.length;
                    let slicesCount = Math.ceil(bytesLength / sliceSize);
                    let byteArrays = new Array(slicesCount);
                    for (let sliceIndex = 0; sliceIndex < slicesCount; ++sliceIndex) {
                        let begin = sliceIndex * sliceSize;
                        let end = Math.min(begin + sliceSize, bytesLength);
                        let bytes = new Array(end - begin);
                        for (let offset = begin, i = 0; offset < end; ++i, ++offset) {
                            bytes[i] = byteCharacters[offset].charCodeAt(0);
                        }
                        byteArrays[sliceIndex] = new Uint8Array(bytes);
                    }
        
                    let myFile = new File(byteArrays, fileName, { type: fileType });
        
                    let reader = new FileReader();
                    reader.onloadend = () => {
                        let base64data = reader.result;
                        let base64FileData = base64data.substr(base64data.indexOf(',') + 1);
                        resolve({ "fileName": fileName, "base64Data": base64FileData });
                    };
                    reader.readAsDataURL(myFile);
                };
                fileReaderObj.readAsDataURL(file);
        
                this.showSpinner = false;
                console.log('file prepared');
            });
        }


    handleSubmitDocuments() {


    let hasError = false;

    this.uploadedFiles = this.uploadedFiles.map(file => {
        if (!file.typeOfDocument) {
            hasError = true;
             console.log('validation fired');
            
            return { ...file, errorMessage: 'Complete this field' };
           
        }
        return { ...file, errorMessage: '' };
    });

     console.log('ERROR :', JSON.stringify(this.uploadedFiles));

    if (!this.validateExpiryDate()) {
        return; // ⛔ STOP
    }

    if (hasError) {
         this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Document Type is Mandatory',
                    message: 'Please select Document Type for all uploaded files.',
                    variant: 'error'
                })
            );
        return; // ❌ Stop submission
    }
    let expiryError = false;

    if (expiryError) {
        return; // ❌ Stop submission
    }
    // ✅ Proceed with submission
    console.log('🚀 Submitting files:', JSON.stringify(this.uploadedFiles));
    this.showLoadingSpinner=true;
        
        this.accountRecList = this.uploadedFiles;
        this.showLoadingSpinner = true;
         this.accountRecList.forEach(item => {
            this.staffDocumentMap[item.fileName] = item.base64Data;
        }); 
        console.log('staffMap=>' + JSON.stringify(this.staffDocumentMap));
        console.log('staffMap accountRecList =>' + JSON.stringify(this.accountRecList));
        insertPreTax({JsonString: JSON.stringify(this.accountRecList),staffID: this.staffId,isPretax: false
        }).then(result => {
            console.log('document result' + JSON.stringify(result));
           this.dispatchEvent(
            new ShowToastEvent({
                title: 'Success',
                message: 'Documents submitted successfully!',
                variant: 'success',
            })
        );

            this.accountRecList=[];
            this.uploadedFiles=[];
            this.showStaffDocumentSection=false;
            this.showPreTaxRecordEditForm=false;
            this.ShowDataTable=true;
          
            setTimeout(() => {
                //this.showSpinner = false;
                 this.showLoadingSpinner = false;
                this.addingPreTax();  
            }, 3000);
        }).catch(error => {
           
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error in uploading File. Please Provide All Details',
                    message: error.message,
                    variant: 'error',
                }),
            );
            console.error('error' + JSON.stringify(error));
            //this.showSpinner = false;
            this.showLoadingSpinner = false;
            this.showStaffDocumentSection=false;
            this.showPreTaxRecordEditForm=false;
            this.ShowDataTable=true;
            
        });  
        
        
    }

    reloadPage() {
        // Use NavigationMixin to navigate to the current page
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: window.location.href
            }
        });
    }

    @track editflag=false;

    handleRowActions(event){ 
       // const row = event.detail.row
        this.preTaxRecId= event.currentTarget.dataset.id;
        this.parentStaffId=event.currentTarget.dataset.staff;
        this.typeOfDocument=event.currentTarget.dataset.type;
        let isExpiryRequired = event.currentTarget.dataset.expiryrequired === 'true';
        const actionName = event.currentTarget.name;
        const url = event.currentTarget.dataset.url;
        this.key = event.currentTarget.dataset.key;
        console.log(' this.key'+ this.key);
        console.log(' ID'+this.preTaxRecId);
        console.log(' STAFF ID'+this.parentStaffId);
        console.log(' NAME'+actionName);
        this.totalfiles=[];
        console.log('totalfiles',JSON.stringify(this.totalfiles));
        switch (actionName) {
            case 'delete':
              deleteRecord(this.preTaxRecId).then(() => {
                this.dispatchEvent(
                  new ShowToastEvent({
                    title: 'Success',
                    message: 'Staff Document has been deleted',
                    variant: 'success'
                  })
                );
                this.loadDocumentTypes();
                this.ShowDataTable=true;
                
              //  return refreshApex(this.recordsToDisplay)
              //this.loadStaffData()
              this.deleteFile(this.key);
              this.addingPreTax();  
              }).catch(error => {
                console.log('error=>'+JSON.stringify(error));
             });
            break;

        // case 'edit':
        //     this.showPreTaxRecordEditForm=true;
        //     this.employeeeditflag=false;
        //     this.fileName='';
        //     this.documentedit=true;
        //     break;

        case 'edit':

        this.documentedit = true;
        this.preTaxRecId = event.currentTarget.dataset.id;

        const selectedDoc = this.DocumentTableData.find(
            doc => doc.Id === this.preTaxRecId
        );

        console.group('📝 Selected Document');
        console.log(selectedDoc);
        console.log('JSON:', JSON.stringify(selectedDoc, null, 2));
        console.groupEnd();
        console.log(
            'Selected Type:',
            selectedDoc.Document_Type__c
        );

        console.log(
            'Dropdown Options:',
            JSON.stringify(this.dynamicDocumentTypes, null, 2)
        );

        // this.showPreTaxRecordEditForm = true;
        // this.employeeeditflag = false;
        // this.fileName = '';
        // this.documentedit = true;
        this.loadDocumentTypes()
        .then(() => {

            console.log(
                'Dropdown Options:',
                JSON.stringify(this.dynamicDocumentTypes, null, 2)
            );

            this.showPreTaxRecordEditForm = true;
            this.employeeeditflag = false;
            this.fileName = '';

        })
        .catch(error => {
            console.error('Error loading document types:', error);
        });

        break;

        case 'view_details':
            console.log('view details clicked');
            event.preventDefault(); 
            this.isHome=false;
            this.currentUrl = url;
            console.log('file url  '+ this.currentUrl);  
            this.isModalOpen = true;

            const fileType = this.getFileType(this.currentUrl); 
    
            console.log('file type: ' + fileType);
            
            if (fileType !== 'png' && fileType !== 'pdf' && fileType !== 'jpeg' && fileType !== 'jpg' && fileType !== 'csv' && fileType !== 'svg') {
                setTimeout(() => {
                    this.handleback();
                }, 1700);
            }
            break;

        case 'view_docs':
            console.log('Action:', actionName);
            console.log('URL:', url);
            console.log('ID:', this.preTaxRecId);
            console.log('Staff:', this.parentStaffId);
            event.preventDefault(); 
            this.isHome=false;
            this.archiveModal=false;
            this.currentUrl = url;
            console.log('file url  '+ this.currentUrl);  
            this.isViewDoc = true;
            if(this.employeeeditflag){
                this.editflag=true;
            }
            this.employeeeditflag =false;
            console.log('this.editflag',this.editflag);

            const fileTypes = this.getFileType(this.currentUrl); 
    
            console.log('file type: ' + fileTypes);
            
            if (fileTypes !== 'png' && fileTypes !== 'pdf' && fileTypes !== 'jpeg' && fileTypes !== 'jpg' && fileTypes !== 'csv' && fileTypes !== 'svg') {
                setTimeout(() => {
                    this.handlereturn();
                }, 1700);
            }
            break;

        case 'archive':
            archiveChildStaffDocument({
                documentId: this.preTaxRecId
            })
            .then(() => {

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Document archived successfully',
                        variant: 'success'
                    })
                );

                this.addingPreTax(); // refresh document list

            })
            .catch(error => {

                console.error('Archive Error:', error);

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Archive failed',
                        variant: 'error'
                    })
                );
            });

            break;
        
        case 'download':
            event.preventDefault();

            console.log('⬇️ Download Clicked');
            console.log('URL:', url);
            console.log('ID:', this.preTaxRecId);

            fetch(url)
                .then(response => {

                    if (!response.ok) {
                        throw new Error(`HTTP Error: ${response.status}`);
                    }

                    return response.blob();
                })
                .then(blob => {

                    const downloadUrl =
                        window.URL.createObjectURL(blob);

                    const link =
                        document.createElement('a');

                    link.href = downloadUrl;

                    const fileName = url
                        .split('/')
                        .pop()
                        .split('?')[0];

                    link.download = fileName;

                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);

                    window.URL.revokeObjectURL(downloadUrl);

                    console.log(
                        '✅ Download started:',
                        fileName
                    );
                })
                .catch(error => {

                    console.error(
                        '❌ Download failed:',
                        error
                    );
                });

            break;
            
        case 'restore':

            restoreDocument({
                documentId: this.preTaxRecId
            })
            .then(() => {

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Document restored successfully',
                        variant: 'success'
                    })
                );

                this.loadArchivedFiles();
                this.addingPreTax();
            })
            .catch(error => {

                console.error(
                    'Restore Error:',
                    JSON.stringify(error)
                );

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Restore failed',
                        variant: 'error'
                    })
                );
            });

            break;
        } 
    }

    handlePreTaxRecordFormSubmit(event) {
        event.preventDefault();

        console.log('📝 record edit form submit');
        console.log('📄 Selected Document Type:', this.typeOfDocument);

        const fields = event.detail.fields;

        // ----------------------------------------------------
        // 🔍 Determine expiry requirement dynamically
        // ----------------------------------------------------
        const docMeta = this.documentMetaMap?.[this.typeOfDocument];

        const isExpiryRequired =
            docMeta && docMeta.expiryRequired === true;

        console.log('⏰ Expiry required:', isExpiryRequired);
        console.log('📅 Expiry Date value:', fields.Expiry_Date__c);

        // ----------------------------------------------------
        // ❌ BLOCK SAVE if expiry is required but missing
        // ----------------------------------------------------
        if (isExpiryRequired && !fields.Expiry_Date__c) {
            console.warn('❌ Expiry Date is required but missing');

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Missing Expiry Date',
                    message: 'Expiry Date is required for this document.',
                    variant: 'error'
                })
            );
            return; // ⛔ STOP SUBMIT
        }

        // ----------------------------------------------------
        // ✅ Business logic
        // ----------------------------------------------------
        fields.Status__c = 'Approved';
        fields.Document_Type__c = this.typeOfDocument;

        // ----------------------------------------------------
        // 📎 File handling
        // ----------------------------------------------------
        if (this.uploadedFiles1?.length) {
            this.deleteFile(this.key);

            fields.View_File__c = this.uploadedFiles1[0].url;
            fields.Awsjson__c = JSON.stringify(this.uploadedFiles1[0]);
            fields.File_Name__c = this.uploadedFiles1[0].originalName;
            fields.key__c = this.uploadedFiles1[0].key;
        }

        console.log('🚀 Submitting fields:', JSON.stringify(fields, null, 2));

        this.template
            .querySelector('lightning-record-edit-form[data-recid="PreTaxForm"]')
            .submit(fields);
    }

    closePreTaxRecordEditForm(event){
        this.showPreTaxRecordEditForm=false;
        this.uploadedFiles1 =[];
         this.key='';
         this.employeeeditflag=true;
         this.preTaxRecId='';
         this.totalfiles=[];
         this.documentedit=false;
         console.log('TOTALFILES',JSON.stringify( this.totalfiles));
    }

    handlePreTaxSuccess(event){
        this.preTaxRecId=event.detail.id;
        
       
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Success!!',
                message: 'Changes Saved Successfully !!',
                variant: 'success',
            }),
        );
        this.showPreTaxRecordEditForm=false;
        this.employeeeditflag=true;
       //this.employeeeditflag=true;
        setTimeout(() => {
            this.showSpinner = false;
            this.addingPreTax();  
        }, 2000);
       
            this.accountRecList=[];
            this.uploadedFiles1 =[];
            this.key='';
            this.documentedit=false;
           // this.addingPreTax();  

          /*   setTimeout(() => {
                
                this.addingPreTax(); 
                this.showSpinner = false; 
            }, 3000); */
            console.log('last line ')              
    }

    
    @track isModalOpen = false;
    @track currentUrl;
    @track isViewDoc = false;

    handleView(event) {
        if (this.showOtpModal) return;

        const field = event.currentTarget.dataset.field;

        console.log('VIEW CLICK →', field);

        this.currentField = field;

        // 🔥 OPEN MODAL IMMEDIATELY
        this.showOtpModal = true;

        generateOtp({
            recordId: this.staffId,
            fieldType: field
        })
        .then(() => {
            console.log('OTP SENT');

            // ✅ SUCCESS TOAST
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'OTP Sent',
                    message: 'OTP will be sent to your email shortly',
                    variant: 'success'
                })
            );
        })
        .catch(err => {
            console.error(err);

            // ❌ ERROR TOAST
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: err?.body?.message || 'Failed to send OTP. Please try again.',
                    variant: 'error'
                })
            );

            // rollback UI
            this.showOtpModal = false;
        });
    }

    closeModal() {
        this.isModalOpen = false;
        this.currentUrl = null;
    }

    getFileType(url) {
       const fileName = url.substring(url.lastIndexOf('/') + 1);
       return fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
   }
    @track hasRecords;
    addingPreTax(){
         console.log('Parent record Id  in addingPreTax'+this.parentStaffId );
        return fetchStaff({recordId :this.parentStaffId }).then(response => {
            console.log('satff list after save'+JSON.stringify(response));
            console.log('response.length :  '+(Object.keys(response).length));
        // this.noRecordsFlag = !(response && response.length > 0);
        //   this.noRecordsFlag = !response || Object.keys(response).length === 0;
        //     console.log('noRecordsFlag:  '+this.noRecordsFlag);
        let childRec = response && response.Child_Staffs__r ? response.Child_Staffs__r : [];
        console.log('childRec :  '+JSON.stringify(childRec));
        this.DocumentTableData=[];
        let totalPoints = 0;
        childRec.forEach(rec=>{
            if(rec.Document_Type__c ){
                // ADD STATUS PROCESSING HERE
                const status = rec.Status__c || 'Pending';
                totalPoints += Number(rec.Points__c) || 0;
                
                this.DocumentTableData.push({
                    ...rec, // Spread existing record properties
                    // ADD STATUS-RELATED FIELDS
                    statusClass: status === 'Approved' ? 'status-approved' : 
                                status === 'Rejected' ? 'status-rejected' : 'status-pending',
                    Status__c: status,
                    isPending: status === 'Pending',
                    isApproved: status === 'Approved', 
                    isRejected: status === 'Rejected',
                    Status_Display: status === 'Pending' ? '' : status,
                    disableApprove: status !== 'Pending',
                    disableReject: status !== 'Pending',
                    FormattedDate: rec.Expiry_Date__c 
                        ? new Date(rec.Expiry_Date__c).toLocaleDateString('en-GB', { 
                            day: '2-digit', 
                            month: '2-digit', 
                            year: 'numeric' 
                        }) 
                        : '',
                    // ComplianceFormatted: rec.Compliance__c !== null && rec.Compliance__c !== undefined
                    //     ? String(rec.Compliance__c).charAt(0).toUpperCase() +
                    //     String(rec.Compliance__c).slice(1).toLowerCase()
                    //     : '',

                    ComplianceFormatted:
                    rec.Compliance__c === true ? 'Yes' :
                    rec.Compliance__c === false ? 'No' :
                    rec.Compliance__c ? String(rec.Compliance__c) : '',

                    complianceClass:
                        rec.Compliance__c === true
                            ? 'status-pill status-active'
                            : rec.Compliance__c === false
                            ? 'status-pill status-inactive'
                            : '',
                    KeyVal: rec && rec.key__c ? rec.key__c : ''
                });
            }
        });
            console.log('this.DocumentTableData :  '+JSON.stringify(this.DocumentTableData));
            this.hasRecords = this.DocumentTableData.length > 0;

            this.totalPoints = totalPoints;
            
            // Update records for pagination
            this.records = [...this.DocumentTableData];
            this.totalRecords = this.records.length;
            this.paginationHelper();
        }); 
 
    }

   
    

/*     typeOfUserChnage(event){
        if(event.detail.value=='ICT User'){
            this.ictUserType=true;
            console.log('Usertypechecking',this.ictUserType );
        }else{
            this.ictUserType=false;
           console.log('Usertypechecking2',this.ictUserType );
        }

    } */

    @track includeSuperannuation = false;
    @track superannuationValue;
    @track containerStyle;
    @track LANGUAGE_OPTIONS = [
        'Arabic', 'Armenian', 'Azerbaijani', 'Bengali', 'Burmese','Dari','Dhivehi', 'Dzongkha',
        'English', 'Filipino', 'French', 'German', 'Greek', 'Hebrew', 'Hindi', 'Indonesian',
        'Italian', 'Japanese', 'Kazakh', 'Khmer', 'Korean', 'Kyrgyz', 'Lao', 'Malay', 'Mandarin',
        'Mongolian', 'Nepali', 'Persian', 'Portuguese', 'Russian', 'Samoan', 'Sinhala', 'Swahili',
        'Thai', 'Tongan', 'Turkish', 'Urdu', 'Uzbek', 'Vietnamese'
    ];

    


    connectedCallback() {
        this.template.addEventListener('subpopup', this.handleSubPopup.bind(this));
        this._handleOutsideClick = this.handleClickOutside.bind(this);
        window.addEventListener('click', this._handleOutsideClick);
        this.participantPreferredName = localStorage.getItem("defaultParticipantPreferredName") || "Participant";
        this.facilityPreferredName = localStorage.getItem("defaultFacilityPreferredName") || "Facility";
        this.staffPreferredName = localStorage.getItem("defaultStaffPreferredName") || "Staff";
           if (this.targetStep) {
                this.setStep(this.targetStep);
                this.targetStep = ''; // Clear after using
                // ✅ Mark that step is set so handleEditEmployee doesn't override
                this._stepSetFromUrl = true;
            } 
            // ✅ Second priority: Fallback to URL
            else {
                this.readStepFromUrl();
            }
        this.fetchStaffInfo();
        this.fetchStaffImperatively();
         this.fetchActiveRoles();
        this.dynamicDocumentTypes = this.hierarchicalOptions || [];
        //this.fetchDropdownRoleWithRates();//manendra
        const activeTab = localStorage.getItem('activeAdminStaffTab');
        this.employeeflag=false;
        this.invoiceFlag=false;
        this.taxationFlag=false;
        this.emergencyFlag=false;
        this.bankFlag=false;
        this.voluntaryFlag=false;
        this.employeeeditflag=false;
        this.invoiceeditFlag=false;
        this.taxationeditFlag=false;
        this.emergencyeditFlag=false;
        this.bankeditFlag=false;
        this.voluntaryeditFlag=false;
        this.trainingFlag = false;
        this.disableedit = true;
        this.historyFlag = false;

         switch (activeTab) {
            case 'staffEmployee':
                this.employeeflag = true;
                break;
            case 'staffTax':
                this.taxationFlag = true;
                this.voluntaryMethod();
                break;
            case 'staffHistory':
                this.historyFlag = true;
                this.disableedit = false
                break;
            case 'staffInternalNotes':                
            this.internalNotesFlag = true;
             this.disableedit = false;
                break;   
            
            default:
                this.employeeflag = true;
        }

        this.filteredOptions = this.allNationalities.map(n => ({
        label: n,
        value: n
        }));

        this.Languages = this.LANGUAGE_OPTIONS.map(lang => ({
            id: lang,
            label: lang,
            checked: false,
            buttonClass: 'option-button',
            badgeClass: 'status-badge inactive',
            statusText: 'Inactive'
        }));

        console.log('Languages>>', this.Languages);

        this.handleEscKey = this.handleEscKey.bind(this);
        window.addEventListener('keydown', this.handleEscKey);  
        this.loadOrganizationDetails();
    }

        // Add this method to read step from sessionStorage
    readStepFromSession() {
        const step = sessionStorage.getItem('editStaffStep');
        if (step) {
            const stepMap = {
                'step1': 'createstep1',
                'step2': 'createstep2',
                'step3': 'createstep3',
                'step4': 'createstep4',
                'step5': 'createstep5'
            };
            if (stepMap[step]) {
                this.createCurrentStep = stepMap[step];
                this._stepSetFromUrl = true;
                // ✅ Clear it after reading
                sessionStorage.removeItem('editStaffStep');
                console.log(`✅ Step set to: ${this.createCurrentStep} from sessionStorage`);
                return true;
            }
        }
        return false;
    }

    fetchMultiFaciltyOptions(){
          getFacilityData().then(facResponse => {
               
              this.selctedMultipleFcailityValues = this.clientData[0].selectedFacilityIds || [];   
              console.log('this.selctedMultipleFcailityValues  '+this.selctedMultipleFcailityValues)    
                // Build enhanced option objects (with toggle + badge)
                this.multiFacilityDroDownList = facResponse.map((fac, index) => {
                    const isActive = this.selctedMultipleFcailityValues.includes(fac.Id);
                    //const isActive = true;
                    return {
                        id: index.toString(),
                        label: fac.Name,
                        value: fac.Id,
                        checked: isActive,
                        isActive: isActive, //  Added to match new structure
                        statusText: isActive ? 'Active' : 'Inactive',     
                        badgeClass: this.getBadgeClass(isActive), // Updated to use method
                        buttonClass: this.getOptionButtonClass(isActive), // Updated to use method
                        isDisabled: !isActive // Updated logic to match new structure
                    };
                });
                console.log('all fac response ==>'+JSON.stringify(this.multiFacilityDroDownList));

                this.fetchRoleOptions();
         })
    }
    
    disconnectedCallback() {
        window.removeEventListener('click', this._handleOutsideClick);
        window.removeEventListener('keydown', this.handleEscKey);
    }
    renderedCallback() {
        const cells = this.template.querySelectorAll('td, th');
        cells.forEach(cell => {
            const txt = cell.textContent ? cell.textContent.trim() : '';
            if (txt && !cell.hasAttribute('title')) {
                cell.setAttribute('title', txt);
            }
        });
    }
    @track supportCoordintionflag = false;
    fetchStaffInfo() {
        getstaffId2({ userId: userId })
            .then(result => {
                console.log('Staff Wrapper Result:', result);

                this.setHoursAccess = result.setHoursAccess;

                // Set flag for Support Coordinator
                this.supportCoordintionflag =
                    result.Usertype === 'Support Coordinator';

                console.log(
                    'supportCoordintionflag:',
                    this.supportCoordintionflag
                );
            })
            .catch(error => {
                console.error('Error fetching staff info:', error);
                this.showToast(
                    'Error',
                    'Failed to fetch staff information',
                    'error'
                );
            });
    }


    employmentTypeChange(event){    
        
        if(event.target.name == 'fixedcategoryType'){

            // RESET ALL FIRST
            this.showSchadsCategoryValues = false;
            this.showNursingCategoryValues = false;
            this.showChildCategoryValues = false;

            // EXISTING LOGIC
            if(event.target.value == true){

                this.isFixedcategory = false;
                this.includeSuperannuation = false;
                this.superannuationValue = 'Exclude Superannuation';
                this.paidBreak = true;

            }else{

                this.isFixedcategory = true;
                this.includeSuperannuation = true;
               
                 this.superannuationValue = 'Include Superannuation';
                this.paidBreak = false;
            }

        // NEW LOGIC
            const fieldName = event.target.fieldName;

            if(event.target.value == true){

                if(fieldName == 'Fixed_Rate_or_Not__c'){

                    this.showSchadsCategoryValues = true;
                }
                else if(fieldName == 'Nursning_Awards__c'){

                    this.showNursingCategoryValues = true;
                }
                else if(fieldName == 'Child_Care_Awards__c'){

                    this.showChildCategoryValues = true;
                }
            }
        }

        if(event.target.name=='categoryType'){
            this.categoryType=event.target.value;  
        }
/*         if(event.target.name=='jobType'){
            this.jobType=event.target.value;  
        } */ 
       //manendra added code for leave loading rate based on job type
        if(event.target.name=='jobType'){
            this.jobType=event.target.value;

            // NEW: set leave loading rate based on type
            if (this.jobType === 'Full-time') {
                this.leaveLoadingRateVal = this.permanentLeaveLoadingRate;
            } else if (this.jobType === 'Part-time') {
                this.leaveLoadingRateVal = this.temporaryLeaveLoadingRate;
            } else {
                this.leaveLoadingRateVal = 0;
            }
            console.log('leaveLoadingRateVal ==>', this.leaveLoadingRateVal);
        }
        if(event.target.name=='classificationType'){
            this.classificationLevel=event.target.value;  
        }
        if(event.target.name=='classificationPayType'){
            this.classificationPayType=event.target.value;    
        }
          console.log(' categoryType ' + this.categoryType);
            console.log(' jobType ' + this.jobType);
            console.log(' classificationType ' + this.classificationLevel);
            console.log(' classificationPayType ' + this.classificationPayType);
             let jobTypeValue=(this.jobType =='Full-time' ||this.jobType =='Part-time'  ) ?'Full-time and part-time' :this.jobType;
              console.log(' jobTypeValue ' +jobTypeValue);

        // Award rates are looked up only when the award is ON and all 4 selections exist
        if (!this.isFixedcategory &&
            this.categoryType &&
            this.jobType &&
            this.classificationLevel &&
            this.classificationPayType) {
            this.fetchAwardRates(jobTypeValue);
        }

    }

    handleSuperChange(event) {

         this.superannuationValue =
            event.target.value;

        console.log(
            'superannuationValue => ',
            this.superannuationValue
        );
    }
 
      
    //Slide-In-Out-Animation
    @track header = true; // Always true
    @track animationClass = ''; // Tracks the animation class
    
    toggleHeader(event) {
        event.stopPropagation(); // Prevent triggering the outside click listener when clicking the icon
        const gridElement = this.template.querySelector('.grid');
    
        if (gridElement.classList.contains('slide-in')) {
            // Slide out the header
            gridElement.classList.remove('slide-in');
            gridElement.classList.add('slide-out');
    
            // Hide the header after the animation completes
            setTimeout(() => {
                gridElement.style.visibility = 'none';
                console.log('Header is now hidden after sliding out.');
            }, 500); // Match the animation duration
        } else {
            // Slide in the header
            gridElement.style.visibility = 'visible'; // Ensure it is visible before sliding in
            gridElement.classList.remove('slide-out');
            gridElement.classList.add('slide-in');
    
            console.log('Header is now visible after sliding in.');
        }
    }
    

  handleClickOutside(event) {
    const dropdown = this.template.querySelector('.dropdown-container'); 
    const gridElement = this.template.querySelector('.grid');
    const nationalityDropdown = this.template.querySelector('.custom-dropdown');
    const languageDropdown = this.refs.languageDropdown;
    const facilityBox = this.template.querySelector('.facility-dropdown');
    const employmentBox = this.template.querySelector('.employment-role-dropdown');

    const path = typeof event.composedPath === 'function'
        ? event.composedPath()
        : [event.target];

    let clickedInsideDropdown = false;
    let clickedInsideGrid = false;
    let clickedInsideNationality = false;
    let clickedInsideFacility = false;
    let clcikedInsideEmploymentBox = false;

    // ✅ BEST: compute language click once
    const clickedInsideLanguage = languageDropdown ? path.includes(languageDropdown) : false;

    for (const node of path) {
        if (!node) continue;

        if (node === dropdown || (node.classList && node.classList.contains('dropdown-container'))) {
            clickedInsideDropdown = true;
        }

        if (node === nationalityDropdown || (node.classList && node.classList.contains('custom-dropdown'))) {
            clickedInsideNationality = true;
        }

        if (node === facilityBox || (node.classList && node.classList.contains('dropdown-container'))) {
            clickedInsideFacility = true;
        }

        if (node === employmentBox || (node.classList && node.classList.contains('dropdown-container'))) {
            clcikedInsideEmploymentBox = true;
        }

        if (node === gridElement || (node.classList && node.classList.contains('grid'))) {
            clickedInsideGrid = true;
        }

        // keep this if it’s only for roles toggle behavior
        if (
            node.classList &&
            (node.classList.contains('toggle-input') ||
             node.classList.contains('toggle-switch-container'))
        ) {
            clickedInsideDropdown = true;
        }
    }

    if (this.isOpen && !clickedInsideDropdown) {
        this.isOpen = false;
        this.removeOutsideListenerIfNeeded();
    }

    if (this.showDropdown && !clickedInsideNationality) {
        this.showDropdown = false;
        this.removeOutsideListenerIfNeeded();
    }

    if (this.isExpanded && !clickedInsideLanguage) {
        this.isExpanded = false;
        this.removeOutsideListenerIfNeeded();
    }

    if (this.facilityDropDownOpen && !clickedInsideFacility) {
        this.facilityDropDownOpen = false;
        this.removeOutsideListenerIfNeeded();
    }

    if (this.roleDropDownForEmployment && !clcikedInsideEmploymentBox) {
        this.roleDropDownForEmployment = false;
        this.removeOutsideListenerIfNeeded();
    }

    if (gridElement && !clickedInsideGrid && !path.some(node => node.tagName === 'IMG')) {
        if (gridElement.classList.contains('slide-in')) {
            gridElement.classList.remove('slide-in');
            gridElement.classList.add('slide-out');
        }
    }
}

/* handleClickOutside(event) {
        const path = event.composedPath();

        const roleBox = this.template.querySelector('.role-dropdown');
        const nationalityBox = this.template.querySelector('.nationality-dropdown');
        const languageBox = this.template.querySelector('.language-dropdown');
        const gridElement = this.template.querySelector('.grid');
        const facilityBox = this.template.querySelector('.facility-dropdown');
           const employmentBox = this.template.querySelector('.employment-role-dropdown');

        const clickedInsideRole = roleBox && path.includes(roleBox);
        const clickedInsideNationality = nationalityBox && path.includes(nationalityBox);
        const clickedInsideLanguage = languageBox && path.includes(languageBox);
        const clickedInsideGrid = gridElement && path.includes(gridElement);
        const clickedInsideFaciltiy = facilityBox && path.includes(facilityBox);
          const clickedInsideEmployment = employmentBox && path.includes(employmentBox);

        // Close Roles dropdown
        if (this.isOpen && !clickedInsideRole) {
            this.isOpen = false;
        }

        // Close Nationality dropdown
        if (this.showDropdown && !clickedInsideNationality) {
            this.showDropdown = false;
        }

        // Close Languages dropdown
        if (this.isExpanded && !clickedInsideLanguage) {
            this.isExpanded = false;
        }
         if (this.facilityDropDownOpen && !clickedInsideFaciltiy) {
            this.facilityDropDownOpen = false;
        }
        if (this.roleDropDownForEmployment && !clickedInsideEmployment) {
            this.roleDropDownForEmployment = false;
        }

        // Grid animation
        if (
            gridElement &&
            !clickedInsideGrid &&
            !path.some(node => node.tagName === 'IMG')
        ) {
            if (gridElement.classList.contains('slide-in')) {
                gridElement.classList.remove('slide-in');
                gridElement.classList.add('slide-out');
            }
        }

        // Remove listener when all dropdowns are closed
        if (!this.isOpen && !this.showDropdown && !this.isExpanded && !this.facilityDropDownOpen && !this.roleDropDownForEmployment) {
            window.removeEventListener('click', this._boundHandleClickOutside);
        }
    } */
    
    handleError(event) {
       event.preventDefault(); // Prevent default UI (red errors under fields)
    this.removeRadius = true;
    this.fieldErrorMap = {};
    let message = 'An unknown error occurred.';
    const detail = event.detail;
    const errorMessages = [];
    
    // 1. Record-level errors (e.g. from Apex)
    const recordErrors = detail?.output?.errors;
    if (recordErrors && recordErrors.length > 0) {
        recordErrors.forEach(err => {
            if (err.message) {
                errorMessages.push(err.message);
            }
        });
    }

    // 2. Field-level errors (e.g. validation errors on fields)
    const fieldErrors = detail?.output?.fieldErrors;
    if (fieldErrors) {
        Object.keys(fieldErrors).forEach(fieldName => {
            fieldErrors[fieldName].forEach(error => {
                errorMessages.push(`${fieldName}: ${error.message}`);
            });
            this.fieldErrorMap[fieldName] = true;
        });
    }

    // 3. Top-level message fallback
    if (errorMessages.length === 0 && detail?.message) {
        errorMessages.push(detail.message);
    }

    // Final combined message
    message = errorMessages.join('\n');

        // Show toast
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Update Failed',
                message: message,
                variant: 'error',
                
            })
        );
    }

    preventClose(event) {
        event.stopPropagation(); // Prevent triggering the outside click listener when clicking inside the grid
    }

   /*  triggerFileInput() {
        this.template.querySelector('input[type="file"]').click();
    } */
     triggerFileInput() {
        
        console.log('triggerFileInput called ');
        const inputEl = this.template.querySelector('input[type="file"]');
        if (inputEl) {
            inputEl.value = '';
            inputEl.click();
            console.log('triggerFileInput called111 ');
        } else {
            console.warn("⚠️ File input not found.");
        }
    }

    @track isFileExpand = false;
    handleAwsUploadComplete(evt) {
        try {
            console.group('[AWS Upload Complete]');
            console.log('Raw event detail:', evt?.detail);

            //const { recordId, files = [], ctx } = evt.detail || {};
            const { recordId, files = [] } = evt.detail || {};
            console.log('recordId:', recordId);
            console.log('files count:', files.length, 'files:', files);
            //console.log('ctx (cellId):', ctx);

            if (!files.length) {
                console.warn('No uploaded files in payload; aborting.');
                console.groupEnd();
                return;
            }

            // Build arrays from the full payload
            const urls       = files.map(f => f?.url).filter(Boolean);
            const names      = files.map(f => f?.originalName).filter(Boolean);
            const types      = files.map(f => f?.type).filter(Boolean);
            const s3Keys     = files.map(f => f?.key).filter(Boolean);
            const modulePath = files[0]?.modulePath ?? undefined;
            const sizes      = files.map(f => f?.size).filter(Boolean);
            const totalBytes  = files.map(f => f?.totalBytes).filter(Boolean);

            console.log('All URLs:', urls);
            console.log('All names:', names);
            console.log('All types:', types);
            console.log('All s3 keys:', s3Keys);
            console.log('All sizes:', sizes);

            // If your field.value must be a string, use:
            // const valueForField = urls.join(',');
            const valueForField = urls; // ✅ save all URLs as an array

            const metaPayload = {
                modulePath,
                recordId,
                uploadedAt: new Date().toISOString(),
                uploadedFiles: files,     // ✅ include ALL returned file objects
                rawEventDetail: evt.detail
            };

           
            if(this.documentedit){
                 this.uploadedFiles1=files;
                 this.isFileExpand = true;
                 console.log(' this.uploadedFiles1 : ',  JSON.stringify(this.uploadedFiles1));
            }else{
                 this.processSelectedFiles(files);
                 this.isFileExpand = false;
                 this.showLoadingSpinner=false;
                 console.log(' this.uploadedFiles  : ',  JSON.stringify(this.uploadedFiles));
            }
           
           
            this.fileSizeInBytes = totalBytes;
            console.log(' Files in last  : ',  files);
           
            this.isFileAttached=true;
            // this.documentedit = false;
            // this.preTaxRecId = null;
            // this.loadDocumentTypes();
            console.groupEnd();
        } catch (e) {
            console.error('[AWS Upload Complete] handler error:', e);
        }
    }
   /*  handleFileUploadInputChange(event) {
        const files = Array.from(event.target.files || []);
        this.processFiles(files); 
        event.target.value = ''; 
        
    } */
   @track totalfiles=[];
    handleFileUploadInputChange(event) {
        let files = Array.from(event.target.files || []);
    
        const invalidFile = files.find(f => !this.isAllowedFile(f));
        if (invalidFile) {
            this.showToast('Error', `File type not allowed: ${invalidFile.name}. Only PDF and image files (.pdf, .png, .jpg, .jpeg, .doc, .docx, .heic, .jpe, .odt, .rtf, .txt) are allowed.`, 'error');
            event.target.value = ''; // reset
            return;
        }
        const longNameFile = files.find(f => f.name.length > 100);
            if (longNameFile) {
                this.showToast(
                    'Error',
                    `Filename too long: "${longNameFile.name}". Maximum allowed is 100 characters.`,
                    'error'
                );
                event.target.value = '';
                return;
            }

        const MAX_TOTAL_SIZE = 50 * 1024 * 1024;
        const existingSize = this.totalfiles.reduce((sum, file) => sum + file.size, 0);
        const newFilesSize = files.reduce((sum, file) => sum + file.size, 0);
        if (existingSize + newFilesSize > MAX_TOTAL_SIZE) {
            this.showToast(
                'Error',
                'Total file size cannot exceed 50MB.',
                'error'
            );
            event.target.value = '';
            return;
        }

        if (this.documentedit) {
            // Allow only one file in edit mode
            if (this.totalfiles.length >= 1) {
                this.showToast('Error', 'Only one file can be uploaded in edit mode.', 'error');
                event.target.value = ''; // reset input
                return;
            }
            if (files.length > 1) {
                this.showToast('Error', 'You can only upload one file in edit mode.', 'error');
                return;
            }
            // Take only the first file
            files = [files[0]];
        }
        this.totalfiles.push(...files);

        this.processFiles(files);

        // Reset file input so same file can be re-uploaded if needed
        event.target.value = '';
    }
    
   /*  processFiles(files) {
    if (!files || !files.length) return;

    setTimeout(() => {
        this.isFileExpand = true;

        setTimeout(() => {
            const svc = this.template.querySelector('c-document-office-service');
            if (!svc) {
                console.warn('⚠️ No <c-document-office-service> component found.');
                return;
            }

            svc.incomingFiles = files;
        }, 1000);
    }, 0);
  } */

    processFiles(files) {
    if (!files || !files.length) return;
    if (!this.documentedit) {
    this.showLoadingSpinner=true;
    }

    this.isFileExpand = true;

    setTimeout(() => {
        const svc = this.template.querySelector(
            'c-document-office-service'
        );

        if (!svc) {
            console.warn('⚠️ document-office-service not found');
            return;
        }

        svc.incomingFiles = files;

        // Automatically confirm/start upload
        svc.confirmUpload = true;
    }, 100);

    console.log('dynamicDocumentTypes',JSON.stringify(this.dynamicDocumentTypes));
}



    handleFaciltyChange(event){
      /*   praveen changes for nursing  start*/
        console.log('facilty change '+event.detail.value)
        this.StaffFacility=event.detail.value;
        console.log('StaffFacility ' +this.StaffFacility); 
         this.fetchFacility(this.StaffFacility);
         this.categoryType='';
        this.jobType='';
        this.classificationLevel='';
        this.classificationPayType='';
          /*   praveen changes for nursing  end*/
         
    }
    @track toggleflag = false;
    handleStatus(event) {
        this.previousToggleValue = this.toggleValue;
        console.log('previousToggleValue'+this.previousToggleValue);
        this.toggleflag = true;
        
        // if (this.toggleValue === false && this.staffId) {
        //     this.checkShiftsAndProceed();
        //     this.toggleValue = true;
        //     event.target.checked = true;
        // }
        
        const newValue = event.target.checked;
        console.log('Toggle status:', newValue);
        if (newValue === false && this.staffId) {
            event.target.checked = true;
            this.checkShiftsAndProceed();
            console.log('  this.toggleValue in checkShiftsAndProceed after: ',this.toggleValue);
            console.log('   event.target.checked in checkShiftsAndProceed after : ',  event.target.checked);
        }else {
            this.toggleValue = newValue;
            console.log(' this.toggleValue in else : ', this.toggleValue);
            console.log('   event.target.checked else : ',  event.target.checked);
        }

    }
    @track toggleflagGeolocation = false;
    handleGeolocation(event) {
        this.previousToggleValueGeolocation = this.toggleValueGeolocation;
        console.log('previousToggleValueGeolocation'+this.previousToggleValueGeolocation);
        this.toggleflagGeolocation = true;
                
        this.toggleValueGeolocation = event.target.checked; 
        
        console.log('Toggle status in Geolocation:', this.toggleValueGeolocation);

    }
      @track toggleValueShiftNotication = false;
    handleShiftNotifcations(event) {
       // this.previousToggleValueGeolocation = this.toggleValueGeolocation;
       // console.log('previousToggleValueGeolocation'+this.previousToggleValueGeolocation);
        this.toggleValueShiftNotication = true;
                
        this.toggleValueShiftNotication = event.target.checked; 
        
        console.log('Toggle status in Geolocation:', this.toggleValueGeolocation);

    }

     @track uploadedFiles = [];

      get hasFiles() {
        return this.uploadedFiles.length > 0;
    }

    //staff documentation new implementation
     triggerFileDialog() {
        const input = this.template.querySelector('.file-input');
        if (input) {
            input.click();
        }
    }

     handlemultipleFileUpload(event) {
        this.processSelectedFiles(Array.from(event.target.files));
    }

    // Drag & drop
    handleDragOver(event) {
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = 'copy';
    }

    ALLOWED_FILE_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg','docx','doc','heic', 'jpe', 'odt', 'rtf', 'svg', 'txt'];

    isAllowedFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    return this.ALLOWED_FILE_EXTENSIONS.includes(ext);
    }

    handleDrop(event) {
     event.preventDefault();
     event.stopPropagation();
    let files = Array.from(event.dataTransfer.files || []);
     const invalidFile = files.find(f => !this.isAllowedFile(f));
    if (invalidFile) {
        this.showToast('Error', `File type not allowed: ${invalidFile.name}. Only PDF and image files (.pdf, .png, .jpg, .jpeg .doc, .docx, .heic, .jpe, .odt, .rtf, .txt) are allowed.`, 'error');
        event.target.value = ''; // reset
        return;
    }

    const MAX_TOTAL_SIZE = 50 * 1024 * 1024;
    const existingSize = this.totalfiles.reduce((sum, file) => sum + file.size, 0);
    const newFilesSize = files.reduce((sum, file) => sum + file.size, 0);
    if (existingSize + newFilesSize > MAX_TOTAL_SIZE) {
        this.showToast(
            'Error',
            'Total file size cannot exceed 50MB.',
            'error'
        );
        event.target.value = '';
        return;
    }
    if (this.documentedit) {
        // 🚫 Allow only one file in edit mode
        if (this.totalfiles.length >= 1) {
            this.showToast('Error', 'Only one file can be uploaded in edit mode.', 'error');
            return;
        }

        if (files.length > 1) {
            this.showToast('Error', 'You can only upload one file in edit mode.', 'error');
            return;
        }

        files = [files[0]]; // take only the first file
    }

    // Push to tracking array
    this.totalfiles.push(...files);

    // Process files as usual
    this.processFiles(files);
    }

 processSelectedFiles(responseJson) {
    // Ensure it's always an array
    const files = Array.isArray(responseJson) ? responseJson : [responseJson];

    files.forEach(file => {
        const newFile = {
           index: this.uploadedFiles.length,
           Description: null,
           Quantity: null,
           preTaxDate: null, 
           comment: '',
           typeOfDocument: '',
           fileName: file.originalName,
           staffExpirydate: '',
           compliance: false,
           points: 0,
           errorMessage: '',
           awsjson:file, 
           status:'Approved',
           admin:true
           
                
        };

        this.uploadedFiles = [...this.uploadedFiles, newFile];
    });

    this.documentedit = false;
    this.preTaxRecId = null;
    this.loadDocumentTypes();

    console.log('✅ Uploaded files pushed:', this.uploadedFiles);
}

handlefilecancel(event){
    console.log('child called');
     console.log('Cancel event received:', event.detail.message);
    this.totalfiles=[];
}

 handleFileDeleted(event) {
        console.group('handleFileDeleted called ');
        const { key, fileId ,files} = event.detail;
        console.log('File deleted in child. Key:', key, 'FileId:', fileId, 'files:',JSON.stringify(files) );

        // Example: remove it from parent's tracking
        this.uploadedFiles1 = this.uploadedFiles1.filter(f => f.fileId !== fileId);
        console.log(' this.uploadedFiles in handleFileDeleted: ',  JSON.stringify(this.uploadedFiles1));
        // if (!this.uploadedFiles || this.uploadedFiles.length === 0) {
        //    this.isFileExpand = false;
        // }
        if (!files || files.length === 0) {
           this.isFileExpand = false;
           
        }
    }



   /*  handleDocTypeChange(event) {
            const index = event.target.dataset.index;
            this.uploadedFiles[index].typeOfDocument = event.detail.value;
            this.uploadedFiles = [...this.uploadedFiles];
             console.log('🧾 UploadedFiles now:', JSON.stringify(this.uploadedFiles));
        } */

    // handleDocTypeChange1(event){
    //     this.typeOfDocument = event.detail.value;
    //     console.log('type of document',this.typeOfDocument);
    //      const docPointsMap = {
    //     'Australian Passport': 60,
    //     'Foreign Passport': 60,
    //     'Drivers Licence': 40,
    //     'Medicare Card': 25,
    //     'Birth Certificate': 40,
    //     'Certificate of Identity': 40,
    //     'Photo ID': 40,
    //     'Proof of Age Card': 40,
    //     'Rating Authority': 25,
    //     'Citizenship Certificate': 25,
    //     'Change of Name Certificate': 25,
    //     'Bank Statement 1': 20,
    //     'Bank Statement 2': 20,
    //     'Centrelink Card': 20,
    //     'DVA Card': 20,
    //     'Lease Agreement': 20,
    //     'Marriage Certificate': 20,
    //     'Utility Bill 1': 20,
    //     'Utility Bill 2': 20,
    //     'Foreign Birth Certificate': 15,
    //     'Indigenous Reference': 15
    // };
    // this.points =  docPointsMap[ this.typeOfDocument] || 0;

    // }

//      handleDocTypeChange(event) {
//     const index = event.target.dataset.index;
//     const selectedType = event.detail.value;

//     // Update the selected document type
//     this.uploadedFiles[index].typeOfDocument = selectedType;
//     this.uploadedFiles[index].errorMessage = '';

//     this.uploadedFiles[index] = {
//             ...this.uploadedFiles[index],
//             typeOfDocument: value,
//             points: this.documentPointsMap[value] || 0,
//             isExpiryRequired: meta?.expiryRequired === true
//         };

//     // Trigger reactivity
//     this.uploadedFiles = [...this.uploadedFiles];

//     console.log('🧾 UploadedFiles now:', JSON.stringify(this.uploadedFiles));
// }

    handleDocTypeChange1(event) {
        const selectedType = event.detail.value;

        this.typeOfDocument = selectedType;
        this.points = this.documentPointsMap[selectedType] || 0;
        const meta = this.documentMetaMap[selectedType];
        this.isExpiryRequired = meta?.expiryRequired === true;
        console.log('Edit Mode → Type:', selectedType, 'Points:', this.points);
    }

    handleDocTypeChange(event) {
        console.log('================= handleDocTypeChange START =================');

        // Log full event details
        console.log('📌 Full event:', JSON.stringify(event));
        console.log('📌 Event.detail:', JSON.stringify(event.detail));
        console.log('📌 Event.currentTarget:', event.currentTarget);

        // Extract index and value
        const index = event?.currentTarget?.dataset?.index;
        const value = event?.detail?.value;

        console.log('🔢 Extracted index:', index);
        console.log('✅ Selected value:', value);

        // Validate index
        if (index === undefined || !this.uploadedFiles || !this.uploadedFiles[index]) {
            console.error('❌ Invalid index or uploadedFiles issue:', {
                index: index,
                uploadedFiles: this.uploadedFiles
            });
            return;
        }

        console.log('📂 Current uploadedFiles:', JSON.stringify(this.uploadedFiles));
        console.log('📄 Selected file before update:', JSON.stringify(this.uploadedFiles[index]));

        // Log maps
        console.log('📊 documentPointsMap:', JSON.stringify(this.documentPointsMap));
        console.log('📊 documentMetaMap:', JSON.stringify(this.documentMetaMap));

        // Fetch meta
        const meta = this.documentMetaMap?.[value];
        console.log('📦 Meta for selected value:', JSON.stringify(meta));

        // Calculate values
        const points = this.documentPointsMap?.[value] || 0;
        const isExpiryRequired = meta?.expiryRequired === true;

        console.log('🎯 Calculated points:', points);
        console.log('⏳ Calculated isExpiryRequired:', isExpiryRequired);

        // Update object
        const updatedRecord = {
            ...this.uploadedFiles[index],
            typeOfDocument: value,
            points: points,
            isExpiryRequired: isExpiryRequired
        };

        console.log('🆕 Updated record:', JSON.stringify(updatedRecord));

        // Assign updated record
        this.uploadedFiles[index] = updatedRecord;

        // Refresh array (important for reactivity)
        this.uploadedFiles = [...this.uploadedFiles];

        console.log('🔄 Updated uploadedFiles array:', JSON.stringify(this.uploadedFiles));

        // Final summary
        console.log('🧾 Final Update Summary:', {
            index,
            value,
            points,
            isExpiryRequired
        });

        console.log('================= handleDocTypeChange END =================');
    }

    /* handleCommentsChange(event) {
        const index = parseInt(event.target.dataset.index);
        const comment = event.target.value;
        
        console.log('📝 Updating comment for index:', index, 'Comment:', comment);
        
        // Create a new array to ensure reactivity
        const updatedFiles = [...this.uploadedFiles];
        
        if (updatedFiles[index]) {
            updatedFiles[index].comment = comment;
            this.uploadedFiles = updatedFiles;
            
            console.log('✅ Comments updated:', JSON.stringify(this.uploadedFiles));
        } else {
            console.error('❌ Invalid index for comments update:', index);
        }
    } */

    handleCommentsChangeDoc(event) {
        const index = Number(event.target.dataset.index);
        const newValue = event.target.value;

        console.log("✏ Comment Change → index:", index, "value:", newValue);

        // 🔥 Deep clone array + objects (fixes non-reactive nested values)
        const updatedFiles = this.uploadedFiles.map((f, i) =>
            i === index ? { ...f, comment: newValue } : { ...f }
        );

        this.uploadedFiles = updatedFiles;

        console.log("📌 Updated uploadedFiles:", JSON.stringify(this.uploadedFiles));
    }


    handleExpiryDateChange(event) {
        const index = event.target.dataset.index;
        this.uploadedFiles[index].staffExpirydate = event.target.value;
        this.uploadedFiles = [...this.uploadedFiles];
         console.log('🧾 UploadedFiles now:', JSON.stringify(this.uploadedFiles));
         
    }

    handleComplianceChange(event) {
        const index = event.target.dataset.index;
        this.uploadedFiles[index].compliance = event.target.checked;
        this.uploadedFiles = [...this.uploadedFiles];
        /*  console.log('🧾 UploadedFiles now:', JSON.stringify(this.uploadedFiles));
         this.updateCompliantFiles(); */
    }
    updateCompliantFiles() {
        this.accountRecList = this.uploadedFiles.filter(file => file.compliance);
        console.log(' ACCOUNTLIST', JSON.stringify(this.accountRecList));
    }

    handleDelete(event) {
         console.log('🧾 UploadedFiles now:', JSON.stringify(this.uploadedFiles));
        const index = event.currentTarget.dataset.index;
        const key = event.currentTarget.dataset.key;
         console.log('key:',key );
          console.log('index:',index );
        this.uploadedFiles.splice(index, 1);
        this.uploadedFiles = [...this.uploadedFiles];
         console.log('🧾 UploadedFiles now:', JSON.stringify(this.uploadedFiles));
          this.deleteFile(key);
    }

    handleCancel(event){
       
        this.uploadedFiles = [];
        this.totalfiles=[];
        console.log('executed');
    }
     fetchFacility(facId) {
            console.log('fetchFacility by service '+facId);
          return   getfacilityById({ facId: facId })
                .then(result => {
                      console.log('fetchFacility')
                    if (result) {
                        this.typeOfService = result.Type_of_Service__c;
                        console.log('Type of Service:', this.typeOfService);
                         // ========================================
                        // manendra added Reset all award UI flags before setting current type
                        // ========================================
                        this.showSchadsCategoryValues = false;
                        this.showNursingCategoryValues = false;
                        this.showChildCategoryValues = false;
                        if(this.typeOfService == 'NDIS'){
                            this.isSchadsAwards = true;
                             this.isNursingAwards = false;
                             this.isChildCareAwards = false;
                             this.isFixedcategory =false;
                             this.showSchadsCategoryValues =this.clientData[0].Fixed_Rate_or_Not__c;
                        
                        }else if(this.typeOfService == 'Nursing'){
                             this.isSchadsAwards = false;
                            this.isNursingAwards = true;
                            this.isChildCareAwards = false;
                            this.isFixedcategory =false;
                             this.showNursingCategoryValues =this.clientData[0].Nursning_Awards__c;
                        }else if(this.typeOfService == 'Child Care'){
                            this.isSchadsAwards = false;
                            this.isNursingAwards = false;
                            this.isChildCareAwards = true;
                             this.isFixedcategory =false;
                             this.showChildCategoryValues =this.clientData[0].Child_Care_Awards__c;
                        }else if(this.typeOfService ==undefined || this.typeOfService == null || this.typeOfService ==''){
                            this.isSchadsAwards = false;
                            this.isNursingAwards = false;
                            this.isFixedcategory =true;
                            this.isChildCareAwards = false;
                        }else{
                            this.isSchadsAwards = false;
                            this.isNursingAwards = false;
                            this.isFixedcategory =true;
                            this.isChildCareAwards = false;
                        }
    
                            return result;   //  manendra added for role memory storage

                    }
                })
                .catch(error => {
                    console.error('Error fetching facility:', error);
                     throw error;  //  manendra added for role memory storage
                });
        }

         async deleteFile(key) {
        if (!key) {
            console.error('[DELETE] key is required');
            return;
        }

        try {
            const resp = await fetch(ENDPOINTS.delete, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key })
            });

            const text = await resp.text();
            let json;
            try { json = JSON.parse(text); } catch { json = null; }

            if (!resp.ok) throw new Error(json?.error || `Delete failed ${resp.status}: ${text}`);

            console.log('[DELETE] success', json);

            // Optionally, dispatch an event if some other part of the app needs to know
          /*   this.dispatchEvent(new CustomEvent('filedeleted', {
                detail: { key },
                bubbles: true,
                composed: true
            }));

 */

           

            this.isDisabled=false;
            this.key='';
            this.isEdit=false;
           
            
        } catch (e) {
            console.error('[DELETE] error', e);
        }
    }

    getOptionButtonClass(isActive) {
        return isActive 
            ? 'option-button option-button-active' 
            : 'option-button option-button-inactive';
    }

    getOptionButtonClassRoles(isActive, isSelected = false) {
    if (isSelected) {
        return 'option-button option-button-selected';
    }
    return isActive 
        ? 'option-button-roles option-button-active-roles' 
        : 'option-button-roles option-button-inactive-roles';
}

    getBadgeClass(isActive) {
        return isActive 
            ? 'status-badge1 status-badge-active1' 
            : 'status-badge1 status-badge-inactive1';
    }

    getToggleTrackClass(option) {
        return option.checked ? 'custom-toggle-track active' : 'custom-toggle-track';
    }
    
    
    handleSearchChange(event) {
        const searchKey = event.target.value.toLowerCase();

        if (searchKey) {
            const filtered = this.allNationalities
                .filter(nation => nation.toLowerCase().includes(searchKey))
                .map(n => ({
                    label: n,
                    value: n
                }));

            this.filteredOptions = filtered;
            this.noResults = filtered.length === 0;
             console.log(' No Results Found:', this.noResults);
        } else {
            // reset dropdown when input is cleared
            this.filteredOptions = this.allNationalities.map(n => ({
                label: n,
                value: n
            }));
            this.noResults = false;
            this.Nationality = null;
        }
        // ✅ Always show dropdown when typing or clearing
        this.showDropdown = true;
    }


    toggleDrop(event) {
        event.stopPropagation(); // prevent bubbling

        this.showDropdown = !this.showDropdown;

            if (this.showDropdown) {
                // ✅ Populate dropdown options
                this.filteredOptions = this.allNationalities.map(n => ({
                    label: n,
                    value: n
                }));
                this.noResults = false;

                // ✅ Bind & attach outside click listener
                this._boundHandleClickOutside = this.handleClickOutside.bind(this);
                window.addEventListener('click', this._boundHandleClickOutside);
            } else {
                // ✅ Remove listener when closed
                this.showDropdown = false;
                window.removeEventListener('click', this._boundHandleClickOutside);
            }
    }
    toggleFacilityDropdown(event) {
        event.stopPropagation(); // prevent bubbling from the button

        // Close other dropdowns
        this.showDropdown = false;   // close Nationality
        this.isExpanded = false;     // close Languages
         this.isOpen = false;    // close Roles

        // Toggle Roles dropdown
        this.facilityDropDownOpen = !this.facilityDropDownOpen;

        if (this.facilityDropDownOpen) {
                console.log('Facility dropdown is open');
                  console.log('Facility dropdown is open' +JSON.stringify(this.selctedMultipleFcailityValues))
            // delay adding listener to prevent instant close
            setTimeout(() => {
                this._boundHandleClickOutside = this.handleClickOutside.bind(this);
                window.addEventListener('click', this._boundHandleClickOutside);
            }, 0);

        } else {
            window.removeEventListener('click', this._boundHandleClickOutside);
        }
    }


    filterOptions() {
        const term = this.searchKey.toLowerCase();
        const filtered = this.allNationalities
        .filter(n => n.toLowerCase().includes(term))
        .map(n => ({ label: n, value: n }));

        this.filteredOptions = filtered;
        this.noResults = filtered.length === 0;
    }

    handleSelect(event) {
        // Get the selected value from the clicked li
        const selectedValue = event.currentTarget.dataset.value;
        console.log('📌 Selected Nationality via onclick:', selectedValue);

        // Update local search key
        this.searchKey = selectedValue;

        // Hide the dropdown
        this.showDropdown = false;

        // Update bound variable
        this.Nationality = selectedValue;

        // Dispatch custom event for lightning-record-edit-form
        this.dispatchEvent(new CustomEvent('change', {
            detail: { Nationality: selectedValue }
        }));

        console.log('🌀 handleSelect complete. Nationality:', this.Nationality);
    }

    get displayTextLang() {
        return this.selectedLangs.length
            ? this.selectedLangs.join(', ')
            : 'Select Languages';
    }
     get displayFaciltyDropDowntext() {
           console.log('--- displayFacilityDropDownText invoked ---');
      const selectedValues = this.selctedMultipleFcailityValues;

            if (!selectedValues || selectedValues.length === 0) {
                return 'Select Facilities';
            }

              /*   const firstSelectedValue = selectedValues[0];

                const selectedFacility = this.multiFacilityDroDownList.find(
                    fac => fac.value === firstSelectedValue
                );

                return selectedFacility ? selectedFacility.label : 'Select Facilities'; */
                 const selectedLabels = selectedValues
                    .map(value => {
                        console.log('Processing value:', value);

                        const facility = this.multiFacilityDroDownList?.find(
                            fac => fac.value === value
                        );

                        console.log('Matched facility:', facility);

                        return facility ? facility.label : null;
                    })
                    .filter(label => {
                        const keep = Boolean(label);
                        console.log('Filter label:', label, 'Keep:', keep);
                        return keep;
                    });

                console.log('Resolved Labels:', selectedLabels);
                const result =
                    selectedLabels.length > 0
                        ? selectedLabels.join(', ')
                        : 'Select Facilities';

                console.log('Final Display Text:', result);
                console.log('----------------------------------------');

                return result;
     }
handleDropdownToggle(event) {
    event.stopPropagation();
    this.isExpanded = !this.isExpanded;

    if (this.isExpanded) {
        if (!this._boundHandleClickOutside) {
            this._boundHandleClickOutside = this.handleClickOutside.bind(this);
        }
        setTimeout(() => window.addEventListener('click', this._boundHandleClickOutside), 0);
    } else {
        this.removeOutsideListenerIfNeeded();
    }
}


removeOutsideListenerIfNeeded() {
  if (
    !this.isOpen &&
    !this.showDropdown &&
    !this.isExpanded &&
    !this.facilityDropDownOpen &&
    !this.roleDropDownForEmployment
  ) {
    window.removeEventListener('click', this._boundHandleClickOutside);
  }
}



    handleLanguageToggle(event) {
        const optionId = event.target.dataset.optionId;
        const isChecked = event.target.checked;

        console.log('🌀 [handleLanguageToggle] START');
        console.log('👉 Toggled Language:', optionId);
        console.log('✅ Checked:', isChecked);

        // Ensure selectedLangs is always an array
        if (!Array.isArray(this.selectedLangs)) {
            this.selectedLangs = [];
        }

        if (isChecked) {
            if (!this.selectedLangs.includes(optionId)) {
                this.selectedLangs = [...this.selectedLangs, optionId];
                console.log('➕ Added:', optionId);
            }
        } else {
            this.selectedLangs = this.selectedLangs.filter(v => v !== optionId);
            console.log('➖ Removed:', optionId);
        }

        // Log as semicolon-separated string without changing the array itself
        console.log('📋 Updated Selected Languages (semicolon):', this.selectedLangs.join(';'));

        this.refreshValues();

        console.log('🔁 Values refreshed');
        console.log('🌀 [handleLanguageToggle] END');
        console.log('📋 Updated Selected Languages (semicolon):', this.selectedLangs.join(';'));
    }

    refreshValues() {
        console.log('🌀 [refreshValues] START');
        console.log('📋 Current Selected Languages:', JSON.stringify(this.selectedLangs));

        this.Languages = this.Languages.map(opt => {
            const isSelected = this.selectedLangs.includes(opt.id);
            console.log(`🔄 Processing: ${opt.id} | Selected: ${isSelected}`);

            return {
                ...opt,
                checked: isSelected,
                badgeClass: isSelected
                    ? 'status-badge active'
                    : 'status-badge inactive',
                statusText: isSelected ? 'Active' : 'Inactive'
            };
        });

        console.log('✅ Updated Languages State:', JSON.stringify(this.Languages));
        console.log('🌀 [refreshValues] END');
    }
    
    async handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;

        if (actionName === "approve") {
            await updateDocumentStatus({ 
                recordId: row.Id, 
                newStatus: 'Approved' 
            });
            this.refreshDocumentTable();
        }
        else if (actionName === "reject") {
            this.currentDocumentId = row.Id;  // store doc ID
            this.showRejectModal = true; 
        }
    }

    updateDocumentStatus(docId, newStatus, comments = '') {
        updateDocumentStatus({
            documentId: docId,
            status: newStatus,
            comments: comments   // ⭐ pass comments only when rejecting
        })
        .then(() => {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: `Document marked as ${newStatus}`,
                    variant: 'success'
                })
            );

            //return refreshApex(this.wiredClientResult);
            return this.fetchStaffImperatively();
        })
        .catch(error => {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: error.body.message,
                    variant: 'error'
                })
            );
        });
    }

    getStatusClass(status) {
        const baseClass = "status-badge";
        switch (status) {
            case "Pending":
                return `${baseClass} pending`;
            case "Approved":
                return `${baseClass} approved`;
            case "Rejected":
                return `${baseClass} rejected`;
            default:
                return baseClass;
        }
    }

    handleApprove(event) {
        const docId = event.currentTarget.dataset.id;
        this.updateDocumentStatus(docId, 'Approved');
    }

    handleReject(event) {
        this.currentDocumentId = event.currentTarget.dataset.id;
        this.showRejectModal = true;   // OPEN MODAL
    }

    refreshDocumentTable() {
        //return refreshApex(this.wiredClientResult);
        return this.fetchStaffImperatively();
    }

    handleCommentsChange(event) {
        this.comments = event.target.value;
    }

    handleRejectedClose() {
        this.showRejectModal = false;
        this.comments = '';
        this.currentDocumentId = '';
    }

    handleRejectSubmit() {
        if (!this.comments || this.comments.trim() === '') {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please enter comments before submitting.',
                    variant: 'error'
                })
            );
            return;
        }

        console.log('Calling updateDocumentStatus with values:');
        console.log('DocumentId:', this.currentDocumentId);
        console.log('Status:', 'Rejected');
        console.log('Comments:', this.comments);
        // Update the document with rejected status + comments
        this.updateDocumentStatus(this.currentDocumentId, 'Rejected', this.comments);
        console.log('updateDocumentStatus method invoked');

        // Close modal and reset
        this.showRejectModal = false;
        this.comments = '';
    }

    handleRecordsPerPage(event) {
        this.pageSize = event.target.value;
        this.paginationHelper();
        this.selectAllChecked = false;
    }

    previousPage() {
        this.pageNumber = this.pageNumber - 1;
        this.paginationHelper();
        this.selectAllChecked = false;
    }

    nextPage() {
        this.pageNumber = this.pageNumber + 1;
        this.paginationHelper();
        this.selectAllChecked = false;
    }

    firstPage() {
        this.pageNumber = 1;
        this.paginationHelper();
        this.selectAllChecked = false;
    }

    lastPage() {
        this.pageNumber = this.totalPages;
        this.paginationHelper();
        this.selectAllChecked = false;
    }

    // JS function to handel pagination logic
    paginationHelper() {
        console.log("🟦================ PAGINATION HELPER START ================🟦");
        console.log("📊 Total Records:", this.totalRecords);
        console.log("📏 Page Size:", this.pageSize);
        console.log("🔢 Current Page Number:", this.pageNumber);

        // Calculate total pages
        this.totalPages = Math.ceil(this.totalRecords / this.pageSize);
        console.log("📘 Total Pages:", this.totalPages);

        // Validate page number
        if (this.pageNumber < 1) this.pageNumber = 1;
        if (this.pageNumber > this.totalPages) this.pageNumber = this.totalPages;

        // Calculate slice indexes
        const start = (this.pageNumber - 1) * this.pageSize;
        const end = this.pageNumber * this.pageSize;

        console.log(`📌 Slice Range: start = ${start}, end = ${end}`);

        // Apply slice - this is what the table actually displays
        this.DocumentTableData = this.records.slice(start, end);

        console.log("📄 Records shown on UI:", this.DocumentTableData.length);
        console.log("📄 DocumentTableData:", JSON.parse(JSON.stringify(this.DocumentTableData)));
        console.log("🟩================ PAGINATION HELPER END =================🟩");
    }

 handleFacilityToggleActive(event) {
    const optionId = event.target.dataset.optionId; // UI id (index or key)
    const isChecked = event.target.checked;

    // Find the selected option from the original list
    const selectedOption = this.multiFacilityDroDownList.find(
        option => option.id === optionId
    );

    if (!selectedOption) {
        return;
    }

    const facilityValue = selectedOption.value; // Salesforce Record Id

    // Update dropdown UI state
    this.multiFacilityDroDownList = this.multiFacilityDroDownList.map(option => {
        if (option.id === optionId) {
            return {
                ...option,
                checked: isChecked,
                isActive: isChecked,
                statusText: isChecked ? 'Active' : 'Inactive',
                badgeClass: this.getBadgeClass(isChecked),
                buttonClass: this.getOptionButtonClass(isChecked),
                isDisabled: !isChecked
            };
        }
        return option;
    });

    // Maintain selected facility record Ids
    if (isChecked) {
        if (!this.selctedMultipleFcailityValues.includes(facilityValue)) {
            this.selctedMultipleFcailityValues = [
                ...this.selctedMultipleFcailityValues,
                facilityValue
            ];
        }
    } else {
        this.selctedMultipleFcailityValues =
            this.selctedMultipleFcailityValues.filter(
                value => value !== facilityValue
            );
    }

    // Debug logs
    console.log('Toggled Facility UI Id:', optionId);
    console.log('Facility Record Id:', facilityValue);
    console.log(
        'Selected Facility Values:',
        JSON.stringify(this.selctedMultipleFcailityValues)
    );
     setTimeout(() => {
        this.fetchRoleOptions();
    }, 1000);
}

    normalizeTree(nodes) {
        if (!Array.isArray(nodes)) {
            return []; // Prevent crashes
        }

        return nodes.map(node => {
            const safeChildren = Array.isArray(node.children)
                ? this.normalizeTree(node.children)
                : [];

            return {
                ...node,
                children: safeChildren
            };
        });
    }

    loadDocumentTypes() {
       console.log('🚀 loadDocumentTypesForFacility CALLED');
        const facilityIds = Array.isArray(this.StaffFacility)
            ? this.StaffFacility
                .map(f => (typeof f === 'string' ? f : f.value))
                .filter(Boolean)
            : [this.StaffFacility];

        console.log('✅ Facility IDs sent to Apex:', facilityIds);
        console.log('👤 staffId:', this.staffId);

        if (!facilityIds.length || !this.staffId) {
            console.warn('❌ Missing facilityIds or staffId');
            return;
        }

        return getFacilityIdentityDocuments({
            facilityId: facilityIds,
            staffId: this.staffId,
            currentDocumentId: this.preTaxRecId
        })
            .then(result => {
                console.log('📦 Apex returned:', result);
                console.log('📦 Result type:', typeof result);
                console.log('📦 Result length:', result?.length);

                // ⭐ Log 1 - Names returned from Apex
                console.log(
                    '📋 Apex Document Names:',
                    result.map(doc => doc.name)
                );

                if (!Array.isArray(result) || result.length === 0) {
                    console.warn('⚠️ Apex returned EMPTY document list');
                    this.dynamicDocumentTypes =
                        this.buildHierarchicalFromFacility([]);
                    return;
                }

                this.documentPointsMap = {};
                this.documentMetaMap = {};

                this.dynamicDocumentTypes =
                        this.buildHierarchicalFromFacility(result);

                    // ⭐ Log 2 - Entire hierarchy
                    console.log(
                        '🌳 Final hierarchy:',
                        JSON.stringify(this.dynamicDocumentTypes, null, 2)
                    );

                    // ⭐ Log 3 - Flatten the hierarchy and print every option
                    const allOptions = [];

                    this.dynamicDocumentTypes.forEach(group => {
                        if (group.options) {
                            group.options.forEach(opt => {
                                allOptions.push(opt.label);
                            });
                        }
                    });

                    console.log('📑 Dropdown Options:', allOptions);

                })
                .catch(error => {
                    console.error('🔥 Apex call failed:', error);
                    this.dynamicDocumentTypes =
                        this.buildHierarchicalFromFacility([]);
                });
    }

    buildHierarchicalFromFacility(result) {
       /*  const withMandatoryMark = (doc, baseLabel) =>
        doc.mandatory === true ? `${baseLabel} *` : baseLabel; */
            //  const withMandatoryMark = (doc, baseLabel) =>doc.mandatory === true
            //     ? `${baseLabel}${doc.facilityName ? ' - ' + doc.facilityName : ''} *`
            //     : `${baseLabel}${doc.facilityName ? ' - ' + doc.facilityName : ''}`;

            const withMandatoryMark = (doc, baseLabel) =>
                doc.mandatory === true
                    ? `${baseLabel} *`
                    : baseLabel;

        if (!Array.isArray(result)) return [];

        // ---------------------------------------
        // SPLIT BY COMPLIANCE CATEGORY
        // ---------------------------------------
        const identityDocs = result.filter(d => d.complianceCategory === 'Identity');
        const documentDocs = result.filter(d => d.complianceCategory === 'Documents');
        const trainingDocs = result.filter(d => d.complianceCategory === 'Trainings');

        // ---------------------------------------
        // GROUP IDENTITY (PRIMARY / SECONDARY / OTHER)
        // ---------------------------------------
        const groupedIdentity = {
            Primary: [],
            Secondary: [],
            Other: []
        };

        identityDocs.forEach(doc => {
            const category =
                doc.category && (doc.category === 'Primary' || doc.category === 'Secondary')
                    ? doc.category
                    : 'Other';

            groupedIdentity[category].push(doc);

            // Build lookup maps
            this.documentPointsMap[doc.name] = Number(doc.points) || 0;
            this.documentMetaMap[doc.name] = doc;
        });

        // ---------------------------------------
        // ROOT NODES
        // ---------------------------------------
        const hierarchy = [
            {
                id: '100-points-id',
                label: '100 Points of ID',
                value: '100-points-id',
                children: []
            },
            {
                id: 'facility-documents',
                label: 'Documents',
                value: 'facility-documents',
                children: []
            },
            {
                id: 'training-docs',
                label: 'Training Documents',
                value: 'training-docs',
                children: []
            }
        ];

        // ---------------------------------------
        // IDENTITY SECTIONS
        // ---------------------------------------
        const identitySections = [];

        // ---------- PRIMARY ----------
        identitySections.push({
            id: 'primary-identity',
            label: 'Primary Identity Documents',
            value: 'primary-identity',
            children: groupedIdentity.Primary.length
                ? groupedIdentity.Primary.map(doc => ({
                    id: `id-${doc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
                    label: withMandatoryMark(doc, doc.name) + (doc.points ? ` (${doc.points} points)` : ''),
                    value: doc.name,
                    points: doc.points || 0,
                    children: []
                }))
                : [{
                    id: 'no-primary',
                    label: 'No Documents Available',
                    value: 'no-primary',
                    disabled: true,
                    children: []
                }]
        });

        // ---------- SECONDARY ----------
        identitySections.push({
            id: 'secondary-identity',
            label: 'Secondary Identity Documents',
            value: 'secondary-identity',
            children: groupedIdentity.Secondary.length
                ? groupedIdentity.Secondary.map(doc => ({
                    id: `id-${doc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
                    label: withMandatoryMark(doc, doc.name) + (doc.points ? ` (${doc.points} points)` : ''),
                    value: doc.name,
                    points: doc.points || 0,
                    children: []
                }))
                : [{
                    id: 'no-secondary',
                    label: 'No Documents Available',
                    value: 'no-secondary',
                    disabled: true,
                    children: []
                }]
        });

        // ---------- 🔥 OTHER (FIXED & ADDED) ----------
        identitySections.push({
            id: 'other-identity',
            label: 'Other Identity Documents',
            value: 'other-identity',
            children: groupedIdentity.Other.length
                ? groupedIdentity.Other.map(doc => ({
                    id: `id-${doc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
                    label: withMandatoryMark(doc, doc.name) + (doc.points ? ` (${doc.points} points)` : ''),
                    value: doc.name,
                    points: doc.points || 0,
                    children: []
                }))
                : [{
                    id: 'no-other',
                    label: 'No Documents Available',
                    value: 'no-other',
                    disabled: true,
                    children: []
                }]
        });

        hierarchy[0].children = identitySections;

            // ---------------------------------------
            // DOCUMENTS SECTION
            // ---------------------------------------
            // hierarchy[1].children = documentDocs.length
            //     ? documentDocs.map(doc => {
            //         this.documentPointsMap[doc.name] = Number(doc.points) || 0;
            //         this.documentMetaMap[doc.name] = doc;

            //         return {
            //             id: `doc-${doc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
            //             //label: doc.name,
            //             label: withMandatoryMark(doc, doc.name) + (doc.points ? ` (${doc.points} points)` : ''),
            //             value: doc.name,
            //             children: []
            //         };
            //     })

        const uniqueDocumentDocs = [
                ...new Map(
                    documentDocs.map(doc => [doc.name.toLowerCase().trim(), doc])
                ).values()
            ];
        hierarchy[1].children = uniqueDocumentDocs.length
            ? uniqueDocumentDocs.map(doc => {
                this.documentPointsMap[doc.name] = Number(doc.points) || 0;
                this.documentMetaMap[doc.name] = doc;

                return {
                    id: `doc-${doc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
                    label: withMandatoryMark(doc, doc.name) + (doc.points ? ` (${doc.points} points)` : ''),
                    value: doc.name,
                    children: []
                };
            })
            : [{
                id: 'no-docs',
                label: 'No Documents Available',
                value: 'no-docs',
                disabled: true,
                children: []
            }];

        // ---------------------------------------
        // TRAINING SECTION
        // ---------------------------------------
        hierarchy[2].children = trainingDocs.length
            ? trainingDocs.map(doc => {
                this.documentPointsMap[doc.name] = Number(doc.points) || 0;
                this.documentMetaMap[doc.name] = doc;

                return {
                    id: `training-${doc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
                    //label: doc.name,
                    label: withMandatoryMark(doc, doc.name) + (doc.points ? ` (${doc.points} points)` : ''),
                    value: doc.name,
                    children: []
                };
            })
            : [{
                id: 'no-trainings',
                label: 'No Training Documents Available',
                value: 'no-trainings',
                disabled: true,
                children: []
            }];

        return hierarchy;
    }
    
    normalizeTree(nodes) {
        if (!Array.isArray(nodes)) {
            return []; // Prevent crashes
        }

        return nodes.map(node => {
            const safeChildren = Array.isArray(node.children)
                ? this.normalizeTree(node.children)
                : [];

            return {
                ...node,
                children: safeChildren
            };
        });
    }

    // Helper method to sanitize IDs
    sanitizeId(text) {
        if (!text) return 'undefined';
        return text.toLowerCase()
            .replace(/[^a-z0-9]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
    }

    handleDocumentSelect(event) {
        const docName = event.detail.value;
        const points = this.documentPointsMap[docName] || 0;

        this.selectedDocument = docName;
        this.points = points; // ✅ NOW POPULATES CORRECTLY
    }

    buildDocumentMaps(options = []) {
        const walk = (nodes) => {
            nodes.forEach(n => {
                if (n.value) {
                    this.documentPointsMap[n.value] = Number(n.points) || 0;
                    this.documentMetaMap[n.value] = n;
                }
                if (n.children && n.children.length) {
                    walk(n.children);
                }
            });
        };
        walk(options);
    }

    handleOptionSelect(event) {
        const selectedValue = event.currentTarget.dataset.value;

        this.dispatchEvent(
            new CustomEvent('change', {
                detail: {
                    value: selectedValue,
                    index: this.dataset.index
                },
                bubbles: true,
                composed: true
            })
        );
    }
 toggleDropdownForEmployement(event) {
    event.preventDefault();    // prevents default browser action
    event.stopPropagation();   // stops bubbling

    this.roleDropDownForEmployment = !this.roleDropDownForEmployment;

    if (this.roleDropDownForEmployment) {
        setTimeout(() => {
            this._boundHandleClickOutside = this.handleClickOutside.bind(this);
            window.addEventListener('click', this._boundHandleClickOutside);
        }, 0);
    } else {
        window.removeEventListener('click', this._boundHandleClickOutside);
    }
}

        handleEmploymentRoleSelect(event) {
        event.stopPropagation();
        console.log('🟡 handleEmploymentRoleSelect fired');

        console.log('🔹 event.target:', event.target);
        console.log('🔹 event.currentTarget:', event.currentTarget);
        console.log('🔹 dataset:', event.currentTarget.dataset);

        const index = event.currentTarget.dataset.index;
        const selectedFacilityValue = event.currentTarget.dataset.facilityvalue;

        console.log('🔹 extracted index:', index);
        console.log('🔹 selectedRoleValues:', JSON.stringify(this.selectedRoleValues));

        if (index === undefined) {
            console.error('❌ dataset.index is undefined – check for:index in template');
            return;
        }

        const selectedOption = this.selectedRoleEmploymentValues[Number(index)];

        console.log('🔹 selectedOption:', JSON.stringify(selectedOption));

        if (!selectedOption) {
            console.error('❌ No option found at index:', index);
            return;
        }
        this.saveCurrentRoleDraft();//  manendra added for role memory storage
        this.resetRateOverrideState();
    

        // Display label
        this.selectedEmploymentRole = selectedOption.value;
        this.selectedDropDownFacilityValue=selectedFacilityValue;
        this.selectedEmploymentRoleDisplayVlaue=selectedOption.displaylabel;
        this.currentEmploymentRoleKey =  `${selectedOption.value}_${selectedFacilityValue}`;//manendra added for role memory storage
        console.log('Current Role Key =>', this.currentEmploymentRoleKey);
        this.latestSelctedRoleAndFacility=this.selectedEmploymentRole+'-'+this.selectedDropDownFacilityValue;
        //this.fetchFacility(selectedFacilityValue);
        console.log('✅ selectedEmploymentRole set to:', this.selectedEmploymentRole);
        // ===============================
        // Manendra added for role memory
        // ===============================
       this.fetchFacility(selectedFacilityValue)
        .then(async () => {
            const restored = this.restoreCurrentRoleDraft();
            if (!restored) {
                console.log('[Employment Draft] No draft found. Fetching from DB.');
                await this.fetchDropdownRoleWithRates();
            } else {
                console.log('[Employment Draft] Draft restored from memory.');
            }
        })
        .catch(error => {
            console.error('Error loading facility:', error);
        });
        // ===============================
        // Close dropdown
        this.roleDropDownForEmployment = false;
        console.log('✅ Dropdown closed');

        // Remove outside click listener safely
        if (this._boundHandleClickOutside) {
            window.removeEventListener('click', this._boundHandleClickOutside);
            console.log('✅ Outside click listener removed');
        } else {
            console.warn('⚠️ _boundHandleClickOutside was not set');
        }
    //  this.fetchDropdownRoleWithRates();
    }

    debugRoleMatching(docRoles = []) {
        if (!this.clientData || !this.clientData.length) {
            console.warn(
                '⚠️ debugRoleMatching skipped — clientData not ready yet'
            );
            return false;
        }

        const staffRoles = this.clientData[0].activeRoles || [];
        const normalizedDocRoles = docRoles.map(r => r.trim().toLowerCase());

        console.group('🔍 ROLE MATCH DEBUG (LWC)');
        console.log('Staff Active Roles:', staffRoles);
        console.log('Document Roles:', docRoles);

        let hasMatch = false;
        let matchedRole = null;

        staffRoles.forEach(staffRole => {
            const normalizedStaffRole = staffRole.trim().toLowerCase();

            console.log(
                '➡️ Checking staff role:',
                staffRole,
                '→ normalized:',
                normalizedStaffRole
            );

            if (normalizedDocRoles.includes(normalizedStaffRole)) {
                console.log('✅ MATCH FOUND:', staffRole);
                hasMatch = true;
                matchedRole = staffRole;
            } else {
                console.log('❌ No match for:', staffRole);
            }
        });

        console.log('🏁 Final hasMatch:', hasMatch);
        console.log('🎯 Matched Role:', matchedRole);
        console.groupEnd();

        return hasMatch;
    }
    
    validateExpiryDate() {
        let isValid = true;

        console.log('uploadedfiles', this.uploadedFiles);

        this.uploadedFiles = this.uploadedFiles.map(file => {
            if (file.isExpiryRequired && !file.staffExpirydate) {
                isValid = false;
                return {
                    ...file,
                    errorMessage: 'Expiry Date is required for this document.'
                };
            }
            return {
                ...file,
                errorMessage: ''
            };
        });

        return isValid;
    }

    /* fetchRoleOptions() {
        console.log('fetchRoleOptions called', this.selctedMultipleFcailityValues);
            getRoleOptionsByFacility({
                facilityIdList: this.selctedMultipleFcailityValues
            })
                .then(result => {
                    console.log('Role options received:', JSON.stringify(result));

                    // Ensure existing array is preserved
                 this.roleoptionsforFacility = (this.roleoptionsforFacility || []).filter( role =>this.selctedMultipleFcailityValues.includes(role.facilityValue));


                    // Build lookup of existing role+facility combinations
                    const existingKeySet = new Set(
                        this.roleoptionsforFacility.map(
                            r => `${r.value}-${r.facilityValue}`
                        )
                    );

                    // Prepare only NEW role records
                    const newRoleOptions = result
                        .filter(role => {
                            const key = `${role.Role_Name__c}-${role.Facility__c}`;
                            return !existingKeySet.has(key);
                        })
                        .map((role, index) => {
                            const isActive =
                                this.selectedRoleValues?.includes(role.Role_Name__c) || false;

                            return {
                                id: index.toString(), // stable id
                                label: role.Role_Name__c,
                                value: role.Role_Name__c,
                                facilityValue: role.Facility__c,
                                facilityName: role.Facility__r.Name,
                                displaylabel:
                                    role.Role_Name__c + '-' + role.Facility__r.Name,
                                checked: isActive,
                                isActive: isActive,
                                statusText: isActive ? 'Active' : 'Inactive',
                                badgeClass: this.getBadgeClass(isActive),
                                buttonClassRoles: this.getOptionButtonClassRoles(isActive),
                                isDisabled: !isActive,
                                typeOfService: role.Facility__r.Type_of_Service__c,
                                isPrimary: false,
                            };
                        });

                    // 🔹 Append to existing data (DO NOT overwrite)
                    this.roleoptionsforFacility = [
                        ...this.roleoptionsforFacility,
                        ...newRoleOptions
                    ];

                    console.log(
                        'roleoptionsforFacility (merged):',
                        JSON.stringify(this.roleoptionsforFacility)
                    );
                })
                .catch(error => {
                    console.error('Error fetching role options:', error);
                });
        } */
       
        // Updated fetchRoleOptions method in createEditStaffLwc.js

    fetchRoleOptions() {
        console.log('fetchRoleOptions called', this.selctedMultipleFcailityValues);
        
        // If no facilities selected, clear the options
        if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
            this.roleoptionsforFacility = [];
            // Reset the child component's options
            const roleCombobox = this.template.querySelector('c-tesseract-apps-primary-multi-combobox');
            if (roleCombobox) {
                roleCombobox.options = [];
            }
            return;
        }
        
        getRoleOptionsByFacility({
            facilityIdList: this.selctedMultipleFcailityValues
        })
        .then(result => {
            console.log('Role options received:', JSON.stringify(result));

            // ✅ IMPORTANT: Create NEW array for existing roles to avoid reference issues
            const existingRoles = this.roleoptionsforFacility ? [...this.roleoptionsforFacility] : [];
            
            // Filter existing roles to keep only those that belong to currently selected facilities
            const filteredExistingRoles = existingRoles.filter(role => 
                this.selctedMultipleFcailityValues.includes(role.facilityValue)
            );

            // Build lookup of existing role+facility combinations
            const existingKeySet = new Set(
                filteredExistingRoles.map(r => `${r.value}-${r.facilityValue}`)
            );

            // Create NEW role options from the result
            const newRoleOptions = result
                .filter(role => {
                    const key = `${role.Role_Name__c}-${role.Facility__c}`;
                    return !existingKeySet.has(key);
                })
                .map((role, index) => {
                    const isActive = this.selectedRoleValues?.some(r => 
                        r.value === role.Role_Name__c && r.facilityValue === role.Facility__c
                    ) || false;
                    
                    const existingPrimary = this.selectedRoleValues?.find(r => 
                        r.value === role.Role_Name__c && r.facilityValue === role.Facility__c
                    );
                    
                    return {
                        id: `${role.Id}_${Date.now()}_${index}`, // Unique ID to force re-render
                        roleId: null,
                        label: role.Role_Name__c,
                        value: role.Role_Name__c,
                        facilityValue: role.Facility__c,
                        facilityName: role.Facility__r?.Name,
                        displaylabel: `${role.Role_Name__c} - ${role.Facility__r?.Name}`,
                        checked: isActive,
                        isActive: isActive,
                        isPrimary: existingPrimary?.isPrimary || false,
                        statusText: isActive ? 'Active' : 'Inactive',
                        buttonClassRoles: isActive ? 'option-button-roles option-button-active-roles' : 'option-button-roles option-button-inactive-roles',
                        badgeClass: isActive ? 'status-badge1 status-badge-active1' : 'status-badge1 status-badge-inactive1',
                        toggleTrackClass: isActive ? 'custom-toggle-track active' : 'custom-toggle-track',
                        isDisabled: false,
                        typeOfService: role.Facility__r?.Type_of_Service__c
                    };
                });

            // ✅ Create a completely NEW array (not a reference to the old one)
            this.roleoptionsforFacility = [...filteredExistingRoles, ...newRoleOptions];
            
            console.log('roleoptionsforFacility (merged):', JSON.stringify(this.roleoptionsforFacility));
            this.updateEmploymentRoles();
           // this.checkAndApplyTrackedRole();

            // ✅ CRITICAL: Update the child component's options after data is loaded
            setTimeout(() => {
                const roleCombobox = this.template.querySelector('c-tesseract-apps-primary-multi-combobox');
                if (roleCombobox) {
                    console.log('📤 Sending options to child component:', this.roleoptionsforFacility.length);
                    // Pass a copy of the array to ensure reactivity
                    roleCombobox.options = [...this.roleoptionsforFacility];
                } else {
                    console.warn('⚠️ Child component not found in DOM');
                }
            }, 0);
        })
        .catch(error => {
            console.error('Error fetching role options:', error);
        });
    }
        applyAllowanceLogic() {

            if (this.allowanceMethod === 'Fixed') {
                this.oneBreakAllowance = Number(FIXED_ONE);
                this.twoBreakAllowance = Number(FIXED_TWO);
            }

            if (this.allowanceMethod === 'Percentage') {
                this.oneBreakAllowance =
                    (Number(this.standardWeeklyRate) * Number(PERCENT_ONE)).toFixed(2);

                this.twoBreakAllowance =
                    (Number(this.standardWeeklyRate) * Number(PERCENT_TWO)).toFixed(2);
            }
        }
        standardweeklyChange(event){
            this.standardWeeklyRate=event.target.value;
            console.log("standardweeklyChange==>"+this.standardWeeklyRate)
            this.applyAllowanceLogic();
        }

        get isFixedMethod() {
            return this.allowanceMethod === 'Fixed';
        }

        get isPercentageMethod() {
            return this.allowanceMethod === 'Percentage';
        }

        handleMethodChange(event) {
                    this.allowanceMethod = event.detail.value;
             this.applyAllowanceLogic();
        }

        handleFirstNameChange(event) {
            const value = event.target.value;
            this.isFirstNameEntered = value && value.trim() !== '';
        }

        handleLoad(event) {
            const record = event.detail.records;
            const recordId = Object.keys(record)[0];
            const fields = record[recordId].fields;

            const firstName = fields.Name__c ? fields.Name__c.value : null;

            this.isFirstNameEntered = !!(firstName && firstName.trim());
        }

        get facilityOptions() {
            return this.multiFacilityDroDownList.map(item => {
                return {
                    label: item.label,
                    value: item.value
                };
            });
        }        


handleFacilityChange(event) {

    console.log('🔥 handleFacilityChange triggered');

    // Log full event
    console.log('📦 Full event:', JSON.stringify(event));

    // Log detail
    console.log('📦 event.detail:', JSON.stringify(event.detail));

    // Log value
    console.log('📦 event.detail.value:', JSON.stringify(event.detail.value));

    // ✅ ONLY allow array (selection)
    if (!Array.isArray(event.detail.value)) {
        console.log('🚫 Ignored search typing event:', JSON.stringify(event.detail));
        return;
    }

    const selectedFacilityIds = event.detail.value || [];

    console.log('✅ Selected Facility IDs:', JSON.stringify(selectedFacilityIds));

    this.selctedMultipleFcailityValues = [...selectedFacilityIds];
    
    //manendra added for role and facility dependency -27-5-26
   const activeRoles = (this.selectedRoleValues || []).filter(
        role =>
            this.selctedMultipleFcailityValues.includes(role.facilityValue)
    );

    console.log(
        '🧹 Active Roles:',
        JSON.stringify(activeRoles)
    );
    //this.selectedRoleValues = [...activeRoles];

    // ALSO RESET LABEL ARRAY
    this.selectedRoleValueLabels = activeRoles.map(
        role => role.displaylabel
    );

    console.log(
        '✅ selectedRoleValueLabels RESET:',
        JSON.stringify(this.selectedRoleValueLabels)
    );
    //manendra added for role and facility dependency -27-5-26 end


    console.log('📌 Updated selctedMultipleFcailityValues:', JSON.stringify(this.selctedMultipleFcailityValues));

    this.fetchRoleOptions();
    console.log('🏢 AFTER fetchRoleOptions');
    console.log('📌 selectedRoleValues:', JSON.stringify(this.selectedRoleValues));
    console.log('📌 selectedEmploymentRole:', this.selectedEmploymentRole);
    console.log('📌 selectedDropDownFacilityValue:', this.selectedDropDownFacilityValue);
/*     if(this.selctedMultipleFcailityValues.length === 0){
        this.selectedEmploymentRoleDisplayVlaue = '';
    } */


    this.updateEmploymentRoles();

    //manendra added for role and facility dependency -27-5-26
        // ======================================================
// Validate employment role after facility change
// ======================================================

console.log('🏢 Validating employment role after facility change');

const roleExists = (this.selectedRoleValues || []).some(
    role =>
        role.value === this.selectedEmploymentRole &&
        role.facilityValue === this.selectedDropDownFacilityValue
);

console.log('📌 roleExists:', roleExists);

if (!roleExists && this.selectedEmploymentRole) {

    console.log('❌ Employment role invalid after facility change');

    // clear employment role
    this.selectedEmploymentRole = '';
    this.selectedEmploymentRoleDisplayVlaue = '';
    this.selectedDropDownFacilityValue = '';

    // clear dropdowns
    this.jobType = '';
    this.categoryType = '';
    this.classificationLevel = '';
    this.classificationPayType = '';

    // clear rates
    this.genralHourlyRate = 0;
    this.sturdayHourlyRate = 0;
    this.sundayhourlyRate = 0;
    this.publicHolidayRate = 0;
    this.afterNoonShiftRate = 0;
    this.nightShiftRate = 0;
    this.sleepoverAllowance = 0;
    this.standardWeeklyRate = 0;
    this.oneBreakAllowance = 0;
    this.twoBreakAllowance = 0;

    

    console.log('✅ Employment section reset completed');
}
//manendra added for role and facility dependency -27-5-26
    console.log('🏢 AFTER updateEmploymentRoles');
    console.log('📌 selectedRoleValues:', JSON.stringify(this.selectedRoleValues));
    console.log('📌 selectedRoleEmploymentValues:', JSON.stringify(this.selectedRoleEmploymentValues));
    console.log('📌 selectedEmploymentRole:', this.selectedEmploymentRole);
    console.log('📌 selectedEmploymentRoleDisplayVlaue:', this.selectedEmploymentRoleDisplayVlaue);
    console.log('📌 selectedDropDownFacilityValue:', this.selectedDropDownFacilityValue);

    console.log('🚀 fetchRoleOptions() called');
}



/* updateEmploymentRoles() {

    const selectedLabels = this.selectedRoleValues.map(r => r.displaylabel);

    this.selectedRoleEmploymentValues = this.roleoptionsforFacility
        .filter(role => selectedLabels.includes(role.displaylabel))
        .map(role => ({
            label: role.label,
            value: role.value,
            facilityValue: role.facilityValue,
            displaylabel: role.displaylabel
        }));

    console.log(
        'Employment Roles ==> ',
        JSON.stringify(this.selectedRoleEmploymentValues)
    );
}  */    //manendra commented on 27-5-26 and added below code for role and facility dependency   

//manendra added code for role and facility dependency -27-5-26
/* updateEmploymentRoles() {

    console.log('🔄 updateEmploymentRoles START');

    this.selectedRoleEmploymentValues = (this.selectedRoleValues || []).map(role => ({
        label: role.label,
        value: role.value,
        facilityValue: role.facilityValue,
        displaylabel: role.displaylabel
    }));

    console.log(
        '✅ Employment Roles ==> ',
        JSON.stringify(this.selectedRoleEmploymentValues)
    );

    console.log('🔄 updateEmploymentRoles END');
} *///end
     updateEmploymentRoles() {

    console.log('🔄 updateEmploymentRoles START');

    // ONLY active facility roles
    const activeRoles = (this.selectedRoleValues || []).filter(
        role =>
            this.selctedMultipleFcailityValues.includes(role.facilityValue)
    );

    console.log(
        '🧹 Active Employment Roles:',
        JSON.stringify(activeRoles)
    );

    this.selectedRoleEmploymentValues = activeRoles.map(role => ({
        label: role.label,
        value: role.value,
        facilityValue: role.facilityValue,
        displaylabel: role.displaylabel
    }));

    console.log(
        '✅ Employment Roles ==> ',
        JSON.stringify(this.selectedRoleEmploymentValues)
    );
// ADDED INSIDE updateEmploymentRoles() & NEW METHOD checkAndApplyTrackedRole():

    console.log('dY", updateEmploymentRoles END');

    this.checkAndApplyTrackedRole();
}

checkAndApplyTrackedRole() {
    const rawTracked = sessionStorage.getItem('configureHourlyRateTrackedData');
    if (!rawTracked) return;
    try {
        const tracked = JSON.parse(rawTracked);
        console.log('[Tracked Role] Found tracked role data in sessionStorage:', JSON.stringify(tracked));

        if (tracked.facilityValue) {
            if (!this.selctedMultipleFcailityValues) {
                this.selctedMultipleFcailityValues = [];
            }
            if (!this.selctedMultipleFcailityValues.includes(tracked.facilityValue)) {
                this.selctedMultipleFcailityValues = [...this.selctedMultipleFcailityValues, tracked.facilityValue];
                console.log('[Tracked Role] Added facilityValue to selctedMultipleFcailityValues:', tracked.facilityValue);
            }
        }

        let options = (this.roleoptionsforFacility && this.roleoptionsforFacility.length > 0)
            ? this.roleoptionsforFacility
            : (this.selectedRoleEmploymentValues && this.selectedRoleEmploymentValues.length > 0)
                ? this.selectedRoleEmploymentValues
                : (this.selectedRoleValues || []);

        if (!options || options.length === 0) {
            console.log('[Tracked Role] Options array is currently empty. Will retry when options finish loading.');
            return;
        }

        const trackedRoleLower = (tracked.role || '').trim().toLowerCase();
        const trackedFacLower = (tracked.facilityName || '').trim().toLowerCase();

        console.log(`[Tracked Role] Searching ${options.length} options for role: "${trackedRoleLower}" and facility: "${trackedFacLower}"`);

        let matched = options.find(opt => {
            const optRole = (opt.value || opt.label || opt.RoleName || '').trim().toLowerCase();
            const optDisplay = (opt.displaylabel || opt.label || '').trim().toLowerCase();
            const optFacName = (opt.facilityName || '').trim().toLowerCase();

            const roleMatch = optRole === trackedRoleLower || optDisplay.startsWith(trackedRoleLower);
            const facMatch = (opt.facilityValue && opt.facilityValue === tracked.facilityValue) ||
                             (optFacName && optFacName === trackedFacLower) ||
                             (optDisplay.includes(trackedFacLower));
            return roleMatch && facMatch;
        });

        // 2. Match by displaylabel containing both role and facility name
        if (!matched) {
            matched = options.find(opt => {
                const optDisplay = (opt.displaylabel || opt.label || '').trim().toLowerCase();
                return optDisplay.includes(trackedRoleLower) && optDisplay.includes(trackedFacLower);
            });
        }

        // 3. Fallback: match by role name only
        if (!matched) {
            matched = options.find(opt => {
                const optRole = (opt.value || opt.label || opt.RoleName || '').trim().toLowerCase();
                const optDisplay = (opt.displaylabel || opt.label || '').trim().toLowerCase();
                return optRole === trackedRoleLower || optDisplay.startsWith(trackedRoleLower);
            });
        }

        if (matched) {
            console.log('[Tracked Role] SUCCESSFULLY MATCHED OPTION:', JSON.stringify(matched));

            const matchedValue = matched.value || matched.RoleName || tracked.role;
            const matchedFacValue = matched.facilityValue || tracked.facilityValue;
            const matchedDisplayLabel = matched.displaylabel || `${matchedValue} - ${tracked.facilityName}`;

            this.selectedEmploymentRole = matchedValue;
            this.selectedDropDownFacilityValue = matchedFacValue;
            this.selectedEmploymentRoleDisplayVlaue = matchedDisplayLabel;
            this.currentEmploymentRoleKey = `${matchedValue}_${matchedFacValue}`;
            this.latestSelctedRoleAndFacility = `${matchedValue}-${matchedFacValue}`;
            console.log('Current Role Key in Track Role =>'+this.currentEmploymentRoleKey);

            let employmentOpts = (this.roleoptionsforFacility && this.roleoptionsforFacility.length > 0)
                ? this.roleoptionsforFacility.map(opt => ({
                    label: opt.label || opt.value,
                    value: opt.value,
                    facilityValue: opt.facilityValue,
                    displaylabel: opt.displaylabel || `${opt.value} - ${opt.facilityName || ''}`
                }))
                : (this.selectedRoleEmploymentValues || []);

            const exists = employmentOpts.some(opt => opt.value === matchedValue && opt.facilityValue === matchedFacValue);
            if (!exists) {
                employmentOpts = [
                    {
                        label: matched.label || matchedValue,
                        value: matchedValue,
                        facilityValue: matchedFacValue,
                        displaylabel: matchedDisplayLabel
                    },
                    ...employmentOpts
                ];
            }
            this.selectedRoleEmploymentValues = employmentOpts;

            this.fetchFacility(matchedFacValue).then(async () => {
                console.log('[Tracked Role] Fetching rates for tracked role:', this.latestSelctedRoleAndFacility);
                await this.fetchDropdownRoleWithRates();
            });

            sessionStorage.removeItem('configureHourlyRateTrackedData');
        } else {
            console.warn('[Tracked Role] No matching option found for:', trackedRoleLower, trackedFacLower);
        }
    } catch (err) {
        console.error('[Tracked Role] Error applying tracked role:', err);
    }
}




// handleRolesChange(event){
 
//     console.log('Roles event:', JSON.stringify(event.detail));
 
//     const selectedValues = event.detail.values || [];
//     this.selectedPrimaryRole = event.detail.primary;
 
//     /* UI selected values */
//     this.selectedRoleValueLabels = [...selectedValues];
 
//     /* Build full role objects */
//     this.selectedRoleValues = this.roleoptionsforFacility
//         .filter(role => selectedValues.includes(role.displaylabel))
//         .map(role => ({
//             label: role.label,
//             value: role.value,
//             facilityValue: role.facilityValue,
//             facilityName: role.facilityName,
//             displaylabel: role.displaylabel,
//             checked: true,
//             typeOfService: role.typeOfService,
//             isPrimary: role.displaylabel === this.selectedPrimaryRole,
//             roleId: role.roleId ? role.roleId : null,
//              isActive: true,
//         }));
//     this.updateEmploymentRoles();
 
//     console.log('Employment Roles ==> ', JSON.stringify(this.selectedRoleValues));
// }



handleRolesChange(event) {

    console.log('Roles event:', JSON.stringify(event.detail));

    // ✅ ONLY allow real selection events
    if (!event.detail || !Array.isArray(event.detail.values)) {
        console.log('🚫 Ignored search typing event');
        return;
    }

    const selectedValues = event.detail.values || [];
    const primary = event.detail.primary;

    this.selectedPrimaryRole = primary;

    // ✅ UI binding
    this.selectedRoleValueLabels = [...selectedValues];

    const existingMap = new Map(
        (this.selectedRoleValues || []).map(r => [r.displaylabel, r])
    );

    this.selectedRoleValues = selectedValues.map(val => {

        const existing = existingMap.get(val);

        const role = this.roleoptionsforFacility.find(
            r => r.displaylabel === val
        );

        return {
            label: role?.label || existing?.label,
            value: role?.value || existing?.value,
            facilityValue: role?.facilityValue || existing?.facilityValue,
            facilityName: role?.facilityName || existing?.facilityName,
            displaylabel: val,
            checked: true,
            isActive: true,
            isDisabled: false,
            typeOfService: role?.typeOfService || existing?.typeOfService,
            isPrimary: val === primary
        };
    });

    this.updateEmploymentRoles();

    //manendra added code for role and facility dependency -27-5-26
        // ======================================================
        // Reset invalid employment role if removed from staff
        // ======================================================

        console.log('🔍 Checking employment role validity...');

        const roleExists = this.selectedRoleValues.some(
            role =>
                role.value === this.selectedEmploymentRole &&
                role.facilityValue === this.selectedDropDownFacilityValue
        );

        console.log('📌 roleExists:', roleExists);

        if (!roleExists && this.selectedEmploymentRole) {

            console.log('❌ Selected employment role no longer exists');

            // clear employment role
            this.selectedEmploymentRole = '';
            this.selectedEmploymentRoleDisplayVlaue = '';
            this.selectedDropDownFacilityValue = '';

            // clear dropdowns
            this.jobType = '';
            this.categoryType = '';
            this.classificationLevel = '';
            this.classificationPayType = '';

            // clear rates
            this.genralHourlyRate = 0;
            this.sturdayHourlyRate = 0;
            this.sundayhourlyRate = 0;
            this.publicHolidayRate = 0;
            this.afterNoonShiftRate = 0;
            this.nightShiftRate = 0;
            this.sleepoverAllowance = 0;
            this.standardWeeklyRate = 0;
            this.oneBreakAllowance = 0;
            this.twoBreakAllowance = 0;

            

            console.log('✅ Employment section reset completed');
        }
    //end

    console.log('✅ Stable Roles ==> ', JSON.stringify(this.selectedRoleValues));
}

    // 🔷 MASKING LOGIC
    get displayTfn() {
        if (!this.tfn) return '';
        
        const clean = this.tfn.replace(/\s/g, '');
        return this.isTfnVisible ? this.tfn : '****' + clean.slice(-4);
    }

    get displayAbn() {
        if (!this.abn) return '';

        const clean = this.abn.replace(/\s/g, '');
        return this.isAbnVisible ? this.abn : '****' + clean.slice(-4);
    }

    // 🔷 ICON VISIBILITY
    get showTfnEyeIcon() {
        return this.hasTfn && !this.isTfnVisible;
    }

    get showAbnEyeIcon() {
        return this.hasAbn && !this.isAbnVisible;
    }

    // 🔷 OTP INPUT
    handleOtpChange(event) {
        this.otp = event.target.value;
    }

    // 🔷 VERIFY OTP
    handleVerifyOtp() {
        verifyOtp({
            recordId: this.staffId,
            fieldType: this.currentField,
            enteredOtp: this.otp
        })
        .then(result => {

            if (this.currentField === 'TFN') {
                this.tfn = result;
                this.isTfnVisible = true;
            }

            if (this.currentField === 'ABN') {
                this.abn = result;
                this.isAbnVisible = true;
            }

            this.showOtpModal = false;
            this.otp = '';

            // ✅ SUCCESS TOAST
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: `${this.currentField} verified successfully`,
                    variant: 'success'
                })
            );

        })
        .catch(err => {
            console.error(err);

            let message = 'Invalid OTP'; // default

            // 🔍 Extract Apex error
            if (err?.body?.message) {
                if (err.body.message.includes('Invalid OTP')) {
                    message = 'Invalid OTP';
                } else {
                    message = err.body.message;
                }
            }

            // ❌ ERROR TOAST
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: message,
                    variant: 'error'
                })
            );
        });
    }

    // handleAbnChange(event) {
    //     let input = event.target.value.replace(/\D/g, ''); 
    //     if (input.length > 2) {
    //         input = input.replace(/^(\d{2})(\d+)/, '$1 $2');
    //     }
    //     if (input.length > 6) {
    //         input = input.replace(/^(\d{2}) (\d{3})(\d+)/, '$1 $2 $3');
    //     }
    //     if (input.length > 9) {
    //         input = input.replace(/^(\d{2}) (\d{3}) (\d{3})(\d+)/, '$1 $2 $3 $4');
    //     }

    //     this.abn = input;
    // }

    // handleTfnChange(event) {
    //     let input = event.target.value || '';

    //     input = input.replace(/\D/g, '');
    //     input = input.slice(0, 9);

    //     if (input.length > 6) {
    //         input = input.replace(/(\d{3})(\d{3})(\d+)/, '$1 $2 $3');
    //     } else if (input.length > 3) {
    //         input = input.replace(/(\d{3})(\d+)/, '$1 $2');
    //     }

    //     this.tfn = input;
    // }


    handleAbnChange(event) {
        let input = event.target.value.replace(/\D/g, '');
        input = input.slice(0, 11); // ABN max 11 digit
        this.abn = input;
    }

    handleTfnChange(event) {
        let input = event.target.value || '';
        input = input.replace(/\D/g, '');
        input = input.slice(0, 9);
        this.tfn = input;
    }

    handleFieldClick(event) {
        if (this.showOtpModal) return;

        const field = event.currentTarget.dataset.field;

        // 🚫 BLOCK if no value
        if (field === 'TFN' && !this.hasTfn) return;
        if (field === 'ABN' && !this.hasAbn) return;

        this.currentField = field;

        this.showOtpModal = true;

        generateOtp({
            recordId: this.staffId,
            fieldType: field
        })
        .then(() => {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'OTP Sent',
                    message: 'OTP will be sent to your email shortly',
                    variant: 'success'
                })
            );
        })
        .catch(err => {
            console.error(err);
            this.showOtpModal = false;
        });
    }

    get isTfnReadonly() {
        return !this.isTfnVisible;
    }

    get isAbnReadonly() {
        return !this.isAbnVisible;
    }

    closeOtp() {
        this.showOtpModal = false;
        this.otp = '';
        this.currentField = '';
    }

    get hasTfn() {
        return !!(this.tfn && this.tfn.replace(/\s/g, '').length);
    }

    get hasAbn() {
        return !!(this.abn && this.abn.replace(/\s/g, '').length);
    }

    handleEscKey(event) {
        if (event.key === 'Escape') {
        // this.handleeditClose();
        // this.employeeeditflag=false;
        }
    }

    /* handleContactsChange(event) {
        const index = event.target.dataset.index;
        const field = event.target.name;

        let value;
        if (event.target.type === "checkbox") {
            value = event.target.checked;
        } else {
            value = event.target.value;
        }

        // 🔹 Handle "Add New Contact Type"
        if (field === 'contactType' && value === 'Add New Contact Type') {

            this.activeContactRowIndex = index;
            this.previousContactType = this.contactList[index].contactType;

            //this.contactList[index].contactType = this.previousContactType || '';
             this.contactList[index].contactType = '';
            this.contactList = [...this.contactList];

            this.showContactTypeModal = true;
            return;
        }

        // 🔹 Update field value
        this.contactList[index][field] = value;

        // ✅ ADD THIS BLOCK (ICON VISIBILITY LOGIC)
        if (field === 'contactType') {
            this.contactList[index].showCreateUserIcon = (value === 'Guardian');
        }

        // 🔹 Notify validation
        if (field === 'notify' && value === true && !this.contactList[index].email) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Email Required',
                    message: `Email is required when Notify is selected ( Contact Row ${index + 1}).`,
                    variant: 'error'
                })
            );
        }

        // 🔹 Mandatory field logic for Primary
        const isMandatory =  this.contactList[index].contactType === 'Primary' || this.contactList[index].contactType === 'Guardian';

        this.contactList[index].firstNamePlaceholder =
            isMandatory ? '* Enter Name' : 'Enter Name';

        this.contactList[index].lastNamePlaceholder =
            isMandatory ? '* Enter Name' : 'Enter Name';

        this.contactList[index].phonePlaceholder =
            isMandatory ? '* Enter Number' : 'Enter Number';

        this.contactList[index].emailPlaceholder =
            isMandatory ? '* Enter Email' : 'Enter Email';

        this.contactList = [...this.contactList];

        console.log("this.contactList : " + JSON.stringify(this.contactList));
    } */

    // @track showContactTypeModal = false;
    _showContactTypeModal = false;
    @track newContactTypeName = '';
    @track customContactTypes = [];
    @track activeContactRowIndex = null;
    @track previousContactType = '';
    @track contactTypeToDelete = null;
    @track stagedDeleteTypes = [];

    handleContactsChange(event) {
        try {
            const index = parseInt(event.currentTarget.dataset.index, 10);
            const fieldName = event.target.name;
            const value = event.target.value;

            let updatedList = [...this.contactList];

            if (!updatedList[index]) return;

            // ✅ Update field value
            updatedList[index] = {
                ...updatedList[index],
                [fieldName]: value
            };

            const row = updatedList[index];

            // ✅ Placeholder logic
            if (!this.ictUserType && row.firstName && row.firstName.trim() !== '') {
                row.phonePlaceholder = '* Enter Contact Number';
            } else {
                row.phonePlaceholder = 'Enter Contact Number';
            }

            // ✅ FIXED HERE 👇
            if (fieldName === 'contactType' && value === 'Add New Contact Type') {

                this.activeContactRowIndex = index;
                this.previousContactType = this.contactList[index].contactType;

                updatedList[index].contactType = '';

                this.contactList = updatedList;
                this.showContactTypeModal = true;
                return;
            }

            this.contactList = updatedList;

        } catch (error) {
            console.error('Error:', error);
        }
    }

    // 🔹 Add row
    addContactRow(event) {
        try {
            const index = event.currentTarget.dataset.index; // ✅ FIX

            console.log('Add clicked index:', index);

            let updatedList = [...this.contactList];

            updatedList.push({
                id: Date.now(),
                recordId: null,
                contactType: '',
                showNewTypeInput: false,
                newContactTypeValue: '',
                firstName: '',
                lastName: '',
                relationship: '',
                contactNumber: '',
                email: '',
                isDisabled: false,
                addButtonClass: 'slds-show',

                firstNamePlaceholder: 'Enter First Name',
                lastNamePlaceholder: 'Enter Last Name',
                relationshipPlaceholder: 'Enter Relationship', // ✅ NEW
                phonePlaceholder: 'Enter Contact Number',
                emailPlaceholder: 'Enter Email Address',
            });

            this.contactList = updatedList;

        } catch (error) {
            console.error('Error in addContactRow:', error);
        }
    }

    // 🔹 Remove row
    removeContactRow(event) {
        try {
            const index = event.currentTarget.dataset.index; // ✅ FIX

            console.log('Delete clicked index:', index);

            let updatedList = [...this.contactList];

            if (updatedList.length === 1) {
                console.warn('Cannot delete last row');
                return;
            }

            updatedList.splice(index, 1);

            this.contactList = updatedList;

        } catch (error) {
            console.error('Error in removeContactRow:', error);
        }
    }

    closeContactTypeModal() {
        const index = this.activeContactRowIndex;

        if (index === null || index === undefined) {
            this.resetContactTypeModal();
            return;
        }

        // Remove the problematic row
        this.contactList.splice(index, 1);

        // Insert a brand-new row at the same position
        this.contactList.splice(index, 0, this.createEmptyContactRow());

        // Commit reactivity
        this.contactList = [...this.contactList];

        // Fix Add button visibility
        this.updateAddButtonVisibility();

        // Reset modal state
        this.resetContactTypeModal();
    }

    saveContactType() {
        const newValue = this.newContactTypeName?.trim();
        console.log('newValue : ',newValue);
        if (!newValue) {
            console.error('Contact Type Name is required.');
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Contact Type Name is required',
                    variant: 'error',
                })
            );
            return;
        }
       
        /* ===============================
        COMMIT DELETES (SAFE ORDER)
        =============================== */
        if (this.stagedDeleteTypes.length > 0) {
            console.log('this.stagedDeleteTypes.length ', this.stagedDeleteTypes.length);

            // 1️⃣ Clear from rows
            this.contactList = this.contactList.map(row => {
                if (this.stagedDeleteTypes.includes(row.contactType)) {
                    return { ...row, contactType: '' };
                }
                return row;
            });

            // 2️⃣ Remove from custom types
            this.customContactTypes =
                this.customContactTypes.filter(
                    t => !this.stagedDeleteTypes.includes(t.value)
                );

            // 3️⃣ Remove from dropdown
            this.contactTypeOptions =
                this.contactTypeOptions.filter(
                    o => !this.stagedDeleteTypes.includes(o.value)
                );
            //  this.contactList[this.activeContactRowIndex].contactType = '';
            // this.contactList = [...this.contactList];
        }
         /* ===============================
        ADD NEW CONTACT TYPE
        =============================== */
        if (newValue) {
            if (!this.contactTypeOptions.some(o => o.value === newValue)) {
                const newOption = { label: newValue, value: newValue };

                this.customContactTypes = [...this.customContactTypes, newOption];

                this.contactTypeOptions = [
                    ...this.contactTypeOptions.filter(o => o.value !== 'Add New Contact Type'),
                    newOption,
                    { label: 'Add New', value: 'Add New Contact Type' }
                ];
            }

            // ✅ select new value
            this.contactList[this.activeContactRowIndex].contactType = newValue;
             this.contactList = [...this.contactList];
        }

        this.resetContactTypeModal();
    }

    handleNewContactTypeInput(event) {
        this.newContactTypeName = event.target.value;
    }

    stageDeleteContactType(event) {
        console.log('--- stageDeleteContactType  ---');
        console.log( "this.contactList in stageDeleteContactType : " + JSON.stringify(this.contactList));
        const value = event.currentTarget.dataset.value;
        console.log('Clicked value:', value);
        if (!value) {
            console.warn('No value found in dataset');
            return;
        }


        // ❌ do NOT stage delete if used
        if (this.isContactTypeUsed(value)) {
            
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Cannot Delete',
                    message: `"${value}" is currently used in contact rows.`,
                    variant: 'warning'
                })
            );
            return;
        }
        console.log('Contact type is NOT used, proceeding to delete');

        if (!this.stagedDeleteTypes.includes(value)) {
            this.stagedDeleteTypes = [...this.stagedDeleteTypes, value];
            console.log('Updated stagedDeleteTypes:', this.stagedDeleteTypes);
        }
        console.log('before  stagedDeleteTypes:', this.stagedDeleteTypes);
        console.log('Before removal contactTypeOptions:', this.contactTypeOptions);
        console.log( "this.contactList before : " + JSON.stringify(this.contactList));

        this.customContactTypes = this.customContactTypes.filter(
            t => t.value !== value
        );

        console.log('After removal customContactTypes:', this.customContactTypes);

        this.contactTypeOptions = this.contactTypeOptions.filter(
            item => item.value !== value
        );

        console.log('After removal contactTypeOptions:', this.contactTypeOptions);
        console.log( "this.contactList after : " + JSON.stringify(this.contactList));

    }

    updateAddButtonVisibility() {
            const lastIndex = this.contactList.length - 1;

            this.contactList = this.contactList.map((row, index) => {
                const isLast = index === lastIndex;

                return {
                    ...row,
                    showAdd: isLast,
                    addButtonClass: isLast ? 'add-visible' : 'add-hidden'
                };
            });
    }

    resetContactTypeModal() {
        this.showContactTypeModal = false;
        this.newContactTypeName = '';
        this.activeContactRowIndex = undefined;
        this.previousContactType = undefined;
        this.stagedDeleteTypes = [];
        console.log('this.contactList in reset : ',JSON.stringify(this.contactList));
        this.contactList = [...this.contactList];
        console.log('this.contactList in reset : ',JSON.stringify(this.contactList));
    }

    createEmptyContactRow() {
        return {
            id: Date.now(),
            recordId: null,
            contactType: '',
            showNewTypeInput: false,
            newContactTypeValue: '',
            firstName: '',
            lastName: '',
            relationship: '',
            contactNumber: '',
            email: '',
            isDisabled: false,
            addButtonClass: 'slds-show',
            firstNamePlaceholder: 'Enter First Name',
            lastNamePlaceholder: 'Enter Last Name',
            relationshipPlaceholder: 'Enter Relationship', // ✅ NEW
            phonePlaceholder: 'Enter Contact Number',
            emailPlaceholder: 'Enter Email Address',
        };
    }

    isContactTypeUsed(value) {
        return this.contactList.some(row => row.contactType === value);
    }

    handleSupportCoordinatorSubmit(event) {
        console.log('==============================');
        console.log('🚀 handleSupportCoordinatorSubmit START');
        console.log('==============================');

        event.preventDefault();

        const formEl = event.target;
        let missingFields = [];

        // 🔹 STANDARD FIELDS VALIDATION
        const fieldsElements = formEl.querySelectorAll(
            'lightning-input, lightning-input-field, lightning-combobox, lightning-textarea'
        );

        fieldsElements.forEach(field => {
            if (field.required) {
                const isValid = field.reportValidity();
                if (!isValid) {
                    let label = field.dataset.label || field.label || field.fieldName || 'Field';
                    label = label.replace(/__c/g, '').replace(/_/g, ' ');
                    missingFields.push(label);
                }
            }
        });

        // 🔹 CUSTOM MULTI COMBOBOX VALIDATION (Facility)
        const customFields = formEl.querySelectorAll('[data-id="mandatory"]');
        customFields.forEach(field => {
            if (field.tagName.includes('C-TESSERACT-APPS-MULTI-COMBOBOX')) {
                if (!this.selctedMultipleFcailityValues || this.selctedMultipleFcailityValues.length === 0) {
                    let label = field.dataset.label || 'Facility';
                    missingFields.push(label);
                    field.classList.add('error-border');
                } else {
                    field.classList.remove('error-border');
                }
            }
        });

        // 🔹 ADDRESS VALIDATION
        const addressField = formEl.querySelector('lightning-input-address')
                        || formEl.querySelector('[data-id="mandatory-address"]')
                        || formEl.querySelector('[data-id*="address"]');

        const street   = addressField ? addressField.street?.trim()    : this.street?.trim();
        const city     = addressField ? addressField.city?.trim()       : this.city?.trim();
        const province = addressField ? addressField.province?.trim()   : this.province?.trim();
        const postal   = addressField ? addressField.postalCode?.trim() : this.postalcode?.trim();
        const country  = addressField ? addressField.country?.trim()    : this.country?.trim();

        if (!street)    missingFields.push('Street');
        if (!city)      missingFields.push('Suburb');
        if (!province)  missingFields.push('State');
        if (!postal)    missingFields.push('Post Code');
        if (!country)   missingFields.push('Country');

        // 🔥 CONDITIONAL NICKNAME VALIDATION
        const preferNickname = formEl.querySelector('[data-id="preferNickname"]');
        const nicknameField  = formEl.querySelector('[data-id="nicknameField"]');

        if (preferNickname?.value === true) {
            if (!nicknameField?.value || !nicknameField.value.trim()) {
                missingFields.push('Preferred Name');

                // force UI error
                nicknameField.reportValidity();
            } else {
                // force refresh validity UI
                setTimeout(() => {
                    nicknameField.reportValidity();
                }, 0);
            }
        }

        // ✅ REMOVE DUPLICATES AND VALIDATE
        const uniqueErrors = [...new Set(missingFields)];

        if (uniqueErrors.length > 0) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `Please complete required fields: ${uniqueErrors.join(', ')}`,
                    variant: 'error'
                })
            );
            return;
        }

        let fields = event.detail.fields;

        console.log('📋 Fields Before Update:', JSON.parse(JSON.stringify(fields)));

        fields.Address__Street__s = this.street;
        fields.Address__City__s = this.city;
        fields.Address__StateCode__s = this.province;
        fields.Address__CountryCode__s = 'AU';
        fields.Address__PostalCode__s = this.postalcode;
        fields.Facility__c = this.selctedMultipleFcailityValues[0];
        fields.Nationality__c = this.Nationality;
        fields.Languages__c =
            this.selectedLangs?.length > 0
                ? this.selectedLangs.join(';')
                : null;

        console.log('🏠 Address Values');
        console.log('Street:', this.street);
        console.log('City:', this.city);
        console.log('State:', this.province);
        console.log('Postal Code:', this.postalcode);

        console.log('🌏 Nationality:', this.Nationality);
        console.log('🗣️ Selected Languages:', this.selectedLangs);
        console.log('🗣️ Languages__c:', fields.Languages__c);

        console.log('📋 Fields After Update:', JSON.parse(JSON.stringify(fields)));

        console.log('✅ Submitting Record...');
        console.log('==============================');

        event.target.submit(fields);
    }

    handleSupportCoordinatorSuccess(event){
        setTimeout(() => {
            this.showSpinner = false;
            refreshApex(this.refreshTable);
            
        }, 2000);
        console.log('staff create user falg2 '+this.CreateUserflag)

            this.supportCoordintorflag = false;
    }

handleArchive(event) {
    const attachmentId = event.currentTarget.dataset.id;
    archiveAttachment({
        attachmentId: attachmentId
    })
    .then(() => {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Success',
                message: 'File archived successfully',
                variant: 'success'
            })
        );
        this.fetchReplist();
    })
    .catch(error => {
        console.error(error);
        this.showToast('Archive failed');
    });
}

openArchiveModal() {
    this.archiveSearchKey = '';
    this.loadArchivedFiles();
    this.archiveModal = true;
}

loadArchivedFiles() {

    console.log('📥 Loading Archived Documents...');
    console.log('Staff Id:', this.parentStaffId);

    getArchivedAttachments({
        staffId: this.parentStaffId
    })
    .then(result => {

        console.log(
            '✅ Archived Documents Result:',
            JSON.stringify(result)
        );

        const records = result.map(rec => {

            const formattedArchivedDate = rec.Archived_Date__c
                ? new Date(rec.Archived_Date__c).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                })
                : '';

            return {
                Id: rec.Id,
                Name: rec.Name,
                Type: rec.Document_Type__c,
                Comments: rec.Comments__c,
                ArchivedDate: formattedArchivedDate,
                ArchivedBy: rec.Archived_By__r
                    ? rec.Archived_By__r.Full_Name__c
                    : '',
                FileUrl: rec.View_File__c,
                Key: rec.Key__c,
                StaffId: rec.Staff__c
            };
        });

        console.log(
            '✅ Mapped Archived Records:',
            JSON.stringify(records)
        );

        this.allArchivedRecords = records;
        this.archivedRecords = records;
    })
    .catch(error => {

        console.error(
            '❌ Error Loading Archived Documents:',
            JSON.stringify(error)
        );
    });
}

handleArchiveSearch(event) {

    this.archiveSearchKey = event.target.value;

    const searchTerm =
        this.archiveSearchKey
            ? this.archiveSearchKey.toLowerCase().trim()
            : '';

    if (!searchTerm) {

        this.archivedRecords =
            [...this.allArchivedRecords];

        return;
    }

    this.archivedRecords = this.allArchivedRecords.filter(doc =>
        (doc.Name && doc.Name.toLowerCase().includes(searchTerm)) ||
        (doc.Type && doc.Type.toLowerCase().includes(searchTerm))
    );
}

closeArchiveModal() {
    this.archiveModal = false;
}


    // =====================================================================
    // HASH ROUTER bridge (additive) — APIs & reactive modal getters/setters.
    // =====================================================================
    @track _childPopup = '';

    // Handle subpopup event bubbled from grandchildren
    handleSubPopup(e) {
        this._childPopup = e.detail.slug || '';
        this.dispatchEvent(new CustomEvent('subpopup', {
            detail: { slug: this._composeActivePopupSlug() },
            bubbles: true,
            composed: true
        }));
    }

    _composeActivePopupSlug() {
        if (this._showRejectModal) return 'reject';
        if (this._showOtpModal) return 'otp';
        if (this._hasFutureShifts) return 'future-shifts';
        if (this._showContactTypeModal) return 'contact-type';
        if (this._archiveModal) return 'archive-docs';
        if (this._childPopup) return this._childPopup;
        return '';
    }

    notifyActivePopup() {
        this.dispatchEvent(new CustomEvent('subpopup', {
            detail: { slug: this._composeActivePopupSlug() },
            bubbles: true,
            composed: true
        }));
    }

    get showRejectModal() { return this._showRejectModal; }
    set showRejectModal(val) {
        this._showRejectModal = val;
        this.notifyActivePopup();
    }

    get showOtpModal() { return this._showOtpModal; }
    set showOtpModal(val) {
        this._showOtpModal = val;
        this.notifyActivePopup();
    }

    get hasFutureShifts() { return this._hasFutureShifts; }
    set hasFutureShifts(val) {
        this._hasFutureShifts = val;
        this.notifyActivePopup();
    }

    get showContactTypeModal() { return this._showContactTypeModal; }
    set showContactTypeModal(val) {
        this._showContactTypeModal = val;
        this.notifyActivePopup();
    }

    get archiveModal() { return this._archiveModal; }
    set archiveModal(val) {
        this._archiveModal = val;
        this.notifyActivePopup();
    }

 
    get employeeeditflag() { return this._employeeeditflag; }
    set employeeeditflag(val) {
        this._employeeeditflag = val;
        this.notifyActivePopup();
    }

    get taxationeditFlag() { return this._taxationeditFlag; }
    set taxationeditFlag(val) {
        this._taxationeditFlag = val;
        this.notifyActivePopup();
    }

    get invoiceeditFlag() { return this._invoiceeditFlag; }
    set invoiceeditFlag(val) {
        this._invoiceeditFlag = val;
        this.notifyActivePopup();
    }

    get emergencyeditFlag() { return this._emergencyeditFlag; }
    set emergencyeditFlag(val) {
        this._emergencyeditFlag = val;
        this.notifyActivePopup();
    }

    get bankeditFlag() { return this._bankeditFlag; }
    set bankeditFlag(val) {
        this._bankeditFlag = val;
        this.notifyActivePopup();
    }

    get voluntaryeditFlag() { return this._voluntaryeditFlag; }
    set voluntaryeditFlag(val) {
        this._voluntaryeditFlag = val;
        this.notifyActivePopup();
    }

    get supportCoordintorflag() { return this._supportCoordintorflag; }
    set supportCoordintorflag(val) {
        this._supportCoordintorflag = val;
        this.notifyActivePopup();
    }

    get createCurrentStep() { return this._createCurrentStep; }
    set createCurrentStep(val) {
        this._createCurrentStep = val;
        this.notifyActivePopup();
    }    

    @api selectTab(slug) {
        if (slug === 'employee') this.handleEmployee();
        else if (slug === 'tax') this.handleTax();
        else if (slug === 'history') this.handleHistory();
        else if (slug === 'internalnotes') this.handleInternalNotes();
    }

    @api currentTabSlug() {
        if (this.isEdit) {
            if (this.createCurrentStep === 'createstep4') return 'tax';
            return 'employee';
        }        
        if (this.employeeflag) return 'employee';
        if (this.taxationFlag) return 'tax';
        if (this.historyFlag) return 'history';
        if (this.internalNotesFlag) return 'internalnotes';
        return 'employee';
    }

    _targetStep = '';
    @api get targetStep() { return this._targetStep; }
    set targetStep(val) {
        this._targetStep = val;
        if (val) {
            this.setStep(val);
        }
    }
        

    @api startEdit() {
        this.handleEditEmployee();
    }

    @api get isEdit() {
        return !!(this.employeeeditflag || this.taxationeditFlag || this.emergencyeditFlag || this.bankeditFlag || this.voluntaryeditFlag || this.supportCoordintorflag);
    }

    @api get currentStep() {
        return (this.createCurrentStep || 'createstep1').replace('create', '');
    }

    /* @api setStep(step) {
        if (step && /^step[1-5]$/.test(step)) {
            this.createCurrentStep = 'create' + step;
        }
    } */
    // ✅ KEEP THIS VERSION (combines both)
 @api setStep(step) {
    let stepNumber = step;
    
    if (typeof step === 'string' && step.startsWith('step')) {
        const match = step.match(/step(\d+)/);
        if (match) {
            stepNumber = match[1];
        }
    }
    
    const stepMap = {
        '1': 'createstep1',
        '2': 'createstep2',
        '3': 'createstep3',
        '4': 'createstep4',
        '5': 'createstep5'
    };
    
    if (stepNumber && stepMap[stepNumber]) {
        this.createCurrentStep = stepMap[stepNumber];
        this._stepSetFromUrl = true; // ✅ IMPORTANT: Mark as set
        console.log(`✅ Step set to: ${this.createCurrentStep}`);
        
        if (!this.employeeeditflag && !this.taxationeditFlag && !this.supportCoordintorflag) {
            this.handleEditEmployee();
        }
        return true;
    }
    return false;
}
    @api openPopup(slug) {
        if (slug === 'reject') {
            this.showRejectModal = true;
        } else if (slug === 'otp') {
            this.showOtpModal = true;
        } else if (slug === 'future-shifts') {
            this.hasFutureShifts = true;
        } else if (slug === 'contact-type') {
            this.showContactTypeModal = true;
        } else if (slug === 'archive-docs') {
            this.archiveModal = true;
        } else if (slug === 'notes-modal' || slug === 'create-note') {
            this.handleInternalNotes();
            setTimeout(() => {
                const child = this.template.querySelector('c-staff-notes');
                if (child) child.openPopup(slug);
            }, 300);
        }
    }

    @api closePopup() {
        this.showRejectModal = false;
        this.showOtpModal = false;
        this.hasFutureShifts = false;
        this.showContactTypeModal = false;
        this.archiveModal = false;
        const child = this.template.querySelector('c-staff-notes');
        if (child) child.closePopup();
    }

    isMvrRegistered = false;

    get isMvrRegistrationDisabled() {
        return this.isMvrRegistered || this.showLoadingSpinner;
    }

    @track mvrVerificationDate = '';
    @track mvrResponse = '';
    @track mvrUploadUuid = '';

    @wire(getRecord, { recordId: '$staffId', fields: MVR_FIELDS })
    wiredMvrRegistration({ data, error }) {
        if (data) {
            const response = getFieldValue(data, OZEDI_RESPONSE);
            const uploadUuid = getFieldValue(data, OZEDI_UPLOAD_UUID);
            const uploadDateTime = getFieldValue(data, OZEDI_UPLOAD_DATE_TIME);

            // Store values
            this.mvrResponse = response;
            this.mvrUploadUuid = uploadUuid;

            // Check if there are errors in the response
            let hasErrors = false;
            let isFailed = false;
            
            if (response) {
                // Check for status indicators
                hasErrors = response.includes('ERROR') || 
                        response.includes('Error') ||
                        response.includes('Failed') ||
                        response.includes('UPLOAD_PRE_PROCESSING_FAILED') ||
                        response.includes('UPLOAD_PROCESSING_FAILED');
                
                // Specifically check for failed status
                isFailed = response.includes('UPLOAD_PRE_PROCESSING_FAILED') ||
                        response.includes('UPLOAD_PROCESSING_FAILED');
            }

            // Set registration status - only consider registered if:
            // 1. We have a UUID AND
            // 2. There are no errors AND
            // 3. The status is not a failure status
            this.isMvrRegistered = Boolean(uploadUuid) && !hasErrors && !isFailed;
            
            // Optionally, track the specific status for UI feedback
            this.mvrStatus = isFailed ? 'Failed' : (hasErrors ? 'Error' : 'Success');
            
            // Set verification date from the date/time field
            if (uploadDateTime) {
                // Format the date as DD/MM/YYYY
                const dateObj = new Date(uploadDateTime);
                this.mvrVerificationDate = dateObj.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });
            } else if (uploadUuid) {
                // Fallback: If we have UUID but no date, try to extract from response
                if (response && response.includes('Timestamp:')) {
                    try {
                        const dateMatch = response.match(/Timestamp:\s*(.+?)(?:\n|$)/);
                        if (dateMatch) {
                            this.mvrVerificationDate = dateMatch[1].trim();
                        }
                    } catch (e) {
                        // Use current date as fallback
                        const now = new Date();
                        this.mvrVerificationDate = now.toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                        });
                    }
                } else {
                    // Use current date as fallback
                    const now = new Date();
                    this.mvrVerificationDate = now.toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                    });
                }
            }
            
            // Log the status for debugging
            console.log('MVR Status:', {
                isRegistered: this.isMvrRegistered,
                hasErrors: hasErrors,
                isFailed: isFailed,
                uuid: uploadUuid,
                status: this.mvrStatus
            });
            
        } else if (error) {
            console.error('Unable to load MVR status:', error);
            this.isMvrRegistered = false;
            this.mvrVerificationDate = '';
            this.mvrStatus = 'Error';
        }
    }


    async handleMVRRegistration() {
        if (!this.staffId) {
            this.showError('Please save the staff record before registering MVR.');
            return;
        }

        if (this.isMvrRegistered) {
            this.viewMVRDetails();
            return;
        }

        try {
            this.showLoadingSpinner = true;

            const result = await uploadMVR({ employeeId: this.staffId });
            console.log('MVR registration response:', result);

            // Refresh the record
            await notifyRecordUpdateAvailable([{ recordId: this.staffId }]);
            
            // Refresh the wired data
            if (this.wiredMvrRegistrationResult) {
                refreshApex(this.wiredMvrRegistrationResult);
            }

            // Parse the response
            if (typeof result === 'string') {
                // Check if it's an error message
                if (result.includes('Upload Failed') || 
                    result.includes('Error') || 
                    result.includes('FAILED') ||
                    result.includes('UPLOAD_PRE_PROCESSING_FAILED') ||
                    result.includes('UPLOAD_PROCESSING_FAILED')) {
                    
                    // Show error toast with the detailed error message
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'MVR Upload Failed',
                            message: result, // Use result directly instead of undefined shortMessage
                            variant: 'error'
                        })
                    );
                    return;
                }
                
                // Check if it's a success message
                if (result.includes('Upload successful')) {
                    // Extract UUID and status from the message
                    let uuidMatch = result.match(/UUID:\s*([a-f0-9-]+)/i);
                    let statusMatch = result.match(/Status:\s*(.+?)(?:\s*$|\.)/);
                    
                    let uuid = uuidMatch ? uuidMatch[1] : '';
                    let status = statusMatch ? statusMatch[1] : 'UPLOADED';
                    
                    // Set verification date
                    const now = new Date();
                    this.mvrVerificationDate = now.toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                    });
                    
                    // Show success toast
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'MVR Upload Successful',
                            message: result,
                            variant: 'success',
                            mode: 'dismissable'
                        })
                    );
                    
                    // Refresh to update the UI
                    setTimeout(() => {
                        this.fetchStaffImperatively();
                    }, 2000);
                    
                    return;
                }
            }
            
            // If we reach here, something unexpected happened
            // Use a meaningful message instead of undefined shortMessage
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'MVR Upload Failed',
                    message: 'An unexpected error occurred during MVR upload.',
                    variant: 'error'
                })
            );

        } catch (error) {
            console.error('MVR registration failed:', error);

            let errorMessage = 'Unable to register MVR.';
            
            // Extract error message from the response
            if (error?.body?.message) {
                errorMessage = error.body.message;
            } else if (error?.message) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                errorMessage = error;
            }

            // Show error toast
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'MVR Upload Failed',
                    message: errorMessage,
                    variant: 'error'
                })
            );
        } finally {
            this.showLoadingSpinner = false;
        }
    }

    /**
     * Helper method to format error messages with proper line breaks
     */
    formatErrorMessage(message) {
        if (!message) return 'Unable to register MVR.';
        
        let formatted = message;
        
        // Replace common separators with new lines
        formatted = formatted.replace(/Error \d+:/g, '\n• ');
        formatted = formatted.replace(/• Issue:/g, '\n  • Issue:');
        formatted = formatted.replace(/• Details:/g, '\n  • Details:');
        formatted = formatted.replace(/• Error Code:/g, '\n  • Error Code:');
        formatted = formatted.replace(/• Affected Fields:/g, '\n  • Affected Fields:');
        
        // Add new line after each error
        formatted = formatted.replace(/\n\s*\n/g, '\n\n');
        
        // Clean up extra spaces
        formatted = formatted.replace(/,\s*/g, ', ');
        
        // If it contains "Upload Failed with the following errors:", format it nicely
        if (formatted.includes('Upload Failed with the following errors:')) {
            formatted = formatted.replace('Upload Failed with the following errors:', '');
            formatted = '❌ Upload Failed:\n' + formatted.trim();
        }
        
        // Handle the specific OZEDI error format
        // Example: "Error\nUpload Failed with the following errors: Error 1: • Issue: The TFN is invalid..."
        if (formatted.includes('Error 1:') && formatted.includes('• Issue:')) {
            // Split by "Error " to get individual errors
            const parts = formatted.split(/Error \d+:/g);
            let result = '❌ Upload Failed:\n';
            
            for (let i = 1; i < parts.length; i++) {
                let part = parts[i].trim();
                if (part) {
                    // Remove bullet points and format
                    part = part.replace(/• /g, '');
                    part = part.replace(/Issue:/g, 'Issue:');
                    part = part.replace(/Details:/g, 'Details:');
                    part = part.replace(/Error Code:/g, 'Error Code:');
                    part = part.replace(/Affected Fields:/g, 'Affected Fields:');
                    
                    result += `\n${i}. ${part}\n`;
                }
            }
            formatted = result;
        }
        
        // If the message is still too long, truncate
        if (formatted.length > 500) {
            formatted = formatted.substring(0, 500) + '...';
        }
        
        return formatted;
    }

    // Getter for MVR status
    get mvrVerificationDate() {
        if (!this._mvrVerificationDate) {
            const now = new Date();
            return now.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }
        return this._mvrVerificationDate;
    }

    // View MVR Details
    viewMVRDetails() {
        if (!this.mvrResponse) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'MVR Details',
                    message: 'No MVR details available.',
                    variant: 'info'
                })
            );
            return;
        }

        // Show MVR response in a toast
        const detailMessage = this.mvrResponse.length > 500 
            ? this.mvrResponse.substring(0, 500) + '... (truncated)' 
            : this.mvrResponse;

        this.dispatchEvent(
            new ShowToastEvent({
                title: `MVR Details`,
                message: `UUID: ${this.mvrUploadUuid || 'N/A'}\n\n${detailMessage}`,
                variant: 'info'
            })
        );
    }

    preTaxCalMethod() {

        if(this.clientData[0].Pre_Tax_One_Value__c){
            this.pretaxOne = this.clientData[0].Pre_Tax_One_Value__c;
        }else{
            this.pretaxOne = 0;
        }

        if(this.clientData[0].Pre_Tax_Two_Value__c){
            this.pretaxtwo = this.clientData[0].Pre_Tax_Two_Value__c;
            this.showDescription2 = true;
        }else{
            this.pretaxtwo = 0;
            this.showDescription2 = false;
        }

        if(this.clientData[0].Pre_Tax_Three_Value__c){
            this.pretaxThree = this.clientData[0].Pre_Tax_Three_Value__c;
            this.showDescription3 = true;
        }else{
            this.pretaxThree = 0;
            this.showDescription3 = false;
        }

        if(this.clientData[0].Pre_Tax_Four_Value__c){
            this.pretaxFour = this.clientData[0].Pre_Tax_Four_Value__c;
            this.showDescription4 = true;
        }else{
            this.pretaxFour = 0;
            this.showDescription4 = false;
        }

        if(this.clientData[0].Pre_Tax_Five_Value__c){
            this.pretaxFive = this.clientData[0].Pre_Tax_Five_Value__c;
            this.showDescription5 = true;
        }else{
            this.pretaxFive = 0;
            this.showDescription5 = false;
        }

        if(this.clientData[0].Pre_Tax_Calculator__c){
            this.preTaxForSubmit = this.clientData[0].Pre_Tax_Calculator__c;
        }else{
            this.preTaxForSubmit = 0;
        }

        this.descriptionone = this.clientData[0].Pre_Tax_One_Description__c;
        this.descriptiontwo = this.clientData[0].Pre_Tax_Two_Description__c;
        this.descriptionthree = this.clientData[0].Pre_Tax_Three_Description__c;
        this.descriptionfour = this.clientData[0].Pre_Tax_Four_Description__c;
        this.descriptionfive = this.clientData[0].Pre_Tax_Five_Description__c;
    }

     voluntaryMethod() {
        if (!this.clientData || !this.clientData.length) {
            return;
        }

        const client = this.clientData[0];

        this.voluntaryContributionCureencyVal =
            client.Voluntary_Contribution_Fixed__c;

        this.voluntaryContributionPercentVal =
            client.Voluntary_Contribution_Percent__c;

        const contributionType =
            client.Voluntary_Contribution__c;

        if (contributionType === 'Fixed') {
            this.VoluntaryContributionCurrency = true;
            this.VoluntaryContributionPercent = false;
        } else if (contributionType === 'Percentage') {
            this.VoluntaryContributionCurrency = false;
            this.VoluntaryContributionPercent = true;
        }

        console.log('Contribution Type', contributionType);
        console.log('Fixed Value', this.voluntaryContributionCureencyVal);
        console.log('Percent Value', this.voluntaryContributionPercentVal);
    }
/// manendra added for role memory storage
    logRoleEmploymentData(context) {
        console.log(
            `[Employment Role Draft][${context}]`,
            JSON.stringify(this.roleEmploymentData, null, 2)
        );
    }
    saveCurrentRoleDraft() {

    if (!this.selectedEmploymentRole) {
        console.log('[Employment Draft] First role selection. Nothing to save.');
        return;
    }

    const roleKey = this.currentEmploymentRoleKey;
    if (!roleKey) {
        console.log('[Employment Draft] No current role key. Nothing to save.');
        return;
    }
    this.roleEmploymentData[roleKey] = {
        jobType: this.jobType,
        categoryType: this.categoryType,
        classificationLevel: this.classificationLevel,
        classificationPayType: this.classificationPayType,

        genralHourlyRate: this.genralHourlyRate,
        sturdayHourlyRate: this.sturdayHourlyRate,
        sundayhourlyRate: this.sundayhourlyRate,
        publicHolidayRate: this.publicHolidayRate,
        afterNoonShiftRate: this.afterNoonShiftRate,
        nightShiftRate: this.nightShiftRate,
        sleepoverAllowance: this.sleepoverAllowance,
        standardWeeklyRate: this.standardWeeklyRate,
        oneBreakAllowance: this.oneBreakAllowance,
        twoBreakAllowance: this.twoBreakAllowance,
        allowanceMethod: this.allowanceMethod // manendra added for allowance method
    };

    console.log('========================================');
    console.log('[Employment Draft] Saved:', roleKey);
    this.logRoleEmploymentData('After Save');
    console.log('========================================');
    }
    restoreCurrentRoleDraft() {

        const roleKey = this.currentEmploymentRoleKey;

        if (!roleKey) {
            return false;
        }

        const draft = this.roleEmploymentData[roleKey];

        if (!draft) {
            console.log('[Employment Draft] No draft found for:', roleKey);
            return false;
        }

        console.log('[Employment Draft] Restoring:', roleKey);

        this.jobType = draft.jobType;
        this.categoryType = draft.categoryType;
        this.classificationLevel = draft.classificationLevel;
        this.classificationPayType = draft.classificationPayType;

        this.genralHourlyRate = draft.genralHourlyRate;
        this.sturdayHourlyRate = draft.sturdayHourlyRate;
        this.sundayhourlyRate = draft.sundayhourlyRate;
        this.publicHolidayRate = draft.publicHolidayRate;
        this.afterNoonShiftRate = draft.afterNoonShiftRate;
        this.nightShiftRate = draft.nightShiftRate;
        this.sleepoverAllowance = draft.sleepoverAllowance;
        this.standardWeeklyRate = draft.standardWeeklyRate;
        this.oneBreakAllowance = draft.oneBreakAllowance;
        this.twoBreakAllowance = draft.twoBreakAllowance;
        this.allowanceMethod = draft.allowanceMethod || 'Fixed';
        return true;
    }
    //end

    handleBankFieldChange(event) {
        const fieldName = event.target.name;
        const value = event.target.value || '';

        if (fieldName === 'bsbField') {
            // Do not trim or truncate.
            // Let validateStepFields() perform the validation.
            this.bsbValue = value;
        }

        if (fieldName === 'accountNumberField') {
            // Do not trim or truncate.
            // Let validateStepFields() perform the validation.
            this.accountNumberValue = value;
        }

        if (fieldName === 'accountNameField') {
            // Do not trim, truncate or remove characters here.
            // Let validateStepFields() perform the validation.
            this.accountNameValue = value;
        }
    }

    handleBaseHourlyRateBlur(event) {
        const raw = event.target.value;
        const decimalValue =
            raw !== undefined && raw !== null && raw !== '' ? parseFloat(raw) : null;
        this.handleBaseHourlyRateChange(decimalValue);
    }

    handleBaseHourlyRateKeydown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            event.target.blur(); // triggers handleBaseHourlyRateBlur once
        }
    }

}
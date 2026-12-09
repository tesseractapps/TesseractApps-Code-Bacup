import { LightningElement, track, wire, api } from 'lwc';
//Import apex method 
import USER_ID from '@salesforce/user/Id';
import fetchFacilitiess from '@salesforce/apex/StaffController.fetchStaffs';
import fetchStaff from '@salesforce/apex/StaffController.fetchStaff';
import createUser from '@salesforce/apex/PortalUserController.createPortalUserStaff';
import updatestaff from '@salesforce/apex/PortalUserController.createstafffromstaffDataCommunity';
//import updateStaff from '@salesforce/apex/StaffController.updateStaff';
//import fetchStaffList from '@salesforce/apex/StaffController.fetchStaffList';
import statusStaff from '@salesforce/apex/StaffController.statusStaff';
import checkFutureShifts from '@salesforce/apex/StaffController.checkFutureShifts';
import { NavigationMixin } from 'lightning/navigation';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import FORM_FACTOR from '@salesforce/client/formFactor';
import { subscribe, unsubscribe, onError } from 'lightning/empApi';
import My_Resource from "@salesforce/resourceUrl/myResource";
import uploadFile from '@salesforce/apex/AWSS3FileUploadController.uploadFile';
import insertPreTax from '@salesforce/apex/StaffController.insertPreTax';
import { deleteRecord } from 'lightning/uiRecordApi';
import getShadAwards from '@salesforce/apex/StaffController.getShadAwards';
import organizationDetails from '@salesforce/apex/InvoiceHandler.organizationDetails';
import getUserTypeValuesBasedOnUser from '@salesforce/apex/PortalUserController.getUserTypeValuesBasedOnUser';
import getUserRole  from '@salesforce/apex/PortalUserController.getUserRole';
import CURRENT_USER_ID from '@salesforce/user/Id';
import getFacilityData from '@salesforce/apex/HrHomeHandler.fetchFacilitiess';
import getFacilityCurrentUser from '@salesforce/apex/PortalUserController.getFacilityCurrentUser';
import getCurrentLoggedUserInfo from '@salesforce/apex/UserAccessController.getCurrentLoggedUserInfo';
import getfacilityById from '@salesforce/apex/FacilityController.getfacilityById';
import getNursingAwrds from '@salesforce/apex/StaffController.getNursingAwrds';
import getRoleOptionsByFacility from '@salesforce/apex/StaffController.getRoleOptionsByFacility';
import createStaffRoles from '@salesforce/apex/StaffRoleController.createStaffRoles';
import getChildcareAwrds from '@salesforce/apex/StaffController.getChildcareAwrds';
import upsertStaffFacilities from '@salesforce/apex/staffFacilityHandler.upsertStaffFacilities';
import FIXED_ONE from '@salesforce/label/c.SCHADS_BrokenShift_1_Break_Fixed';
import FIXED_TWO from '@salesforce/label/c.SCHADS_BrokenShift_2_Break_Fixed';
import isStaffLimitReached from '@salesforce/apex/LimitCheckService.isStaffLimitReached';

// Percentages
import PERCENT_ONE from '@salesforce/label/c.SCHADS_BrokenShift_1_Break_Percent';
import PERCENT_TWO from '@salesforce/label/c.SCHADS_BrokenShift_2_Break_Percent';
import fetchStaffPaginatedData from '@salesforce/apex/AdminPaginationController.fetchStaffPaginatedData';
import saveStaffContacts from '@salesforce/apex/StaffContactController.saveStaffContacts';
import Loading_Logo from "@salesforce/resourceUrl/Loading_Logo";

//import { RefreshEvent } from 'lightning/refresh'; 

const actions = [ 
    { label: 'View Document', name: 'view_details' },    
    { label: 'Edit', name: 'edit' }   ,
    { label: 'Delete', name: 'delete' }]


const ICON_DOWN = {
  icon: 'navigation',
  class: 'material-symbols material-symbols-filled rotate-icon rotate-down'
};

const ICON_LEFT = {
  icon: 'navigation',
  class: 'material-symbols material-symbols-filled rotate-icon rotate-left'
};

const moduleMap = {
    'NDIS Org Admin': [
        { label: 'Admin', value: 'Admin' },
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Participants', value: 'Participants' },
        { label: 'Documents', value: 'Repository' },
        { label: 'Roster Manager', value: 'Roster Manager' },
        { label: 'Sign In', value: 'Sign In' },
        { label: 'My Profile', value: 'My Profile' },
        { label:  'Templates', value: 'Templates'},
        { label: 'Accounting', value: 'Accounting' },
        { label: 'Access Manager', value: 'Access Manager' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Forms', value: 'Forms' },
        { label: 'Reports', value: 'Reports' }
    ],
    'SC with NDIS Org Admin': [
        { label: 'Admin', value: 'Admin' },
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Participants', value: 'Participants' },
        { label: 'Documents', value: 'Repository' },
        { label: 'Roster Manager', value: 'Roster Manager' },
        { label: 'Sign In', value: 'Sign In' },
        { label: 'My Profile', value: 'My Profile' },
        { label: 'Accounting', value: 'Accounting' },
        { label: 'Access Manager', value: 'Access Manager' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Forms', value: 'Forms' },
        { label: 'Reports', value: 'Reports' },
        { label: 'Support Coordinator', value: 'Support Coordinator' }
    ],
    'HR Admin': [
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Documents', value: 'Repository' },
        { label: 'Access Manager', value: 'Access Manager' },
        { label: 'My Profile', value: 'My Profile' },
        { label:  'Templates', value: 'Templates'},
        { label: 'Reports', value: 'Reports' }
    ],
    'Payroll Admin': [
        { label: 'Accounting', value: 'Accounting' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Documents', value: 'Repository' },
        { label: 'Reports', value: 'Reports' }
    ],
    'Roster Manager': [
        { label: 'Roster Manager', value: 'Roster Manager' },
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'Sign In', value: 'Sign In' },
        { label: 'Participants', value: 'Participants' },
        { label: 'Accounting', value: 'Accounting' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Access Manager', value: 'Access Manager' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Documents', value: 'Repository' },
        { label: 'My Profile', value: 'My Profile' },
        { label:  'Templates', value: 'Templates'},
        { label: 'Forms', value: 'Forms' },
        { label: 'Reports', value: 'Reports' }
    ],
    'Roster Coordinator': [
        { label: 'Roster Manager', value: 'Roster Manager' },
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'Sign In', value: 'Sign In' },
        { label: 'Participants', value: 'Participants' },
        { label: 'Accounting', value: 'Accounting' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Access Manager', value: 'Access Manager' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Documents', value: 'Repository' },
        { label: 'My Profile', value: 'My Profile' },
        { label:  'Templates', value: 'Templates'},
        { label: 'Forms', value: 'Forms' },
        { label: 'Reports', value: 'Reports' }
    ],
    'SC with Roster Manager': [
        { label: 'Roster Manager', value: 'Roster Manager' },
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'Sign In', value: 'Sign In' },
        { label: 'Participants', value: 'Participants' },
        { label: 'Accounting', value: 'Accounting' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Access Manager', value: 'Access Manager' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Documents', value: 'Repository' },
        { label: 'My Profile', value: 'My Profile' },
        { label: 'Forms', value: 'Forms' },
        { label: 'Reports', value: 'Reports' },
        { label: 'Support Coordinator', value: 'Support Coordinator' }
    ],
    'Facility Admin': [
        { label: 'Admin', value: 'Admin' },
        { label: 'Roster Manager', value: 'Roster Manager' },
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'Sign In', value: 'Sign In' },
        { label: 'Participants', value: 'Participants' },
        { label: 'Accounting', value: 'Accounting' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Access Manager', value: 'Access Manager' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Documents', value: 'Repository' },
        { label: 'My Profile', value: 'My Profile' },
        { label:  'Templates', value: 'Templates'},
        { label: 'Forms', value: 'Forms' },
        { label: 'Reports', value: 'Reports' }
    ],
    'ICT Admin': [
        { label: 'Admin', value: 'Admin' },
        { label: 'Human Resources', value: 'Human Resources' },
        { label: 'ICT Timesheets', value: 'ICT Timesheets' },
        { label: 'T sign', value: 'T sign' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'My Profile', value: 'My Profile' },
        { label: 'Accounting', value: 'Accounting' },
        { label: 'Documents', value: 'Repository' },
        { label: 'Access Manager', value: 'Access Manager' }
    ],
    'NDIS Staff': [
        { label: 'Roster Manager', value: 'Roster Manager' },
        { label: 'Participants', value: 'Participants' },
        { label: 'Sign In', value: 'Sign In' },
        { label: 'Incident Register', value: 'Incident Register' },
        { label: 'Documents', value: 'Repository' },
        { label: 'My Profile', value: 'My Profile' }
    ],
    'ICT Staff': [
        { label: 'My Profile', value: 'My Profile' },
        { label: 'Documents', value: 'Repository' },
        { label: 'ICT Timesheets', value: 'ICT Timesheets' }
    ],
    'NDIS Participants': [
        { label: 'Participants', value: 'Participants' }
    ],
    'Payroll Accountant for Multiple': [
        { label: 'Accounting', value: 'Accounting' }
    ],
    'Accountant for Organisation': [
        { label: 'Admin', value: 'Admin' },
        { label: 'Accounting', value: 'Accounting' }
    ]
};


export default class StaffDataCommunity extends NavigationMixin(LightningElement) {
    employee = My_Resource + '/myResource/images/employee.svg';

    @api
    handleCreateInSystem(data) {
        console.log('📥 ========== CHILD handleCreateInSystem ==========');
        console.log('📦 Data received from parent:', data);

        if (!data || typeof data !== 'object') {
            console.error('❌ No valid Xero data received');
            return;
        }

        // =====================================================
        // BASIC STAFF DETAILS
        // =====================================================
        this.name = data.firstName || '';
        this.lastname1 = data.lastName || '';
        this.emailId = data.email || '';

        // =====================================================
        // PERSONAL DETAILS
        // =====================================================

        // Xero sends date as DD/MM/YYYY.
        // Salesforce date fields require YYYY-MM-DD.
        this.xeroDateOfBirth = this.convertXeroDateToSalesforceDate(
            data.dateOfBirth
        );

        // Use Mobile first.
        // If Mobile is empty, use Phone.
        this.xeroMobile = data.mobile || '';
        this.xeroPhone = data.phone || '';

        this.xeroContactNumber =
            this.xeroMobile ||
            this.xeroPhone ||
            '';

        this.xeroTitle = data.title || '';
        this.xeroMiddleNames = data.middleNames || '';

        console.log('📅 Xero Date:', data.dateOfBirth);
        console.log('📅 Salesforce Date:', this.xeroDateOfBirth);

        console.log('📱 Xero Mobile:', this.xeroMobile);
        console.log('☎️ Xero Phone:', this.xeroPhone);
        console.log('📞 Contact Number:', this.xeroContactNumber);

        // =====================================================
        // GENDER
        // Xero returns M / F / N / I
        // Salesforce picklist expects:
        // Male / Female / Not Specified /
        // Indeterminate/Intersex/Unspecified
        // =====================================================
        const xeroGender = (data.gender || '')
            .toString()
            .trim()
            .toUpperCase();

        switch (xeroGender) {
            case 'M':
                this.xeroGender = 'Male';
                break;

            case 'F':
                this.xeroGender = 'Female';
                break;

            case 'N':
                this.xeroGender = 'Not Specified';
                break;

            case 'I':
                this.xeroGender = 'Indeterminate/Intersex/Unspecified';
                break;

            default:
                this.xeroGender = '';
                break;
        }

        // =====================================================
        // ADDRESS
        // =====================================================
        this.xeroAddressLine1 = data.addressLine1 || '';
        this.xeroCity = data.city || '';
        this.xeroRegion = data.region || '';
        this.xeroPostalCode = data.postalCode || '';
        this.xeroCountry = data.country || 'AU';

        // These are the values used by lightning-input-address
        this.street = data.addressLine1 || '';
        this.city = data.city || '';
        this.province = data.region || '';
        this.postalcode = data.postalCode || '';
        this.country = data.country || 'AU';

        // =====================================================
        // EMPLOYMENT
        // =====================================================
        this.xeroJobTitle = data.jobTitle || '';
        this.xeroEmploymentType = data.employmentType || '';
        this.xeroIncomeType = data.incomeType || '';
        this.xeroEmploymentBasis = data.employmentBasis || '';
        this.xeroStartDate = data.startDate || '';
        this.xeroClassification = data.classification || '';

        // =====================================================
        // TAX
        // =====================================================
        this.xeroTfn = data.tfn || '';
        this.xeroResidencyStatus = data.residencyStatus || '';
        this.xeroTaxScaleType = data.taxScaleType || '';
        this.xeroTaxOffset = data.taxOffset || '';
        this.xeroTaxFreeThresholdClaimed =
            data.taxFreeThresholdClaimed || false;

        this.xeroAustralianResidentForTaxPurposes =
            data.australianResidentForTaxPurposes || false;

        this.xeroHasHELPDebt =
            data.hasHELPDebt || false;

        this.xeroHasSFSSDebt =
            data.hasSFSSDebt || false;

        this.xeroHasTradeSupportLoanDebt =
            data.hasTradeSupportLoanDebt || false;

        this.xeroHasLoanOrStudentDebt =
            data.hasLoanOrStudentDebt || false;

        this.xeroTfnExemptionType =
            data.tfnExemptionType || '';

        // =====================================================
        // BANK
        // =====================================================
        this.xeroBankAccountName =
            data.bankAccountName || '';

        this.xeroBankBsb =
            data.bankBsb || '';

        this.xeroBankAccountNumber =
            data.bankAccountNumber || '';

        // =====================================================
        // SUPERANNUATION
        // =====================================================
        this.xeroSuperFundId =
            data.superFundId || '';

        this.xeroSuperMemberNumber =
            data.superMemberNumber || '';

        this.xeroSuperMembershipId =
            data.superMembershipId || '';

        // =====================================================
        // EARNINGS LINES
        // =====================================================
        try {
            if (typeof data.earningsLines === 'string') {
                this.xeroEarningsLines = data.earningsLines
                    ? JSON.parse(data.earningsLines)
                    : [];
            } else {
                this.xeroEarningsLines =
                    data.earningsLines || [];
            }
        } catch (error) {
            console.error(
                '❌ Error parsing earnings lines:',
                error
            );

            this.xeroEarningsLines = [];
        }

        // =====================================================
        // XERO EMPLOYEE ID
        // =====================================================
        this.xeroId = data.xeroId || '';
        this.staffXeroId = data.xeroId || '';

        // =====================================================
        // FLAGS
        // =====================================================
        this.createStaffForXeroOnly =
            data.createStaffForXeroOnly || false;

        this.createStaffForXeroAll =
            data.createStaffForXeroAll || false;

        // =====================================================
        // DEBUG
        // =====================================================
        console.log('✅ Xero → Salesforce UI values populated');
        console.log('First Name:', this.name);
        console.log('Last Name:', this.lastname1);
        console.log('Email:', this.emailId);
        console.log('Gender:', this.xeroGender);
        console.log('Date of Birth:', this.xeroDateOfBirth);

        console.log('Address:', {
            street: this.street,
            city: this.city,
            province: this.province,
            postalcode: this.postalcode,
            country: this.country
        });

        console.log('Employment:', {
            jobTitle: this.xeroJobTitle,
            employmentType: this.xeroEmploymentType,
            incomeType: this.xeroIncomeType,
            employmentBasis: this.xeroEmploymentBasis
        });

        console.log('Tax:', {
            tfn: this.xeroTfn,
            residencyStatus: this.xeroResidencyStatus,
            taxScaleType: this.xeroTaxScaleType,
            taxOffset: this.xeroTaxOffset
        });

        console.log('Bank:', {
            accountName: this.xeroBankAccountName,
            bsb: this.xeroBankBsb,
            accountNumber: this.xeroBankAccountNumber
        });

        console.log('Super:', {
            fund: this.xeroSuperFundId,
            memberNumber: this.xeroSuperMemberNumber
        });

        console.log(
            'Earnings Lines:',
            this.xeroEarningsLines
        );

        // =====================================================
        // OPEN CREATE STAFF FORM
        // =====================================================
        this.handleCreateNewStaff('createstep1');
    }

    convertXeroDateToSalesforceDate(value) {
        if (!value) {
            return '';
        }

        const dateValue = String(value).trim();

        // Already Salesforce format: YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
            return dateValue;
        }

        // Xero formatted value: DD/MM/YYYY
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateValue)) {
            const [day, month, year] = dateValue.split('/');

            return `${year}-${month}-${day}`;
        }

        // Xero raw date: /Date(1782172800000+0000)/
        const match = dateValue.match(/\/Date\(([-\d]+)\+\d+\)\//);

        if (match) {
            const timestamp = parseInt(match[1], 10);
            const date = new Date(timestamp);

            if (!isNaN(date.getTime())) {
                const year = date.getUTCFullYear();
                const month = String(
                    date.getUTCMonth() + 1
                ).padStart(2, '0');
                const day = String(
                    date.getUTCDate()
                ).padStart(2, '0');

                return `${year}-${month}-${day}`;
            }
        }

        console.warn(
            '⚠️ Unable to convert Xero date:',
            value
        );

        return '';
    }
    
    // JS Properties
    @track selectedEmploymentRole;
    @track xeroContactNumber = '';
    @track address;
    @track cardFlag=true;
    @track portalStaffId = '';
    recordId;
    subscription = {};
    CHANNEL_NAME = '/event/RefreshDataTable__e';
    records = []; //All records available in the data table
    records2 = [];
    totalRecords = 0; //Total no.of records
    pageSize=12; //No.of records to be displayed per page
    totalPages; //Total no.of pages
    pageNumber = 1; //Page number       
    @track refreshTable = [];
    @track recordsToDisplay = [];
    @track roleEmploymentData = {};// manendra added for role memory storage
    currentEmploymentRoleKey = '';// manendra added for role memory storage
    @track isPageSizeManuallySet = false;
    hasCalculatedPageSize = false;
    recordsPerPage = 10;
    resizeObserver;

    get pageSizeOptions() {
        return [
            { label: 'Auto', value: 'Auto', selected: !this.isPageSizeManuallySet },
            { label: '10', value: '10', selected: this.isPageSizeManuallySet && this.pageSize === 10 },
            { label: '20', value: '20', selected: this.isPageSizeManuallySet && this.pageSize === 20 },
            { label: '50', value: '50', selected: this.isPageSizeManuallySet && this.pageSize === 50 }
        ];
    }

    get tableClassFlex() {
        return this.ictUserType
            ? 'table-container staffListTable noRole slds-grid slds-grid_vertical slds-grow slds-scrollable_none'
            : 'table-container staffListTable withRole slds-grid slds-grid_vertical slds-grow slds-scrollable_none';
    }
    @api selectedName;
    @api facilityButton;
    @api xeroStaffFirstName;
    @api xeroStaffLastName;
    @api xeroStaffEmail;
    @api xeroId;
    @api createStaffForXeroOnly;
    @api createStaffForXeroAll;
    @api xeroDateOfBirth;
    @api xeroJobTitle;
    @api xeroEmploymentType;
    @api xeroIncomeType;
    @api xeroEmploymentBasis;
    @api xeroTfn;
    @api xeroResidencyStatus;
    @api xeroTaxScaleType;
    @api xeroTaxOffset;
    @api xeroBankAccountName;
    @api xeroBankBsb;
    @api xeroBankAccountNumber;
    @api xeroSuperFundId;
    @api xeroSuperMemberNumber;
    @api xeroEarningsLines;
    @api xeroAddressLine1;
    @api xeroCity;
    @api xeroRegion;
    @api xeroPostalCode;
    @api xeroCountry;

    @track orgNam = '';
    @track visible = false;
    @track fname = '';
    @track lname = '';
    @track firstname='';
    @track lastname ='';
    @track blurflag=false;
    // @track staffEditFlag=false;
    _staffEditFlag = false;
    @track street;
    @track city;
    @track country;
    @track province;
    @track postalcode;
    @track name;
    @track status;
    @track lastname1;
    @track state;
    @track satffDataJasonformat={};
    @track heading;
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
    @track ShowPretaxModal;
    @track parentStaffId;
    @track preTaxRecId='';
    @track accountRecList = [];
    activeSections = ['StaffDetails', 'Address', 'EmploymentDetails', 'staffDocumentation', 'InvoiceDetails', 'PreTaxDetails','PostTax','ApproversDetails','BankDetails','SuperannuationDetails','Leaves','TaxationDetails','EmergencyDetails'];
    @track showPreTaxRecordEditForm=false;
    @track totalPretaxvalue="Pre Tax Deduction - Total ";
    @track preTaxForSubmit;
    @track postTaxlabel='Post Tax Deduction - Total '
    @track postTaxLabelvalue=0;
    @track pretaxOne=0;
    @track  pretaxtwo=0;
    @track  pretaxThree=0;
    @track  pretaxFour=0;
    @track  pretaxFive=0;
    @track noRecordsFlag=false;
    @track submitButtonlabel;
    @api pageName;
    @track OrgNisationRoles;
    @track stafflabel='All';
    @track CreateUserflag = false;
    @track userCrearedflag = false;
    UserTypeValues = [];
    userId = USER_ID;
    @track selectedRole = '';
    @track selectedUserType = '';
    wiredresult;
    @track geoLocationStatus=false;
    @track toggleValueShiftNotication=false;
    @track fieldErrorMap = {};
    @track isOpen = false;//manendra for custom combo
    @track sectionFlags = {
        staffDetails: true,
        Addressdetails: false,
        EmploymentDetails: false,
        InvoiceDetails: false,
        TaxationDetails: false,
        PreTaxDeduction: false,
        PostTaxDeduction: false,
        EmergencyDetails: false,
        BankDetails: false,
        SuperannuationDetails: false,
        Leaves: false,
        ApproversDetails: false,
    };
    /*  praveen changes for nursing awards start*/
    @track typeOfService;
    @track isSchadsAwards=false;
    @track isNursingAwards=false;
    /*  praveen changes for nursing awards end*/
    @track facilityPreferredName;
    @track participantPreferredName;
    @track emailId;
    @track supportCoordintorflag = false;

    //Maheswari changes for child care awards
    @track isChildCareAwards=false;
    @track multiFacilityDroDownList=[];
    @track selctedMultipleFcailityValues=[];
    @track facilityDropDownOpen=false;
    @track roleDropDownForEmployment=false;
    @track selectedEmploymentRoleDisplayVlaue='';

    @track selectedRoleValues = [];
    @track selectedPrimaryRole = '';
    @track selectedRoleEmploymentValues = [];
    @track selectedRoleValueLabels = [];
    // 🔹 Xero Data Variables
    @track name = '';
    @track lastname1 = '';
    @track emailId = '';
    @track dateOfBirth = '';
    @track street = '';
    @track city = '';
    @track country = '';
    @track province = '';
    @track postalcode = '';
    @track jobTitle = '';
    @track employmentType = '';
    @track incomeType = '';
    @track employmentBasis = '';
    @track tfnNumber = '';
    @track residencyStatus = '';
    @track taxScaleType = '';
    @track taxOffset = '';
    @track bankAccountName = '';
    @track bankBsb = '';
    @track bankAccountNumber = '';
    @track superFundId = '';
    @track superMemberNumber = '';
    @track earningsLinesData = '';

    @track sectionIcons = {
    staffDetails: { ...ICON_DOWN },          // expanded by default

    Addressdetails: { ...ICON_LEFT },
    EmploymentDetails: { ...ICON_LEFT },
    InvoiceDetails: { ...ICON_LEFT },
    TaxationDetails: { ...ICON_LEFT },
    PreTaxDeduction: { ...ICON_LEFT },
    PostTaxDeduction: { ...ICON_LEFT },
    EmergencyDetails: { ...ICON_LEFT },
    BankDetails: { ...ICON_LEFT },
    SuperannuationDetails: { ...ICON_LEFT },
    Leaves: { ...ICON_LEFT },
    ApproversDetails: { ...ICON_LEFT },
    };

    @track shiftDatesMessage = '';
    @track hasFutureShifts = false;
    @track showUpgradeModal = false;


    @track showDropdown = false;
    @track filteredOptions = [];
    @track noResults = false;
    @track Nationality = '';
    @track selectedLangs = [];
    @track selectedDropDownFacilityValue='';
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

    @track LANGUAGE_OPTIONS = [
    'Arabic', 'Armenian', 'Azerbaijani', 'Bengali', 'Burmese', 'Dhivehi', 'Dzongkha','Dari',
    'English', 'Filipino', 'French', 'German', 'Greek', 'Hebrew', 'Hindi', 'Indonesian',
    'Italian', 'Japanese', 'Kazakh', 'Khmer', 'Korean', 'Kyrgyz', 'Lao', 'Malay', 'Mandarin',
    'Mongolian', 'Nepali', 'Persian', 'Portuguese', 'Russian', 'Samoan', 'Sinhala', 'Swahili',
    'Thai', 'Tongan', 'Turkish', 'Urdu', 'Uzbek', 'Vietnamese'
    ];

    @track selectedLangs = [];
    @track isExpanded = false;
    @track isMultiStaffUpload= false;
    @track LeaveEnable;
    @track LeaveLoadingEnable;
    @track permanentLeaveLoadingRate;
    @track temporaryLeaveLoadingRate;
    @track isFirstNameEntered = false;

    @track toggleValue = false;
    @track moduleAccessOptions;
    @track selectedModuleAccess;

    //manendra added for sorting 
    @track sortField = '';
    @track sortDirection = 'asc';
    @track sortIcons = {
        Display_Nickname__c: '',
        Contact_Number__c: '',
        activeRolesDisplay: '',
        activeFaciltyDisplay: '',
        Staff_Status__c: ''
    };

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

    tLogoUrl = `${Loading_Logo}/TLogo.png`;
    tImageUrl = `${Loading_Logo}/T.png`;
    @api staffWyzedId

    

    get logoUrl() {
        return this.tLogoUrl;
    }

    get imageUrl() {
        return this.tImageUrl;
    }

// @track createCurrentStep = 'createstep1';
    _createCurrentStep = 'createstep1';

get step1Class() {
    return this.createCurrentStep === 'createstep1' ? '' : 'slds-hide';
}
get step2Class() {
    return this.createCurrentStep === 'createstep2' ? '' : 'slds-hide';
}
get step3Class() {
    return this.createCurrentStep === 'createstep3' ? '' : 'slds-hide';
}
get step4Class() {
    return this.createCurrentStep === 'createstep4' ? '' : 'slds-hide';
}

// BUTTON CONTROL
/* get showPrevious() {
    return this.createCurrentStep !== 'createstep1';
}
get showNext() {
    return this.createCurrentStep !== 'createstep4';
}
get showSave() {
    return this.createCurrentStep === 'createstep4';
} */

// Previous Button
get showPrevious() {
    return !this.SupportCoordinationflag &&
           this.createCurrentStep !== 'createstep1';
}

// Next Button
get showNext() {

    // Support Coordinator should never see Next
    if (this.SupportCoordinationflag) {
        return false;
    }

    return this.createCurrentStep !== 'createstep4';
}

// Save Button
get showSave() {

    // Support Coordinator should always see Save
    if (this.SupportCoordinationflag) {
        return true;
    }

    return this.createCurrentStep === 'createstep4';
}

// get showSkip() {
//     return this.createCurrentStep === 'createstep3';
// }

// NAVIGATION
handleCreateNext() {

    const missingFields = this.validateAndGetMissingFields();

    if (missingFields.length > 0) {

        const uniqueFields = [...new Set(missingFields)];

        this.showError(`Please fill required fields: ${uniqueFields.join(', ')}`);
        return;
    }

    // ✅ move next
    if (this.createCurrentStep === 'createstep1') {
        this.createCurrentStep = 'createstep2';
    } else if (this.createCurrentStep === 'createstep2') {
        this.createCurrentStep = 'createstep3';
    } else if (this.createCurrentStep === 'createstep3') {
        this.createCurrentStep = 'createstep4';
    }
}

handleCreatePrevious() {
    if (this.createCurrentStep === 'createstep4') this.createCurrentStep = 'createstep3';
    else if (this.createCurrentStep === 'createstep3') this.createCurrentStep = 'createstep2';
    else if (this.createCurrentStep === 'createstep2') this.createCurrentStep = 'createstep1';
}

// ⭐ SKIP STEP 3
handleSkipStep3() {
    this.createCurrentStep = 'createstep4';
}  

    // ✅ ADD HERE (anywhere inside class, best near top or near other helpers)
    showError(message) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: message,
                variant: 'error'
            })
        );
    }


/* handleCreateStepClick(event) {
    const targetStep = event.target.value;

    const stepOrder = {
        createstep1: 1,
        createstep2: 2,
        createstep3: 3,
        createstep4: 4
    };

    const current = stepOrder[this.createCurrentStep];
    const target = stepOrder[targetStep];

    // Prevent skipping ahead
    if (target > current + 1) {
        const missingFields = this.validateAndGetMissingFields();

        if (missingFields.length > 0) {
            const uniqueFields = [...new Set(missingFields)];

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `Please fill required fields: ${uniqueFields.join(', ')}`,
                    variant: 'error'
                })
            );
        }
        return;
    }

    // Validate current step before moving forward
    if (target > current) {
        const missingFields = this.validateAndGetMissingFields();

        if (missingFields.length > 0) {
            const uniqueFields = [...new Set(missingFields)];

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `Please fill required fields: ${uniqueFields.join(', ')}`,
                    variant: 'error'
                })
            );
            return;
        }
    }

    // allow backward / valid forward
    this.createCurrentStep = targetStep;
}  */ 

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
        const missingFields = this.validateAndGetMissingFields(stepToValidate);
 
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

// handleEscKey(event) {
//     if (event.key === 'Escape') {
//         this.handleeditClose();
//     }
// }

    

    closeUpgradeModal() {
    this.showUpgradeModal = false;
}

handleUpgradeClick() {
    window.location.href = 'mailto:sales@yourcompany.com?subject=Upgrade%20Request';
    this.closeUpgradeModal();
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

    roleOptions = [
        { label: 'Org Admin', value: 'Portal Account Partner Executive' },
        { label: 'Roster Admin', value: 'Portal Account Partner Manager' },
        { label: 'Staff', value: 'Portal Account Partner User' }
    ];

    @wire(getUserRole)
    wiredUserRole({ error, data }) {
        if (data) {
            this.userTypeRole = data;
            console.log('User Type:', this.userTypeRole);
        } else if (error) {
            console.error('Error fetching user role:', error);
        }
    }

    get filteredRoleOptions() {
        console.log('this.userTypeRole===>'+this.userTypeRole);
        if (this.userTypeRole === 'NDIS Org Admin') {
            return this.roleOptions;
        } else {
            return this.roleOptions.filter(role => 
                role.value === 'Portal Account Partner Manager' || 
                role.value === 'Portal Account Partner User'
            );
        }
    }

    handlerolechange(event){
        this.selectedRole = event.target.value;
        // Enable the User Type combobox when a role is selected
        if (this.selectedRole) {
            this.isUserTypeDisabled = false; 
            } else {
                this.isUserTypeDisabled = true; 
        }
    }

    handleErrorCss(event) {
        const field = event.target.fieldName;
        const isValid = event.target.reportValidity();
        console.log('isValid',isValid);
        const value = event.target.value;

        this.fieldErrorMap[field] = !isValid;
        if (field === 'Email_Address__c') {
            this.emailId = value; 
        }
    }

    getFieldClass(fieldName) {
        return this.fieldErrorMap[fieldName] ? 'floating-label1' : 'floating-label';
    }
    get emailClass() {
        return this.getFieldClass('Email_Address__c');
    }
     get DateOfBirthClass() {
        return this.getFieldClass('Date_Of_Birth__c');
    }

    //manendra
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
    // }

    // multipliers
    multipliers = {
        afternoon: 1.125,
        night: 1.15,
        saturday: 1.5,
        sunday: 2.0,
        holiday: 2.5
    };

    handleHourlyRateChange(event) {
        const fieldName = event.target.name;
        const value = event.target.value;
        const decimalValue =
            value !== undefined && value !== null && value !== ''
                ? parseFloat(value)
                : null;

        switch (fieldName) {
            case 'genralHourlyRate':
                this.genralHourlyRate = decimalValue;
                this.recalculateRatesFromHourly();
                break;
            case 'sturdayHourlyRate':
                this.sturdayHourlyRat = decimalValue;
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

        if (this.isSchadsAwards && this.ordinaryWeeklyHours) {
            this.standardWeeklyRate = parseFloat(
                (base * Number(this.ordinaryWeeklyHours)).toFixed(2)
            );
            this.applyAllowanceLogic();
        }
    }

    get options() {
        return [
            { label: 'Visa Status', value: 'Visa Status' },
            { label: 'Drivers Licence', value: 'Drivers Licence' },
            { label: 'Working With Vulnerable People', value: 'Working With Vulnerable People' }, 
            { label: 'Covid Immunisation', value: 'Covid Immunisation' },
            { label: 'Registration', value: 'Registration' },
            { label: 'Certificate', value: 'Certificate' },
            { label: 'Other', value: 'Other' },
        ];
    }

@track showStaffDocumentSection;
@api whatId;

@track staffDocumentMap={};
@track showDocumentTable;
@track  DocumentTableData=[];
@track AddDocButtonDisable= false;
@track typeOfUser;
@track facilityOptions=[];
@track selectedFacilities=[];
@track userFacilities=[];
@track finalListFacilities=[];
@track orginalData=[];
@track isModalOpen = false;
@track currentUrl;    
@track ictUserType=false;
@track categoryType;
@track jobType;
@track classificationLevel;
@track classificationPayType;
@track genralHourlyRate=0;
@track sturdayHourlyRat=0;
@track sundayhourlyRate=0;
@track publicHolidayRate=0;
@track afterNoonShiftRate=0;
@track nightShiftRate=0;
@track sleepoverAllowance=0;  
@track isFixedcategory=false;
@track createdShiftRole;
@track includeSuperannuation = false;
@track superannuationValue;
@track paidBreak=true;
@track standardWeeklyRate=0;
@track setHoursAccess =false;
@track allowanceMethod = 'Fixed';
@track oneBreakAllowance = 0;
@track twoBreakAllowance = 0;
@track refreshKey = 0;
@track isShowSpinner=false;
hasSuperFund = false;
@track SupportCoordinationflag = false;
  @api
    openCreateEditStaff(staffId) {
        console.log('Participant: Opening  with ID', staffId);

        // ✅ Call the method on the super-child
        const createEdit = this.template.querySelector('c-create-edit-staff');
        if (createEdit) {
            createEdit.showStaffForm(staffId);
        }
    }
    

@track DocumentColumns = [
    {
        label: 'Doc No',
        fieldName: 'Name',
        initialWidth: 150                
    },
    {
        label: 'Type of Document',
        fieldName: 'Type__c',
        initialWidth: 200
        
        },{
        label: 'Comments',
        fieldName: 'Comments__c',
        initialWidth: 200
    },{
        label: 'Expiry Date',
        fieldName: 'Expiry_Date__c',
        type: 'date',
        typeAttributes:{month: "2-digit",day: "2-digit",year: "numeric"}, initialWidth: 200
        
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
    // connectedCallback method called when the element is inserted into a document
    connectedCallback() {
        this.template.addEventListener('subpopup', this.handleSubPopup.bind(this));
        
        this.setPageSizeByZoomAndScreen(); 
        this._handleOutsideClick = this.handleClickOutside.bind(this);
        this._handleResize = this.handleResize.bind(this);
        this._handleKeyShortcut = this.handleKeyShortcut.bind(this);
        window.addEventListener('click', this._handleOutsideClick);
        console.log('whatid from task'+this.whatId);
        this.StaffFacility = localStorage.getItem("defaultFacilityId") || "";
        this.fetchFacility(this.StaffFacility);

        console.log('Staff Facility ===>', this.StaffFacility);
        this.fetchRoleOptions();
        this.participantPreferredName = localStorage.getItem("defaultParticipantPreferredName") || "Participant";
        this.facilityPreferredName = localStorage.getItem("defaultFacilityPreferredName") || "Facility";
        window.addEventListener('resize', this._handleResize);
        window.addEventListener('keydown', this._handleKeyShortcut);

        if(this.whatId){
            this.editstaffflag=true;
            this.adminFlag =false;
            this.cardFlag =false;
            this.listFlag = false;
            this.recordId=this.whatId;
            this.dispatchEvent(new CustomEvent('clearstaffid', {
                bubbles: true,
                composed: true
            }));
        } else {
            this.blurflag = true;
            this.recordId='';
            subscribe(this.CHANNEL_NAME, -1, this.handleEvent).then(response => {
                console.log('Successfully subscribed to channel');
                this.subscription = response;
            });

            onError(error => {
                console.error('Received error from server: ', error);
            });
            console.log('Before Connected Callback>>'+this.selectedName);  
            organizationDetails().then(response => {  
                console.log('Response', JSON.stringify(response));
                console.log('Leave_Loading__c type:', typeof response.listofPriceBook.Leave_Loading__c);
                console.log('Leave_Loading__c value:', response.listofPriceBook.Leave_Loading__c);
                this.permanentLeaveLoadingRate = response.listofPriceBook.Leave_Loading_Rate__c;
                this.temporaryLeaveLoadingRate = response.listofPriceBook.Part_Time_Leave_Loading_Rate__c;
                console.log('Permanent Leave Loading Rate:', this.permanentLeaveLoadingRate);
                console.log('Temporary Leave Loading Rate:', this.temporaryLeaveLoadingRate);
                this.LeaveLoadingEnable = !response.listofPriceBook.Leave_Loading__c;
                console.log('Leave Loading Enabled:', response.listofPriceBook.Leave_Loading__c, 'Field Disabled:', this.LeaveLoadingEnable);        
                this.typeOfUser = response.listofPriceBook.Type_of_User__c;
                console.log('UseerCheckTYpe', this.typeOfUser);
                if(this.typeOfUser=='ICT User'){
                    this.ictUserType=true;
                    this.LeaveEnable=false;
                    console.log('Checkusertypee',this.typeOfUser);
                } else {
                    this.ictUserType=false;
                    this.LeaveEnable=true;
                    console.log('Checkusertypee2',this.typeOfUser);
                }
            });
        }

        // ✅ REMOVED - Let the parent call populateXeroData
        // if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
        //     console.log('🔄 Populate Xero data triggered from connectedCallback');
        //     this.populateXeroData();
        // }

        // ✅ Just log that Xero flags are present
        if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
            console.log('🔄 Xero flags detected in connectedCallback, waiting for parent to call populateXeroData');
            console.log('📊 xeroStaffFirstName:', this.xeroStaffFirstName);
            console.log('📊 xeroStaffLastName:', this.xeroStaffLastName);
            console.log('📊 xeroStaffEmail:', this.xeroStaffEmail);
            console.log('📊 xeroId:', this.xeroId);
            console.log('📊 xeroDateOfBirth:', this.xeroDateOfBirth);
            console.log('📊 xeroAddressLine1:', this.xeroAddressLine1);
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

        getCurrentLoggedUserInfo()
            .then(userData => {
                console.log('user data ==>' + JSON.stringify(userData));
                let userType = userData.User_Type__c;
                this.SupportCoordinationflag = (userType === 'Support Coordinator');
                console.log('SupportCoordinationflag:', this.SupportCoordinationflag);

                if (userType == 'NDIS Org Admin' || userType == 'ICT Admin' || userType == 'Support Coordinator') {
                    return getFacilityData().then(response => {
                        console.log('Facility data fetched successfully:', response);
                        this.finalListFacilities = [];
                        this.selectedFacilities = [];
                        this.facilityOptions = response.map(record => ({
                            label: record.Name,
                            value: record.Id,
                            preferredName: record.Facility_Preferred_Name_Formula__c
                        }));
                        this.finalListFacilities = this.facilityOptions;
                    });
                } else if (userType == 'Facility Admin' || userType == 'HR Admin' || userType == 'NDIS Lead') {
                    return getFacilityCurrentUser().then(result => {
                        console.log('getFacilityCurrentUser facility ' + JSON.stringify(result));
                        this.finalListFacilities = result.map(record => ({
                            label: record.Facility__r.Name,
                            value: record.Facility__r.Id
                        }));
                    });
                }
            })
            .catch(error => {
                console.error('Error:', error);
            });
    }

    populateXeroData(data) {
        console.log('🔄 ========== POPULATING XERO DATA START ==========');
        console.log('📦 Data parameter received:', data);
        console.log('📦 Data type:', typeof data);
        
        // =============================================
        // CHECK IF DATA WAS PASSED AS PARAMETER
        // =============================================
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
            console.log('✅ Data received from parent via method call');
            console.log('📦 Data keys:', Object.keys(data));
            
            // =============================================
            // BASIC FIELDS
            // =============================================
            console.log('📝 ========== POPULATING BASIC FIELDS ==========');
            this.name = data.firstName || '';
            this.lastname1 = data.lastName || '';
            this.emailId = data.email || '';
            this.staffXeroId = data.xeroId || '';
            this.xeroStaffFirstName = data.firstName || '';
            this.xeroStaffLastName = data.lastName || '';
            this.xeroStaffEmail = data.email || '';
            this.xeroId = data.xeroId || '';
            
            console.log('📝 Name set to:', this.name);
            console.log('📝 Last Name set to:', this.lastname1);
            console.log('📝 Email set to:', this.emailId);
            console.log('📝 Xero ID set to:', this.staffXeroId);
            
            // =============================================
            // PERSONAL INFO
            // =============================================
            console.log('👤 ========== POPULATING PERSONAL INFO ==========');
            this.xeroDateOfBirth = data.dateOfBirth || '';
            this.xeroGender = data.gender || '';
            this.xeroMobile = data.mobile || '';
            this.xeroPhone = data.phone || '';
            this.xeroTitle = data.title || '';
            this.xeroMiddleNames = data.middleNames || '';
            
            console.log('👤 Date of Birth:', this.xeroDateOfBirth);
            console.log('👤 Gender:', this.xeroGender);
            console.log('👤 Mobile:', this.xeroMobile);
            console.log('👤 Phone:', this.xeroPhone);
            console.log('👤 Title:', this.xeroTitle);
            console.log('👤 Middle Names:', this.xeroMiddleNames);
            
            // =============================================
            // ADDRESS - Set both @track and form fields
            // =============================================
            console.log('📍 ========== POPULATING ADDRESS ==========');
            this.xeroAddressLine1 = data.addressLine1 || '';
            this.xeroCity = data.city || '';
            this.xeroRegion = data.region || '';
            this.xeroPostalCode = data.postalCode || '';
            this.xeroCountry = data.country || 'AU';
            
            // Set form fields
            this.street = data.addressLine1 || '';
            this.city = data.city || '';
            this.province = data.region || '';
            this.postalcode = data.postalCode || '';
            this.country = data.country || 'AU';
            
            console.log('📍 Street:', this.street);
            console.log('📍 City/Suburb:', this.city);
            console.log('📍 State/Region:', this.province);
            console.log('📍 Postal Code:', this.postalcode);
            console.log('📍 Country:', this.country);
            
            // =============================================
            // EMPLOYMENT DETAILS
            // =============================================
            console.log('💼 ========== POPULATING EMPLOYMENT DETAILS ==========');
            this.xeroJobTitle = data.jobTitle || '';
            this.xeroEmploymentType = data.employmentType || '';
            this.xeroIncomeType = data.incomeType || '';
            this.xeroEmploymentBasis = data.employmentBasis || '';
            this.xeroStartDate = data.startDate || '';
            this.xeroClassification = data.classification || '';
            this.xeroOrdinaryEarningsRateId = data.ordinaryEarningsRateId || '';
            this.xeroPayrollCalendarId = data.payrollCalendarId || '';
            this.xeroIsSTP2Qualified = data.isSTP2Qualified || false;
            this.xeroIsAuthorisedToApproveLeave = data.isAuthorisedToApproveLeave || false;
            this.xeroIsAuthorisedToApproveTimesheets = data.isAuthorisedToApproveTimesheets || false;
            
            console.log('💼 Job Title:', this.xeroJobTitle);
            console.log('💼 Employment Type:', this.xeroEmploymentType);
            console.log('💼 Income Type:', this.xeroIncomeType);
            console.log('💼 Employment Basis:', this.xeroEmploymentBasis);
            console.log('💼 Start Date:', this.xeroStartDate);
            console.log('💼 Classification:', this.xeroClassification);
            console.log('💼 Ordinary Earnings Rate ID:', this.xeroOrdinaryEarningsRateId);
            console.log('💼 Payroll Calendar ID:', this.xeroPayrollCalendarId);
            console.log('💼 Is STP2 Qualified:', this.xeroIsSTP2Qualified);
            console.log('💼 Is Authorised to Approve Leave:', this.xeroIsAuthorisedToApproveLeave);
            console.log('💼 Is Authorised to Approve Timesheets:', this.xeroIsAuthorisedToApproveTimesheets);
            
            // =============================================
            // TAX DETAILS
            // =============================================
            console.log('💰 ========== POPULATING TAX DETAILS ==========');
            this.xeroTfn = data.tfn || '';
            this.xeroResidencyStatus = data.residencyStatus || '';
            this.xeroTaxScaleType = data.taxScaleType || '';
            this.xeroTaxOffset = data.taxOffset || '';
            this.xeroTaxFreeThresholdClaimed = data.taxFreeThresholdClaimed || false;
            this.xeroAustralianResidentForTaxPurposes = data.australianResidentForTaxPurposes || false;
            this.xeroHasHELPDebt = data.hasHELPDebt || false;
            this.xeroHasSFSSDebt = data.hasSFSSDebt || false;
            this.xeroHasTradeSupportLoanDebt = data.hasTradeSupportLoanDebt || false;
            this.xeroHasLoanOrStudentDebt = data.hasLoanOrStudentDebt || false;
            this.xeroEligibleToReceiveLeaveLoading = data.eligibleToReceiveLeaveLoading || false;
            this.xeroIncludeLeaveLoadingInSGC = data.includeLeaveLoadingInSGC || false;
            this.xeroIncludeLeaveLoadingInQualifyingEarnings = data.includeLeaveLoadingInQualifyingEarnings || false;
            this.xeroTfnExemptionType = data.tfnExemptionType || '';
            
            console.log('💰 TFN:', this.xeroTfn);
            console.log('💰 Residency Status:', this.xeroResidencyStatus);
            console.log('💰 Tax Scale Type:', this.xeroTaxScaleType);
            console.log('💰 Tax Offset:', this.xeroTaxOffset);
            console.log('💰 Tax Free Threshold Claimed:', this.xeroTaxFreeThresholdClaimed);
            console.log('💰 Australian Resident for Tax Purposes:', this.xeroAustralianResidentForTaxPurposes);
            console.log('💰 Has HELP Debt:', this.xeroHasHELPDebt);
            console.log('💰 Has SFSs Debt:', this.xeroHasSFSSDebt);
            console.log('💰 Has Trade Support Loan Debt:', this.xeroHasTradeSupportLoanDebt);
            console.log('💰 Has Loan or Student Debt:', this.xeroHasLoanOrStudentDebt);
            console.log('💰 Eligible to Receive Leave Loading:', this.xeroEligibleToReceiveLeaveLoading);
            console.log('💰 Include Leave Loading in SGC:', this.xeroIncludeLeaveLoadingInSGC);
            console.log('💰 Include Leave Loading in Qualifying Earnings:', this.xeroIncludeLeaveLoadingInQualifyingEarnings);
            console.log('💰 TFN Exemption Type:', this.xeroTfnExemptionType);
            
            // =============================================
            // BANK DETAILS
            // =============================================
            console.log('🏦 ========== POPULATING BANK DETAILS ==========');
            this.xeroBankAccountName = data.bankAccountName || '';
            this.xeroBankBsb = data.bankBsb || '';
            this.xeroBankAccountNumber = data.bankAccountNumber || '';
            this.xeroBankStatementText = data.bankStatementText || '';
            this.xeroBankRemainder = data.bankRemainder || false;
            this.xeroBankAmount = data.bankAmount || 0;
            
            console.log('🏦 Bank Account Name:', this.xeroBankAccountName);
            console.log('🏦 Bank BSB:', this.xeroBankBsb);
            console.log('🏦 Bank Account Number:', this.xeroBankAccountNumber);
            console.log('🏦 Bank Statement Text:', this.xeroBankStatementText);
            console.log('🏦 Bank Remainder:', this.xeroBankRemainder);
            console.log('🏦 Bank Amount:', this.xeroBankAmount);
            
            // =============================================
            // SUPERANNUATION
            // =============================================
            console.log('🏛️ ========== POPULATING SUPERANNUATION ==========');
            this.xeroSuperFundId = data.superFundId || '';
            this.xeroSuperMemberNumber = data.superMemberNumber || '';
            this.xeroSuperMembershipId = data.superMembershipId || '';
            
            console.log('🏛️ Super Fund ID:', this.xeroSuperFundId);
            console.log('🏛️ Super Member Number:', this.xeroSuperMemberNumber);
            console.log('🏛️ Super Membership ID:', this.xeroSuperMembershipId);
            
            // =============================================
            // EARNINGS LINES
            // =============================================
            console.log('📄 ========== EARNINGS LINES ==========');
            try {
                if (data.earningsLines && typeof data.earningsLines === 'string') {
                    this.xeroEarningsLines = JSON.parse(data.earningsLines);
                    console.log('📄 Earnings Lines parsed:', this.xeroEarningsLines);
                } else {
                    this.xeroEarningsLines = data.earningsLines || '';
                    console.log('📄 Earnings Lines (raw):', this.xeroEarningsLines);
                }
                
                if (data.deductionLines && typeof data.deductionLines === 'string') {
                    this.xeroDeductionLines = JSON.parse(data.deductionLines);
                    console.log('📄 Deduction Lines parsed:', this.xeroDeductionLines);
                } else {
                    this.xeroDeductionLines = data.deductionLines || '';
                    console.log('📄 Deduction Lines (raw):', this.xeroDeductionLines);
                }
                
                if (data.superLines && typeof data.superLines === 'string') {
                    this.xeroSuperLines = JSON.parse(data.superLines);
                    console.log('📄 Super Lines parsed:', this.xeroSuperLines);
                } else {
                    this.xeroSuperLines = data.superLines || '';
                    console.log('📄 Super Lines (raw):', this.xeroSuperLines);
                }
                
                if (data.reimbursementLines && typeof data.reimbursementLines === 'string') {
                    this.xeroReimbursementLines = JSON.parse(data.reimbursementLines);
                    console.log('📄 Reimbursement Lines parsed:', this.xeroReimbursementLines);
                } else {
                    this.xeroReimbursementLines = data.reimbursementLines || '';
                    console.log('📄 Reimbursement Lines (raw):', this.xeroReimbursementLines);
                }
                
                if (data.leaveLines && typeof data.leaveLines === 'string') {
                    this.xeroLeaveLines = JSON.parse(data.leaveLines);
                    console.log('📄 Leave Lines parsed:', this.xeroLeaveLines);
                } else {
                    this.xeroLeaveLines = data.leaveLines || '';
                    console.log('📄 Leave Lines (raw):', this.xeroLeaveLines);
                }
                
                if (data.leaveBalances && typeof data.leaveBalances === 'string') {
                    this.xeroLeaveBalances = JSON.parse(data.leaveBalances);
                    console.log('📄 Leave Balances parsed:', this.xeroLeaveBalances);
                } else {
                    this.xeroLeaveBalances = data.leaveBalances || '';
                    console.log('📄 Leave Balances (raw):', this.xeroLeaveBalances);
                }
            } catch (e) {
                console.warn('⚠️ Could not parse some Xero data as JSON:', e);
                this.xeroEarningsLines = data.earningsLines || '';
                this.xeroDeductionLines = data.deductionLines || '';
                this.xeroSuperLines = data.superLines || '';
                this.xeroReimbursementLines = data.reimbursementLines || '';
                this.xeroLeaveLines = data.leaveLines || '';
                this.xeroLeaveBalances = data.leaveBalances || '';
            }
            
            // =============================================
            // OPENING BALANCES
            // =============================================
            console.log('📊 ========== OPENING BALANCES ==========');
            this.xeroOpeningBalanceDate = data.openingBalanceDate || '';
            this.xeroOpeningTax = data.openingTax || '';
            this.xeroOpeningEarningsLines = data.openingEarningsLines || '';
            this.xeroOpeningDeductionLines = data.openingDeductionLines || '';
            this.xeroOpeningSuperLines = data.openingSuperLines || '';
            this.xeroOpeningReimbursementLines = data.openingReimbursementLines || '';
            this.xeroOpeningLeaveLines = data.openingLeaveLines || '';
            
            console.log('📊 Opening Balance Date:', this.xeroOpeningBalanceDate);
            console.log('📊 Opening Tax:', this.xeroOpeningTax);
            console.log('📊 Opening Earnings Lines:', this.xeroOpeningEarningsLines);
            console.log('📊 Opening Deduction Lines:', this.xeroOpeningDeductionLines);
            console.log('📊 Opening Super Lines:', this.xeroOpeningSuperLines);
            console.log('📊 Opening Reimbursement Lines:', this.xeroOpeningReimbursementLines);
            console.log('📊 Opening Leave Lines:', this.xeroOpeningLeaveLines);
            
            // =============================================
            // SET FLAGS
            // =============================================
            console.log('🚩 ========== SETTING FLAGS ==========');
            this.createStaffForXeroOnly = data.createStaffForXeroOnly || false;
            this.createStaffForXeroAll = data.createStaffForXeroAll || false;
            
            console.log('🚩 createStaffForXeroOnly:', this.createStaffForXeroOnly);
            console.log('🚩 createStaffForXeroAll:', this.createStaffForXeroAll);
            
            // =============================================
            // OPEN THE CREATE FORM
            // =============================================
            console.log('📂 Opening create form with step: createstep1');
            this.handleCreateNewStaff('createstep1');
            
            console.log('✅ ========== XERO DATA POPULATION COMPLETE ==========');
            console.log('✅ Summary of populated data:');
            console.log('  - Name:', this.name, this.lastname1);
            console.log('  - Email:', this.emailId);
            console.log('  - Xero ID:', this.staffXeroId);
            console.log('  - Date of Birth:', this.xeroDateOfBirth);
            console.log('  - Address:', this.street, this.city, this.province, this.postalcode, this.country);
            console.log('  - Job Title:', this.xeroJobTitle);
            console.log('  - Employment Type:', this.xeroEmploymentType);
            console.log('  - TFN:', this.xeroTfn);
            console.log('  - Bank Account:', this.xeroBankAccountName);
            console.log('  - Super Fund ID:', this.xeroSuperFundId);
            
            return; // ✅ Exit early since data was provided
        }
        
        // =============================================
        // FALLBACK: Use @api properties (original logic)
        // =============================================
        console.log('🔄 No data parameter provided, using @api properties');
        console.log('Received xero-staff-first-name:', this.xeroStaffFirstName);
        console.log('Received xero-staff-last-name:', this.xeroStaffLastName);
        console.log('Received xero-staff-email:', this.xeroStaffEmail);
        console.log('Received xero-id:', this.xeroId);
        console.log('Received xero-date-of-birth:', this.xeroDateOfBirth);
        console.log('Received xero-address-line1:', this.xeroAddressLine1);
        console.log('Received xero-city:', this.xeroCity);
        console.log('Received xero-region:', this.xeroRegion);
        
        // Populate basic fields
        this.name = this.xeroStaffFirstName || '';
        this.lastname1 = this.xeroStaffLastName || '';
        this.emailId = this.xeroStaffEmail || '';
        this.staffXeroId = this.xeroId || '';
        
        // Populate personal info
        this.xeroDateOfBirth = this.xeroDateOfBirth || '';
        this.xeroGender = this.xeroGender || '';
        this.xeroMobile = this.xeroMobile || '';
        this.xeroPhone = this.xeroPhone || '';
        this.xeroTitle = this.xeroTitle || '';
        this.xeroMiddleNames = this.xeroMiddleNames || '';
        
        // Populate address
        this.street = this.xeroAddressLine1 || '';
        this.city = this.xeroCity || '';
        this.province = this.xeroRegion || '';
        this.postalcode = this.xeroPostalCode || '';
        this.country = this.xeroCountry || 'AU';
        
        // Populate employment details
        this.xeroJobTitle = this.xeroJobTitle || '';
        this.xeroEmploymentType = this.xeroEmploymentType || '';
        this.xeroIncomeType = this.xeroIncomeType || '';
        this.xeroEmploymentBasis = this.xeroEmploymentBasis || '';
        this.xeroStartDate = this.xeroStartDate || '';
        this.xeroClassification = this.xeroClassification || '';
        this.xeroOrdinaryEarningsRateId = this.xeroOrdinaryEarningsRateId || '';
        this.xeroPayrollCalendarId = this.xeroPayrollCalendarId || '';
        this.xeroIsSTP2Qualified = this.xeroIsSTP2Qualified || false;
        this.xeroIsAuthorisedToApproveLeave = this.xeroIsAuthorisedToApproveLeave || false;
        this.xeroIsAuthorisedToApproveTimesheets = this.xeroIsAuthorisedToApproveTimesheets || false;
        
        // Populate tax details
        this.xeroTfn = this.xeroTfn || '';
        this.xeroResidencyStatus = this.xeroResidencyStatus || '';
        this.xeroTaxScaleType = this.xeroTaxScaleType || '';
        this.xeroTaxOffset = this.xeroTaxOffset || '';
        this.xeroTaxFreeThresholdClaimed = this.xeroTaxFreeThresholdClaimed || false;
        this.xeroAustralianResidentForTaxPurposes = this.xeroAustralianResidentForTaxPurposes || false;
        this.xeroHasHELPDebt = this.xeroHasHELPDebt || false;
        this.xeroHasSFSSDebt = this.xeroHasSFSSDebt || false;
        this.xeroHasTradeSupportLoanDebt = this.xeroHasTradeSupportLoanDebt || false;
        this.xeroHasLoanOrStudentDebt = this.xeroHasLoanOrStudentDebt || false;
        this.xeroEligibleToReceiveLeaveLoading = this.xeroEligibleToReceiveLeaveLoading || false;
        this.xeroIncludeLeaveLoadingInSGC = this.xeroIncludeLeaveLoadingInSGC || false;
        this.xeroIncludeLeaveLoadingInQualifyingEarnings = this.xeroIncludeLeaveLoadingInQualifyingEarnings || false;
        this.xeroTfnExemptionType = this.xeroTfnExemptionType || '';
        
        // Populate bank details
        this.xeroBankAccountName = this.xeroBankAccountName || '';
        this.xeroBankBsb = this.xeroBankBsb || '';
        this.xeroBankAccountNumber = this.xeroBankAccountNumber || '';
        this.xeroBankStatementText = this.xeroBankStatementText || '';
        this.xeroBankRemainder = this.xeroBankRemainder || false;
        this.xeroBankAmount = this.xeroBankAmount || 0;
        
        // Populate superannuation
        this.xeroSuperFundId = this.xeroSuperFundId || '';
        this.xeroSuperMemberNumber = this.xeroSuperMemberNumber || '';
        this.xeroSuperMembershipId = this.xeroSuperMembershipId || '';
        
        // Parse earnings lines
        try {
            if (this.xeroEarningsLines && typeof this.xeroEarningsLines === 'string') {
                this.xeroEarningsLines = JSON.parse(this.xeroEarningsLines);
            }
            if (this.xeroDeductionLines && typeof this.xeroDeductionLines === 'string') {
                this.xeroDeductionLines = JSON.parse(this.xeroDeductionLines);
            }
            if (this.xeroSuperLines && typeof this.xeroSuperLines === 'string') {
                this.xeroSuperLines = JSON.parse(this.xeroSuperLines);
            }
            if (this.xeroReimbursementLines && typeof this.xeroReimbursementLines === 'string') {
                this.xeroReimbursementLines = JSON.parse(this.xeroReimbursementLines);
            }
            if (this.xeroLeaveLines && typeof this.xeroLeaveLines === 'string') {
                this.xeroLeaveLines = JSON.parse(this.xeroLeaveLines);
            }
            if (this.xeroLeaveBalances && typeof this.xeroLeaveBalances === 'string') {
                this.xeroLeaveBalances = JSON.parse(this.xeroLeaveBalances);
            }
        } catch (e) {
            console.warn('Could not parse some Xero data as JSON:', e);
        }
        
        // Opening balances
        this.xeroOpeningBalanceDate = this.xeroOpeningBalanceDate || '';
        this.xeroOpeningTax = this.xeroOpeningTax || '';
        this.xeroOpeningEarningsLines = this.xeroOpeningEarningsLines || '';
        this.xeroOpeningDeductionLines = this.xeroOpeningDeductionLines || '';
        this.xeroOpeningSuperLines = this.xeroOpeningSuperLines || '';
        this.xeroOpeningReimbursementLines = this.xeroOpeningReimbursementLines || '';
        this.xeroOpeningLeaveLines = this.xeroOpeningLeaveLines || '';
        
        // Set flags
        if (this.createStaffForXeroOnly) {
            this.xeroStaff = true;
            this.createStaffForXeroOnly = true;
        }
        if (this.createStaffForXeroAll) {
            this.allStaff = true;
            this.createStaffForXeroAll = true;
        }
        
        // Open the create/edit form
        this.handleCreateNewStaff('createstep1');
        
        console.log('✅ Xero data populated from @api properties');
    }

    @wire(fetchStaffPaginatedData, {
        searchText: '$searchName',
        facilityId: '$StaffFacility',
        pageSize: '$pageSize',
        pageNumber: '$pageNumber',
        isActive: '$isActive',
        refreshKey: '$refreshKey',
        sortField: '$sortField',
        sortDirection: '$sortDirection'
    })
    wiredStaff(result) {
        this.refreshTable = result;

        if (result.data) {

            this.isShowSpinner = true;

            // 🔥 reset JSON map
            this.satffDataJasonformat = {};

            // ✅ SINGLE LOOP (map + JSON build)
            const finalData = (result.data.records || []).map(rec => {

                const status = rec.Staff_Status__c;

                // 🔥 build JSON map (moved from forEach)
                this.satffDataJasonformat[rec.Id] = {
                    uid: rec.Staff_UID__c || '',
                    street: rec.Address__Street__s,
                    city: rec.Address__City__s,
                    stateCode: rec.Address__StateCode__s,
                    countryCode: rec.Address__CountryCode__s,
                    postalCode: rec.Address__PostalCode__s,
                    childRecords: rec.Child_Staffs__r,

                    preTaxvalue: rec.Pre_Tax_Calculator__c,
                    pretaxone: rec.Pre_Tax_One_Value__c,
                    pretaxtwo: rec.Pre_Tax_Two_Value__c,
                    pretaxThree: rec.Pre_Tax_Three_Value__c,
                    pretaxFour: rec.Pre_Tax_Four_Value__c,
                    pretaxFive: rec.Pre_Tax_Five_Value__c,

                    postTax: rec.Post_Tax__c,
                    primaryVal: rec.Make_Primary_as_Approver__c,
                    secondaryVal: rec.Make_Secondary_as_Approver__c,

                    voluntaryContribution: rec.Voluntary_Contribution__c,
                    ContributionCurrency: rec.Voluntary_Contribution_Fixed__c,
                    ContributionPercent: rec.Voluntary_Contribution_Percent__c,
                    ContributionNone: rec.Voluntary_Contribution_None__c,

                    status: rec.Status__c,
                    Nickname: rec.Display_Nickname__c
                };

                // 🔥 return UI record (existing logic unchanged)
                return {
                    ...rec,

                    activeRoles: rec.StaffRoles__r
                        ? rec.StaffRoles__r.map(r => r.RoleName__c)
                        : [],

                    activeRolesDisplay:
                        rec.StaffRoles__r && rec.StaffRoles__r.length > 0
                            ? rec.StaffRoles__r.map(r => r.RoleName__c).join(', ')
                            : '',

                    activeFaciltyDisplay:
                        rec.Staff_Facilities__r && rec.Staff_Facilities__r.length > 0
                            ? rec.Staff_Facilities__r
                                .map(f => f.Facility__r?.Name)
                                .filter(Boolean)
                                .join(', ')
                            : '',

                    statusClass:
                        status === 'Active'
                            ? 'status-pill staff-active'
                            : status === 'Inactive'
                                ? 'status-pill staff-inactive'
                                : 'status-pill',

    initials: this.getInitials(rec.DisplayNicknamec || rec.Name || rec.NameToDisplayc),
    avatarColor: this.getAvatarClass(rec.DisplayNicknamec || rec.Name || rec.NameToDisplayc)
                };
            });

            console.log('RESULT--> ' + JSON.stringify(finalData));

            // ✅ Assign
            this.records = finalData;
            this.recordsToDisplay = finalData;

            this.totalRecords = result.data.totalRecords;
            this.totalPages = Math.ceil(this.totalRecords / this.pageSize);

            this.noRecordsFlag = this.totalRecords === 0;
            this.visible = this.totalRecords > 9;
            if (this._restoreFromUrlHash()) {
                console.log('Restored staff view from URL hash');
            } else {
                const storedStaffId = localStorage.getItem('adminStaffRecordId');

                if (storedStaffId && this.satffDataJasonformat[storedStaffId]) {
                    console.log('Loading staff data for storedStaffId:', storedStaffId);
                    this.loadStaffData(storedStaffId);
                } else {
                    console.log('No stored staff ID or data found in satffDataJasonformat');
                }
            }

            setTimeout(() => {
                this.isShowSpinner = false;
            }, 500);

        } else if (result.error) {

            this.isShowSpinner = false;
            console.error(result.error);
        }
    }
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

    const result = roles
        .map(role => role.displaylabel)
        .join(', ');

    console.log('displayText ==> ', result);

    return result;
}
//manendra fr customcombobox
    get displayFaciltyDropDowntext() {
           console.log('--- displayFacilityDropDownText invoked ---');
      const selectedValues = this.selctedMultipleFcailityValues;

            if (!selectedValues || selectedValues.length === 0) {
                return 'Select Facilities';
            }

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


    @track roleoptionsforFacility = [];
  fetchMultiFaciltyOptions(){
      getFacilityData().then(facResponse => {
           
          this.selctedMultipleFcailityValues = this.selctedMultipleFcailityValues || [];         
            //this.selectedRoleValues = result.slice(); 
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
     })
}

fetchRoleOptions() {
    getRoleOptionsByFacility({ facilityIdList: this.selctedMultipleFcailityValues })
        .then(result => {
            console.log('Role options received:', JSON.stringify(result));
            // this.selectedRoleValues = this.selectedRoleValues || [];         
            this.selectedRoleValues = [...this.selectedRoleValues];     

            //this.selectedRoleValues = result.slice(); 
            // Build enhanced option objects (with toggle + badge)
            this.roleoptionsforFacility = result.map((role, index) => {
                // const isActive = this.selectedRoleValues.includes(role);
                    // const isActive = this.selectedRoleValues?.includes(
                    //     role.Role_Name__c + '-' + role.Facility__r.Name
                    // );

                const key = role.Role_Name__c + '-' + role.Facility__r.Name;

                const isActive = (this.selectedRoleValues || []).some(
                    r => r.displaylabel === key
                );                    
                //const isActive = true;
                return {
                    id: index.toString(),
                    label: role.Role_Name__c,
                    value: role.Role_Name__c,
                    facilityValue:role.Facility__c,
                    facilityName:role.Facility__r.Name,
                    displaylabel:role.Role_Name__c+'-'+role.Facility__r.Name,
                    checked: isActive,
                    isActive: isActive, //  Added to match new structure
                    statusText: isActive ? 'Active' : 'Inactive',     
                    badgeClass: this.getBadgeClass(isActive), // Updated to use method
                    buttonClassRoles: this.getOptionButtonClassRoles(isActive), // Updated to use method
                    isDisabled: !isActive, // Updated logic to match new structure,
                    typeOfService:role.Facility__r.Type_of_Service__c,
                    isPrimary: false,
                };
            });

            console.log('roleoptionsforFacility (enhanced):', JSON.stringify(this.roleoptionsforFacility));
        })
        .catch(error => {
            console.error('Error fetching role options:', error);
        });
}

// -----------------------------------------
// Handle button click (label select)
// -----------------------------------------
handleSelectOption(e) {
    const optionId = e.target.dataset.optionId;
    const option = this.roleoptionsforFacility.find(opt => opt.id === optionId);
    
    if (option && option.isActive) {
        // Update the selected option state
        this.selectedOption = option;
        
        // Update all options to reflect selection state
        this.roleoptionsforFacility = this.roleoptionsforFacility.map(opt => ({
            ...opt,
            buttonClass: this.getOptionButtonClass(opt.isActive, opt.id === optionId)
        }));

        // Dispatch selection change event
        this.dispatchEvent(new CustomEvent('selectionchange', {
            detail: { selectedOption: option }
        }));
        
        this.updateSelectedRoles();
    }
}

// -----------------------------------------
// Handle toggle active/inactive
// -----------------------------------------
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
                isPrimary: isChecked ? option.isPrimary : false, // ✅ NEW
                buttonClass: this.getOptionButtonClass(isChecked),
                badgeClass: this.getBadgeClass(isChecked),
                statusText: isChecked ? "Active" : "Inactive",
                isDisabled: !isChecked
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
// -----------------------------------------
// Utility methods
// -----------------------------------------
getOptionButtonClass(isActive, isSelected = false) {
    if (isSelected) {
        return 'option-button option-button-selected';
    }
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
        ? 'badge-active status-badge1 status-badge-active1' 
        : 'badge-inactive status-badge1 status-badge-inactive1';
}

getToggleTrackClass(option) {
    return option.checked ? 'custom-toggle-track active' : 'custom-toggle-track';
}

updateSelectedRoles() {
    // Preserve original objects
     this.selectedRoleValues = this.roleoptionsforFacility
        .filter(option => option.checked);
 
 this.selectedRoleEmploymentValues = this.roleoptionsforFacility
        .filter(option => option.checked);
    // Preserve original objects here as wel
console.log( 'Role Object =>', JSON.stringify(this.selectedRoleEmploymentValues[0], null, 2));
    // Reset selection if nothing active
    if (this.selectedRoleValues.length === 0) {
        this.selectedEmploymentRole = '';
    }

    console.log(
        '🔄 Active Role Objects:',
        JSON.stringify(this.selectedRoleValues)
    );

    this.updateEmploymentRoles();
}





    renderedCallback() {
        this._syncRecordRoute();        
        if (!this.resizeObserver) {
            const container = this.template.querySelector('.page-container');
            if (container) {
                this.resizeObserver = new ResizeObserver(() => {
                    this.handleResize();
                });
                this.resizeObserver.observe(container);
            }
        }
    }

    handleRecordsPerPage(event) {
        const selectedValue = event.target.value;
        if (selectedValue === 'Auto') {
            this.isPageSizeManuallySet = false;
            this.setPageSizeByZoomAndScreen();
        } else {
            this.isPageSizeManuallySet = true;
            this.recordsPerPage = parseInt(selectedValue, 10);
            this.pageSize = this.recordsPerPage;
        }
        this.pageNumber = 1; // Reset to page 1
        this.refreshKey++; // force wire refresh
    }

    handlePageSizeChange(event) {
        this.handleRecordsPerPage(event);
    }

    setPageSizeByZoomAndScreen() {
        if (this.isPageSizeManuallySet) {
            return;
        }

        const container = this.template.querySelector('.page-container');
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const containerHeight = rect.height || container.offsetHeight || 600;
        const width = rect.width || container.offsetWidth || window.innerWidth;

        // Measure heights dynamically with sensible fallbacks
        let headerHeight = 60;
        let paginationHeight = 60;

        const headerEl = this.template.querySelector('.header');
        if (headerEl) {
            headerHeight = headerEl.getBoundingClientRect().height || headerEl.offsetHeight || 60;
        }
        const paginationEl = this.template.querySelector('.pagination-container');
        if (paginationEl) {
            paginationHeight = paginationEl.getBoundingClientRect().height || paginationEl.offsetHeight || 60;
        }

        // Available vertical height inside the component container
        const availableHeight = containerHeight - headerHeight - paginationHeight - 20;

        let rowHeight = 45; // default row height for list view
        if (this.cardFlag) {
            rowHeight = 175; // card height
        }

        let rows = Math.floor(availableHeight / rowHeight);
        if (rows < 1) {
            rows = 1;
        }

        let columns = 1;
        if (this.cardFlag) {
            if (width < 768) {
                columns = 1;
            } else if (width < 1024) {
                columns = 2;
            } else {
                columns = 4;
            }
        }

        const oldSize = this.pageSize;
        this.recordsPerPage = rows * columns;
        this.pageSize = this.recordsPerPage;

        if (this.pageSize !== oldSize) {
            this.pageNumber = 1;
            this.refreshKey++; // force wire refresh
        }
        this.visible = this.totalRecords > 9;
    }

    handleResize() {
        const oldSize = this.pageSize;
        this.setPageSizeByZoomAndScreen();

        if (this.pageSize !== oldSize) {
            this.pageNumber = 1;
            this.refreshKey++; // force wire refresh
        }
    }
    handleStaffIdChange(event) {
        this.recordId = event.detail.staffId;        
        console.log('Child received staffId:', this.recordId);
    }

   


    triggerFileInput() {
        this.template.querySelector('input[type="file"]').click();
    }

    handleEvent = event => {
        const refreshRecordEvent = event.data.payload;
        if (refreshRecordEvent.RecordId__c === this.recordId) {
            this.recordId = '';
            return refreshApex(this.refreshTable);
        }
    }

    disconnectedCallback() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
        }
        unsubscribe(this.subscription, () => {
            console.log('Successfully unsubscribed');
        });
        window.removeEventListener('click', this._handleOutsideClick);
        window.removeEventListener('resize', this._handleResize);
        window.removeEventListener('keydown', this._handleKeyShortcut);
    }

    @track filteredUserTypeValues = [];

    loadUserTypeValuesForSingleUser() {
        console.log('=== START: loadUserTypeValuesForSingleUser ===');
        console.log('Loading user type values for single user creation');
        
        this.isLoading = true;
        
        getUserTypeValuesBasedOnUser()
        .then(result => {
            console.log('=== APEX CALL SUCCESS ===');
            console.log('Result received:', result);
            
            // Store in filteredUserTypeValues for the combobox
            this.filteredUserTypeValues = (result || []).map(item => ({ 
                label: item, 
                value: item 
            }));
            
            console.log('filteredUserTypeValues set to:', this.filteredUserTypeValues);
            console.log('filteredUserTypeValues length: ' + this.filteredUserTypeValues.length);
            
            this.isLoading = false;
            console.log('=== END: loadUserTypeValuesForSingleUser (SUCCESS) ===');
        })
        .catch(error => {
            console.error('Error loading user type values:', error);
            this.filteredUserTypeValues = [];
            this.isLoading = false;
            console.log('=== END: loadUserTypeValuesForSingleUser (FAILED) ===');
        });
    }

    /**
     * Get module access options based on user type
     * @param {string} userType - The selected user type
     * @returns {Array} Array of objects with label and value properties
     */
    getModuleAccessOptions(userType) {
        console.log('📋 Getting module access options for user type:', userType);
        
        if (!userType) {
            console.log('⚠️ User type is empty, returning empty array');
            return [];
        }
        
        const modules = moduleMap[userType] || [];
        console.log('📋 Found modules for user type:', modules);
        
        // The modules are already in { label, value } format
        const options = modules;
        
        console.log('📋 Generated options:', options);
        return options;
    }

    handleUserTypeChange(event){
        const selectedUserType = event.target.value;
        console.log('🔄 Modal User Type changed:', selectedUserType);
        
        this.selectedUserType = selectedUserType;
        
        // Get module access options for the selected user type
        this.moduleAccessOptions = this.getModuleAccessOptions(selectedUserType);
        this.selectedModuleAccess = []; // Reset selection
        
        console.log('📋 Updated module access options:', this.moduleAccessOptions);
    }

    /**
     * Handle module access selection change in the modal using custom multi-combobox
     * @param {Event} event - The change event from custom combobox
     */
    handleModalModuleAccessChange(event) {
        // Get selected values from event.detail (custom event) or fallback

          if (!Array.isArray(event.detail.value)) {
            console.log('Ignored search event:', event.detail);
            return;
        }
        let selectedModules = [];
        if (event.detail) {
            selectedModules = event.detail.value || [];
        } else if (event.target) {
            selectedModules = event.target.value || [];
        }
        
        console.log('🔄 Modal Module Access changed:', selectedModules);
        
        // Ensure it's an array
        const modulesArray = Array.isArray(selectedModules) ? selectedModules : 
                            (selectedModules ? [selectedModules] : []);
        
        this.selectedModuleAccess = modulesArray;
        
        console.log('✅ Updated modal module access:', this.selectedModuleAccess);
    }

    filterState = 'All';
    @track filteredRecords = [];
   
      nextPage() {
            this.pageNumber++;
        }

        previousPage() {
            this.pageNumber--;
        }

        firstPage() {
            this.pageNumber = 1;
        }

        lastPage() {
            this.pageNumber = this.totalPages;
        }

        get bDisableFirst() {
            return this.pageNumber <= 1;
        }

        get bDisableLast() {
            return this.pageNumber >= this.totalPages;
        }

    get showSupportCoordinatorSteps() {

        console.log('==============================');
        console.log('supportCoordinationFlag :', this.SupportCoordinationflag);
        console.log('staffEditFlag           :', this.staffEditFlag);

        const result =
            this.SupportCoordinationflag &&
            this.staffEditFlag;

        console.log('showSupportCoordinatorSteps :', result);
        console.log('==============================');

        return result;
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

    
   
    @track adminFlag = true;
    async handleCreateNewStaff(step) {
        // this.createCurrentStep = step || 'createstep1';
        // const stepVal = (typeof step === 'string') ? step : 'createstep1';
        this.languageSearchTerm='';
        let stepVal = (typeof step === 'string') ? step : 'createstep1';
        if (stepVal && !stepVal.startsWith('create')) {
            stepVal = 'create' + stepVal;
        }        
        this.createCurrentStep = stepVal;
    console.log('Checking staff limit...');

    try {
        const limitReached = await isStaffLimitReached();
        console.log('Limit reached:', limitReached);

        // 🔴 STOP if limit reached
        if (limitReached) {
            console.log('Limit reached:', limitReached);
            this.showUpgradeModal = true;
            console.log('Limit showUpgradeModal:', this.showUpgradeModal );
            return;
        }

        // ✅ CONTINUE NORMAL FLOW (NO ELSE)
        this.StaffFacility = localStorage.getItem("defaultFacilityId") || "";
        console.log('Staff Facility ===>', this.StaffFacility);

        this.fieldErrorMap = {};
        this.recordId ='';
        this.street ='';
        this.city ='';
        this.country ='';
        this.province ='';
        this.postalcode ='';
        this.preTaxForSubmit=0;
        this.postTaxLabelvalue=0;
        // this.createCurrentStep = step || 'createstep1';
        this.createCurrentStep = stepVal;
        if(this.SupportCoordinationflag === false){
            this.staffEditFlag=true;
        } else {
            this.supportCoordintorflag = true;
        }
        this.blurflag=true;
        this.heading=false; 
        this.AddDocButtonDisable= true;
        this.primaryApproverValue=false;
        this.secondaryApproverValue=false;
        this.submitButtonlabel='Save';
        this.confirmEmailError='';
        this.primaryEmailError=false;
        this.secondaryEmailError=false;
        this.errorMessage = '';
        this.saveButtonDisable = false;
        this.fileName='';
        this.cardFlag = true;
        this.listFlag = false;
        this.adminFlag =true;
        this.visible = false;

        this.pretaxOne = 0;
        this.pretaxtwo = 0;
        this.pretaxThree = 0;
        this.pretaxFour = 0;
        this.pretaxFive = 0;

        this.categoryType='';
        this.jobType='';
        this.classificationLevel='';
        this.classificationPayType='';
        this.createdShiftRole='';
        this.genralHourlyRate=0;
        this.sturdayHourlyRate=0;
        this.sundayhourlyRate=0;
        this.publicHolidayRate=0;
        this.afterNoonShiftRate=0;
        this.nightShiftRate=0;
        this.standardWeeklyRate=0;

        this.setHoursAccess =false;
        this.allowanceMethod = 'Fixed';
        this.oneBreakAllowance = 0;
        this.twoBreakAllowance = 0;
        this.sleepoverAllowance=0;
        this.isSchadsAwards=false;
        this.isNursingAwards=false;
        this.isChildCareAwards=false;
        this.superannuationValue = 'Exclude Superannuation';
        this.applyAllowanceLogic();

        this.paidBreak=true;

        this.ictUserType = (this.typeOfUser === 'ICT User');

        this.geoLocationStatus=true;
        this.toggleValueShiftNotication=true;

        this.Nationality = '';
        this.filteredOptions = this.allNationalities.map(n => ({ label: n, value: n }));
        this.noResults = false;

        this.selectedLangs = [];
        this.Languages = this.LANGUAGE_OPTIONS.map(lang => ({
            id: lang,
            label: lang,
            checked: false,
            buttonClass: 'option-button',
            badgeClass: 'status-badge inactive',
            statusText: 'Inactive'
        }));

        this.selectedRole = '';
        this.selectedEmploymentRole='';
        this.selectedRoleValues = [];
        this.roleoptionsforFacility = [];
        this.selctedMultipleFcailityValues=[];
        this.selectedDropDownFacilityValue='';
        this.selectedEmploymentRoleDisplayVlaue='';
        this.toggleValue=true;
        this.fetchRoleOptions();
        this.fetchMultiFaciltyOptions();
        this.loadUserTypeValuesForSingleUser();

        if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
            this.emailId = this.xeroStaffEmail || '';
        } else {
            this.emailId = '';
        }

    } catch (error) {
        console.error('Error calling Apex:', error);

        this.showToast(
            'Error',
            'Something went wrong while checking limit.',
            'error'
        );

        if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
            this.dispatchEvent(new CustomEvent('backtoxero', {
                bubbles: true,
                composed: true
            }));
        }
    }
}
    

    get isDesktop() {        
        return FORM_FACTOR === 'Large';
    }

    get isMobile() {
        return FORM_FACTOR === 'Small';
    }

    get animationclass() {
        return this.template ? 'right-align' : 'right-align-reverse';
    }

     _editstaffflag = false;
    @track showDescription2 = false;
    @track showDescription3 = false;
    @track showDescription4 = false;
    @track showDescription5 = false;
    @track delete2 = false;
    @track delete3 = false;
    @track delete4 = false;
    @track delete5 = false;
     allowanceMethodOptions = [
        { label: 'Use Pay Guide Rate', value: 'Fixed' },
        { label: 'Use Percentage Rule', value: 'Percentage' }
    ];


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
        } else if (index === "3") {
            this.showDescription3 = false;
            this.delete2 = true;
            this.pretaxThree = 0;
        } else if (index === "4") {
            this.showDescription4 = false;
            this.delete3 = true;
            this.pretaxFour = 0;
        } else if (index === "5") {
            this.showDescription5 = false;
            this.delete4 = true;
            this.pretaxFive = 0;            
        }
        this.handlePreTaxChange({ target: { name: '' } });
    }

    handleEditStaff(event) {
        // this.fetchStaff();
        let facId = event.currentTarget.dataset.id;
         console.log('Staff Id', facId);
        this.loadStaffData(facId);
    }

    loadStaffData(facId) {
        console.log('loadStaffData  calling');
        this.recordId = facId;
        console.log('Staff Id in loadStaffData', this.recordId);
        this.editstaffflag = true;
        this.adminFlag =false;
        this.listFlag = false;
        this.cardFlag =false;
        this.totalRecords = 0;
        this.parentStaffId=facId;
        this.staffEditFlag=false;
        this.submitButtonlabel='Update';
        this.heading=true; 
        this.AddDocButtonDisable= false;
        this.confirmEmailError='';
        this.primaryEmailError=false;
        this.secondaryEmailError=false;
        this.errorMessage = '';
        this.saveButtonDisable = false;
        this.fileName='';
        this.addingPreTax();
      
        console.log('Staff Id'+facId);
        if (!this.satffDataJasonformat || !this.satffDataJasonformat[facId]) {
            console.error('Staff data not found for:', facId);
            return;
        }
        this.street = this.satffDataJasonformat[facId]["street"];
        this.city = this.satffDataJasonformat[facId]["city"];
        this.country = this.satffDataJasonformat[facId]["countryCode"];
        this.province = this.satffDataJasonformat[facId]["stateCode"];
        this.postalcode = this.satffDataJasonformat[facId]["postalCode"];
        this.pretaxOne=this.satffDataJasonformat[facId]["pretaxone"];
        this.pretaxtwo=this.satffDataJasonformat[facId]["pretaxtwo"];
        this.pretaxThree=this.satffDataJasonformat[facId]["pretaxThree"];
        this.pretaxFour=this.satffDataJasonformat[facId]["pretaxFour"];
        this.pretaxFive=this.satffDataJasonformat[facId]["pretaxFive"];
        this.primaryApproverValue=this.satffDataJasonformat[facId]["primaryVal"];
        this.secondaryApproverValue=this.satffDataJasonformat[facId]["secondaryVal"];

        /* this.status = this.satffDataJasonformat[facId]["status"]; */
        let voluntaryContribution =this.satffDataJasonformat[facId]["voluntaryContribution"];
        this.voluntaryContributionCureencyVal=this.satffDataJasonformat[facId]["ContributionCurrency"];
        this.voluntaryContributionPercentVal=this.satffDataJasonformat[facId]["ContributionPercent"];
        if(voluntaryContribution =='Fixed'){
            this.VoluntaryContributionCurrency=true;
            this.VoluntaryContributionPercent=false;
            this.VoluntaryContributionNone = false;
            
        } else if(voluntaryContribution =='Percentage'){
            this.VoluntaryContributionPercent=true;
            this.VoluntaryContributionCurrency=false;
            this.VoluntaryContributionNone = false;
            
        } 
        console.log('contribution in fixed'+ this.voluntaryContributionCureencyVal);
        console.log('contribution in %'+ this.voluntaryContributionPercentVal);
        this.preTaxForSubmit=this.satffDataJasonformat[facId]["preTaxvalue"];
        if(this.satffDataJasonformat[facId]["preTaxvalue"]){
        this.totalPretaxvalue ='Pre Tax Deduction - Total '+ this.satffDataJasonformat[facId]["preTaxvalue"];
        }else{
            this.totalPretaxvalue ='Pre Tax Deduction - Total '+ 0;  
        }
        if(this.satffDataJasonformat[facId]["postTax"]){
        this.postTaxlabel='Post Tax Deduction - Total '+ this.satffDataJasonformat[facId]["postTax"];
        }else{
            this.postTaxlabel='Post Tax Deduction - Total '+ 0;  
        }
        console.log('pagename'+this.pageName);
        // this.addingPreTax();      

        localStorage.setItem('adminStaffRecordId', this.recordId);
        console.log('adminStaffRecordId Stored in localStorage:', this.recordId);  
    }

    childevent(event){
        localStorage.removeItem('adminStaffRecordId');
        this.editstaffflag = false;
        this.adminFlag =true;
        this.cardFlag =true;
        this.listFlag = false;
        this.visible = true;
        // Optional force refresh trigger
        this.selectedName = this.selectedName + '';
        this.notifyModuleRoot();
        console.log('this.selectedName >>', this.selectedName);
        console.log('this.firstname >>', this.firstname);
        console.log('this.lastname >>', this.lastname);
        this.isMultiStaffUpload = false;
      //  refreshApex(this.refreshTable);    
         this.refreshKey++; 
    }   

    handlePreTaxChange(event){        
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
        { label: 'Occupational Health Nurse - level 3', value: 'Occupational Health Nurse - level 3' },//Chef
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
    handleRoleinEmploymentChange(event) {
        // Combobox returns a single value (string)
        //this.selectedRole = event.detail.value;
       this.selectedRole = event.detail.value; 

        console.log('🔄 [handleRoleinEmploymentChange] Fired');
        console.log('📥 Selected Value:', this.selectedRole);

        if (this.selectedRole) {
            console.log('✅ A role is selected:', this.selectedRole);
        } else {
            console.log('⚠️ No role selected');
        }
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

    /* handleSubmit(event){
        console.log('in submit');
        event.preventDefault();// stop the form from submitting
            
    // Validate selected role
        console.log('CheckNationality',this.Nationality);
        console.log('hourlyrate',this.genralHourlyRate);
        console.log('manendra check',JSON.stringify(this.selectedRoleValues));
        console.log('manendracheck2', this.selectedEmploymentRole);
        const fields = event.detail.fields;
        console.log('manendra check',JSON.stringify(this.selectedRoleValues));
   
    if(this.selctedMultipleFcailityValues.length==0){
            this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                //message: 'Please choose at least one facility to save your changes.',
                 message: 'Please select at least one Facility.',
                variant: 'error',
            })
        );
        return;  
    }
    if (!this.ictUserType){
        // console.log('  this.selectedRoleValues  in submit : ',JSON.stringify(this.selectedRoleValues));
        //console.log('  this.selectedRoleValues length in submit : ',this.selectedRoleValues.length);
        if(!this.selectedRoleValues || this.selectedRoleValues.length === 0){
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select at least one Role.',
                    variant: 'error',
                })
            );
            return;  
        }
    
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

    if(!this.ictUserType){
        if (this.genralHourlyRate === null || this.genralHourlyRate === undefined || Number.isNaN(this.genralHourlyRate)) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Hourly Rate is required in Employment section.',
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

    if (!fields.Contact_Number__c) {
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

          // alert(JSON.stringify(fields));
            fields.Address__Street__s = this.street;
            fields.Address__City__s =  this.city;
            fields.Address__StateCode__s = this.province;
            fields.Address__CountryCode__s = 'AU';
            fields.Address__PostalCode__s = this.postalcode;
             fields.SelectedRole__c = this.selectedEmploymentRole+'-'+this.selectedDropDownFacilityValue;
            fields.Nationality__c = this.Nationality;
            fields.Languages__c = this.selectedLangs.length > 0 ? this.selectedLangs.join(';') : null;
           // fields.Role__c=this.createdShiftRole;Manendra
            fields.Facility__c=this.selctedMultipleFcailityValues[0];
            fields.Superannuation_Inc_or_Exc__c=this.superannuationValue;
             fields.Paid_Break__c=this.paidBreak;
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
            fields.Enable_Geolocation__c=this.geoLocationStatus;
           // fields.Pre_Tax_Calculator__c = this.preTaxForSubmit;
           if(this.voluntaryContributionCureencyVal==undefined){
            this.voluntaryContributionCureencyVal=0;
           }
           if(this.voluntaryContributionPercentVal==undefined){
            this.voluntaryContributionPercentVal=0;
           }
           fields.Voluntary_Contribution_Fixed__c=this.voluntaryContributionCureencyVal;
           fields.Voluntary_Contribution_Percent__c= this.voluntaryContributionPercentVal;
           fields.Type_of_User__c=this.typeOfUser;
           if(this.createStaffForXeroOnly || this.createStaffForXeroAll){
                
                console.log('this.name : ', this.name);
                fields.Name = this.name;
                fields.Last_Name__c= this.lastname1;
                fields.Email_Address__c= this.emailId;
                fields.Xero_Employee_ID__c = this.xeroId;
                fields.Wyzed_User_Id__c = this.staffWyzedId;
                console.log('fields name : ', fields.Name);
               
           }
           console.log('fields.Tax_free_threshold__c : ',fields.Tax_free_threshold__c);
            if (!fields.Tax_free_threshold__c || fields.Tax_free_threshold__c ==undefined) {
                this.showToast('Error', 'Please Enter TFT in Taxation section.', 'error');
                return;
           }
          console.log('After fields>>'+JSON.stringify(fields));
          if(!this.ictUserType) {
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

        if(this.hasSuperFund){
            const superId = fields.Super_ID__c;
            const fundName = fields.Super_Fund_Name__c;

            if(!superId || !fundName){
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'Please enter Super ID and Super Fund Name.',
                        variant: 'error'
                    })
                );
                return;
            }
        }

        // If Leave Loading Rate is blank, inherit from Organisation
        if (
            fields.Leave_Loading_Rate__c === null ||
            fields.Leave_Loading_Rate__c === undefined ||
            fields.Leave_Loading_Rate__c === ''
        ) {
            if (this.jobType === 'Full-time') {
                fields.Leave_Loading_Rate__c = this.permanentLeaveLoadingRate;
            } else if (this.jobType === 'Part-time') {
                fields.Leave_Loading_Rate__c = this.temporaryLeaveLoadingRate;
            }
        }

        this.template.querySelector('lightning-record-edit-form').submit(fields);  
} */

handleSubmit(event){
    console.log('in submit');
    event.preventDefault();

    // Validate selected role
    console.log('CheckNationality', this.Nationality);
    console.log('hourlyrate', this.genralHourlyRate);
    console.log('manendra check', JSON.stringify(this.selectedRoleValues));
    console.log('manendracheck2', this.selectedEmploymentRole);
    const fields = event.detail.fields;

    if (this.selctedMultipleFcailityValues.length == 0) {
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
        if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select at least one Role.',
                    variant: 'error',
                })
            );
            return;
        }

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

    if (!this.ictUserType) {
        if (this.genralHourlyRate === null || this.genralHourlyRate === undefined || Number.isNaN(this.genralHourlyRate)) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Hourly Rate is required in Employment section.',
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

    if (!fields.Contact_Number__c) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error',
                message: 'Contact Number is required.',
                variant: 'error',
            })
        );
        return;
    }

    // ✅ ESA and USI Validation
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

    fields.Address__Street__s = this.street;
    fields.Address__City__s = this.city;
    fields.Address__StateCode__s = this.province;
    fields.Address__CountryCode__s = 'AU';
    fields.Address__PostalCode__s = this.postalcode;
    fields.SelectedRole__c = this.selectedEmploymentRole + '-' + this.selectedDropDownFacilityValue;
    fields.Nationality__c = this.Nationality;
    fields.Languages__c = this.selectedLangs.length > 0 ? this.selectedLangs.join(';') : null;
    fields.Facility__c = this.selctedMultipleFcailityValues[0];
    fields.Superannuation_Inc_or_Exc__c = this.superannuationValue;
    fields.Paid_Break__c = this.paidBreak;
    fields.Enable_Geolocation__c = this.geoLocationStatus;
    fields.Shift_Notifications__c = this.toggleValueShiftNotication;

    if (this.voluntaryContributionCureencyVal == undefined) {
        this.voluntaryContributionCureencyVal = 0;
    }
    if (this.voluntaryContributionPercentVal == undefined) {
        this.voluntaryContributionPercentVal = 0;
    }
    fields.Voluntary_Contribution_Fixed__c = this.voluntaryContributionCureencyVal;
    fields.Voluntary_Contribution_Percent__c = this.voluntaryContributionPercentVal;
    fields.Type_of_User__c = this.typeOfUser;

    if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
        fields.Name = this.name;
        fields.Last_Name__c = this.lastname1;
        fields.Email_Address__c = this.emailId;
        fields.Xero_Employee_ID__c = this.xeroId;
        fields.Wyzed_User_Id__c = this.staffWyzedId;
    }

    if (!fields.Tax_free_threshold__c || fields.Tax_free_threshold__c == undefined) {
        this.showToast('Error', 'Please Enter TFT in Taxation section.', 'error');
        return;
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

    /* if (this.hasSuperFund) {
        const superId = fields.Super_ID__c;
        const fundName = fields.Super_Fund_Name__c;
        if (!superId || !fundName) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please enter Super ID and Super Fund Name.',
                    variant: 'error'
                })
            );
            return;
        }
    } */

    // If Leave Loading Rate is blank, inherit from Organisation
    if (
        fields.Leave_Loading_Rate__c === null ||
        fields.Leave_Loading_Rate__c === undefined ||
        fields.Leave_Loading_Rate__c === ''
    ) {
        if (this.jobType === 'Full-time') {
            fields.Leave_Loading_Rate__c = this.permanentLeaveLoadingRate;
        } else if (this.jobType === 'Part-time') {
            fields.Leave_Loading_Rate__c = this.temporaryLeaveLoadingRate;
        }
    }

    this.template.querySelector('lightning-record-edit-form').submit(fields);
}

    handleSuperFundChange(event) {
        this.hasSuperFund = event.target.checked;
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


      handleSuccess(event) { 
        const toastEvent = new ShowToastEvent({
            title: "Success",
            message: "Changes Saved Successfully",
            variant: "success"
        });
        this.dispatchEvent(toastEvent);
        this.staffEditFlag=false;
        this.supportCoordintorflag=false;
        let staffRecID=event.detail.id;

        this.staffId = staffRecID;

        console.log('Staff saved, Id:', staffRecID);

        // this.saveRoles();
        console.log(' Staff saved, Id:', staffRecID);
        console.log(' Roles to sync:', JSON.stringify(this.selectedRoleValues));
        console.log(' Hourly Rate to save BEFORE Apex call:', this.genralHourlyRate); 
        console.log(' Afternoon Rate to save BEFORE Apex call:', this.afterNoonShiftRate); 
        console.log(' classificationLevel:', this.classificationLevel); 
        console.log(' classificationPayType:', this.classificationPayType); 
        console.log(' categoryType:', this.categoryType); 
        console.log(' AjobType:', this.jobType); 
        console.log(' publicHolidayRate:', this.publicHolidayRate); 
        console.log(' sundayhourlyRate:', this.sundayhourlyRate); 
        // Save the currently selected employment role before sending to Apex
        this.saveCurrentRoleDraft();//manendra added for stored role employment data
         // 🔗 Call Apex to sync StaffRoles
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
        roleEmploymentData: JSON.stringify(this.roleEmploymentData),//manendra added for stored role employment data
        standardWeeklyRate:this.standardWeeklyRate
    })
    .then(() => {
        console.log(' StaffRoles updated successfully in Apex');
         console.log(' genralHourlyRate',this.genralHourlyRate);
         console.log(' Afternoonrate',this.afterNoonShiftRate);
         console.log(' sleepover',this.sleepoverAllowance);
          console.log(' Roles to sync1:', JSON.stringify(this.selectedRoleValues));
    })
    .catch(error => {
        console.error(' Error updating StaffRoles:', error);
    });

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
        this.portalStaffId = event.detail.id;
        this.confirmEmailError='';
        this.primaryEmailError=false;
        this.secondaryEmailError=false;
        this.cardFlag = true;
        this.adminFlag = true;
        this.visible = true;
        
        console.log('file base64 in success=>'+JSON.stringify(this.base64FileData));
        console.log('Record in success=>'+this.preTaxRecId);
        console.log('File in success=>'+this.fileName);
       
        if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
            this.cardFlag = false;
            this.adminFlag = false;
            this.visible = false;
        }

        if(this.SupportCoordinationflag === false){
            this.CreateUserflag = true;
        }
       
        console.log('staff create user falg '+this.CreateUserflag)
       
       // Refresh the data after success
       refreshApex(this.refreshTable);
        //this.fetchStaff();
        console.log('after success +')
        setTimeout(() => {
            this.showSpinner = false;
            //refreshApex(this.recordsToDisplay);
            this.addingPreTax();  
        }, 2000);           
             
        if(this.fileName.length>0){
            uploadFile({base64: JSON.stringify(this.base64FileData), filename:this.fileName, recordId:staffRecID,obj:'staff'}).then(result => {
                console.log('Upload result = ' +result);
                //this.fileName = this.fileName + ' - Uploaded Successfully';                 
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: this.file.name + ' - Uploaded Successfully',
                        variant: 'Success',
                    }),
                );
                refreshApex(this.refreshTable);
               // this.CreateUserflag = true;
              if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
                    // const cancelEvent = new CustomEvent('backtoxero', {
                    //     bubbles: true,
                    //     composed: true
                    // });
                    // this.dispatchEvent(cancelEvent);
                    this.cardFlag = false;
                    this.adminFlag = false;
                    this.visible = false;
                }

                if(this.SupportCoordinationflag === false){
                    this.CreateUserflag = true;
                }
                console.log('staff create user falg1 '+this.CreateUserflag)
               
            }).catch(error => {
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
        // this.fetchStaff();
        setTimeout(() => {
            this.showSpinner = false;
            refreshApex(this.refreshTable);
            this.addingPreTax();  
            
        }, 2000);
         console.log('staff create user falg2 '+this.CreateUserflag)
      }

    handleConfirmReset(event){
        this.userCrearedflag = true;
        this.CreateUserflag = false;
        this.loadUserTypeValuesForSingleUser();
        
        // Reset module access when modal opens
        this.moduleAccessOptions = [];
        this.selectedModuleAccess = [];
        this.selectedUserType = '';
    }

   /*  handlecreateuser(event) {
        // ⭐ ROLE MAPPING FUNCTION
        const mapUserTypeToRole = (userType) => {
            const roleMap = {
                'NDIS Org Admin': 'Portal Account Partner Executive',
                'ICT Admin': 'Portal Account Partner Executive',
                'Facility Admin': 'Portal Account Partner Executive',
                'SC with NDIS Org Admin': 'Portal Account Partner Executive',
                'Roster Manager': 'Portal Account Partner Manager',
                'HR Admin': 'Portal Account Partner Manager',
                'Payroll Admin': 'Portal Account Partner Manager',
                'NDIS Participant': 'Portal Account Partner Manager',
                'NDIS Participants': 'Portal Account Partner Manager',
                'Payroll Accountant for Multiple': 'Portal Account Partner Manager',
                'Accountant for Organisation': 'Portal Account Partner Manager',
                'SC with Roster Manager': 'Portal Account Partner Manager',
                'NDIS Staff': 'Portal Account Partner User',
                'ICT Staff': 'Portal Account Partner User'
            };
            return roleMap[userType] || 'Portal Account Partner User';
        };

        console.log('=== handlecreateuser START ===');
        console.log('Selected User Type:', this.selectedUserType);
        console.log('Selected Role before mapping:', this.selectedRole);

        // ✅ Map User Type to Role if role is not already set
        let mappedRole = this.selectedRole;
        if (!mappedRole || mappedRole === '') {
            mappedRole = mapUserTypeToRole(this.selectedUserType);
            this.selectedRole = mappedRole;
            console.log('✅ Role mapped from User Type:', mappedRole);
        }

        // ✅ Validate that we have a role
        if (!mappedRole || mappedRole === '') {
            console.error('❌ No role found for User Type:', this.selectedUserType);
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `No role found for User Type: ${this.selectedUserType}`,
                    variant: 'error',
                })
            );
            return;
        }

        console.log('📤 Calling createUser with:');
        console.log('  - StaffId:', this.portalStaffId);
        console.log('  - selectedRole:', mappedRole);
        console.log('  - selectedUserType:', this.selectedUserType);

        this.CreateUserflag = false;

        createUser({
            StaffId: this.portalStaffId,
            selectedRole: mappedRole,
            selectedUserType: this.selectedUserType
        })
        .then(result => {
            console.log('✅ Success: ' + JSON.stringify(result));
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Account created. Please check your mail.',
                    variant: 'success',
                })
            );
            
            // Reset fields on success
            this.userCrearedflag = false;
            this.selectedUserType = '';
            this.selectedRole = '';
            
            // Navigate back if needed
            if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
                const cancelEvent = new CustomEvent('backtoxero', {
                    bubbles: true,
                    composed: true
                });
                this.dispatchEvent(cancelEvent);
            }
        })
        .catch(err => {
            console.error('❌ Error: ' + JSON.stringify(err));
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: err.body ? err.body.message : 'Failed to create user.',
                    variant: 'error',
                })
            );
            this.CreateUserflag = true; // Re-enable button on error
        })
        .finally(() => {
            console.log('=== handlecreateuser END ===');
        });
    }  */

    handlecreateuser(event) {
        // ⭐ ROLE MAPPING FUNCTION
        const mapUserTypeToRole = (userType) => {
            const roleMap = {
                'NDIS Org Admin': 'Portal Account Partner Executive',
                'ICT Admin': 'Portal Account Partner Executive',
                'Facility Admin': 'Portal Account Partner Executive',
                'SC with NDIS Org Admin': 'Portal Account Partner Executive',
                'Roster Manager': 'Portal Account Partner Manager',
                'Roster Coordinator': 'Portal Account Partner Manager',
                'HR Admin': 'Portal Account Partner Manager',
                'Payroll Admin': 'Portal Account Partner Manager',
                'NDIS Participant': 'Portal Account Partner Manager',
                'NDIS Participants': 'Portal Account Partner Manager',
                'Payroll Accountant for Multiple': 'Portal Account Partner Manager',
                'Accountant for Organisation': 'Portal Account Partner Manager',
                'SC with Roster Manager': 'Portal Account Partner Manager',
                'NDIS Staff': 'Portal Account Partner User',
                'ICT Staff': 'Portal Account Partner User'
            };
            return roleMap[userType] || 'Portal Account Partner User';
        };

        console.log('=== handlecreateuser START ===');
        console.log('Selected User Type:', this.selectedUserType);
        console.log('Selected Module Access:', this.selectedModuleAccess);
        console.log('Selected Role before mapping:', this.selectedRole);

        // ✅ Map User Type to Role if role is not already set
        let mappedRole = this.selectedRole;
        if (!mappedRole || mappedRole === '') {
            mappedRole = mapUserTypeToRole(this.selectedUserType);
            this.selectedRole = mappedRole;
            console.log('✅ Role mapped from User Type:', mappedRole);
        }

        // ✅ Validate that we have a role
        if (!mappedRole || mappedRole === '') {
            console.error('❌ No role found for User Type:', this.selectedUserType);
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: `No role found for User Type: ${this.selectedUserType}`,
                    variant: 'error',
                })
            );
            return;
        }

        // ✅ Validate Module Access
        if (!this.selectedModuleAccess || this.selectedModuleAccess.length === 0) {
            console.warn('⚠️ No module access selected');
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Please select Module Access.',
                    variant: 'error',
                })
            );
            return;
        }

        // ✅ Convert module access array to semicolon-separated string
        const moduleAccessString = this.selectedModuleAccess.join(';');
        console.log('📤 Module Access String:', moduleAccessString);

        console.log('📤 Calling createUser with:');
        console.log('  - StaffId:', this.portalStaffId);
        console.log('  - selectedRole:', mappedRole);
        console.log('  - selectedUserType:', this.selectedUserType);
        console.log('  - moduleAccess:', moduleAccessString);

        this.CreateUserflag = false;

        createUser({
            StaffId: this.portalStaffId,
            selectedRole: mappedRole,
            selectedUserType: this.selectedUserType,
            moduleAccess: moduleAccessString  // ✅ NEW: Pass module access
        })
        .then(result => {
            console.log('✅ Success: ' + JSON.stringify(result));
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Account created. Please check your mail.',
                    variant: 'success',
                })
            );
            
            // Reset fields on success
            this.userCrearedflag = false;
            this.selectedUserType = '';
            this.selectedRole = '';
            this.selectedModuleAccess = [];
            this.moduleAccessOptions = [];
            
            // Navigate back if needed
            if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
                const cancelEvent = new CustomEvent('backtoxero', {
                    bubbles: true,
                    composed: true
                });
                this.dispatchEvent(cancelEvent);
            }
        })
        .catch(err => {
            console.error('❌ Error: ' + JSON.stringify(err));
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: err.body ? err.body.message : 'Failed to create user.',
                    variant: 'error',
                })
            );
            this.CreateUserflag = true; // Re-enable button on error
        })
        .finally(() => {
            console.log('=== handlecreateuser END ===');
        });
    }

    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title,
            message,
            variant,
        });
        this.dispatchEvent(event);
    }

    /* handleCloseModal(event){
        if (!this.portalStaffId) {
            console.error('Error: StaffId is missing!');
            return;
        }
        updatestaff({
            StaffId: this.portalStaffId,
        })
        .then(result => {
            console.log('Success: ' + JSON.stringify(result));
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Staff Created Successfully',
                    variant: 'success',
                })
            );
        })
        .catch(err => {
            console.error('Error: ' + JSON.stringify(err));
        });

        this.selectedUserType = '';
        this.selectedRole = '';
        this.CreateUserflag = false;
        this.userCrearedflag = false;
        if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
            const cancelEvent = new CustomEvent('backtoxero', {
                bubbles: true,
                composed: true
            });
            this.dispatchEvent(cancelEvent);
           
        }

    } */
    
    handleCloseModal(event){
        if (!this.portalStaffId) {
            console.error('Error: StaffId is missing!');
            return;
        }
        
        updatestaff({
            StaffId: this.portalStaffId,
        })
        .then(result => {
            console.log('Success: ' + JSON.stringify(result));
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Staff Created Successfully',
                    variant: 'success',
                })
            );
        })
        .catch(err => {
            console.error('Error: ' + JSON.stringify(err));
        });

        // Reset all fields
        this.selectedUserType = '';
        this.selectedRole = '';
        this.selectedModuleAccess = [];
        this.moduleAccessOptions = [];
        this.CreateUserflag = false;
        this.userCrearedflag = false;
        
        if (this.createStaffForXeroOnly || this.createStaffForXeroAll) {
            const cancelEvent = new CustomEvent('backtoxero', {
                bubbles: true,
                composed: true
            });
            this.dispatchEvent(cancelEvent);
        }
    }
    
    handleeditClose(){   
        this.roleEmploymentData = {};
        this.currentEmploymentRoleKey = '';    
        this.staffEditFlag=false;
        this.supportCoordintorflag = false;
        this.cardFlag = true;
        this.adminFlag = true;
        this.visible = true;
        this.roleoptionsforFacility = [];
        this.selectedRoleValues = [];
       if(this.createStaffForXeroOnly || this.createStaffForXeroAll){
            const cancelEvent = new CustomEvent('backtoxero', {
                bubbles: true,  
                composed: true  
            });
            this.dispatchEvent(cancelEvent);
        }
        this.Nationality = '';
    }  

   handlePaidbreakChange(event){
    this.paidBreak=event.target.value;
}

 /*    handleError(event) {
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
            title: 'Save Failed',
            message: message,
            variant: 'error',
            
        })
    );
} */

handleError(event) {

    event.preventDefault(); // Prevent default Salesforce error UI

    this.removeRadius = true;
    this.fieldErrorMap = {};

    let message = 'An unknown error occurred.';

    const detail = event.detail;

    const errorMessages = [];

    console.log('FULL ERROR => ', JSON.stringify(detail));

    // =====================================================
    // 1. RECORD LEVEL ERRORS
    // =====================================================

    const recordErrors = detail?.output?.errors;

    if (recordErrors && recordErrors.length > 0) {

        recordErrors.forEach(err => {

            let errorMsg = err.message || '';

            console.log('Original Record Error => ', errorMsg);

            // -------------------------------------------------
            // CUSTOM DUPLICATE EMAIL MESSAGE ONLY
            // -------------------------------------------------

            if (
                errorMsg.includes('duplicate value found') &&
                errorMsg.includes('Email_Address__c')
            ) {

                errorMsg =
                    'An account with this email address already exists. Please try another email address to create a new account.';
            }

            // push final message
            errorMessages.push(errorMsg);
        });
    }

    // =====================================================
    // 2. FIELD LEVEL ERRORS
    // =====================================================

    const fieldErrors = detail?.output?.fieldErrors;

    if (fieldErrors) {

        Object.keys(fieldErrors).forEach(fieldName => {

            fieldErrors[fieldName].forEach(error => {

                let errorMsg = error.message || '';

                console.log('Original Field Error => ', errorMsg);

                // -------------------------------------------------
                // CUSTOM DUPLICATE EMAIL MESSAGE ONLY
                // -------------------------------------------------

                if (
                    errorMsg.includes('duplicate value found') &&
                    errorMsg.includes('Email_Address__c')
                ) {

                    errorMsg =
                        'An account with this email address already exists. Please try another email address to create a new account.';
                }

                errorMessages.push(errorMsg);
            });

            // highlight fields if needed
            this.fieldErrorMap[fieldName] = true;
        });
    }

    // =====================================================
    // 3. FALLBACK ERROR MESSAGE
    // =====================================================

    if (errorMessages.length === 0 && detail?.message) {

        errorMessages.push(detail.message);
    }

    // =====================================================
    // 4. FINAL MESSAGE
    // =====================================================

    message = errorMessages.join('\n');

    console.log('FINAL ERROR MESSAGE => ', message);

    // =====================================================
    // 5. SHOW TOAST
    // =====================================================

    this.dispatchEvent(
        new ShowToastEvent({
            title: 'Save Failed',
            message: message,
            variant: 'error'
        })
    );
}

    @track handleStatusFlag=false;
    @track facId;
    @track facstatus;
    @track message;
    @track originalToggleState;
    @track toggleElement; 
    @track finalstatus;
    @track staffname;
    // handlefacStatus(event){   
    // this.toggleElement = event.target;
    // this.handleStatusFlag=true;  
    //     this.facId=event.currentTarget.dataset.id;
    //     this.facstatus=event.target.dataset.name;
    //     this.staffname=event.target.dataset.staffname;
    //     this.originalToggleState = this.facstatus;
        
    //     if(this.facstatus == 'true'){
    //     this.finalStatus='false';
    //         this.message= 'Staff is Inactive'
    //     }
    //     else if(this.facstatus == 'false'){
    //     this.finalStatus='true';
    //     this.message= 'Staff is Active'
    //     }
        
    // }
    async handlefacStatus(event){   
        this.toggleElement = event.target; 
        this.facId=event.currentTarget.dataset.id;
        this.facstatus=event.target.dataset.name;
        this.staffname=event.target.dataset.staffname;
        this.originalToggleState = this.facstatus;
        console.log('Staff Name      :', this.staffname);
        console.log('Staff Id        :', this.facId);
        console.log('Current Status  :', this.facstatus);
        console.log('Original Status :', this.originalToggleState);
        if (this.facstatus === "false") {
 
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
        
        if(this.facstatus === 'true'){
            console.log('Current Status in true block :', this.facstatus);
           
            try {
                console.log('Calling checkFutureShifts for staff:', this.facId);
                const shifts = await checkFutureShifts({ staffId: this.facId });
                console.log('Shift Count:', shifts ? shifts.length : 'NULL');
                if (shifts && shifts.length > 0) {
                    console.warn('Future shifts FOUND.');
                    let dates = shifts.map(shift => {
                        const rawDate = new Date(shift.Date__c);

                        const formattedDate = `${String(rawDate.getDate()).padStart(2, "0")}/${
                            String(rawDate.getMonth() + 1).padStart(2, "0")
                        }/${rawDate.getFullYear()}`;

                        return formattedDate;
                    });

                    this.shiftDatesMessage = dates.join(', ');
                    this.handleStatusFlag = false;
                    this.hasFutureShifts = true;
                    this.finalStatus='true';
                    this.message= 'Staff is Active'
                    console.log('this.finalStatus in true block :', this.finalStatus);
                } else {
                    console.log('No future shifts found.');
                    this.handleStatusFlag = true;
                    this.hasFutureShifts = false;
                    this.finalStatus='false';
                    this.message= 'Staff is Inactive'
                    console.log('this.finalStatus in true block :', this.finalStatus);
                }

            } catch (error) {
                console.error('Error:', error);
            }
        }
        else if(this.facstatus === 'false'){
            console.log('Current Status in false block :', this.facstatus);
            this.finalStatus='true';
            this.message= 'Staff is Active'
            console.log('this.finalStatus in false block :', this.finalStatus);
            this.handleStatusFlag = true;
            this.hasFutureShifts = false;
        }
        console.log('Final Status:', this.finalStatus);
        console.log('Message     :', this.message);

      
    }
        
 handlestatuschange() {

    this.showSpinner = true;

    statusStaff({ IdValue: this.facId, status: this.finalStatus })
        .then(response => {

            console.log('response : ', JSON.stringify(response));

            // ✅ SUCCESS TOAST
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: this.message || 'Status updated successfully',
                    variant: 'success'
                })
            );

            this.handleStatusFlag = false;

            return refreshApex(this.refreshTable);
        })
        .catch(error => {

            console.error('Error updating status:', error);

            // 🔥 EXTRACT APEX ERROR MESSAGE
            let errorMessage = 'Something went wrong';

            if (error && error.body && error.body.message) {
                errorMessage = error.body.message;
            }

            // ❌ ERROR TOAST (THIS WAS MISSING)
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: errorMessage,
                    variant: 'error'
                })
            );
        })
        .finally(() => {
            this.showSpinner = false;
        });
}
    // async handlestatuschange() {

    //     try {
    //         //this.showSpinner = true;

    //         const shifts = await checkFutureShifts({ staffId: this.facId });

    //         if (shifts && shifts.length > 0) {

    //             let dates = shifts.map(shift => {
    //                 const rawDate = new Date(shift.Date__c);

    //                 const formattedDate = `${String(rawDate.getDate()).padStart(2, "0")}/${
    //                     String(rawDate.getMonth() + 1).padStart(2, "0")
    //                 }/${rawDate.getFullYear()}`;

    //                 return formattedDate;
    //             });

    //             this.shiftDatesMessage = dates.join(', ');
    //             this.handleStatusFlag = false;
    //             this.hasFutureShifts = true;

    //             //this.showSpinner = false;
    //             return;
    //         }

    //         // ✅ Call without chaining confusion
    //         await statusStaff({ 
    //             IdValue: this.facId, 
    //             status: this.finalStatus 
    //         });

    //         this.dispatchEvent(
    //             new ShowToastEvent({
    //                 message: this.message,
    //                 variant: 'success'
    //             })
    //         );

    //         this.handleStatusFlag = false;

    //         await refreshApex(this.refreshTable);

    //     } catch (error) {
    //         //this.showSpinner = false;
    //         console.error('Error:', error);
    //     }
    // }

    handlestatusclose(){
        const element = this.template.querySelector('[data-id='+this.facId+']'); 
        console.log('original state',this.originalToggleState);
        console.log('if1 condition');
        console.log('element',JSON.stringify(element.checked));   
        if(this.originalToggleState == "true"){
            element.checked=this.originalToggleState;
            console.log('if condition');
            // this.recordsToDisplay = [];

            // this.handlesave();
        }else{
            console.log('else condition');
            element.checked=!(this.originalToggleState);
        }
        console.log('element',JSON.stringify(element.checked));
        this.handleStatusFlag=false;  
    }
    handleFutureShiftClose(){
        
        this.hasFutureShifts=false;  
    }

    @track listFlag=false;
    
    get cardViewClass(){
        return this.cardFlag ? 'slds-box slds-size_1-of-6 slds-align_absolute-center slds-theme_inverse' : 'slds-box slds-size_1-of-6  slds-align_absolute-center'; // you can use your custom class here.
        //'slds-box slds-size_1-of-4 slds-align_absolute-center slds-float_right slds-m-right_medium slds-theme_inverse' : 'slds-box slds-size_1-of-4 slds-align_absolute-center slds-float_right slds-m-right_medium slds-theme_inverse'
    }

    get listViewClass(){
        return this.listFlag ? 'slds-box slds-size_1-of-6  slds-align_absolute-center slds-theme_inverse' : 'slds-box slds-size_1-of-6 slds-align_absolute-center'; // you can use your custom class here.
    }

    handleChange(event) {
        this.value = event.target.dataset.name;
        if(this.value=='cardview'){
            this.cardFlag=true;
            this.listFlag=false;
        }else  if(this.value=='listview'){
            this.cardFlag=false;
            this.listFlag=true;
        }
    }

    handleChange1(event){
        let inputValue = event.target.value;
        inputValue = inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
        event.target.value = inputValue;
        if (fieldName === 'name') {
            this.name = inputValue;
        } else if (fieldName === 'lastname1') {
            this.lastname1 = inputValue;
        }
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

    handleRowActions(event){ 
        const row = event.detail.row
        this.preTaxRecId= row.Id;
        this.parentStaffId=row.Staff__c;
        const actionName = event.detail.action.name;
        switch (actionName) {
            case 'delete':
              deleteRecord(row.Id).then(() => {
                this.dispatchEvent(
                  new ShowToastEvent({
                    title: 'Success',
                    message: 'Staff Document has been deleted',
                    variant: 'success'
                  })
                );
               // refreshApex(this.invoiceTable);
               refreshApex(this.refreshTable);
             //  this.fetchStaff()
               this.addingPreTax();
              }).catch(error => {
                console.log('error=>'+JSON.stringify(error));
             });
            break;

        case 'edit':
            this.showPreTaxRecordEditForm=true;
        break;
        case 'view_details':
              event.preventDefault(); 
              const url = row.View_File__c;
              this.currentUrl = url;
             // console.log('file url  '+ this.currentUrl);  
              this.isModalOpen = true;
              const fileType = this.getFileType(this.currentUrl);
        
            //console.log('file type: ' + fileType);
            // Check if the file type is not PNG or PDF
            if (fileType !== 'png' && fileType !== 'pdf' && fileType !== 'jpeg' && fileType !== 'csv' && fileType !== 'svg') {
                setTimeout(() => {
                    this.closeModal();
                }, 1700);
                
            }  
        break;
        }      
    }
    
    closePreTaxRecordEditForm(event){
       this.showPreTaxRecordEditForm=false;
    }

    handlePreTaxSuccess(event){
        this.preTaxRecId=event.detail.id;
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Success',
                message: 'Changes saved successfully.',
                variant: 'success',
            }),
        );
        this.showPreTaxRecordEditForm=false;
        setTimeout(() => {
            this.showSpinner = false;
            this.addingPreTax();  
        }, 2000);
            if(this.fileName.length  > 0){
                this.showSpinner = true;
            console.log('file base64 in success=>'+JSON.stringify(this.base64FileData));
            console.log('Record in success=>'+this.preTaxRecId);
            console.log('File in success=>'+this.fileName);
            
              console.log('file length'+this.fileName.length);
             // console.log('base64Data>>', JSON.stringify(this.base64FileData ));
              uploadFile({base64: JSON.stringify(this.base64FileData), filename:this.fileName, recordId:this.preTaxRecId,obj:'ChildStaff'}).then(result => {
                  console.log('Upload result = ' +result);
                  //this.fileName = this.fileName + ' - Uploaded Successfully';                 
                  this.dispatchEvent(
                      new ShowToastEvent({
                          title: 'Success',
                          message: this.file.name + ' - Uploaded Successfully',
                          variant: 'success',
                      }),
                  );
                
              }).catch(error => {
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
                
                this.addingPreTax(); 
                this.showSpinner = false; 
            }, 3000);
            this.accountRecList=[];        
    }

    handlePreTaxRecordFormSubmit(){
        this.template.querySelector('lightning-record-edit-form[data-recid="PreTaxForm"]').submit(fields);
    }

    addingPreTax(){
        console.log('Parent record Id '+this.parentStaffId );
        
        fetchStaff({recordId :this.parentStaffId }).then(response => {
            console.log('satff list after save'+JSON.stringify(response));
            this.satffDataJasonformat[response.Id]={"uid":response.Staff_UID__c || '',"street":response.Address__Street__s,"city":response.Address__City__s,"stateCode":response.Address__StateCode__s,"countryCode":response.Address__CountryCode__s,"postalCode":response.Address__PostalCode__s,"childRecords":response.Child_Staffs__r,
                "preTaxvalue":response.Pre_Tax_Calculator__c,"pretaxone":response.Pre_Tax_One_Value__c,"pretaxtwo":response.Pre_Tax_Two_Value__c,"pretaxThree":response.Pre_Tax_Three_Value__c,"pretaxFour":response.Pre_Tax_Four_Value__c,"pretaxFive":response.Pre_Tax_Five_Value__c,
                "postTax":response.Post_Tax__c,"primaryVal":response.Make_Primary_as_Approver__c,"secondaryVal":response.Make_Secondary_as_Approver__c,"voluntaryContribution":response.Voluntary_Contribution__c,"ContributionCurrency":response.Voluntary_Contribution_Fixed__c,"ContributionPercent":response.Voluntary_Contribution_Percent__c,"ContributionNone":response.Voluntary_Contribution_None__c,
                 "status":response.Status__c};
           let childRec= response.Child_Staffs__r;
           this.DocumentTableData=[];
           childRec.forEach(rec=>{
            if(rec.Type__c ){
                this.DocumentTableData.push(rec)
            }
           });
        }); 
    }
   
    ShowDocumentSection(event){
        this.showStaffDocumentSection= true;
        this.parentStaffId=event.currentTarget.dataset.id; 
        console.log('parent Id=>'+this.parentStaffId);

    }
    closeDocumentSection(){
        this.showStaffDocumentSection= false;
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
                        console.log('file data=>' + JSON.stringify(this.accountRecList));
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
        this.showSpinner = true;
        this.accountRecList.forEach(item => {
            this.staffDocumentMap[item.fileName] = item.base64Data;
        });
        console.log('staffMap=>' + JSON.stringify(this.staffDocumentMap));
        insertPreTax({JsonString: JSON.stringify(this.accountRecList),staffID: this.parentStaffId,isPretax: false
        }).then(result => {
            console.log('document result' + JSON.stringify(result));
            result.forEach(item => {
                let base64Data = this.staffDocumentMap[item.File_Name__c]; 
                console.log('base64' + base64Data)
                uploadFile({base64:base64Data,filename: item.File_Name__c,recordId: item.Id,obj: 'ChildStaff'}).then(result => {
                    console.log('Upload result = ' + result);
                    //this.fileName = this.fileName + ' - Uploaded Successfully';
                    
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Success',
                            message: item.File_Name__c + ' - Uploaded Successfully',
                            variant: 'success',
                        }),
                    );
                    this.showSpinner = false;
                    this.accountRecList=[];
                    this.staffEditFlag=false;
                    
                    refreshApex(this.refreshTable)
                   // this.fetchStaff();                   
                }).catch(error => {
                    //console.error(error);
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Error in uploading File. Please Provide All Details',
                            message: error.message,
                            variant: 'error',
                        }),
                    );
                    this.showSpinner = false;
                });
               
            })
            this.showStaffDocumentSection=false;
            this.showPreTaxRecordEditForm=false;
            this.staffEditFlag=true;
        }).catch(error => {
           
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error in uploading File. Please Provide All Details',
                    message: error.message,
                    variant: 'error',
                }),
            );
            console.error('error' + JSON.stringify(error));
            this.showSpinner = false;
            this.showStaffDocumentSection=false;
            this.showPreTaxRecordEditForm=false;
            this.staffEditFlag=false;
        });      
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
            this.VoluntaryContributionNone = false;
        }
        if(event.target.value=='Percentage'){
            this.VoluntaryContributionPercent=true;
            this.VoluntaryContributionCurrency=false;
            this.VoluntaryContributionNone = false;
        }
        else {            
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

   
    closeModal() {
        this.isModalOpen = false;
        this.currentUrl = null;
    }

    getFileType(url) {
        const fileName = url.substring(url.lastIndexOf('/') + 1);
        return fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
    }

  
    typeOfUserChnage(event){
        if(event.detail.value=='ICT User'){
            this.ictUserType=true;
        }else{
            this.ictUserType=false;
        }
    }
   


    /*  praveen changes for nursing awards start*/
    employmentTypeChange(event){ 
       if(event.target.name=='fixedcategoryType'){
           if(event.target.value==true){
                this.isFixedcategory=false;
                this.includeSuperannuation = false;
                this.superannuationValue = 'Exclude Superannuation';
                this.paidBreak=true;
                console.log('onchange event : '+this.superannuationValue);
           }else{
                this.isFixedcategory=true;
                this.paidBreak=false;
                this.includeSuperannuation = true;
                this.superannuationValue = 'Include Superannuation';
                console.log('onchange event : '+this.superannuationValue);
           }
        }

        if(event.target.name=='categoryType'){
            this.categoryType=event.target.value;  
        }
        if(event.target.name=='jobType'){
            this.jobType=event.target.value;  
        }
        if(event.target.name=='classificationType'){
            this.classificationLevel=event.target.value;  
        }
        if(event.target.name=='classificationPayType'){
            this.classificationPayType=event.target.value;    
        }
          let jobTypeValue=(this.jobType =='Full-time' ||this.jobType =='Part-time'  ) ?'Full-time and part-time' :this.jobType;
              console.log(' jobTypeValue ' +jobTypeValue);

        if( this.categoryType !=null &&  this.jobType !=null &&  this.classificationLevel !=null &&  this.classificationPayType !=null){ 
            console.log(' categoryType ' + this.categoryType);
            console.log(' jobType ' + this.jobType);
            console.log(' classificationType ' + this.classificationLevel);
            console.log(' classificationPayType ' + this.classificationPayType);
            if(this.isSchadsAwards == true){
                 getShadAwards({categoryType:this.categoryType,jobType:jobTypeValue,classificationType :this.classificationLevel,classificationPayType:this.classificationPayType }).then(result=>{

                console.log('Shad awards list '+JSON.stringify(result));
                if(result.length>0){
                    this.genralHourlyRate=result[0].General_Hourly_pay_rate__c;
                    this.nightShiftRate=result[0].Night_shift_Hourly_Rate__c;
                    this.publicHolidayRate=result[0].Public_holiday_Hourly_Rate__c;
                    this.sturdayHourlyRate=result[0].Saturday_Hourly_Rate__c;
                    this.afterNoonShiftRate=result[0].Afternoon_shift_Hourly_Rate__c;
                    this.sundayhourlyRate=result[0].Sunday_Hourly_Rate__c;
                    this.sleepoverAllowance=result[0].Sleepover_Allowance__c;
                    this.standardWeeklyRate=result[0].Weekly_Pay_Rate__c;
                }else{
                    this.genralHourlyRate=0;
                    this.nightShiftRate=0;
                    this.publicHolidayRate=0;
                    this.sturdayHourlyRate=0;
                    this.afterNoonShiftRate=0;
                    this.sundayhourlyRate=0;
                     this.sleepoverAllowance=0;
                     this.standardWeeklyRate=0;
                }
               
             });
            }

             if(this.isNursingAwards == true){
                 getNursingAwrds({categoryType:this.categoryType,jobType:jobTypeValue,classificationType :this.classificationLevel,classificationPayType:this.classificationPayType }).then(result=>{

                console.log('Nursing awards list '+JSON.stringify(result));
                if(result.length>0){
                    this.genralHourlyRate=result[0].General_Hourly_Pay_Rate__c;
                    this.nightShiftRate=result[0].Night_Shift_Hourly_Rate__c;
                    this.publicHolidayRate=result[0].Public_Holiday_Hourly_Rate__c;
                    this.sturdayHourlyRate=result[0].Saturday_Hourly_Rate__c;
                    this.afterNoonShiftRate=result[0].Afternoon_Shift_Hourly_Rate__c;
                    this.sundayhourlyRate=result[0].Sunday_Hourly_Rate__c;
                    this.sleepoverAllowance=0;
                }else{
                    this.genralHourlyRate=0;
                    this.nightShiftRate=0;
                    this.publicHolidayRate=0;
                    this.sturdayHourlyRate=0;
                    this.afterNoonShiftRate=0;
                    this.sundayhourlyRate=0;
                     this.sleepoverAllowance=0;
                }
               
             });
            }

            if(this.isChildCareAwards == true){
                 getChildcareAwrds({categoryType:this.categoryType,jobType:jobTypeValue,classificationType :this.classificationLevel,classificationPayType:this.classificationPayType }).then(result=>{

                console.log('Child Care awards list '+JSON.stringify(result));
                if(result.length>0){
                    this.genralHourlyRate=result[0].General_Hourly_Pay_Rate__c;
                    this.nightShiftRate=result[0].Night_Shift_Hourly_Rate__c;
                    this.publicHolidayRate=result[0].Public_Holiday_Hourly_Rate__c;
                    this.sturdayHourlyRate=result[0].Saturday_Hourly_Rate__c;
                    this.afterNoonShiftRate=result[0].Afternoon_Shift_Hourly_Rate__c;
                    this.sundayhourlyRate=result[0].Sunday_Hourly_Rate__c;
                    this.sleepoverAllowance=0;
                }else{
                    this.genralHourlyRate=0;
                    this.nightShiftRate=0;
                    this.publicHolidayRate=0;
                    this.sturdayHourlyRate=0;
                    this.afterNoonShiftRate=0;
                    this.sundayhourlyRate=0;
                     this.sleepoverAllowance=0;
                }
               
             });
            }


           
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
 
    /*  praveen changes for nursing awards start*/
    handleRoleChange(event){
        this.createdShiftRole = '';

        event.target.value.forEach(rec => {
            this.createdShiftRole += rec + ';';
        });
        // Remove the trailing semicolon
        if (this.createdShiftRole.endsWith(';')) {
            this.createdShiftRole = this.createdShiftRole.slice(0, -1);
        }

        console.log('staff roles ' + this.createdShiftRole);

    }
    handleGeoLocationStatus(event){
        this.geoLocationStatus=event.target.checked;
        console.log('geo location '+this.geoLocationStatus);
    }
      handleShiftNotifcations(event){
        this.toggleValueShiftNotication=event.target.checked;
        console.log('toggleValueShiftNotication '+this.toggleValueShiftNotication);
    }

@track searchName = '';
@track activeFilterOn = true;
@track inactiveFilterOn = false;
@track StaffFacility='';
@track roleoptions = [];
@track selectedValues = [];
@track isActive = true;

searchTimeout;

handleSearchInput(event) {
    clearTimeout(this.searchTimeout);

    const value = event.target.value;

    this.searchTimeout = setTimeout(() => {
        this.searchName = value;
        this.pageNumber = 1;
    }, 300);
}

handleActiveToggle() {
    this.activeFilterOn = true;
    this.inactiveFilterOn = false;

    this.isActive = true;
    this.pageNumber = 1;
      this.refreshKey++;

    // ❌ REMOVE refreshApex
}

handleInactiveToggle() {
    this.inactiveFilterOn = true;
    this.activeFilterOn = false;

    this.isActive = false;
    this.pageNumber = 1;
    this.refreshKey++;

    // ❌ REMOVE refreshApex
}

    toggleDropdown(event) {
        event.stopPropagation(); // prevent bubbling from the button

        // Close other dropdowns
        this.showDropdown = false;   // close Nationality
        this.isExpanded = false;     // close Languages

        // Toggle Roles dropdown
        this.isOpen = !this.isOpen;

        if (this.isOpen) {

            // delay adding listener to prevent instant close
            setTimeout(() => {
                this._boundHandleClickOutside = this.handleClickOutside.bind(this);
                window.addEventListener('click', this._boundHandleClickOutside);
            }, 0);

        } else {
            window.removeEventListener('click', this._boundHandleClickOutside);
        }
    }


    handleClickOutside(event) {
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
    }



get activeButtonClass() {
    return this.activeFilterOn ? 'active-button' : '';
}

get inactiveButtonClass() {
    return this.inactiveFilterOn ? 'active-button' : '';
}

get viewToggleIcon() {
    return this.cardFlag ? 'list' : 'cards';
}

get viewToggleTitle() {
    return this.cardFlag ? 'Switch to List View' : 'Switch to Card View';
}

// Used for data-name on the button to inform handleChange()
get viewToggleTarget() {
    return this.cardFlag ? 'listview' : 'cardview';
}

    get recordsWithToggleStyle() {
    return this.recordsToDisplay.map((fac) => {
        const isActive = fac.Status__c === true || fac.Status__c === 'true';
        return {
            ...fac,
            toggleTrackClass: isActive ? 'toggle-track active' : 'toggle-track',
            toggleKnobClass: isActive ? 'toggle-knob active' : 'toggle-knob',
            toggleLabelClass: isActive ? 'toggle-label active' : 'toggle-label inactive',
            toggleLabel: isActive ? 'Active' : 'Inactive'
        };
    });
 }
 /*  praveen changes for nursing awards start*/
 fetchFacility(facId) {
        console.log('facId:', facId);
        console.log('typeof facId:', typeof facId); 
        // getfacilityById({ facId: facId })
           return getfacilityById({ facId: facId })//manendra added for role memory storage
            .then(result => {
                if (result) {
                    this.typeOfService = result.Type_of_Service__c;
                    console.log('Type of Service in fetchFacility :', this.typeOfService);
                        // ===============================
                        // Reset all award visibility flags
                        // ===============================
                        this.showSchadsCategoryValues = false;
                        this.showNursingCategoryValues = false;
                        this.showChildCategoryValues = false;

                    if(this.typeOfService == 'NDIS'){
                        this.isSchadsAwards = true;
                        this.isNursingAwards = false;
                        this.isFixedcategory =false;
                        this.isChildCareAwards = false;
                    }else if(this.typeOfService == 'Nursing'){
                        this.isSchadsAwards = false;
                        this.isNursingAwards = true;
                        this.isFixedcategory =false;
                        this.isChildCareAwards = false;
                    }else if(this.typeOfService == 'Child Care'){ 
                        this.isSchadsAwards = false;
                        this.isNursingAwards = false;
                        this.isFixedcategory =false;
                        this.isChildCareAwards = true;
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
                       return result;// manendra added for role memory storage
                }
            })
            .catch(error => {
                console.error('Error fetching facility:', error);
                  throw error;// manendra added for role memory storage
            });
    }
    /*  praveen changes for nursing awards end*/
    
    handleKeyShortcut(event) {
    if (event.ctrlKey && event.shiftKey && event.code === 'KeyC') {
        event.preventDefault();
        this.handleCreateNewStaff();
        }
    }

    handleSearchChange(event) {
        const value = event.target.value;
        this.Nationality = value;   // ⭐ VERY IMPORTANT — updates even when cleared

        const searchKey = value.toLowerCase();

        if (searchKey) {
            const filtered = this.allNationalities
                .filter(nation => nation.toLowerCase().includes(searchKey))
                .map(n => ({
                    label: n,
                    value: n
                }));

            this.filteredOptions = filtered;
            this.noResults = filtered.length === 0;
        } else {
            // reset dropdown when input is cleared
            this.filteredOptions = this.allNationalities.map(n => ({
                label: n,
                value: n
            }));
            this.noResults = false;
        }

        // Always show dropdown when typing or clearing
        this.showDropdown = true;
    }


    toggleDrop(event) {
        event.stopPropagation(); // prevent bubbling

        // Close other dropdowns
        this.isOpen = false;        // close Roles
        this.isExpanded = false;    // close Languages

        this.showDropdown = !this.showDropdown;

        if (this.showDropdown) {
            // Populate dropdown options
            this.filteredOptions = this.allNationalities.map(n => ({
                label: n,
                value: n
            }));
            this.noResults = false;

            // Attach listener AFTER event completes
            setTimeout(() => {
                this._boundHandleClickOutside = this.handleClickOutside.bind(this);
                window.addEventListener('click', this._boundHandleClickOutside);
            }, 0);

        } else {
            // Remove listener when dropdown closes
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

    handleDropdownToggle(event) {
        event.stopPropagation();

        // Close others
        this.isOpen = false;        // close Roles
        this.showDropdown = false;  // close Nationality

        this.isExpanded = !this.isExpanded;

        if (this.isExpanded) {
            setTimeout(() => {
                this._boundHandleClickOutside = this.handleClickOutside.bind(this);
                window.addEventListener('click', this._boundHandleClickOutside);
            }, 0);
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

handleSwitchToMultiStaffUpload() {
        this.isMultiStaffUpload = true;
        this.adminFlag = false;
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

    console.log('�� event.target:', event.target);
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
    console.log('Role Value =>', selectedOption.value);
    console.log('Role Label =>', selectedOption.displaylabel);
    if (!selectedOption) {
        console.error('❌ No option found at index:', index);
        return;
    }

    this.saveCurrentRoleDraft();// manendra added to save the current role draft before changing the role

    // Display label
    this.selectedEmploymentRole = selectedOption.value;
    this.selectedDropDownFacilityValue=selectedFacilityValue;
    this.selectedEmploymentRoleDisplayVlaue=selectedOption.displaylabel ;
    // manendra added to save the current role draft before changing the role
    this.currentEmploymentRoleKey =`${selectedOption.value}_${selectedFacilityValue}`;
    console.log('Current Role Key =>', this.currentEmploymentRoleKey);
    //     //manendra added to reset the values on every selection of employment role  
    //     this.jobType = '';
    //     this.categoryType = '';
    //     this.classificationLevel = '';
    //     this.classificationPayType = '';

    //     /* // reset awards
    //    // this.isSchadsAwards = false;
    //     this.isNursingAwards = false;
    //     this.isChildCareAwards = false; */

    //     // reset rates
    //     this.genralHourlyRate = 0;
    //     this.sturdayHourlyRate = 0;
    //     this.sundayhourlyRate = 0;
    //     this.publicHolidayRate = 0;
    //     this.afterNoonShiftRate = 0;
    //     this.nightShiftRate = 0;
    //     this.sleepoverAllowance = 0;
    //     this.standardWeeklyRate = 0;
    //     this.oneBreakAllowance = 0;
    //     this.twoBreakAllowance = 0;

       

    //     //end
    //    this.fetchFacility(selectedFacilityValue);
      console.log('✅ selectedEmploymentRole set to:', this.selectedEmploymentRole);
    //manendra added for role memory storage
    this.fetchFacility(selectedFacilityValue)
    .then(() => {

        const restored = this.restoreCurrentRoleDraft();

        if (!restored) {

            console.log('[Employment Draft] No draft found. Resetting values.');

            // Reset values (your existing code)
            this.jobType = '';
            this.categoryType = '';
            this.classificationLevel = '';
            this.classificationPayType = '';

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

        } else {

            console.log('[Employment Draft] Draft restored successfully.');

        }

    })
    .catch(error => {
        console.error('Error while loading facility:', error);
    });
//manendra added for role memory storage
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

get facilityOptions() {
    if (!this.finalListFacilities) {
        return [];
    }

    return this.finalListFacilities.map(fac => ({
        label: fac.Name,
        value: fac.Id
    }));
}


updateEmploymentRoles() {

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
}


// handleRolesChange(event) {

//     console.log('Roles event:', JSON.stringify(event.detail));

//     const selectedValuesFromChild = event.detail.values || [];
//     this.selectedPrimaryRole = event.detail.primary;

//     // 🔹 map selected roles from available options
//     this.selectedRoleValues = this.roleoptionsforFacility
//         .filter(role => selectedValuesFromChild.includes(role.displaylabel))
//         .map(role => {
//             return {
//                 label: role.label,
//                 value: role.value,
//                 facilityValue: role.facilityValue,
//                 facilityName: role.facilityName,
//                 displaylabel: role.displaylabel,
//                 checked: true,
//                 isActive: true,
//                 isDisabled: false,
//                 typeOfService: role.typeOfService,
//                 isPrimary: role.displaylabel === this.selectedPrimaryRole,
//             };
//         });

//     console.log('selectedRoleValues objects:', JSON.stringify(this.selectedRoleValues));

//     // 🔹 Update Employment Roles
//     this.updateEmploymentRoles();
// }

    // saveRoles() {

    //     if (!this.staffId) {
    //         console.warn('No staffId available for saving roles');
    //         return;
    //     }

    //     if (!this.roleoptionsforFacility || !this.selectedRoleValues) {
    //         console.warn('No roles selected');
    //         return;
    //     }

    //     const rolesPayload = this.roleoptionsforFacility
    //         .filter(role => this.selectedRoleValues.includes(role.displaylabel))
    //         .map(role => ({
    //             roleName: role.value,
    //             facilityId: role.facilityValue,
    //             isPrimary: role.isPrimary
    //         }));

    //     console.log('Roles Payload ==> ', JSON.stringify(rolesPayload));

    //     createStaffRoles({
    //         staffId: this.staffId,
    //         roles: JSON.stringify(rolesPayload)
    //     })
    //     .then(() => {
    //         console.log('Roles saved successfully');
    //     })
    //     .catch(error => {
    //         console.error('Error saving roles', error);
    //     });
    // }

    // handleFacilityChange(event) {

    //     // Multi-combobox returns ARRAY
    //     const selectedFacilityIds = event.detail.value || [];

    //     this.selctedMultipleFcailityValues = selectedFacilityIds;

    //     console.log('Selected Facilities:', selectedFacilityIds);

    //     // // 🔹 Reset if none selected
    //     // if (selectedFacilityIds.length === 0) {
    //     //     this.facilityPreferredName = 'Facility';
    //     //     this.updateRecordsForSelectedFacility([]);
    //     //     this.fetchRoleOptions();
    //     //     return;
    //     // }

    //     // // 🔹 If one facility selected
    //     // if (selectedFacilityIds.length === 1) {

    //     //     const facility = this.facilityMap?.get(selectedFacilityIds[0]);

    //     //     this.facilityPreferredName =
    //     //         facility?.preferredName ||
    //     //         facility?.name ||
    //     //         'Facility';
    //     // }
    //     // // 🔹 If multiple selected
    //     // else {
    //     //     this.facilityPreferredName =
    //     //         `${selectedFacilityIds.length} Facilities Selected`;
    //     // }

    //     // 🔥 Refresh Roles Immediately
    //     this.fetchRoleOptions();

    //     // 🔥 Update Records
    //     // this.updateRecordsForSelectedFacility(selectedFacilityIds);
    // }



    handleFacilityChange(event) {

        // ✅ Ignore search typing events
        if (!Array.isArray(event.detail.value)) {
            console.log('Ignored search event:', event.detail);
            return;
        }

        const selectedFacilityIds = event.detail.value || [];

        console.log('Selected Facilities:', selectedFacilityIds);

        // ✅ Direct binding (same as CreateEmployee)
        this.selctedMultipleFcailityValues = [...selectedFacilityIds];

        //manendra added 27-5
           this.selectedEmploymentRole = '';
    this.selectedEmploymentRoleDisplayVlaue = '';
    this.latestSelctedRoleAndFacility = '';

    // Clear role state
    this.selectedRoleValues = [];
    this.selectedRoleEmploymentValues = [];

    // ADD THESE TWO
    this.selectedRoleValueLabels = [];
    this.selectedPrimaryRole = null;

    // Clear options
    this.roleoptionsforFacility = [];

        console.log('✅ Cleared stale role state');
        //end manendra added

        // ✅ Refresh roles (important)
        this.fetchRoleOptions();
    }



handleRolesChange(event) {

    console.log('Roles event:', JSON.stringify(event.detail));

    // ✅ Ignore search typing events
    if (!event.detail.values) {
        console.log('Ignored search event:', event.detail);
        return;
    }

    const selectedValues = event.detail.values || [];
    const primary = event.detail.primary;

    this.selectedPrimaryRole = primary;

    // ✅ UI binding
    this.selectedRoleValueLabels = [...selectedValues];

    // ✅ 🔥 SAME LOGIC AS CREATEEMPLOYEE (merge, don’t rebuild)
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

    console.log('✅ Stable Roles ==> ', JSON.stringify(this.selectedRoleValues));
}

get tableClass() {
    return this.ictUserType
        ? 'table-container staffListTable noRole'
        : 'table-container staffListTable withRole';
}

handleStatus(event) {
    this.toggleValue = event.target.checked;     
    console.log('Toggle status:', this.toggleValue);
    }
    //manendra added for role memory storage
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
        twoBreakAllowance: this.twoBreakAllowance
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

        return true;
    }
    //end
 
validateAndGetMissingFields() {
    let missingFields = [];

    const currentStepEl = this.template.querySelector(
        `[data-step="${this.createCurrentStep}"]`
    );

    if (!currentStepEl) return missingFields;

    // 🔹 STANDARD FIELDS
    const fields = currentStepEl.querySelectorAll(
        'lightning-input, lightning-input-field, lightning-combobox, lightning-textarea'
    );

    fields.forEach(field => {
        if (field.required) {
            const isValid = field.reportValidity();

            if (!isValid) {
                let label = field.dataset.label || field.label || field.fieldName || 'Field';
                label = label.replace(/__c/g, '').replace(/_/g, ' ');
                missingFields.push(label);
            }
        }
    });

    // 🔹 CUSTOM MULTI COMBOBOX (Facility)
    const customFields = currentStepEl.querySelectorAll('[data-id="mandatory"]');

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

    // 🔹 ROLE VALIDATION (Step 1)
    if (this.createCurrentStep === 'createstep1' && !this.ictUserType) {
        if (!this.selectedRoleValues || this.selectedRoleValues.length === 0) {
            missingFields.push('Role');
        }

        const contactField = currentStepEl.querySelector('[data-id="contact"]');
        if (contactField) {
            const contact = (contactField.value || '').trim();
            if (contact && !/^\d{10}$/.test(contact)) {
                missingFields.push('Contact Number must be exactly 10 digits');
            }
        }
    }

    // 🔹 EMPLOYMENT ROLE VALIDATION (Step 2)
    if (this.createCurrentStep === 'createstep2' && !this.ictUserType && !this.supportCoordintionflag) {
        if (!this.selectedEmploymentRole) {
            missingFields.push('Roles');
        }
        if (
            this.genralHourlyRate === null ||
            this.genralHourlyRate === undefined ||
            Number.isNaN(this.genralHourlyRate)
        ) {
            missingFields.push('Hourly Rate');
        }
    }

    // 🔹 ABN / TFN / SUPER FUND / ESA / USI VALIDATION (Step 3)
    if (this.createCurrentStep === 'createstep3' && !this.supportCoordintionflag) {
        const abnField = currentStepEl.querySelector('[data-id="ABN"]');
        const tfnField = currentStepEl.querySelector('[data-id="TFN"]');
        const superabnField = currentStepEl.querySelector('[data-id="Super_ABN"]');

        const abnVal = abnField?.value ? String(abnField.value).trim() : '';
        const tfnVal = tfnField?.value ? String(tfnField.value).trim() : '';
        const superabnVal = superabnField?.value ? String(superabnField.value).trim() : '';

        const abnDigits = abnVal.replace(/\D/g, '');
        const tfnDigits = tfnVal.replace(/\D/g, '');
        const superabnDigits = superabnVal.replace(/\D/g, '');

        if (abnField) abnField.classList.remove('slds-has-error');
        if (tfnField) tfnField.classList.remove('slds-has-error');
        if (superabnField) superabnField.classList.remove('slds-has-error');

        // ✅ ESA and USI Validation
        const esaField = currentStepEl.querySelector('[data-id="ESA"]');
        const usiField = currentStepEl.querySelector('[data-id="USI"]');

        const esaVal = esaField?.value ? String(esaField.value).trim() : '';
        const usiVal = usiField?.value ? String(usiField.value).trim() : '';

        if (esaField) esaField.classList.remove('slds-has-error');
        if (usiField) usiField.classList.remove('slds-has-error');
        if (abnVal && tfnVal) {
            if (abnField) abnField.classList.add('slds-has-error');
            if (tfnField) tfnField.classList.add('slds-has-error');

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Validation Error',
                    message: 'TFN or ABN only one field is required.',
                    variant: 'error'
                })
            );

            return;
        }
        // Check if both ESA and USI are filled
        if (esaVal && usiVal) {
            if (esaField) esaField.classList.add('slds-has-error');
            if (usiField) usiField.classList.add('slds-has-error');
            missingFields.push('ESA and USI cannot both be filled. Please enter only one.');
        }

        if (!abnVal && !tfnVal) {
            if (abnField) abnField.classList.add('slds-has-error');
            if (tfnField) tfnField.classList.add('slds-has-error');
            missingFields.push('ABN or TFN');
        } else {
            if (abnVal && abnDigits.length !== 11) {
                if (abnField) abnField.classList.add('slds-has-error');
                missingFields.push('Valid ABN (11 digits)');
            }

            if (tfnVal && tfnDigits.length !== 9) {
                if (tfnField) tfnField.classList.add('slds-has-error');
                missingFields.push('Valid TFN (9 digits)');
            }

            if (superabnVal && superabnDigits.length !== 11) {
                if (superabnField) superabnField.classList.add('slds-has-error');
                missingFields.push('Valid Super Fund ABN (11 digits)');
            }
        }
    }

    // 🔥 ADDRESS VALIDATION
    if (this.createCurrentStep === 'createstep1') {
        const addressField = currentStepEl.querySelector('lightning-input-address')
                          || currentStepEl.querySelector('[data-id="mandatory-address"]')
                          || currentStepEl.querySelector('[data-id*="address"]');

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
    }

    // 🔥 CONDITIONAL NICKNAME VALIDATION
    const preferNickname = currentStepEl.querySelector('[data-id="preferNickname"]');
    const nicknameField  = currentStepEl.querySelector('[data-id="nicknameField"]');

    if (preferNickname?.value === true) {
        if (!nicknameField?.value || !nicknameField.value.trim()) {
            missingFields.push('Preferred Name');
            nicknameField.reportValidity();
        } else {
            setTimeout(() => {
                nicknameField.reportValidity();
            }, 0);
        }
    }

    // =========================================================
    // BANK FIELD VALIDATION
    // =========================================================
    if (
        this.createCurrentStep === 'createstep3' &&
        !this.supportCoordintionflag
    ) {
        const accountNameField = currentStepEl.querySelector(
            '[data-id="accountName"]'
        );

        const bsbField = currentStepEl.querySelector(
            '[data-id="bsb"]'
        );

        const accountNumberField = currentStepEl.querySelector(
            '[data-id="accountNumber"]'
        );

        // const rawAccountName =
        //     String(this.accountNameValue || '').trim();

        const rawBsb =
            String(this.bsbValue || '').trim();

        const rawAccountNumber =
            String(this.accountNumberValue || '').trim();


        // =====================================================
        // ACCOUNT NAME
        // Optional
        // =====================================================
        // if (
        //     rawAccountName &&
        //     !/^[A-Za-z0-9\s'-]+$/.test(rawAccountName)
        // ) {
        //     this.showError(
        //         'Account Name must contain only letters, digits, spaces, hyphens or apostrophes.'
        //     );
        //     return;
        // }


        // =====================================================
        // BSB
        // Optional
        // If entered → exactly 6 digits
        // =====================================================
        if (
            rawBsb &&
            !/^\d{6}$/.test(rawBsb)
        ) {
            this.showError(
                'BSB must be exactly 6 digits.'
            );
            return;
        }


        // =====================================================
        // ACCOUNT NUMBER
        // Optional
        // If entered → 6 to 10 digits
        // =====================================================
        if (
            rawAccountNumber &&
            !/^\d{6,10}$/.test(rawAccountNumber)
        ) {
            this.showError(
                'Account Number must be 6 to 10 digits.'
            );
            return;
        }
    }

    // ✅ REMOVE DUPLICATES
    return [...new Set(missingFields)];
}

@track showContactTypeModal = false;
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


getInitials(name) {
    if (!name) return '';

    return name
        .trim()
        .split(/\s+/)
        .filter(word => word)
        .map(word => word.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

getAvatarClass(name) {
    const colors = [
        'avatar-slate',
        'avatar-teal',
        'avatar-indigo',
        'avatar-rose'
    ];
    const safeName = (name || '').trim();
    return colors[safeName.length % colors.length];
}  

handleSupportCoordinatorSave() {

    const errors = this.validateSupportCoordinatorFields();

    if (errors.length) {
        this.showToast(
            `Please complete: ${errors.join(', ')}`,
            'error'
        );
        return;
    }

    this.template
        .querySelector('lightning-record-edit-form')
        .submit();
}

validateSupportCoordinatorFields() {
    let errors = [];

    const fields = this.template.querySelectorAll(
        'lightning-input-field, lightning-input, lightning-combobox'
    );

    fields.forEach(field => {
        if (field.required && !field.value) {
            errors.push(
                field.dataset.label ||
                field.label ||
                field.fieldName ||
                'Unknown Field'
            );
        }
    });

    console.log('Missing Fields:', errors);

    return errors;
}

// handleSupportCoordinatorSubmit(event) {
//     console.log('==============================');
//     console.log('🚀 handleSupportCoordinatorSubmit START');
//     console.log('==============================');

//     event.preventDefault();

//     let fields = event.detail.fields;

//     console.log('📋 Fields Before Update:', JSON.parse(JSON.stringify(fields)));

//     fields.Address__Street__s = this.street;
//     fields.Address__City__s = this.city;
//     fields.Address__StateCode__s = this.province;
//     fields.Address__CountryCode__s = 'AU';
//     fields.Address__PostalCode__s = this.postalcode;
//     fields.Facility__c=this.selctedMultipleFcailityValues[0];
//     fields.Nationality__c = this.Nationality;
//     fields.Languages__c =
//         this.selectedLangs?.length > 0
//             ? this.selectedLangs.join(';')
//             : null;

//     console.log('🏠 Address Values');
//     console.log('Street:', this.street);
//     console.log('City:', this.city);
//     console.log('State:', this.province);
//     console.log('Postal Code:', this.postalcode);

//     console.log('🌏 Nationality:', this.Nationality);
//     console.log('🗣️ Selected Languages:', this.selectedLangs);
//     console.log('🗣️ Languages__c:', fields.Languages__c);

//     console.log('📋 Fields After Update:', JSON.parse(JSON.stringify(fields)));

//     console.log('✅ Submitting Record...');
//     console.log('==============================');

//     event.target.submit(fields);
// }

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

    // =====================================================================
    // HASH ROUTER bridge (additive) — mirroring facilityDataCommunity.
    // =====================================================================
    _suppressEmit = false;
    _lastSubRoute = '';
    _childPopup = '';
    _lastTabSlug = '';
    _lastIsEdit = false;


    get createCurrentStep() { return this._createCurrentStep; }
    set createCurrentStep(val) {
        this._createCurrentStep = val;
        this._syncRecordRoute();
    }

    get staffEditFlag() { return this._staffEditFlag; }
    set staffEditFlag(val) {
        this._staffEditFlag = val;
        this._syncRecordRoute();
    }

    get editstaffflag() { return this._editstaffflag; }
    set editstaffflag(val) {
        this._editstaffflag = val;
        this._syncRecordRoute();
    }
    // Handle subpopup event bubbled from children or grandchildren
    handleSubPopup(e) {
        this._childPopup = e.detail.slug || '';
        this._syncRecordRoute();
    }

    get _recordUid() {
        return (this.satffDataJasonformat && this.recordId && this.satffDataJasonformat[this.recordId]
            && this.satffDataJasonformat[this.recordId].uid) || '';
    }

    get _tabHandlerBySlug() {
        return {
            'employee': 'handleEmployee',
            'tax': 'handleTax',
            'history': 'handleHistory',
            'internalnotes': 'handleInternalNotes'
        };
    }

    _currentTabSlug() {
        const child = this.template.querySelector('c-create-edit-staff-lwc');
        if (child) {
            return child.currentTabSlug();
        }
        return 'employee';
    }

    _selectTab(slug) {
        const child = this.template.querySelector('c-create-edit-staff-lwc');
        if (child) {
            child.selectTab(slug);
        }
    }

    notifySubRoute(subView, replace) {
        if (this._suppressEmit) return;
        // if (!this._recordUid) return;
        if (!this._recordUid && !this.staffEditFlag) return;
        this.dispatchEvent(new CustomEvent('subrouteupdate', {
            detail: { subView, recordId: this.recordId, replace: !!replace },
            bubbles: true,
            composed: true
        }));
    }

    notifyModuleRoot() {
        this._lastSubRoute = '';
        if (this._suppressEmit) return;
        this.dispatchEvent(new CustomEvent('subrouteupdate', {
            detail: { subView: '', recordId: null, replace: true },
            bubbles: true,
            composed: true
        }));
    }

    _activePopupSlug() {
        if (this.showStaffDocumentSection) return 'staff-document';
        if (this.isModalOpen) return 'view-attachment';
        if (this.handleStatusFlag) return 'confirm-status';
        if (this._childPopup) return this._childPopup;
        return '';
    }

    _composeSubRoute() {
        if (this.staffEditFlag) {
            const step = (this.createCurrentStep || 'createstep1').replace('create', '');
            return `create/${step}`;
        }        
        let p = `${this._recordUid}/${this._currentTabSlug()}`;
        const child = this.template.querySelector('c-create-edit-staff-lwc');
        const isEditMode = child ? child.isEdit : false;
        if (isEditMode) {
            const step = child ? child.currentStep : 'step1';
            p += `/edit/${step}`;
        }
        const popup = this._activePopupSlug();
        if (popup) p += `/${popup}`;
        return p;
    }

    // _syncRecordRoute() {
    //     if (this._suppressEmit) return;
    //     // editstaffflag is the authoritative "a record is on screen" signal
    //     if (!this.editstaffflag) return;
    //     if (!this._recordUid) return;

    //     const currentTab = this._currentTabSlug();
    //     if (this._lastTabSlug && currentTab !== this._lastTabSlug) {
    //         this._lastTabSlug = currentTab;
    //         const route = this._composeSubRoute();
    //         this._lastSubRoute = route;
    //         this.notifySubRoute(route, false); // push!
    //         return;
    //     }
    //     this._lastTabSlug = currentTab;

    //     const child = this.template.querySelector('c-create-edit-staff-lwc');
    //     const currentIsEdit = child ? child.isEdit : false;
    //     if (currentIsEdit && !this._lastIsEdit) {
    //         this._lastIsEdit = currentIsEdit;
    //         const route = this._composeSubRoute();
    //         this._lastSubRoute = route;
    //         this.notifySubRoute(route, false); // push!
    //         return;
    //     }
    //     this._lastIsEdit = currentIsEdit;

    //     const route = this._composeSubRoute();
    //     if (route === this._lastSubRoute) return;
    //     this._lastSubRoute = route;
    //     this.notifySubRoute(route, true); // replace!
    // }

    // _staffIdForUid(uid) {
    //     if (!uid || !this.satffDataJasonformat) return '';
    //     const ids = Object.keys(this.satffDataJasonformat);
    //     for (let i = 0; i < ids.length; i++) {
    //         if (this.satffDataJasonformat[ids[i]] && this.satffDataJasonformat[ids[i]].uid === uid) {
    //             return ids[i];
    //         }
    //     }
    //     return '';
    // }

    _syncRouteTimeout;
    _syncRecordRoute() {
        if (this._suppressEmit) return;
        if (this._syncRouteTimeout) {
            clearTimeout(this._syncRouteTimeout);
        }
        this._syncRouteTimeout = setTimeout(() => {
            this._syncRecordRouteActual();
        }, 0);
    }

    _syncRecordRouteActual() {
        if (this._suppressEmit) return;
        
        if (!this.editstaffflag && !this.staffEditFlag) {
            this.notifyModuleRoot();
            return;
        }

        if (this.staffEditFlag) {
            const route = this._composeSubRoute();
            if (route === this._lastSubRoute) return;
            this._lastSubRoute = route;
            this.notifySubRoute(route, true); // replace!
            return;
        }

        if (!this._recordUid) return;

        const currentTab = this._currentTabSlug();
        if (this._lastTabSlug && currentTab !== this._lastTabSlug) {
            this._lastTabSlug = currentTab;
            const route = this._composeSubRoute();
            this._lastSubRoute = route;
            this.notifySubRoute(route, false); // push!
            return;
        }
        this._lastTabSlug = currentTab;

        const child = this.template.querySelector('c-create-edit-staff-lwc');
        const currentIsEdit = child ? child.isEdit : false;
        if (currentIsEdit && !this._lastIsEdit) {
            this._lastIsEdit = currentIsEdit;
            const route = this._composeSubRoute();
            this._lastSubRoute = route;
            this.notifySubRoute(route, false); // push!
            return;
        }
        this._lastIsEdit = currentIsEdit;

        const route = this._composeSubRoute();
        if (route === this._lastSubRoute) return;
        this._lastSubRoute = route;
        this.notifySubRoute(route, true); // replace!
    }
    _staffIdForUid(uid) {
        if (!uid || !this.satffDataJasonformat) return '';
        const ids = Object.keys(this.satffDataJasonformat);
        const lowerUid = uid.toLowerCase();
        for (let i = 0; i < ids.length; i++) {
            if (this.satffDataJasonformat[ids[i]] && 
                this.satffDataJasonformat[ids[i]].uid && 
                this.satffDataJasonformat[ids[i]].uid.toLowerCase() === lowerUid) {
                return ids[i];
            }
        }
        return '';
    }    

    _openPopupBySlug(slug) {
        if (slug === 'staff-document') {
            this.showStaffDocumentSection = true;
        } else if (slug === 'view-attachment') {
            this.isModalOpen = true;
        } else if (slug === 'confirm-status') {
            this.handleStatusFlag = true;
        } else {
            // Forward to nested child LWC
            setTimeout(() => {
                const child = this.template.querySelector('c-create-edit-staff-lwc');
                if (child) child.openPopup(slug);
            }, 300);
        }
    }

 @api async openByUID(uid, tab, isEdit) {
    this._suppressEmit = true;
    try {
        let staffId = this._staffIdForUid(uid);
        let staffRecord = null;
        
        // ✅ Extract step from tab
        let stepNumber = null;
        if (tab && typeof tab === 'string') {
            const stepMatch = tab.match(/step(\d+)/);
            if (stepMatch) {
                stepNumber = stepMatch[1];
                console.log(`✅ Step extracted: step${stepNumber}`);
            }
        }
        
        if (!staffId) {
            const response = await fetchStaff({ recordId: uid });
            if (response && response.Id) {
                staffRecord = response;
                if (!this.satffDataJasonformat) {
                    this.satffDataJasonformat = {};
                }
                this.satffDataJasonformat[response.Id] = {
                    "uid": response.Staff_UID__c || '',
                    "street": response.Address__Street__s,
                    "city": response.Address__City__s,
                    "stateCode": response.Address__StateCode__s,
                    "countryCode": response.Address__CountryCode__s,
                    "postalCode": response.Address__PostalCode__s,
                    "childRecords": response.Child_Staffs__r,
                    "preTaxvalue": response.Pre_Tax_Calculator__c,
                    "pretaxone": response.Pre_Tax_One_Value__c,
                    "pretaxtwo": response.Pre_Tax_Two_Value__c,
                    "pretaxThree": response.Pre_Tax_Three_Value__c,
                    "pretaxFour": response.Pre_Tax_Four_Value__c,
                    "pretaxFive": response.Pre_Tax_Five_Value__c,
                    "postTax": response.Post_Tax__c,
                    "primaryVal": response.Make_Primary_as_Approver__c,
                    "secondaryVal": response.Make_Secondary_as_Approver__c,
                    "voluntaryContribution": response.Voluntary_Contribution__c,
                    "ContributionCurrency": response.Voluntary_Contribution_Fixed__c,
                    "ContributionPercent": response.Voluntary_Contribution_Percent__c,
                    "ContributionNone": response.Voluntary_Contribution_None__c,
                    "status": response.Status__c
                };
                staffId = response.Id;
            }
        }

        if (staffId) {
            // ✅ Get child reference and set targetStep
            const child = this.template.querySelector('c-create-edit-staff-lwc');
            if (child && stepNumber) {
                child.targetStep = 'step' + stepNumber;
                console.log(`✅ Step set on child BEFORE load: step${stepNumber}`);
            }
            
            // ✅ Dispatch event with skipFacilityChange flag
            let rec = staffRecord;
            if (!rec && this.staffList) {
                rec = this.staffList.find(c => c.Id === staffId);
            }
            if (rec) {
                let facilities = [];
                if (rec.Staff_Facilities__r) {
                    facilities = rec.Staff_Facilities__r;
                } else if (rec.Facility__c) {
                    facilities = [{ Facility__c: rec.Facility__c, Facility__r: { Name: rec.Facility__r?.Name } }];
                }
                
                if (facilities && facilities.length > 0) {
                    const activeFacs = facilities.map(f => ({
                        id: f.Facility__c,
                        name: f.Facility__r?.Name
                    })).filter(f => f.id);
                    
                    if (activeFacs.length > 0) {
                        this.dispatchEvent(new CustomEvent('recordfacilityresolved', {
                            bubbles: true,
                            composed: true,
                            detail: {
                                facilities: activeFacs,
                                isApplyFilter: true,
                                skipFacilityChange: true  // ✅ ADD THIS FLAG
                            }
                        }));
                    }
                }
            }
            
            // ✅ Call loadStaffData WITHOUT step parameter
//             this.loadStaffData(staffId);
            
//             setTimeout(() => {
//                 // ✅ Clean tab name
//                 let cleanTab = tab || 'employee';
//                 if (cleanTab.includes('/')) {
//                     cleanTab = cleanTab.split('/')[0];
//                 }
//                 this._selectTab(cleanTab);
                
//                 // if (isEdit) {
//                 //     const childAfter = this.template.querySelector('c-create-edit-staff-lwc');
//                 //     if (childAfter) {
//                 //         childAfter.startEdit();
//                 //     }
//                 // }
// // AFTER (Replaced lines 6055–6068):
//             if (isEdit) {
//                 const childAfter = this.template.querySelector('c-create-edit-staff-lwc');
//                 if (childAfter) {
//                     childAfter.startEdit();
//                     if (stepNumber) {
//                         childAfter.setStep('step' + stepNumber);
//                     } else {
//                         const stepInTab = (tab || '').split('/').find(p => /^step[1-5]$/.test(p));
//                         if (stepInTab) {
//                             childAfter.setStep(stepInTab);
//                         }
//                     }
//                 }
//             }


//             }, 300);
//         }
            await this.loadStaffData(staffId);
            
            setTimeout(() => {
                let cleanTab = tab || 'employee';
                if (cleanTab.includes('/')) {
                    cleanTab = cleanTab.split('/')[0];
                }
                this._selectTab(cleanTab);
                
                if (isEdit) {
                    const childAfter = this.template.querySelector('c-create-edit-staff-lwc');
                    if (childAfter) {
                        childAfter.startEdit();
                        const targetStep = stepNumber ? ('step' + stepNumber) : ((tab || '').split('/').find(p => /^step[1-5]$/.test(p)) || 'step1');
                        childAfter.setStep(targetStep);
                    }
                }
            }, 500);
        }
    } catch (e) {
        console.error('openByUID error:', e);
    } finally {
        this._suppressEmit = false;
    }
}
    @api openCreate(step) {
        this.handleCreateNewStaff(step);
    }

    _restoreFromUrlHash() {
        const parts = (window.location.hash || '')
            .replace(/^#\/?/, '')
            .split('/')
            .filter(Boolean);
        const hasCreate = parts.includes('create');
        if (hasCreate) {
            const createIdx = parts.indexOf('create');
            const step = parts[createIdx + 1] || 'step1';
            this._suppressEmit = true;
            try {
                this.handleCreateNewStaff('create' + step);
            } finally {
                this._suppressEmit = false;
            }
            this._lastSubRoute = this._composeSubRoute();
            return true;
        }
            
        const uidIdx = parts.findIndex((p) => /^stf-/i.test(p));
        if (uidIdx < 0) return false;
        const uid = parts[uidIdx];
        const tab = parts[uidIdx + 1] || 'employee';
        const modes = parts.slice(uidIdx + 2);
        const isEdit = modes.includes('edit');
        const step = modes.find((m) => /^step[1-5]$/.test(m));
        const popup = modes.find((m) => m !== 'edit' && !/^step[1-5]$/.test(m));
        const staffId = this._staffIdForUid(uid);
        if (!staffId) return false;
        this._suppressEmit = true;
        try {
            this.loadStaffData(staffId);
            setTimeout(() => {
                this._selectTab(tab);
                const child = this.template.querySelector('c-create-edit-staff-lwc');
                if (isEdit) {
                    if (child) {
                        child.startEdit();
                        if (step) child.setStep(step);
                    }
                }
                if (popup) {
                    this._openPopupBySlug(popup);
                }
            }, 300);
        } finally {
            this._suppressEmit = false;
        }
        this._lastSubRoute = this._composeSubRoute();
        return true;
    }
    // manendra added for sorting the data in table
        handleSort(event) {
            const field = event.currentTarget.dataset.field;
            if (!field) {
                return;
            }
            if (this.sortField === field) {
                this.sortDirection =
                    this.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                this.sortField = field;
                this.sortDirection = 'asc';
            }
            Object.keys(this.sortIcons).forEach(key => {
                this.sortIcons[key] = '';
            });
            this.sortIcons[field] =
                this.sortDirection === 'asc'
                    ? 'arrow_upward'
                    : 'arrow_downward';
            this.sortIcons = { ...this.sortIcons };
            this.pageNumber = 1;
            
        }
 
    //end

    handleBankFieldChange(event) {
        const fieldName = event.target.name;
        const value = event.target.value || '';

        if (fieldName === 'bsbField') {
            this.bsbValue = value;
        }

        if (fieldName === 'accountNumberField') {
            this.accountNumberValue = value;
        }

        if (fieldName === 'accountNameField') {
            this.accountNameValue = value;
        }
    }
}
import { LightningElement, track, wire, api } from "lwc";
import getParticipantData from "@salesforce/apex/AddShiftParticipantView.getParticipantData";
import organizationDetails from "@salesforce/apex/InvoiceHandler.organizationDetails";
import fetchFacilitiessForRoster from "@salesforce/apex/HrHomeHandler.fetchFacilitiessForRoster";
import getStaffData from "@salesforce/apex/AddShiftStaffView.getStaffData";
import getNumberOfRecurrences from "@salesforce/apex/RosterCreationRecurringHnadler.getNumberOfRecurrences";
import StaffsRolesWiseList from "@salesforce/apex/StaffController.StaffsRolesWiseList";
//import createAddShift from "@salesforce/apex/RosterCreation.createAddShift";
import getAvailableStaff from "@salesforce/apex/AddShiftController.getAvailableStaff";
import fetchFacilitiess from "@salesforce/apex/ClientSearchController.fetchFacilitiess";
import getClientFunds from "@salesforce/apex/ServiceSupportPlanHandler.getClientFunds";
import getNDISServiceLineItem from "@salesforce/apex/ServiceSupportPlanHandler.getNDISServiceLineItem";
import getFacilityAddress from "@salesforce/apex/AddShiftController.getFacilityAddress";
import { ShowToastEvent } from "lightning/platformShowToastEvent";
import getClientById from "@salesforce/apex/ClientDataController.getClientById";
import getSeriveList from "@salesforce/apex/ServiceSupportPlanHandler.getServicesByShift";
import getAddShiftDataById from "@salesforce/apex/AddShiftController.getAddShiftDataById";
import { refreshApex } from "@salesforce/apex";
import { deleteRecord } from "lightning/uiRecordApi";
import generateAndSendNotification from "@salesforce/apex/MobileAppNotificationsV2.generateAndSendNotification";
import getJSONdata from "@salesforce/apex/GeoTaggingfromAWS.getS3JsonData";
import { loadScript, loadStyle } from "lightning/platformResourceLoader";
import LEAFLET from "@salesforce/resourceUrl/leaflet";
import getServicesByDate from "@salesforce/apex/ServiceSupportPlanHandler.getServicesByDate";
import getStaffByStatus from "@salesforce/apex/StaffController.getStaffByStatus";
import getOverlappingShiftsData from "@salesforce/apex/AddShiftParticipantView.getOverlappingShiftsData";
import getFatigueData from "@salesforce/apex/RosterCreation.getFatigueData";
import HolidaysPopup from "@salesforce/apex/RosterCreationRecurringHnadler.HolidaysPopup";
import assignShifts from "@salesforce/apex/RosterAutoScheduleHandler.assignShifts";
import currnetLoggedInFcaility from "@salesforce/apex/RosterAutoScheduleHandler.currnetLoggedInFcaility";
import Id from "@salesforce/user/Id";
import { getRecord } from "lightning/uiRecordApi";
import UserEmail from "@salesforce/schema/User.Email";
import publishShifts from "@salesforce/apex/RosterAutoScheduleHandler.publishShifts";
//import getCatalogueData from "@salesforce/apex/StaffAvailabilityController.getCatalogueData";
import getCatalogueData from "@salesforce/apex/CatalogueDataHandler.getCatalogueData";
import GOOGLE_API_KEY from "@salesforce/label/c.Google_Geocode_API_Key";
import Loading_Logo from "@salesforce/resourceUrl/Loading_Logo";
import getFundsData from "@salesforce/apex/RosterCreation.getFundsData";
import deleteCheckList from "@salesforce/apex/ShiftwithStaffController.deleteCheckList";
import sendShiftEmails from "@salesforce/apex/StaffEmailNotificationController.sendShiftEmails";
import getfacilityById from "@salesforce/apex/FacilityController.getfacilityById";
import validateSegments from "@salesforce/apex/CustomShiftsValidations.validateSegments";
import getPublishData from "@salesforce/apex/RosterAutoScheduleHandler.getPublishData";
import processSingleShift from "@salesforce/apex/StaffAvailabilityController.processSingleShift";
import fetchStaff from "@salesforce/apex/StaffController.fetchStaff";
import getShiftsTypeByFacility from "@salesforce/apex/RosterInvoicesHandler.getShiftsTypeByFacility";
import getShiftTypes from "@salesforce/apex/AddShiftParticipantView.getShiftTypes";
//import createUnassignedShift from "@salesforce/apex/RosterCreation.createUnassignedShift";
import unAssignedList from "@salesforce/apex/RosterCreation.unAssignedList";
import createShift from "@salesforce/apex/RosterCreationVersionTwo.createShift";
import validateAndEnrichShifts from "@salesforce/apex/SplitShiftValidations.validateAndEnrichShifts";
import validateStaffAvailabilityWithReasons from '@salesforce/apex/RosterCreation.validateStaffAvailabilityWithReasons';
import fetchBulkRoles from '@salesforce/apex/FacilityController.fetchBulkRoles';
import checkShiftWithinAvailability from '@salesforce/apex/StaffAvailabilityValidation.checkShiftWithinAvailability';
import shiftComplianceValidations from '@salesforce/apex/ShiftComplianceController.shiftComplianceValidations';
import getBrokenShiftsData from '@salesforce/apex/BrokenShiftValidations.getBrokenShiftsData';
import getParticipantForms  from '@salesforce/apex/RosterFormsHandler.getParticipantForms';
import getRecurringShiftDates  from '@salesforce/apex/AddShiftStaffView.getRecurringShiftDates';
import updateRecurringShiftChecklist  from '@salesforce/apex/AddShiftStaffView.updateRecurringShiftChecklist';
import UsrRoleName from "@salesforce/schema/User.User_Type__c";
import getDayDetails from '@salesforce/apex/AddShiftStaffView.getDayDetails';
import getRosterCopyPreview from '@salesforce/apex/RosterTemplateController.getRosterCopyPreview';
import deleteShiftServices from '@salesforce/apex/AddShiftStaffView.deleteShiftServices';
import checkStaffConflicts from '@salesforce/apex/RosterStaffConflictController.checkStaffConflicts';
import getOtherGroupShiftDetails from '@salesforce/apex/groupShiftsServiceTypesAndItemsHandler.getOtherGroupShiftDetails';
import deleteShifts from '@salesforce/apex/AddShiftStaffView.deleteShifts';
import getStaffById1 from '@salesforce/apex/StaffController.getStaffById1';
import getShiftHistory from '@salesforce/apex/ShiftWithStaffHistoryController.getShiftHistory';
import getServicesByShiftImperative from '@salesforce/apex/ServiceSupportPlanHandler.getServicesByShiftImperative';
import getShiftDataByShiftId from '@salesforce/apex/AddShiftController.getShiftDataByShiftId';
import deleterecurShifts from "@salesforce/apex/AddShiftStaffView.deleterecurShifts";
import deleteShiftNotification from '@salesforce/apex/AddShiftStaffView.deleteShiftNotification';
import updateShiftCancellation from '@salesforce/apex/AddShiftController.updateShiftCancellation';
import processReview from '@salesforce/apex/OnDemandShiftReviewHandler.processReview';

export default class TesseractAppsParticipantView extends LightningElement {
 
  @track participantData = {}; // Store participant data
    @api facilityeventtriggered;
  expandedCardIds = new Set();
  @track error; // Store errors
  @track searchName = ""; // Search input
  @api isExpandedView = false;
  @api isCompactView = false;

  @api startDate = null;
  @api endDate = null;
  @api facIdlist = [];
  @api chosenRole = [];
  @api choosenShiftType = [];
  @api choosenStatus = [];
  @api orgId = "";
  @api weekDataJson = "";
  @track openParticipantshiftView = false;
  @track participantDataflag = true;
  @track currentStartDate;
  @track currentEndDate;
  @track weekDaysWithDates = [];
  @track currentStartOfWeek; // Tracks the start of the current week
  @track monthName;
  @track OrgNisationRoles = [];
  @track facilityOptions = [];
  @track facilityValue = [];
  // @track orgId;
  @track staffData = [];
  // @track isModalOpen = false;
  _isModalOpen = false;
  get isModalOpen() { return this._isModalOpen; }
  set isModalOpen(val) {
    this._isModalOpen = val;
    this.dispatchEvent(new CustomEvent('subpopup', {
      detail: { slug: val ? 'more-shifts' : '' },
      bubbles: true,
      composed: true
    }));
    this.dispatchEvent(new CustomEvent('childstatechange', { bubbles: true, composed: true }));
  }

  @track modalStyle = "";
  // @track documentExpired = false;
  @track RostersDataRoleWise = [
    {
      RoleName: "",
      isExpanded: false,
      weekQuantity: [],
      weekData: [],
      staffData: []
    }
  ];
  @track isPopoverVisible = false;

  @track SelctedComboBoxRole;
  @track SelectedComboBoxFacility;
  @track isTooltip = false;
  @track shiftTooltipInformation = {};
  get options() {
    return [
      { label: "Accepted", value: "Accepted" },
      { label: "In Progress", value: "InProgress" },
      { label: "Completed", value: "Completed" }
    ];
  }
  @track activeSections = [];
  @track isStaffView = true;
  @track isCalenderShiftView = false;
  @track shiftUIDFormula = '';
  @track address = {
    street: null,
    citySuburb: null,
    country: null,
    provinceState: null,
    postalcode: null,
    latitude: null,
    longitude: null
  };
  @track ChekListrows = []; // Array to store the dynamic rows
  comboboxOptions = [
    { label: "Give Meds", value: "Give Meds" },
    { label: "Check BP", value: "Check BP" },
    { label: "Sugar Level Test", value: "Sugar Level Test" }
  ];
  @track recurOptions = [
    { label: "Daily", value: "Daily" },
    { label: "Fortnightly", value: "Fortnightly" },
    { label: "Weekly", value: "Weekly" },
    { label: "Monthly", value: "Monthly" }
  ];
  @track SplitShiftRows = [];
  @track recurEveryOptions = [];
  @track RecurLabel = "Day";
  @track RecurValue;
  @track isRecurWeekFlag = false;
  @track isRecurmontlyFlag = false;
  @track recurEveryValue;
  @track recurEndDate;
  @track recurOccurencesValue = 0;
  @track addShiftData = {};
  @track partcipantServiceData = {
    staffHoulrlyrate: 0,
    splitShift: false,
    splitShiftStartTime: null,
    splitShiftEndTime: null,
    seviceParticipantId: null,
    serviceType: null,
    serviceState: null,
    serviceSupportPlanId: null,
    fundTrackerId: null,
    serviceTypeName: null
  };
  @track finalAddShiftData = {
    shiftaddress: null,
    shiftDetails: null
  };
  @track monthOfDay = 0;
  @track weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];
  @track selectedDays = [];
  @track monthLyOptions = [];
  @track staffComboBoxOptions = [];
  @track staffOptions = [];
  @track shiftTypeOptions = [
    { label: "General", value: "General" },
    { label: "Morning", value: "Morning" },
    { label: "Afternoon", value: "Afternoon" },
    { label: "Night", value: "Night" },
    { label: "Custom", value: "Custom" },
    { label: "Sleepover Shift", value: "Sleepover Shift" }
  ];
  @track longShiftOptions = [
    { label: "Morning", value: "Morning" },
    { label: "Afternoon", value: "Afternoon" },
    { label: "Night", value: "Night" },
    { label: "Sleepover Shift", value: "Sleepover Shift" }
  ];
  @track StaffHourlyRates = {};
  @track AddShiftDayName;
  @track AddShiftAdrress = {};
  @track AddShiftRecurringCheckboxValue = false;
  @track participantoptions = [];
  @track isSplitCheckbox = false;
  @track fundOption = [];
  @track SplitShiftRowId;
  @track TotalFunds;
  @track NdisServiceGroupName = false;
  @track servicePlan;
  @track stateValue = "";
  @track hourlrRateLabel = "Rate($/hr)";
  @track hourlyrateDisable = true;
  @track participantIdInEdit;
  get stateOptions() {
    return [
      { label: "ACT", value: "ACT__c" },
      { label: "NSW", value: "NSW__c" },
      { label: "NT", value: "NT__c" },
      { label: "QLD", value: "QLD__c" },
      { label: "SA", value: "SA__c" },
      { label: "TAS", value: "TAS__c" },
      { label: "VIC", value: "VIC__c" },
      { label: "WA", value: "WA__c" }
    ];
  }
  @track serviceGroupName = [];
  @track ServiceStaffValue;
  @track AddShiftServicesData = [];
  @track serviceParticipant;
  @track serviceTableAddButton = false;
  @track serviceStaffHourlyRate = 0;
  @track isDisableParticipantCheckBox = false;
  @track isDisableSaveButton = false;
  @track addNewAddressCheckBox = false;
  @track facilityAddressCheckbox = false;
  @track participantAddressCheckBox = false;
  @track checkListDescription = "";
  @track isPublishShift = false;
  @track rosterPublishDateAndRole = {};
  @track tableFlagFromParent = false;
  @track shiftStaffId = "";
  @track servicesList = []; // To hold the services data
  wiredServicesResult;
  @track isEditShiftScreenFlag = false;
  @track AddShiftIncludePartcipants = false;
  @track isIncludeParticipants = false;
  @track isServiceEdit = false;
  @track serviceEditID = false;
  @track tooltipStyle = "";
  @track isTooltip = false;
  @track tooltipStyle = ""; // Dynamically sets tooltip position
  @track shiftTooltipInformation = {};
  @track isShowSpinner = false;
  wiredStaffData;
  @track startDate;
  @track endDate;
  @track ServiceTypeIdInParticipant;
  @track isAnotherParticipantCreationInEdit = false;
  @track includeParticipantEvent = false;
  @track postInsertOperation = false;
  @track disablePostInsertButtons = false;
  @track isNewInsertOperation = false;
  @track disableServiceSection = false;
  @track createShiftlabel = "Create Shift";
  @track isDisbaleServiceButton = false;
  @track isCreateShiftButton = true;
  @track parentAddShiftId = "";
  @track isVisibleCreateServicesButton = true;
  @track isVisiblePlusIcon = true;
  @track isParticipanTViewEnable = false;

  get weekDaysWithDatesJSON() {
    return JSON.stringify(this.weekDaysWithDates);
  }
  @track serviceEditTotalFund = [];
  @track serviceEditFundOption = [];
  @track serviceEditGroupName = [];
  @track NdisServiceGroupNameinEdit = false;
  @track ServiceTypeEditvalue = false;
  @track ServiceStateEditValue = "";
  @track ServiceEditNdisValue;
  @track searchName = "";
  @track searchTimeout;
  @track organisationShiftTimes;
  @track startTimeSelectedHour;
  @track startTimeSelectedminute;
  @track endtimeSelectedHour;
  @track endtimeSelectedminute;
  @track startTimeAMPM;
  @track endTimeAMPM;
  @track SplitShiftVisible = true;
  @track disableTimeButton = false;
  isListening = false;
  showMuteIcon = false;
  showClearIcon = false;
  recognition;
  @track showLocation = false;
  @track jsonData;
  @track mapMarkers = [];
  @track selectedShiftStatus;
  @track isShowMap = false;
  @track hideLocation = false;
  @track isMapLoaded = false;
  @track map;
  @track jsonData;
  leafletInitialized = false;
  polyline;
  @track recurTemplate = false;
  @track sectionFlags = {};
  @track moreShiftlist = [];
  colors = ["#008000", "#FFD700", "#FF0000", "#0000FF"]; // Green, Yellow, Red, Blue

  @track staffComboBoxRoles = [];
  wiredRolesStaffData;
  @track RolesStaffId;
  @track roleOptions = [];
  @track ServiceWarningMessage = false;
  @track participantServiceDeleteInfo = {};
  @track shiftDeleteCOnfirmationInfo = {};
  @track shiftDeleteConfirmation = false;
  @track headingLabel = "Create Service";
  @track riskIndex;
  @track fatigueManagementFlag = false;
  @track cutsomShiftTemplate = false;
  @track IsLongShift = false;
  @track LongShiftTimeSlots = {};
  @track rateRows = [];
  @track rows = [
    {
      id: "1",
      label: "Classification",
      isIcon: true,
      direction: "arrowup",
      iconName: "utility:arrowup",
      directionLabel: "Low to High"
    },
    {
      id: "2",
      label: "Risk Index",
      isIcon: true,
      direction: "arrowup",
      iconName: "utility:arrowup",
      directionLabel: "Low to High"
    },
   /*  { id: "3", label: "Employment Type", isRadio: true, value: "Permanent" }, */
    { id: "3", label: "Employment Type", isCheckboxGroup: true, value: ["Permanent"]},
    { id: "4", label: "Preferred Staff", isCheckbox: true, value: false },
    { id: "5", label: "Fatigue Management", isCheckbox: true, value: false },
    { id: "6", label: "Geo Location", isSlider: true, value: 50 }
  ];
 

  @track currentUserEmail;
  @track usererror;

@track isCtrlHeld = false;


  tLogoUrl = `${Loading_Logo}/TLogo.png`;
  tImageUrl = `${Loading_Logo}/T.png`;

  get logoUrl() {
    return this.tLogoUrl;
  }

  get imageUrl() {
    return this.tImageUrl;
  }

  _isPrintMode = false;
printPrepared = false;

@api
set isPrintMode(value) {

    this._isPrintMode = value;

    console.log('Child received isPrintMode =', value);

    if (value) {

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {

                this.prepareRosterForPrint();

            });
        });

    } else {

        this.printPrepared = false;

        const body = this.template.querySelector('[data-id="calendarBody"]');
        if (body) {
            body.classList.remove('print-body');
        }

        const header = this.template.querySelector('[data-id="calendarHeader"]');
        if (header) {
            header.classList.remove('print-header');
        }
    }
}

get isPrintMode() {
    return this._isPrintMode;
}

  @track autoschdulePopup = false;
  @track publishTempalte = false;
  @track HolidaySaveButton = true;
  @track isOriginalStaffChanged = false;
  @track ShiftwithStafftoApexId = null;
  @track recurEndDateFormattedDate;
  @track deletedChecklist = [];
  @track finalSelectedFacilities = [];
  @track RecurringWithIncludeAndNewParticipants = false;
  @track isSingleClassForServiceCreation = true;
  @api loggedInUserType;
  @track publishEndDate = "";
  @track publishStartDate = " ";
  @track isPublishDisable = true;
  @track isParticipantServiceCreated = false;
  @track isCheckboxChecked = false;
  @track isPublishDisable = true;
  @track shiftPublishStatus = "";
  @track otherThanNdis = false;
  @track AllStaffListBasedOnRoles = [];
  @track RoleFilter = [];
  @track shiftNameOptions = [];
  @track shiftTimeMap = new Map();
  @track shiftStatusUnassigned;
  @track shiftwithstaffIdUnassigned;
  @track facilityPreferredName;
  @track participantPreferredName;
  @track staffPreferredName;
  @track enableTimeRounding=false;
  staticChecklistItems = [
    { id: "1", label: "Daily Tablets Check" },
    { id: "2", label: "Vitamin Tablets Check" },
    { id: "3", label: "Pet walk" },
    { id: "4", label: "Check Blood Pressure every 3 Hours" },
    { id: "5", label: "Blood Test" },
    { id: "6", label: "Switch off all Lights before leaving" },
    { id: "7", label: "Morning Walk" },
    { id: "8", label: "Evening Walk" },
    { id: "9", label: "Morning News Reading" },
    { id: "10", label: "Physical Exercise" },
    { id: "11", label: "Pet Food Check" },
    { id: "12", label: "Physical Hand Rotation" }
  ];
  @track customShift = false;
  @track rowShiftTypeEnable = false;
  @track rowShiftTimingsEnable = false;

  @track AddShiftAndServices = [];
  @track groupShift = false;
  @track splitShift = false;
  // @track showServiceItemModal = false;
  _showServiceItemModal = false;
  get showServiceItemModal() { return this._showServiceItemModal; }
  set showServiceItemModal(val) {
    this._showServiceItemModal = val;
    this.dispatchEvent(new CustomEvent('subpopup', {
      detail: { slug: val ? 'service-item' : '' },
      bubbles: true,
      composed: true
    }));
    this.dispatchEvent(new CustomEvent('childstatechange', { bubbles: true, composed: true }));
  }  
  @track currentRowIndex = null;
  @track serviceItemSearch = "";
  @track disable;
  @track geolabel = "Shift Location";
  @track mapMarkersOnly;
  @track jsonData2;
  @track pendingSaveOperation = false;
  @track pendingAddRowOperation = false;
  @track pendingStaffId = null;
  @track bypassFatigueCheck = false;
  @track pendingStaffName = null;
  @track pendingRowIndex = 0;
  @track addshiftMaxDuration = 0;
  @track shiftTypeDurations = {};
  @track selectedParticipantLabel='Select Participant';
  @track hourlyRateEditable=false;
  @track disableNotification=false;
  @track shiftAddressInRosterSettings='';
  // @track showErrorModal=false;
  _showErrorModal = false;
  get showErrorModal() { return this._showErrorModal; }
  set showErrorModal(val) {
    this._showErrorModal = val;
    this.dispatchEvent(new CustomEvent('subpopup', {
      detail: { slug: val ? 'error' : '' },
      bubbles: true,
      composed: true
    }));
    this.dispatchEvent(new CustomEvent('childstatechange', { bubbles: true, composed: true }));
  }  
  @track staffDateConflicts = [];
  @track originalServiceAmounts = {};
  @track selectedViewType;
  @track unavailableStaffNames =[];
  @track unavailableMarkedStaff  =[];
  @track rejectedStaffNames=[];
  @track fatigueStaffNames=[];
  @track schadsSleepoverWarningStaff = [];
  @track unavailableTemplate=false;
  @track unassignedFlagConfirmation=false;
  @track handleUnassignedConfirmationCompleted=false;
  @track finalEndStaffRows
  @track finalEndRecurrenceDates;
  @track shiftPenaltyMode;
  @track brokenShift=false;
  @track extendedBrokenMeta = {
           breakOne: 0,
           breakTwo: 0,
           doubleRate: 0,
           extraHours: 0,
           brokenBreakStartOne:null,
           brokenBreakEndOne:null,
           brokenBreakStartTwo:null,
           brokenBreakEndTwo:null,
       };
 refreshTimestamp;
 _calendarView;
  @track orignalShiftTime;
  @track showExtendedBrokenUI = false;
    @track extendedBrokenMeta = {
        breakOne: 0,
        breakTwo: 0,
        doubleRate: 0,
        extraHours: 0,
        brokenBreakStartOne:null,
        brokenBreakEndOne:null,
        brokenBreakStartTwo:null,
        brokenBreakEndTwo:null,
    };
    // @track showFormsModal = false;
     @track showExtendedBrokenUI = false;
     _showFormsModal = false;
     get showFormsModal() { return this._showFormsModal; }
     set showFormsModal(val) {
       this._showFormsModal = val;
       this.dispatchEvent(new CustomEvent('subpopup', {
         detail: { slug: val ? 'forms' : '' },
         bubbles: true,
         composed: true
       }));
       this.dispatchEvent(new CustomEvent('childstatechange', { bubbles: true, composed: true }));
     }    
    @track currentRowIndex = null;
    @track allParticipantForms = [];    
    @track selectedParticipantForms = [];
    @track openRecurCheckList=false;
    @track recuringShiftsToDelete=[];
    @track recurringDatesForChild;
    @track recurredShiftsDelete = false;
    @track selectedShiftMode='Active';
    @track currentUserRole;
    @track fundVisibility;
    // @track showUnavailableParticipantModal=false;
    _showUnavailableParticipantModal = false;
    get showUnavailableParticipantModal() { return this._showUnavailableParticipantModal; }
    set showUnavailableParticipantModal(val) {
      this._showUnavailableParticipantModal = val;
      this.dispatchEvent(new CustomEvent('subpopup', {
        detail: { slug: val ? 'unavailable-participant' : '' },
        bubbles: true,
        composed: true
      }));
      this.dispatchEvent(new CustomEvent('childstatechange', { bubbles: true, composed: true }));
    }    
    @track participantAvailabilityMap={};
    @track unavailableParticipants=[];
    // @track showUnavailableParticipantModal=false;
    @api get isEdit() { return false; }
    @api get currentStep() { return ""; }
    @api currentTabSlug() { return ""; }
    @api selectTab(slug) {}
    @api startEdit() {}
    @api setStep(step) {}
    @api openPopup(slug) {
      if (slug === 'more-shifts') this.isModalOpen = true;
      else if (slug === 'service-item') this.showServiceItemModal = true;
      else if (slug === 'error') this.showErrorModal = true;
      else if (slug === 'forms') this.showFormsModal = true;
      else if (slug === 'unavailable-participant') this.showUnavailableParticipantModal = true;
    }   
    

    @api openShiftCreate() {
      this.participantDataflag = false;
      this.openParticipantshiftView = true;
      this.isEditShiftScreenFlag = false;
      this.isCreateShiftButton = true;
      this.emptyFields();
      this.AddShiftAndServices = [this.initRow()];
      this.openParticipantshiftView = true;
      if (this.chosenRole && this.chosenRole.length > 0) {
          this.addShiftData.AddShiftRole = this.chosenRole[0];
      }
      const today = new Date().toISOString().split('T')[0];
      this.addShiftData.AddShiftStartDate = today;
      this.dispatchEvent(new CustomEvent("shiftcreationparticipantview", {
          detail: { isEdit: false }
      }));
    }

    @api openShiftEdit(shiftStaffId, serviceId) {
      this.openEditShiftScreen(shiftStaffId, serviceId);
    }    
    @track enableSilValue;
    _selectedServiceMap = new Map();
    _selectedServiceList = [];
    isEqualAmountCheckboxEnabled = false;
    isEqualAmountChecked = false;
    @track selectedBulkEditShiftId='';
    @track bulkEditShiftOptions=[];

    // backup original amounts
    originalAmountsMap = {};
    @track staffReassignLabel='';
    @track deletedServiceIds=[];
    @track selectedGroupShift=[];
    @track otherGroupShiftShiftIds  = [];
    @track displayParticipantDropDown=false;
    @track showHourlyRateModal = false;
    @track hourlyRateStaffId = null;
    @track hourlyRateStaffName = '';
    @track hourlyRateFacilityName = '';
    @track isHistoryModalOpen =false;
    @track historyData=[];
    @track timingEditReason;
    @track isBreakEdited=false;
      showDeclineModal = false;
      rejectionReason = '';
      reviewerComment = '';
    @track isOnDemandShift=false;
    @track isOnDemandShiftAssigned=false;
    @track showDeclineButton =false;
     

  

  @api 
  get calendarview() {
      return this._calendarView;
  }
  set calendarview(value) {
      this._calendarView = value;
      this.selectedViewType = value;

      // 🔥 This runs whenever parent updates the value
      console.log('Received new view type:', value);
      console.log('Received new view type:', this._calendarView);
  }

  @api
  updateFlags() {
    //  this.participantData = false;
    this.autoschdulePopup = true; // Only this flag becomes true
    console.log("Child flags updated:", this.firstFlag, this.secondFlag);
  }
  @api
  openPublishFlag() {
    console.log('this.startDate ==> '+this.startDate);
    console.log('this.endDate ==> '+this.endDate);
    this.publishTempalte = true;
    this.isPublishDisable = true;
    this.publishEndDate =this.endDate;
    this.publishStartDate = this.startDate;
    this.isCheckboxChecked = false;
  }
  @api isautoschedulepopup;
  _listenerAdded
  // Called when the component is initialized
  renderedCallback() {
    // Check if leaflet resources are already loaded
    console.log("RENDERED IN Participant View");
    if (this.leafletInitialized) {
      return;
    }

    console.log('Participant rendered. isPrintMode in participant view =', this.isPrintMode);

    // Load Leaflet.js and Leaflet.css files
    Promise.all([
      loadScript(this, LEAFLET + "/leaflet.js"),
      loadStyle(this, LEAFLET + "/leaflet.css")
    ])
      .then(() => {
        this.leafletInitialized = true;
      })
      .catch((error) => {
        console.error("Error loading Leaflet:", error);
      });

      if (!this._listenerAdded) {
        console.log("✅ Adding roster paste keydown listener");

        this.handleRosterPasteShortcutBound =
            this.handleRosterPasteShortcut.bind(this);

        console.log("🔗 Bound handler created", this.handleRosterPasteShortcutBound);

        this.template.addEventListener(
            "keydown",
            this.handleRosterPasteShortcutBound
        );

        console.log("🎯 Keydown listener attached to template");

        this._listenerAdded = true;
        console.log("📌 _listenerAdded =", this._listenerAdded);
    } else {
        console.log("⏭️ Listener already added. Skipping.");
    }
  }
  _refreshParticipant;

@api
set refreshparticipant(value) {
    this._refreshParticipant = value;
    console.log('roster template refresh  ')
   
    if (value) {
        this.handleRefresh();
    }
}

@api
navigateToToday() {
    console.log('🚀 navigateToToday() called from Participant View');
    
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    if (this.isDateInCurrentView(todayStr)) {
        console.log('✅ Today is in current view → scrolling only');
        this.scrollToTodayColumn();
        return;
    }
    
    // Today not in current view - request parent to reload
    console.log('🔄 Today not in current view → requesting parent reload');
    this.dispatchEvent(new CustomEvent('todayrequested', {
        detail: { date: todayStr },
        bubbles: true,
        composed: true
    }));
}

get refreshparticipant() {
    return this._refreshParticipant;
}

  @wire(getRecord, { recordId: Id, fields: [UserEmail,UsrRoleName] })
  userDetails({ error, data }) {
    if (data) {
      this.currentUserEmail = data.fields.Email.value;
       this.currentUserRole = data.fields.User_Type__c.value;
      if (
        this.currentUserRole == "NDIS Org Admin" 
      
      ) {
        this.fundVisibility = true;
      }
       console.log('currentuser role=>'+this.currentUserRole);
      if (this.currentUserEmail) {
        currnetLoggedInFcaility({ UserEmail: this.currentUserEmail }).then(
          (result) => {
            console.log("result  currnetLoggedInFcaility==>" + JSON.stringify(result));

            const orderMap = {};
            const valueMap = {};

            const pairs = [
              { label: "Classification", api: "Classification" },
              { label: "Risk Index", api: "Risk_Index" },
              { label: "Employment Type", api: "Employment_Type" },
              { label: "Preferred Staff", api: "Preferred_Staff" },
              { label: "Fatigue Management", api: "Fatigue_Management" },
              { label: "Geo Location", api: "Radius" }
            ];

            pairs.forEach((p) => {
              if (result[`${p.api}_Order__c`] !== undefined) {
                orderMap[p.label] = result[`${p.api}_Order__c`];
              }
              if (result[`${p.api}_Value__c`] !== undefined) {
                valueMap[p.label] = result[`${p.api}_Value__c`];
              }
            });

           const patchedRows = this.rows.map((r) => {
                  const incoming = valueMap[r.label];

                  if (incoming === undefined) {
                    return r;
                  }

                  // ===== ICON ROWS =====
                  if (r.isIcon) {
                    const highToLow = incoming === "High to Low";
                    return {
                      ...r,
                      directionLabel: incoming,
                      direction: highToLow ? "arrowdown" : "arrowup",
                      iconName: highToLow ? "utility:arrowdown" : "utility:arrowup"
                    };
                  }

                  // ===== CHECKBOX GROUP (Employment Type) =====
                  if (r.isCheckboxGroup) {
                    let valuesArray = [];

                    if (typeof incoming === "string") {
                      valuesArray = incoming.split(",").map(v => v.trim());

                      // reverse mapping you did in Apex
                      valuesArray = valuesArray.map(v =>
                        v === "Full-time and part-time" ? "Permanent" : v
                      );
                    }

                    return {
                      ...r,
                      value: valuesArray
                    };
                  }

                  // ===== NORMAL CHECKBOX / SLIDER =====
                  return { ...r, value: incoming };
                });

            patchedRows.sort((a, b) => {
              const oa = orderMap[a.label];
              const ob = orderMap[b.label];

              if (oa !== undefined && ob !== undefined) return oa - ob; // both ordered
              if (oa !== undefined) return -1; // only a ordered
              if (ob !== undefined) return 1; // only b ordered
              return 0; // neither ordered
            });
               console.log("patchedRows==>" + JSON.stringify(patchedRows));

            this.rows = patchedRows;
          }
        );
      }
    } else if (error) {
      this.usererror = error;
    }
  }
  @wire(getSeriveList, { shiftStaffId: "$shiftStaffId" })
  wiredServices(response) {
    this.servicesList = [];
    this.wiredServicesResult = response; // Track the result for refreshApex
    const { data, error } = response;
    if (data) {
      this.servicesList = data.map((rec) => {
        return {
          ...rec,
          unitprice: rec.Edited_Unit_Price__c || rec.Unit_Price__c
        };
      });
      console.log(
        "Service List IN WIRE METHOD",
        JSON.stringify(this.servicesList)
      );
    } else if (error) {
      console.error("Error fetching services:", error);
    }
  }
  fetchStaffRoles() {
    return getStaffByStatus({ recordId: this.RolesStaffId })
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          let roleString = data[0].Role__c;
          if (roleString) {
            this.roleOptions = roleString.split(";").map((role) => ({
              label: role.trim(),
              value: role.trim()
            }));
          } else {
            this.roleOptions = [];
          }
        }
      })
      .catch((error) => {
        console.error("Error fetching staff roles: ", error);
        this.roleOptions = [];
      });
  }

  handleMouseOver(event) {
    event.target.style.whiteSpace = "normal";
    event.target.style.overflow = "visible";
    event.target.style.textAlign = "justify";
  }

  handleMouseOut(event) {
    event.target.style.whiteSpace = "nowrap";
    event.target.style.overflow = "hidden";
  }
  async connectedCallback() {
    this.handleRefresh();
    window.addEventListener("scroll", this.handleScrollOrClick);
    window.addEventListener("click", this.handleOutsideClick);
    this.handleDocumentClickBound = this.handleDocumentClickDropdown.bind(this);
    document.addEventListener("click", this.handleDocumentClickBound);
    this.globalServiceKeyListener = this.onServiceKeyDown.bind(this);
    window.addEventListener('keydown', this.globalServiceKeyListener);
    this.handleParticipantPasteShortcutBound =this.handleRosterPasteShortcut.bind(this);
    this.participantPreferredName =
      localStorage.getItem("defaultParticipantPreferredName") || "Participant";
    this.facilityPreferredName =
      localStorage.getItem("defaultFacilityPreferredName") || "Facility";
    this.staffPreferredName =
      localStorage.getItem("defaultStaffPreferredName") || "Staff";

    window.addEventListener( 'keydown',this.handleParticipantPasteShortcutBound );

    fetchFacilitiessForRoster()
      .then((response) => {
        this.facilityOptions = response.map((record) => ({
          value: record.Id,
          label: record.Name,
          preferredName: record.Facility_Preferred_Name_Formula__c,
          participantPreferredName: record.Participant_Preferred_Name_Formla__c,
          staffPreferredName: record.Staff_Preferred_Name_Formula__c,
          shiftPenaltyMode:record.Shift_Penalty_Mode__c,
          shiftCancellationPeriod: record.Shift_Cancellation_Period__c,
            silValue:record.Sil_Settings_Enabled__c
        }));
        this.organisationShiftTimes = response[0].Organisation__r;
        console.log(
          "organisationShiftTimes" + JSON.stringify(this.organisationShiftTimes)
        );
      })
      .catch((err) => {
        console.error(err);
      });
      

    organizationDetails().then((response) => {
      this.orgId = response.listofPriceBook.Id;
      fetchBulkRoles({facilityIDList:this.facIdlist}).then(
             facRoles =>{
              console.log("facRoles " + JSON.stringify(facRoles));
               facRoles.forEach(rec=>{
                   this.OrgNisationRoles.push({label:rec.Role_Name__c ,value:rec.Role_Name__c})
                });
                this.RoleFilter=this.OrgNisationRoles;
               let AllFilter = { value: "All", label: "All" };
               this.OrgNisationRoles = [AllFilter, ...this.OrgNisationRoles];
               console.log("this.OrgNisationRoles " + JSON.stringify(this.OrgNisationRoles));
       });
     

      
    });
      const trackedData = localStorage.getItem('configureHourlyRateTrackedData');
       let parsedTrackedData = null;

        if (trackedData) {
            try {
                parsedTrackedData = JSON.parse(trackedData);
                console.log( 'parsedTrackedData ==>',JSON.stringify(parsedTrackedData));
              /*   this.facilityeventtriggered=true;
                this._hasRestored=false; */
            } catch (error) {
                console.error(
                    '❌ Error parsing configureHourlyRateTrackedData:',
                    error
                );
            }
        }
          
        console.log('week data view'+ this.calendarview);
     if(this.facilityeventtriggered==true || parsedTrackedData?.facilityValue){ 

          const isOpenedCreatePage = localStorage.getItem('isOpenedCreatePageIn') === 'true';

          this.openParticipantshiftView = isOpenedCreatePage;
        //  this.isHome = !isOpenedCreatePage;

          console.log('opened create page:', isOpenedCreatePage);
          console.log('openParticipantshiftView:', this.openParticipantshiftView);
          //console.log('isHome:', this.isHome);
              if (isOpenedCreatePage) {
                this.finalSelectedFacilities = this.facilityOptions.filter((rec) =>
                    this.facIdlist.includes(rec.value)
                  );

                let storedFacilityId;

                if (parsedTrackedData?.facilityValue) {

                    // Use facilityValue from trackedData
                    storedFacilityId = parsedTrackedData.facilityValue;

                    console.log( '✅ Using facilityValue from trackedData:', storedFacilityId );

                } else {

                    // Existing functionality
                    storedFacilityId =localStorage.getItem('defaultFacilityId');

                    console.log( 'ℹ️ No trackedData facilityValue, using defaultFacilityId:',storedFacilityId
                    );
                }
              this.restoreCreateShiftStateFromLocalStorage();
                const savedState = JSON.parse(localStorage.getItem("currentCreateShift") );

             if (parsedTrackedData?.storingForRate === true) {

                  console.log('🔄 Restoring hourly-rate tracked data...');

                  console.log( '📦 Stored addShiftData:', JSON.stringify(parsedTrackedData.addShiftData));

                  // =====================================================
                  // Restore AddShiftAndServices
                  // =====================================================
                  this.AddShiftAndServices = JSON.parse(JSON.stringify( parsedTrackedData.AddShiftAndServices || [] ) );

                  // =====================================================
                  // Default AddShiftData
                  // Same structure as emptyFields()
                  // =====================================================
                  const defaultAddShiftData = {
                      AddShiftStartDate: null,
                      AddShiftStaffValue: null,
                      AddShiftFacilityValue: null,
                      AddShiftRole: null,
                      AddShiftType: null,
                      AddShiftBreak: null,
                      AddShiftDuration: 0,
                      AddShiftStartTime: null,
                      AddShiftStartTimeAMPM: null,
                      AddShiftEndTime: null,
                      AddShiftEndTimeAMPM: null,
                      AddShiftnotification: false,
                      AddShiftStaffHourlyRate: 0,
                      AddShiftQuantity: 1,
                      AddShiftNotes: "",
                      AddShiftEOI: false,
                      AddShiftId: null,
                      AddShiftHoliday: false,
                      AddShiftEnterOtherLocation: false,
                      AddShiftParticipantAddressCheckbox: false,
                      AddShiftEndDate: null,
                      AddShiftTypeName: null,
                      AddShiftStaffName: null,
                      AddShiftFacilityName: null,
                      sil: false,
                      shiftGeoLocation: true
                  };

                  // =====================================================
                  // Restore COMPLETE addShiftData
                  //
                  // Stored values override defaults.
                  // Missing values get defaults.
                  // =====================================================
                  this.addShiftData = { ...defaultAddShiftData,...(parsedTrackedData.addShiftData || {})};

                  this.addShiftData.AddShiftnotification =this.addShiftData.AddShiftnotification === true;

                  this.addShiftData.AddShiftEOI =this.addShiftData.AddShiftEOI === true;

                  this.addShiftData.AddShiftHoliday = this.addShiftData.AddShiftHoliday === true;

                  this.addShiftData.AddShiftEnterOtherLocation =this.addShiftData.AddShiftEnterOtherLocation === true;

                  this.addShiftData.AddShiftParticipantAddressCheckbox =this.addShiftData.AddShiftParticipantAddressCheckbox === true;

                  this.addShiftData.sil =this.addShiftData.sil === true;

                  this.addShiftData.shiftGeoLocation = this.addShiftData.shiftGeoLocation !== false;
                  if (storedFacilityId) {
                      this.addShiftData.AddShiftFacilityValue = storedFacilityId;
                  }

                  console.log( '✅ RESTORED addShiftData:',JSON.stringify(this.addShiftData));

                  this.address = JSON.parse(JSON.stringify( parsedTrackedData.address || {}) );
                  this.facilityAddressCheckbox = parsedTrackedData.facilityAddressCheckbox === true;

                  this.participantAddressCheckBox =parsedTrackedData.participantAddressCheckBox === true;

                  this.addNewAddressCheckBox =parsedTrackedData.addNewAddressCheckBox === true;
                

                  this.groupShift =parsedTrackedData.groupShift === true;

                  this.enableSilValue = parsedTrackedData.enableSilValue === true;

                  this.isEqualAmountChecked = parsedTrackedData.isEqualAmountChecked === true;

                  this.orgId =parsedTrackedData.orgId || this.orgId;
                  this.startTimeSelectedHour =parsedTrackedData.startTimeSelectedHour;

                  this.startTimeSelectedMinute = parsedTrackedData.startTimeSelectedMinute;

                  this.startTimeAMPM = parsedTrackedData.startTimeAMPM;

                  this.endTimeSelectedHour = parsedTrackedData.endTimeSelectedHour;

                  this.endTimeSelectedMinute = parsedTrackedData.endTimeSelectedMinute;

                  this.endTimeAMPM =parsedTrackedData.endTimeAMPM;
                  this.isShowMap = parsedTrackedData.isShowMap === true;

                this.hideLocation = parsedTrackedData.hideLocation === true;

                this.showLocation = parsedTrackedData.showLocation === true;
                  this.rowShiftTypeEnable =parsedTrackedData.rowShiftTypeEnable ?? true;

                  this.hourlyRateEditable = parsedTrackedData.hourlyRateEditable ?? true;

                  this.rowShiftTimingsEnable = parsedTrackedData.rowShiftTimingsEnable ?? true;

                  this.disableSplitShift =parsedTrackedData.disableSplitShift ?? true;

                  this.disableGroupShift = parsedTrackedData.disableGroupShift ?? true;

                 const geocodeResult = await this.fetchGeocode(this.address);
                  this.shiftNameOptions = JSON.parse( JSON.stringify(parsedTrackedData.shiftNameOptions || []));

                  this.shiftTypeOptions = JSON.parse(JSON.stringify( parsedTrackedData.shiftTypeOptions || [] ) );

                  this.staffOptions = JSON.parse( JSON.stringify( parsedTrackedData.staffOptions || [] ) );
                 
                  this.AddShiftDayName = parsedTrackedData.AddShiftDayName || '';
                   this.displayParticipantDropDown=parsedTrackedData.displayParticipantDropDown==true;

                  // =====================================================
                  // Re-load staff list
                  // =====================================================
                  await this.staffSlistOnSelection();

                  // =====================================================
                  // Recalculate hourly rates
                  // =====================================================
                  this.AddShiftAndServices =
                      this.AddShiftAndServices.map((row) => ({
                          ...row,

                          hourlyrate:
                              this.getServiceStaffHourlyRate(
                                  this.addShiftData.AddShiftHoliday,
                                  this.AddShiftDayName,
                                  row.staff,
                                  this.addShiftData.AddShiftType
                              )
                      }));

                  console.log(
                      '✅ Hourly rate tracked data restored successfully'
                  );

                  console.log(
                      '📦 Final restored addShiftData:',
                      JSON.stringify(this.addShiftData)
                  );

                  if (this.addShiftData.AddShiftType === "Custom") {
                      const result = await this.prepareAndValidateCustomShifts();
                      console.log("✅ Raw Result: in custom ==>", JSON.stringify(result));
                      if (!result.isValid) {
                          this.isShowSpinner = false;
                          return; // stop further processing if validation failed
                        }
                    }
              } else {

                if (
                    savedState?.isEditShiftScreenFlag &&
                    Array.isArray(savedState.AddShiftAndServices)
                ) {
                    this.AddShiftAndServices = savedState.AddShiftAndServices;
                } else {
                    this.AddShiftAndServices = [this.initRow()];
                }
                

                if (storedFacilityId) {

                    this.addShiftData.AddShiftFacilityValue = storedFacilityId;
                    this.handleAddShiftChange({
                        target: {
                            name: "AddShiftFacilityValue",
                            value: storedFacilityId
                        }
                    });
                }
              }
            }
          } 

    
    this.loadShiftTypes();

    //this.recurEveryOptions = this.generateOptions(30);
    this.recurEveryOptions = this.generateOptionsdaily(30);
    this.monthLyOptions = this.generateDateOptions(31);
    console.log("isautoschedulepopup " + this.isautoschedulepopup);
    console.log("logged in userType " + this.loggedInUserType);
    if (this.isautoschedulepopup == "auto") {
      this.updateFlags();
    }
    if (this.isautoschedulepopup == "publish") {
      this.openPublishFlag();
    }
// Ctrl key tracking
this._handleKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey) this.isCtrlHeld = true;
};
this._handleKeyUp = (e) => {
    if (!e.ctrlKey && !e.metaKey) this.isCtrlHeld = false;
};
document.addEventListener('keydown', this._handleKeyDown);
document.addEventListener('keyup', this._handleKeyUp);    
    // this.loadParticipantData();
    // console.log('Role options:', JSON.stringify(this.OrgNisationRoles));
  }

  async loadShiftTypes() {
    try {
      const facIdlist = this.facIdlist; // pass facility Ids here
      const result = await getShiftTypes({ facIdlist });

      let tempObj = {}; // 🔹 use plain object instead of Map
      console.log("color result", JSON.stringify(result));

      result.forEach((sh) => {
        if (!tempObj[sh.Facility__c]) {
          tempObj[sh.Facility__c] = {}; // init facility object
        }

        let cssStyle =
          `border-left: 6px solid ${sh.Colour__c}; ` +
          `background-color: ${sh.Colour__c}20; ` +
          `border-radius: 6px;`;

        tempObj[sh.Facility__c][sh.Id] = cssStyle;
      });

      this.shiftTimeMap = tempObj;
      console.log("ShiftTimeMap", JSON.stringify(this.shiftTimeMap));
    } catch (error) {
      console.error("Error loading shift types", error);
    }
  }

  generateOptions(max) {
    const options = [];
    for (let i = 1; i <= max; i++) {
      // Starting from 1 for more realistic options
      options.push({ label: `${i}`, value: `${i}` });
    }
    return options;
  }

  generateOptionsdaily(max) {
    const options = [];

    for (let i = 1; i <= max; i++) {
      let label = '';

      switch (i) {
        case 1:
          label = 'Everyday';
          break;
        case 2:
          label = 'Alternate Days';
          break;
        default:
          label = `Every ${i}th Day`;
          break;
      }

      // handle 3rd, 4th, 5th with correct suffix
      if (i > 2) {
        const j = i % 10,
          k = i % 100;
        if (j === 1 && k !== 11) label = `Every ${i}st Day`;
        else if (j === 2 && k !== 12) label = `Every ${i}nd Day`;
        else if (j === 3 && k !== 13) label = `Every ${i}rd Day`;
        else label = `Every ${i}th Day`;
      }

      options.push({ label, value: `${i}` });
    }

    this.recurEveryOptions = options;
    console.log("this.recurEveryOptions >> " + JSON.stringify(this.recurEveryOptions));
    return options;
  }

  generateWeeklyOptions(max) {
    const options = [];

    for (let i = 1; i <= max; i++) {
      let label = '';

      switch (i) {
        case 1:
          label = 'Every Week';
          break;
        default:
          // Add correct ordinal suffix for week numbers
          const j = i % 10,
            k = i % 100;
          if (j === 1 && k !== 11) label = `Every ${i}st Week`;
          else if (j === 2 && k !== 12) label = `Every ${i}nd Week`;
          else if (j === 3 && k !== 13) label = `Every ${i}rd Week`;
          else label = `Every ${i}th Week`;
          break;
      }

      options.push({ label, value: `${i}` });
    }

    this.recurWeeklyOptions = options;
    console.log(
      "this.recurWeeklyOptions >> " + JSON.stringify(this.recurWeeklyOptions)
    );
    return options;
  }

  generateFortnightlyOptions(max) {
    const options = [];

    for (let i = 1; i <= max; i++) {
      let label = '';

      switch (i) {
        case 1:
          label = 'Every Fortnight';
          break;
        default:
          // Correct suffix logic
          const j = i % 10,
            k = i % 100;
          if (j === 1 && k !== 11) label = `Every ${i}st Fortnight`;
          else if (j === 2 && k !== 12) label = `Every ${i}nd Fortnight`;
          else if (j === 3 && k !== 13) label = `Every ${i}rd Fortnight`;
          else label = `Every ${i}th Fortnight`;
          break;
      }

      options.push({ label, value: `${i}` });
    }

    this.recurFortnightlyOptions = options;
    console.log(
      'this.recurFortnightlyOptions >> ' + JSON.stringify(this.recurFortnightlyOptions)
    );
    return options;
  }

  generateMonthlyOptions(max) {
    const options = [];

    for (let i = 1; i <= max; i++) {
      let label = '';

      switch (i) {
        case 1:
          label = 'Every Month';
          break;
        default:
          // Correct suffix logic
          const j = i % 10,
            k = i % 100;
          if (j === 1 && k !== 11) label = `Every ${i}st Month`;
          else if (j === 2 && k !== 12) label = `Every ${i}nd Month`;
          else if (j === 3 && k !== 13) label = `Every ${i}rd Month`;
          else label = `Every ${i}th Month`;
          break;
      }

      options.push({ label, value: `${i}` });
    }

    this.recurMonthlyOptions = options;
    console.log(
      'this.recurMonthlyOptions >> ' + JSON.stringify(this.recurMonthlyOptions)
    );
    return options;
  }

  generateDateOptions(max) {
    const options = [];

    for (let i = 1; i <= max; i++) {
      let label = '';

      // Determine correct suffix (st, nd, rd, th)
      const j = i % 10,
        k = i % 100;
      if (j === 1 && k !== 11) label = `${i}st of the Month`;
      else if (j === 2 && k !== 12) label = `${i}nd of the Month`;
      else if (j === 3 && k !== 13) label = `${i}rd of the Month`;
      else label = `${i}th of the Month`;

      options.push({ label, value: `${i}` });
    }

    this.recurDateOptions = options;
    console.log(
      "this.recurDateOptions >> " + JSON.stringify(this.recurDateOptions)
    );
    return options;
  }

  disconnectedCallback() {
document.removeEventListener('keydown', this._handleKeyDown);
document.removeEventListener('keyup', this._handleKeyUp);
    // Remove event listeners when component is destroyed
    window.removeEventListener("scroll", this.handleScrollOrClick);
    window.removeEventListener("click", this.handleOutsideClick);
    window.removeEventListener('keydown', this.globalServiceKeyListener);
    if (this.handleDocumentClickBound) {
      document.removeEventListener("click", this.handleDocumentClickBound);
    }
      window.removeEventListener('keydown',this.handleParticipantPasteShortcutBound );
    if (this._listenerAdded && this.handleRosterPasteShortcutBound) {
      this.template.removeEventListener(
          "keydown",
          this.handleRosterPasteShortcutBound
      );

      this._listenerAdded = false;
      console.log("❌ Roster paste keydown listener removed");
  }
  }
 

  /* staffSlistOnSelection() {
    return StaffsRolesWiseList({
      orgId: this.orgId,
      facIdlist: [this.addShiftData.AddShiftFacilityValue],
      roles: [this.addShiftData.AddShiftRole],
      name: ""
    }).then((response) => {
      this.staffOptions = response.map((rec) => {
        this.StaffHourlyRates[rec.Id] = { staffHoulryRate: rec };
        return {
          label: rec.Display_Nickname__c,
          value: rec.Id,
          staffPaidBreak:rec.Paid_Break__c
        };
      });
      //  console.log("staff in create edit list ==>" + JSON.stringify(this.staffOptions));
    });
  } */
  staffSlistOnSelection() {
     console.log('staffSlistOnSelection → START');
     console.log('Selected Role:', this.addShiftData.AddShiftRole);
     console.log('Selected Facility:', this.addShiftData.AddShiftFacilityValue);
 
     return StaffsRolesWiseList({
         orgId: this.orgId,
         facIdlist: [this.addShiftData.AddShiftFacilityValue],
         roles: [this.addShiftData.AddShiftRole],
         name: ""
     }).then((response) => {
 
        // console.log('Apex response:', JSON.stringify(response));
 
         this.staffOptions = response.map((rec) => {
 
             const staffRoles = rec.StaffRoles__r|| [];
        //     console.log('Staff:', rec.Id, 'Roles:', JSON.stringify(staffRoles));
 
             const matchedRole = staffRoles.find(
                 role => role.RoleName__c === this.addShiftData.AddShiftRole
             );
 
         /*     console.log(
                 'Matched Role:',
                 JSON.stringify(matchedRole)
             ); */
 
             this.StaffHourlyRates[rec.Id] = {
                 staffHoulryRate: rec
             };
 
             const staffOption = {
                 label: rec.Display_Nickname__c,
                 value: rec.Id,
                 staffPaidBreak: rec.Paid_Break__c,
                 typeOfJob: matchedRole?.Type_of_Job__c || '',
                 categoryType: matchedRole?.Category_Type__c || '',
                    staffGeoLocation:rec.Enable_Geolocation__c ,
                staffShiftNotifications:rec.Shift_Notifications__c ,

             };
 
            /*  console.log(
                 'staffOption:',
                 JSON.stringify(staffOption)
             ); */
 
             return staffOption;
         });
 
        /*  console.log(
             'Final staffOptions:',
             JSON.stringify(this.staffOptions)
         );
 
         console.log('staffSlistOnSelection → END'); */
     });
 }
  

  @wire(getParticipantData, {
    startDate: "$startDate",
    endDate: "$endDate",
    facIdlist: "$facIdlist",
    orgID: "$orgId",
    weekDataJson: "$weekDataJson",
    name: "$searchName",
    shiftTypeList: "$choosenShiftType",
    statusList: "$choosenStatus",
     refreshKey: "$refreshTimestamp" 
  })
  wiredGetParticipantData(result) {
    this.wiredparticipantdata = result;
    this.isShowSpinner = true;
   console.log("✅ RAW Participant Data:", JSON.stringify(result));
    if (result.data) {
      const rawParticipants = result.data.Participnat || [];
      const weekData = result.data.weekData || [];

     // console.log("✅ RAW Participant Data:", JSON.stringify(rawParticipants));
    //  console.log("✅ Week Data:", JSON.stringify(weekData));

      const initializedParticipants = rawParticipants.map((participant) => ({
        ...participant,
        servicesByDay: (participant.servicesByDay || []).map((day) => ({
          ...day,
          services: (day.services || []).map((serv) => ({
            ...serv,
            isHovered: false,
            hideIfNotHovered: false,
            dynamicClass: this.getBaseIconClass()
          }))
        }))
      }));

      this.participantData = {
        Participnat: initializedParticipants,
        weekData: weekData
      };
      this.refreshParticipantDataUI();

      if (this._selectedServiceMap && this._selectedServiceMap.size > 0) {

              console.log('♻ Restoring selected participant services');

              this._selectedServiceMap.forEach((value, key) => {
                  this.updateServiceSelectionUI(key, true);
              });

              // force render once
              this.participantData = JSON.parse(JSON.stringify(this.participantData));

              console.log('✅ Participant selection restore completed');
       }

      console.log(
        "✅ Final Participant Data:",
        JSON.stringify(this.participantData)
      );

      this.isShowSpinner = false;
      this.error = undefined;
    } else if (result.error) {
      console.error("❌ Apex Error:", JSON.stringify(result.error));
      this.isShowSpinner = false;
      this.error = result.error;
      this.participantData = {};
    }
  }

  loadParticipantData() {
    this.isShowSpinner = true;
    getParticipantData({
      startDate: this.startDate,
      endDate: this.endDate,
      facIdlist: this.facIdlist,
      orgID: this.orgId,
      weekDataJson: this.weekDataJson,
      name: this.searchName,
      shiftTypeList: this.choosenShiftType,
      statusList: this.choosenStatus
    })
      .then((result) => {
        console.log("Apex Response:", result);
        this.participantData = result;
        this.refreshParticipantDataUI();
        this.error = undefined;
        this.isShowSpinner = false;
      })
      .catch((error) => {
        console.error("Apex Error:", error);
        this.error = error;
        this.participantData = {};
        this.isShowSpinner = false;
      });
  }

  // Refresh the data manually
  @api
  handleRefresh() {
    console.log("Refreshing Data...");
     this.refreshTimestamp = Date.now();
    setTimeout(() => {
      refreshApex(this.wiredparticipantdata)
        .then(() => console.log("Data Refreshed Successfully"))
        .catch((error) => console.error("Refresh Failed:", error));

  
    }, 1500);
  }
  emptyFields() {
    this.addShiftData = {
      AddShiftStartDate: null,
      AddShiftStaffValue: null,
      AddShiftFacilityValue: null,
      AddShiftRole: null,
      AddShiftType: null,
      AddShiftBreak: null,
      AddShiftDuration: 0,
      AddShiftStartTime: null,
      AddShiftStartTimeAMPM: null,
      AddShiftEndTime: null,
      AddShiftEndTimeAMPM: null,
      AddShiftnotification: false,
      AddShiftStaffHourlyRate: 0,
      AddShiftQuantity: 1,
      AddShiftNotes: null,
      AddShiftEOI: false,
      AddShiftId: null,
      AddShiftHoliday: false,
      AddShiftEnterOtherLocation: false,
      AddShiftParticipantAddressCheckbox: false,
      AddShiftEndDate: null,
      AddShiftTypeName: null,
      sil:false,
      shiftGeoLocation:false,
      addressNotApplicable:false
    };
    this.AddShiftAdrress = {
      street: null,
      citySuburb: null,
      country: null,
      provinceState: null,
      postalcode: null
    };
    this.SplitShiftRows = [];
    this.ChekListrows = [];
    this.serviceParticipant = "";
    this.disablePostInsertButtons = false;
    this.isDisableParticipantCheckBox = false;
    this.EmptyAddressFields();
    this.LongShiftTimeSlots = {};
    this.rateRows = [];
    this.IsLongShift = false;
    this.selectedParticipantLabel = "Select Participant";
    this.groupShift=false;
    this.rowShiftTimingsEnable=false;
    this.rowShiftTypeEnable=false;
    this.hourlyRateEditable=false;
    this.disableNotification=false;
    this.shiftAddressInRosterSettings='';
    this.showErrorModal=false;
    this.staffDateConflicts = [];
    this.originalServiceAmounts={};
    this.handleUnassignedConfirmationCompleted=false;
    this.brokenShift=false;
    this.groupShiftDeletedID=[];
    this.showDeleteShiftModal = false;
    this.deleteShiftIndex = null;
    this.deleteShiftStaffName = '';
    this.extendedBrokenMeta={
    breakOne: 0,
    breakTwo: 0,
    doubleRate: 0,
    extraHours: 0,
      brokenBreakStartOne:null,
    brokenBreakEndOne:null,
    brokenBreakStartTwo:null,
    brokenBreakEndTwo:null,
    };
    this.displayParticipantDropDown=false

 
    this.showHourlyRateModal = false;
    this.hourlyRateStaffId = null;
    this.hourlyRateStaffName = '';
    this.hourlyRateFacilityName = '';
    this.isHistoryModalOpen=false;
    this.historyData=[];
    this.timingEditReason='';

    this.isOnDemandShift=false;
    this.isOnDemandShiftAssigned=false;
    this.showDeclineButton =false;

    this.startTimeSelectedHour = null;
    this.startTimeSelectedMinute = null;
    this.startTimeAMPM = null;
    this.endTimeSelectedHour = null;
    this.endTimeSelectedMinute = null;
    this.endTimeAMPM = null; // Store "AM" or "PM"
  }

  EmptyAddressFields() {
    this.address.street = null;
    this.address.citySuburb = null;
    this.address.postalcode = null;
    this.address.provinceState = null;
    this.address.country = null;
    this.address.latitude = null;
    this.address.longitude = null;
  }

  async handleOpenParticipantShiftView(event) {
     let shiftdate = event.currentTarget.dataset.weekdate;
     
    let unavailableStart = event.currentTarget.dataset.unavaialstartdate;
    let unavailableEnd = event.currentTarget.dataset.unavaialenddate;

   const normalize = (date) => {
      let d = new Date(date);
      d.setHours(0, 0, 0, 0);
      return d;
    };

    let selectedDate = normalize(shiftdate);
    let startDate = normalize(unavailableStart);
    let endDate = normalize(unavailableEnd);
    console.log('Unavailable Start:', startDate);
    console.log('Unavailable End:', endDate);
    console.log('Selected Date:', selectedDate);

    // check if selected date is outside range
   if (selectedDate >= startDate && selectedDate <= endDate) {
        this.confirMationMessage(
          "Error",
          "This date is marked as unavailable. Please pick another available date.",
          "Error"
        );
        this.isShowSpinner = false;
          this.openParticipantshiftView = false;
           this.clearCreateShiftState();

        return;
      }
    console.log(
      "selected   facilities in  from participant view" +
        JSON.stringify(this.facIdlist)
    );
    this.isShowSpinner = true;
    this.finalSelectedFacilities = this.facilityOptions.filter((rec) =>
      this.facIdlist.includes(rec.value)
    );
    console.log(
      "final  facilities in participant view" +
        JSON.stringify(this.finalSelectedFacilities)
    );
    if (this.finalSelectedFacilities.length === 0) {
      this.confirMationMessage(
        "Error",
        "Please select at least one " +
          this.facilityPreferredName +
          "to create the shift.",
        "Error"
      );
      this.isShowSpinner = false;
      return;
    }
    this.participantDataflag = false;
      this.openParticipantshiftView = true;
    localStorage.setItem('isOpenedCreatePage',true);
    this.saveCreateShiftState();
    this.openParticipantshiftView = true;
    this.deletedServiceIds=[];
    this.emptyFields();
    let participantMultifacility=event.currentTarget.dataset.facvalue;
    console.log('participant multi faciltiy '+JSON.stringify(participantMultifacility));
    console.log('final list faciltiyy '+JSON.stringify(this.finalSelectedFacilities));
    let holiday = event.currentTarget.dataset.isholiday;
   
    let role = this.chosenRole[0];
    let participantid = event.currentTarget.dataset.participantid;
    console.log("participant id " + participantid);
    console.log("date " + shiftdate + " role " + role + " holiday " + holiday);
    this.addShiftData.AddShiftRole = role;


    this.addShiftData.AddShiftStartDate = shiftdate;
   // this.updateNotificationByShiftDate(this.addShiftData.AddShiftStartDate);


  // this.addShiftData.AddShiftFacilityValue=this.finalSelectedFacilities[0].value;
      if (participantMultifacility) {

        let facilityArr = participantMultifacility.split(',').map(f => f.trim());
        console.log('facilityArr:', facilityArr);

        let allowedFacilityIds = this.finalSelectedFacilities.map(rec => rec.value);
        console.log('allowedFacilityIds:', allowedFacilityIds);

        let matchedFacility = facilityArr.find(fac => allowedFacilityIds.includes(fac));
        console.log('matchedFacility:', matchedFacility);

        this.addShiftData.AddShiftFacilityValue = matchedFacility || null;

    } else {

        this.addShiftData.AddShiftFacilityValue = null;
    }
  /*   this.addShiftData.AddShiftFacilityValue =
      event.currentTarget.dataset.facvalue; */
    console.log(
      "AddShiftFacilityValue " + this.addShiftData.AddShiftFacilityValue
    );
    const selectedFacility = this.finalSelectedFacilities.find(
      (f) => f.value === this.addShiftData.AddShiftFacilityValue
    );
    if (selectedFacility) {
      this.facilityPreferredName = selectedFacility.preferredName;
      this.participantPreferredName = selectedFacility.participantPreferredName;
      this.staffPreferredName = selectedFacility.staffPreferredName;
      this.shiftPenaltyMode=selectedFacility.shiftPenaltyMode;
      this.enableSilValue=selectedFacility.silValue;
       this.addShiftData.sil=this.enableSilValue;
    }
   

    this.addShiftData.AddShiftHoliday = holiday == "true" ? true : false;
    if(this.addShiftData.AddShiftHoliday){
      this.confirMationMessage(
          "Public Holiday",
          "This shift falls on a public holiday. Holiday rates will be applied.",
          "warning"
        );
    }
    
    this.AddShiftDayName = event.currentTarget.dataset.weekname;
    console.log(" AddShiftDayName ===>" + this.AddShiftDayName);
   // this.addShiftData.AddShiftnotification = true;
    this.addShiftData.AddShiftType = "";
    this.isEditShiftScreenFlag = false;
    this.isIncludeParticipants = false;
    this.isCreateShiftButton = true;
    this.SplitShiftRows = [];
    this.isNewInsertOperation = true;
    this.startTimeSelectedHour = null;
    this.startTimeSelectedMinute = null;
    this.startTimeAMPM = null;
    this.endTimeSelectedHour = null;
    this.endTimeSelectedMinute = null;
    this.endTimeAMPM = null; // Store "AM" or "PM"
    this.riskindex = "";
    this.checkListDescription = "";
    this.isDisableParticipantCheckBox = false;
    this.participantAddressCheckBox = false;
    this.createShiftlabel = "Create Shift";
     this.selectedShiftMode='Active';
    this.isEqualAmountCheckboxEnabled = false;
    this.isEqualAmountChecked = false;
    this.originalAmountsMap = {};
    
    this.handleAddSplitShiftRow();

    this.SplitShiftRows[0].participant = participantid;
    this.serviceParticipant = participantid;
    this.facilityAddressCheckbox = true;
    this.SplitShiftVisible = false;
    this.AddShiftRecurringCheckboxValue = false;
    this.ShiftwithStafftoApexId = null;
    this.isSingleClassForServiceCreation = true;
    this.fetchFacilityAddressAndGeocode();
    this.isSplitCheckbox = false;
    this.recurTemplate = false;

    //  console.log('Add shift data '+JSON.stringify(this.addShiftData));
    /*  getAvailableStaff({}) */
    this.shiftStaffId = "";
    this.servicesList = [];
    this.disableServiceSection = true;
    this.isDisbaleServiceButton = true;
    this.isVisibleCreateServicesButton = true;
    this.disableTimeButton = false;
    this.isRecurWeekFlag = false;
    this.isRecurmontlyFlag = false;
    this.RecurValue = "";
    this.recurEveryValue = 0;
    this.selectedDays = [];
    this.monthOfDay = 0;
    this.recurOccurencesValue = 0;
    this.recurEndDate = "";
    this.recurEndDateFormattedDate = "";
    this.isRecurWeekFlag = false;
    this.isRecurmontlyFlag = false;
    this.addNewAddressCheckBox = false;
    this.participantAddressCheckBox = false;
    this.headingLabel = "Create Service";
    this.hourlrRateLabel = "Rate($/hr)";
    this.hourlyrateDisable = true;
    this.isDisableSaveButton = true;
    this.isParticipantServiceCreated = false;
    this.enableTimeRounding=false;
    this.hourlyRateEditable=false;
    this.unavailableStaffNames=[];
     this.unavailableMarkedStaff =[];
    this.rejectedStaffNames=[];
    this.fatigueStaffNames=[];
   this.schadsSleepoverWarningStaff = [];
    
    this.unavailableTemplate=false;
    this.finalEndRecurrenceDates=[];
    this.finalEndStaffRows=[];
    this.RoleFilter=[];
    this.orignalShiftTime='';
    this.showExtendedBrokenUI=false;
      this.isBreakEdited=false;
    this.extendedBrokenMeta = {
        breakOne: 0,
        breakTwo: 0,
        doubleRate: 0,
        extraHours: 0,
        brokenBreakStartOne:null,
        brokenBreakEndOne:null,
        brokenBreakStartTwo:null,
        brokenBreakEndTwo:null,
    };
    this.recuringShiftsToDelete=[];
    this.recurringDatesForChild=[];
      this.otherGroupShiftShiftIds  = [];

    if (this.addShiftData.AddShiftFacilityValue) {
      this.processShifts(this.addShiftData.AddShiftFacilityValue);
    }
      let fac=[];
        fac.push(this.addShiftData.AddShiftFacilityValue);
    
        const facRoles = await fetchBulkRoles({ facilityIDList: fac });
        console.log("facRoles " + JSON.stringify(facRoles));
    
       let rolesArray=[];
        facRoles.forEach(rec => {
            rolesArray.push({ label: rec.Role_Name__c, value: rec.Role_Name__c });
        });
        
        this.RoleFilter = [...rolesArray]; 
       await this.processShifts(this.addShiftData.AddShiftFacilityValue);

      let shifNames = this.shiftNameOptions.filter(
      (rec) => rec.value === this.addShiftData.AddShiftTypeName
    );
     console.log('this.addShiftData.AddShiftRole==>'+this.addShiftData.AddShiftRole);
      console.log('this.RoleFilter==>'+JSON.stringify(this.RoleFilter));
      this.addShiftData.AddShiftRole=this.RoleFilter[0].value;
      
    this.getShiftTimingsByFacility(shifNames);
    refreshApex(this.wiredServicesResult);
    // this.dispatchEvent(new CustomEvent("shiftcreationparticipantview"));
    this.dispatchEvent(new CustomEvent("shiftcreationparticipantview", {
        detail: { isEdit: false }
    }));    
    await Promise.all([
      this.fetchStaffRoles(),
      this.staffSlistOnSelection(),
      this.handleLinkParticipants()
    ]);
    this.AddShiftAndServices = [this.initRow()];

   const participantRecord = this.participantoptions.find(
      (rec) => rec.value === participantid
    );
     await this.updateStaffConflicts();

    let participantLabel = participantRecord ? participantRecord.label : '';
    this.selectedParticipantLabel = participantLabel;

    // Make map callback async so you can use await
    this.AddShiftAndServices = await Promise.all(
      this.AddShiftAndServices.map(async (row) => {
        let updatedRow = {
          ...row,
          participantlabel: participantLabel,
          participant: participantid
        };

        try {
          const response = await getClientFunds({ clientId: participantid });
          if (response) {
            const fetchedServiceTypes = response.map((rec) => ({
              label: rec.Registration_Group__c,
              value: rec.Id,
              Plan_Type__c: rec.Plan_Type__c,
              thresholdCrossed: rec.Threshold_Crossed__c,
              approvedAmount: rec.Amount_approved__c,
              spentAmount: rec.Spent_Amt__c,
              threshold: rec.Usage_Threshold__c
            }));

            this.servicetypeoptions = [...fetchedServiceTypes];

            updatedRow = {
              ...updatedRow,
              allservicetypes: [...fetchedServiceTypes],
              filteredservicetypes: [...fetchedServiceTypes],
              servicetype: null,
              servicetypelabel: "Select Service Type",
              allserviceitems: [],
              filteredserviceitems: [],
              serviceitem: null,
              serviceitemlabel: "Select Service Item",
              unitprice: 0,
              amount: "0.00",
              isservicetypedisabled: true
            };
          }
          
        } catch (error) {
          console.error("Error fetching client funds:", error);
          
        }

        return updatedRow;
      })
    );
    this.saveCreateShiftState();
    this.isShowSpinner = false;
  }
 async handleParticipantChange(event){
    this.serviceParticipant= event.target.value;

    const selectedDate = this.addShiftData.AddShiftStartDate;

    if (selectedDate && this.participantAvailabilityMap[this.serviceParticipant]) {
      const availability = this.participantAvailabilityMap[this.serviceParticipant];

      const normalize = (date) => {
        let d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
      };

      const sel = normalize(selectedDate);
      const start = normalize(availability.start);
      const end = normalize(availability.end);

      if (sel >= start && sel <= end) {
        this.confirMationMessage(
          "Error",
          "This date is marked as unavailable. Please pick another available date.",
          "Error"
        );

        this.addShiftData.AddShiftStartDate = null;
      }
    }
    this.allParticipantForms=[];
    this.selectedParticipantForms=[];

     let participantLabel = this.participantoptions.find(
      (rec) => rec.value === this.serviceParticipant
    ).label;
    this.selectedParticipantLabel = participantLabel;

    // Make map callback async so you can use await
    this.AddShiftAndServices = await Promise.all(
      this.AddShiftAndServices.map(async (row) => {
        let updatedRow = {
          ...row,
          participantlabel: participantLabel,
          participant: this.serviceParticipant
        };

        try {
          const response = await getClientFunds({ clientId: this.serviceParticipant });
          if (response) {
            const fetchedServiceTypes = response.map((rec) => ({
              label: rec.Registration_Group__c,
              value: rec.Id,
              Plan_Type__c: rec.Plan_Type__c,
              thresholdCrossed: rec.Threshold_Crossed__c,
              approvedAmount: rec.Amount_approved__c,
              spentAmount: rec.Spent_Amt__c,
              threshold: rec.Usage_Threshold__c
            }));

            this.servicetypeoptions = [...fetchedServiceTypes];

            updatedRow = {
              ...updatedRow,
              hasThresholdWarning : false,
     
             approvedAmount:0,
               spentAmount:0,
              allservicetypes: [...fetchedServiceTypes],
              filteredservicetypes: [...fetchedServiceTypes],
              servicetype: null,
              servicetypelabel: "Select Service Type",
              allserviceitems: [],
              filteredserviceitems: [],
              serviceitem: null,
              serviceitemlabel: "Select Service Item",
              unitprice: 0,
              unit:0,
              amount: "0.00",
              isservicetypedisabled: true,
              selectedForms :[],
              formsSelected :false,
              formsIconClass : "material-icons add-icon"
            };
          }
        } catch (error) {
          console.error("Error fetching client funds:", error);
        }

        return updatedRow;
      })
    );
     this.handleParticipantAddressSelection();
}
  
  handleAddSplitShiftRow() {
    const newRow = {
      id: Date.now().toString(), // Unique ID for each row
      index: this.SplitShiftRows.length, // Store the index
      startTime: null,
      endTime: null,
      duration: 0,
      serviceStffaHourlyRate: 0,
      serviceDate: this.addShiftData.AddShiftStartDate,
      StaffId: null,
      shiftWithStaffId: null,
      serviceNameValue: "",
      serviceStatusValue: "",
      state: "",
      selectedNdisIdValue: null,
      SplitShift: false,
      startTimeAMPM: "",
      endTimeAMPM: "",
      serviceSuppoertId: null,
      participant: null,
      serviceTypeId: null,
      // Apply alternating colors to each new row
      splitShiftColor: `border-left: 10px solid ${this.colors[this.SplitShiftRows.length % this.colors.length]};`
    };

    this.SplitShiftRows = [...this.SplitShiftRows, newRow];
    ((this.serviceGroupName = []), (this.servicePlan = ""));
    this.NdisServiceGroupName = false;
    this.isDisbaleServiceButton = true;
  }
   handleLinkParticipants() {
      return fetchFacilitiess({ cname: '', isTrue: false })
          .then((response) => {
              const selectedFacilityId = this.addShiftData.AddShiftFacilityValue;
  
              this.participantoptions = response
                  .filter((rec) => {
                      // Defensive checks
                      const hasActiveFacility =
                          rec.Participant_Facilities__r &&
                          rec.Participant_Facilities__r.some(
                              (pf) =>
                                  pf.Active__c === true &&
                                  pf.Facility__c === selectedFacilityId 
                          );
  
                      return (
                          rec.Status__c === true &&
                          hasActiveFacility
                      );
                  })
                  .map((rec) => {

                      this.participantAvailabilityMap[rec.Id] = {
                        name: rec.Display_Nickname__c,
                        start: rec.Unavailable_Start_Date__c,
                        end: rec.Unavailable_Date__c
                    };
                      return {
                          value: rec.Id,
                          label: rec.Display_Nickname__c,
                          riskStatus: rec.Risk_Status__c
                              ? rec.Risk_Status__c
                              : 'Risk Free'
                      };
                  });
          })
          .catch((error) => {
              console.error('Error fetching participants', error);
          });
  }

  getFacilityAddress() {
    getFacilityAddress({ facilityId: this.addShiftData.AddShiftFacilityValue })
      .then((result) => {
        // console.log('facility address'+JSON.stringify(result));
        if (result && result.length > 0) {
          const facility = result[0];
          this.address.street = facility.Address__Street__s;
          this.address.citySuburb = facility.Address__City__s;
          if (facility.Address__CountryCode__s == "AU") {
            this.address.country = "Australia";
          }
          this.address.provinceState = facility.Address__StateCode__s;
          this.address.postalcode = facility.Address__PostalCode__s;
          this.fetchGeocode();
        }
      })
      .catch((error) => {});
  }
  handleCloseCalenderParticipantView() {
    this.participantDataflag = true;
    this.openParticipantshiftView = false;
     this.clearCreateShiftState();
    this.dispatchEvent(new CustomEvent("backparticipantview"));
     localStorage.removeItem('configureHourlyRateTrackedData');
    this.bulkEditShiftOptions=[];

  }
  async handleAddShiftChange(event) {
    this.addShiftData[event.target.name] = event.target.value;
    // console.log('add shift name'+this.AddShiftDayName)
    if (
      this.facilityAddressCheckbox == true &&
      event.target.name == "AddShiftFacilityValue"
    ) {
      this.getFacilityAddress();
    }

    if(event.target.name == "AddShiftFacilityValue"){
           this.confirMationMessage(
              "Warning",
              "Updating the Facility may modify the staff list and assigned selections.",
              "Warning"
          );

           let fac=[];
                fac.push(this.addShiftData.AddShiftFacilityValue);

                  const selectedFacility = this.finalSelectedFacilities.find(
                  (f) => f.value === this.addShiftData.AddShiftFacilityValue
                );
              this.addShiftData.AddShiftTypeName='';
              this.addShiftData.AddShiftType='';
              this.selectedParticipantLabel='';
              
                if (selectedFacility) {
                  this.facilityPreferredName = selectedFacility.preferredName;
                  this.participantPreferredName = selectedFacility.participantPreferredName;
                  this.staffPreferredName = selectedFacility.staffPreferredName;
                  this.shiftPenaltyMode=selectedFacility.shiftPenaltyMode;
                  this.enableSilValue=selectedFacility.silValue;
                   this.addShiftData.sil=this.enableSilValue;
                }
          
                const facRoles = await fetchBulkRoles({ facilityIDList: fac });
                console.log("facRoles " + JSON.stringify(facRoles));
          
              let rolesArray=[];
                facRoles.forEach(rec => {
                    rolesArray.push({ label: rec.Role_Name__c, value: rec.Role_Name__c });
                });
              
              
                this.RoleFilter = [...rolesArray];
                this.addShiftData.AddShiftRole=this.RoleFilter[0].value;
                this.staffOptions=[];
              await Promise.all([
              this.staffSlistOnSelection(),
              this.handleLinkParticipants()
            ]);
             /*  console.log(
                "staff list in role change  ==>" + JSON.stringify(this.staffOptions)
              ); */
            this.processShifts(this.addShiftData.AddShiftFacilityValue);
    
           
         
           this.getFacilityAddress();
    
         const hasStaff = this.staffOptions.length > 0;

        const selectedStaff = hasStaff
            ? this.staffOptions[0]
            : {
                value: null,
                label: 'Select staff',
                staffPaidBreak: false
            };

        // Assign values
        this.addShiftData.AddShiftStaffValue = selectedStaff.value;
          this.addShiftData.AddShiftnotification =selectedStaff.staffShiftNotifications;
        this.addShiftData.shiftGeoLocation= selectedStaff.staffGeoLocation;

        let staffLabel = selectedStaff.label;

        console.log("staffLabel => ", staffLabel);

        this.selectedStaffLabel =
            this.groupShift !== true ? "-" + staffLabel : "";

        //  this.serviceParticipant=this.participantoptions[0].value;
         await this.updateStaffConflicts();
         let conflictStaff = this.staffOptions.find(
            (rec) => rec.value === selectedStaff.value
          )
  
          const { conflicts,warningCount} = conflictStaff;
          console.log('conflicts=>'+JSON.stringify(conflicts));
          console.log('warningCount=>'+warningCount);
     
          // Get first participant (if available)
            const hasParticipants = this.participantoptions.length > 0;

            const selectedParticipant = hasParticipants
              ? this.participantoptions[0]
              : {
                  value: null,
                  label: "Select Participant"
                };

            this.serviceParticipant = selectedParticipant.value || "";
            this.selectedParticipantLabel = hasParticipants
              ? selectedParticipant.label
              : "";

            let fetchedServiceTypes = [];

            if (hasParticipants) {
              try {
                const response = await getClientFunds({
                  clientId: selectedParticipant.value
                });

                if (response) {
                  fetchedServiceTypes = response.map((rec) => ({
                    label: rec.Registration_Group__c,
                    value: rec.Id,
                    Plan_Type__c: rec.Plan_Type__c,
                    thresholdCrossed: rec.Threshold_Crossed__c,
                    approvedAmount: rec.Amount_approved__c,
                    spentAmount: rec.Spent_Amt__c,
                    threshold: rec.Usage_Threshold__c
                  }));
                }
              } catch (error) {
                console.error("Error fetching client funds:", error);
              }
            }

            this.servicetypeoptions = [...fetchedServiceTypes];
                const breakHours = this.addShiftData.AddShiftBreak / 60;

            this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
              ...row,

              // ===========================
              // Staff values (UNCHANGED)
              // ===========================
              stafflabel: staffLabel,
              staff: selectedStaff.value,
              filteredstaff: [...this.staffOptions],
              staffPaidBreak: selectedStaff.staffPaidBreak,

              // ===========================
              // Participant values
              // ===========================
              filteredparticipants: [...this.participantoptions],

              participant: selectedParticipant.value,
              participantlabel: hasParticipants
                ? selectedParticipant.label
                : "Select Participant",

              participantsearch: "",

              // ===========================
              // Service Types
              // ===========================
              allservicetypes: [...fetchedServiceTypes],
              filteredservicetypes: [...fetchedServiceTypes],

              servicetype: null,
              servicetypelabel: "Select Service Type",
              servicetypesearch: "",

              // ===========================
              // Service Items
              // ===========================
              allserviceitems: [],
              filteredserviceitems: [],

              serviceitem: null,
                 eachUnitService:false,
              serviceitemlabel: "Select Service Item",

              // ===========================
              // Pricing
              // ===========================
              unitprice: 0,
              unit: 0,

              // billablehours
              billablehours: this.getFinalDuration(
                this.addShiftData.AddShiftDuration,
                breakHours,
                selectedStaff.staffPaidBreak
              ),

              amount: "0.00",

              // ===========================
              // Staff conflicts
              // ===========================
              staffConflicts: this.decorateStaffConflicts(conflicts || []),
              warningCount: warningCount || 0,
              hasStaffConflicts: warningCount > 0,

              // ===========================
              // Hourly Rate
              // ===========================
              hourlyrate: this.getServiceStaffHourlyRate(
                this.addShiftData.AddShiftHoliday,
                this.AddShiftDayName,
                selectedStaff.value,
                this.addShiftData.AddShiftType
              ),

              // ===========================
              // Service Type State
              // ===========================
              isservicetypedisabled: true
            }));

             setTimeout(() => {
                const rateNotConfigured = this.checkHourlyRateAndShowPopup(
                    this.AddShiftAndServices[0].hourlyrate,
                    this.AddShiftAndServices[0].staff,
                    selectedStaff
                );

                if (rateNotConfigured) {
                    console.log(
                        '⚠️ Rate is 0 for staff:',
                        this.AddShiftAndServices[0].staff
                    );
                }
            }, 1000);


            if (this.staffOptions.length == 0) {
                this.confirMationMessage(
                  "Information",
                  "No staff members are currently available for the selected role.",
                  "Info"
                );
            return;
          }
        }

      if (event.target.name == "AddShiftTypeName") {
        
      console.log(
          "this.addShiftData.AddShiftTypeName ==>" +
          this.addShiftData.AddShiftTypeName
      );
      console.log(
          "shifNameOptions ==>" + JSON.stringify(this.shiftNameOptions)
      );
      let shifNames = this.shiftNameOptions.filter(
          (rec) => rec.value === this.addShiftData.AddShiftTypeName
      );
      console.log("shifNameOptions ==>" + JSON.stringify(shifNames));
      this.enableTimeRounding = shifNames[0].enableTimeRounding;

      // PRESERVE EXISTING ROWS IN EDIT MODE
      if (this.isEditShiftScreenFlag) {
          // Edit mode - preserve existing rows, only reset flags
          this.rowShiftTypeEnable = false;
          this.rowShiftTimingsEnable = false;
          this.hourlyRateEditable = false;

           if(this.addShiftData.AddShiftType === "Custom"){
              this.deletedServiceIds = this.AddShiftAndServices
                    .filter(row => row.serviceId)
                    .map(row => row.serviceId);

                console.log(
                    'Services to delete => ',
                    JSON.stringify(this.deletedServiceIds)
                );

                // now clear rows
               this.AddShiftAndServices = [];
            }
          
          // If no rows exist, initialize one
          if (this.AddShiftAndServices.length === 0) {
              this.AddShiftAndServices = [this.initRow()];
          }
      } else {
          // Create mode - reset everything
          this.AddShiftAndServices = [];
          this.rowShiftTypeEnable = false;
          this.rowShiftTimingsEnable = false;
          this.hourlyRateEditable = false;
          this.AddShiftAndServices = [this.initRow()];
      }

      console.log(
          "this.addShiftData.AddShiftStaffValue in creation   ==> " +
          this.addShiftData.AddShiftStaffValue
      );
      
        let participantLabel = this.participantoptions.find(
            (rec) => rec.value == this.serviceParticipant
        ).label;

        const addressType =
            this.facilityAddressCheckbox
                ? "Facility"
                : this.participantAddressCheckBox
                    ? "Participant"
                    : "New";

        const rate = this.getServiceStaffHourlyRate(
            this.addShiftData.AddShiftHoliday,
            this.AddShiftDayName,
            this.addShiftData.AddShiftStaffValue,
            this.addShiftData.AddShiftType
        );

        if (this.isEditShiftScreenFlag && !this.groupShift ) {

            this.AddShiftAndServices = this.AddShiftAndServices.map(row => ({
                ...row,
                participantlabel: participantLabel,
                participant: this.serviceParticipant,
                shiftWithStaffId: this.ShiftwithStafftoApexId,
                addressSource: addressType,
                hourlyrate: rate
            }));

        } else {

            this.AddShiftAndServices = this.AddShiftAndServices.map((row, index) => ({
                ...row,
                participantlabel: participantLabel,
                participant: this.serviceParticipant,
                shiftWithStaffId: null,
                addressSource: index === 0 ? addressType : row.addressSource,
                hourlyrate: index === 0 ? rate : row.hourlyrate
            }));

        }
        let selectedStaff = this.staffOptions.find(
            (rec) => rec.value === this.addShiftData.AddShiftStaffValue
          );

     /*    setTimeout(() => {
          const rateNotConfigured = this.checkHourlyRateAndShowPopup(
              this.AddShiftAndServices[0].hourlyrate,
               this.AddShiftAndServices[0].staff,
              selectedStaff
          );

          if (rateNotConfigured) {
              console.log(
                  '⚠️ Rate is 0 for staff:',
                  this.AddShiftAndServices[0].staff
              );
          }
      }, 1000); */

    
      this.getShiftTimingsByFacility(shifNames);
  }
    if (event.target.name == "AddShiftRole") {
      let result = await this.staffSlistOnSelection();
      console.log(
        "staff list in role change  ==>" + JSON.stringify(this.staffOptions)
      );
     
       this.confirMationMessage(
          "Warning",
          "Updating the staff role may modify the staff list and assigned selections.",
          "Warning"
      );
      
      const selectedStaff = this.staffOptions[0] ?? {
          value: null,
          label: 'Select staff',
          staffPaidBreak: false
      };

      this.addShiftData.AddShiftStaffValue = selectedStaff.value;
        this.addShiftData.AddShiftnotification =selectedStaff.staffShiftNotifications;
        this.addShiftData.shiftGeoLocation= selectedStaff.staffGeoLocation;

      let staffLabel = selectedStaff.label;

      console.log("staffLabel => ", staffLabel);

      this.selectedStaffLabel =
          this.groupShift !== true && selectedStaff.value
              ? "-" + staffLabel
              : "";
      await this.updateStaffConflicts();
       const conflictStaff = this.staffOptions.find(
          staff => staff.value === selectedStaff.value
      );
       const breakHours = this.addShiftData.AddShiftBreak / 60;

      this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
          ...row,
          stafflabel: staffLabel,
          staff: selectedStaff.value,
          filteredstaff: [...this.staffOptions],
          staffPaidBreak: selectedStaff.staffPaidBreak,
          warningCount: conflictStaff?.warningCount || 0,
          staffConflicts: this.decorateStaffConflicts( conflictStaff?.conflicts || [] ),
             billablehours: this.getFinalDuration( this.addShiftData.AddShiftDuration,breakHours,selectedStaff.staffPaidBreak ),
          hasStaffConflicts: (conflictStaff?.warningCount || 0) > 0,
          hourlyrate:  this.getServiceStaffHourlyRate(this.addShiftData.AddShiftHoliday, this.AddShiftDayName, selectedStaff.value, this.addShiftData.AddShiftType )
      }));

       setTimeout(() => {
          const rateNotConfigured = this.checkHourlyRateAndShowPopup(
              this.AddShiftAndServices[0].hourlyrate,
             this.AddShiftAndServices[0].staff,
              selectedStaff
          );

          if (rateNotConfigured) {
              console.log(
                  '⚠️ Rate is 0 for staff:',
                  this.AddShiftAndServices[0].staff
              );
          }
      }, 1000);

       if (this.staffOptions.length == 0) {
        this.confirMationMessage(
          "Information",
          "No staff members are currently available for the selected role.",
          "Info"
        );
        return;
      }
    }
     if (event.target.name == "AddShiftStartDate"){
       this.addShiftData.AddShiftBreak = this.getDuration(
          this.addShiftData.AddShiftStartDate,
          this.addShiftData.AddShiftStartTime,
          this.addShiftData.AddShiftEndTime,
          this.addShiftData.AddShiftEndTimeAMPM,
          this.addShiftData.AddShiftType
        ).breakTime;
    // this.updateNotificationByShiftDate(this.addShiftData.AddShiftStartDate);
         if (this.serviceParticipant && this.participantAvailabilityMap[this.serviceParticipant]) {

            const availability = this.participantAvailabilityMap[this.serviceParticipant];

            const normalize = (date) => {
              let d = new Date(date);
              d.setHours(0, 0, 0, 0);
              return d;
            };

            const selectedDate = normalize(this.addShiftData.AddShiftStartDate);
            const startDate = normalize(availability.start);
            const endDate = normalize(availability.end);

            console.log('Checking availability:', availability);

            // ❗ Throw error if date falls within unavailable range
            if (selectedDate >= startDate && selectedDate <= endDate) {
              this.confirMationMessage(
                "Error",
                "This date is marked as unavailable. Please pick another available date.",
                "Error"
              );

              // reset invalid value
              this.addShiftData.AddShiftStartDate = null;
              event.target.value = null;

              return;
            }
          }

        if (this.addShiftData.AddShiftStartDate && this.addShiftData.AddShiftEndDate && this.orgId) {

                  const result = await this.getDayDetailsData(
                      this.addShiftData.AddShiftStartDate,
                      this.addShiftData.AddShiftEndDate,
                      this.orgId
                  );

                  if (!result.length) return;

                  const dayInfo = result[0];
                  console.log('dayInfo==>', JSON.stringify(dayInfo));

                  if (!Array.isArray(this.AddShiftAndServices)) {
                      console.warn('AddShiftAndServices is not initialized');
                      return;
                  }
                  this.AddShiftDayName=dayInfo?.dayValue ?? 0;
                  this.addShiftData.AddShiftHoliday= dayInfo?.isHoliday || false;
                  if(this.addShiftData.AddShiftHoliday){
                       this.confirMationMessage(
                        "Public Holiday",
                        "This shift falls on a public holiday. Holiday rates will be applied.",
                        "warning"
                      );

                  }

                 
                await this.updateStaffConflicts();

                this.AddShiftAndServices = this.AddShiftAndServices.map(row => {

                    const conflictStaff = this.staffOptions.find(
                        staff => staff.value === row.staff
                    );

                    return {

                        ...row,
                         filteredstaff: [...this.staffOptions],

                        staffConflicts: this.decorateStaffConflicts( conflictStaff?.conflicts || [] ),

                        warningCount: conflictStaff?.warningCount || 0,

                        hasStaffConflicts: (conflictStaff?.warningCount || 0) > 0,

                        hourlyrate: this.getServiceStaffHourlyRate(
                            dayInfo?.isHoliday || false,
                            dayInfo?.dayValue ?? 0,
                            row.staff,
                            this.addShiftData?.AddShiftType
                        )

                    };

                });


       }
       this.refreshServiceItemsForRows();
        if (this.addShiftData.AddShiftType === "Custom") {
          const result = await this.prepareAndValidateCustomShifts();
          console.log("✅ Raw Result: in custom ==>", JSON.stringify(result));
        }
         this.saveCreateShiftState();
    }
    if (
      event.target.name == "AddShiftStartDate" &&
      this.AddShiftRecurringCheckboxValue == true
    ) {
      this.callGetNumberOfRecurrences();
    }
    if (event.target.name == "AddShiftNotes") {
       this.saveCreateShiftState();
      this.showClearIcon = this.addShiftData.AddShiftNotes.length > 0;
    }

    if (event.target.name == "AddShiftStaffValue") {
      this.RolesStaffId = this.addShiftData.AddShiftStaffValue;
      
      this.ServiceStaffValue = this.addShiftData.AddShiftStaffValue;
  
  if (this.addShiftData.AddShiftStatus != "Unassigned") {
       this.getFundOptions();
  }

  // Add null check here
  if (this.addShiftData.AddShiftStaffValue) {
    let selectedStaff = this.staffOptions.find(
      (rec) => rec.value === this.addShiftData.AddShiftStaffValue
    );

    if (selectedStaff) {
      const { label, staffPaidBreak,staffShiftNotifications,staffGeoLocation } = selectedStaff;
       await this.updateStaffConflicts();

      const conflictStaff = this.staffOptions.find(
          staff => staff.value === this.addShiftData.AddShiftStaffValue
      );

   
          this.addShiftData.AddShiftnotification =staffShiftNotifications;
          this.addShiftData.shiftGeoLocation = staffGeoLocation;
  


      this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
        ...row,
        stafflabel: label,
        staff: this.addShiftData.AddShiftStaffValue,
        staffPaidBreak: staffPaidBreak,

        warningCount: conflictStaff?.warningCount || 0,
        staffConflicts: this.decorateStaffConflicts( conflictStaff?.conflicts || [] ),
        hasStaffConflicts: (conflictStaff?.warningCount || 0) > 0,

        hourlyrate:  this.getServiceStaffHourlyRate(this.addShiftData.AddShiftHoliday, this.AddShiftDayName, this.addShiftData.AddShiftStaffValue, this.addShiftData.AddShiftType )
      }));
       if (this.addShiftData.AddShiftType !== "Custom"){

            setTimeout(() => {
                const rateNotConfigured = this.checkHourlyRateAndShowPopup(
                    this.AddShiftAndServices[0].hourlyrate,
                  this.AddShiftAndServices[0].staff,
                    selectedStaff
                );

                if (rateNotConfigured) {
                    console.log(
                        '⚠️ Rate is 0 for staff:',
                        this.AddShiftAndServices[0].staff
                    );
                }
            }, 1000);
      }
    }
  }

  this.addShiftData.AddShiftStaffHourlyRate = 0;
  this.serviceStaffHourlyRate = 0;
  
 /*  const isOverlapping = await this.getOverLappingdata(
    this.addShiftData.AddShiftStaffValue
  );
  console.log("isOverlapping ==>" + JSON.stringify(isOverlapping));
  if (isOverlapping) {
    return;
  } */

  // Add null check here too
  if (this.addShiftData.AddShiftType === "Custom" && this.addShiftData.AddShiftStaffValue) {
    const { enrichedSegments, updatedServices } = await this.prepareAndValidateCustomShifts();
  }
}

    console.log("addShiftData " + JSON.stringify(this.addShiftData));
  }

  async DocExpiryCheck(staffId, checkDateParam) {
    console.log("Parent record Id in addingPreTax: " + staffId);

    const response = await fetchStaff({ recordId: staffId }); // ⏳ wait for Apex
    console.log("staff list after save: " + JSON.stringify(response));
    console.log("response.length: " + Object.keys(response).length);

    let childRec = response.Child_Staffs__r || [];
    this.documentExpired = false; // reset flag
    let checkDate = checkDateParam ? new Date(checkDateParam) : new Date();

    for (let rec of childRec) {
      if (
        rec.Compliance__c === true &&
        new Date(rec.Expiry_Date__c) < checkDate
      ) {
        this.documentExpired = true;
        console.log("Expired doc", this.documentExpired);
        break;
      }
    }
  }
 handleNotificationChange(event) {
    const fieldName = event.target.name;
    const value = event.target.checked;

    this.addShiftData = {
        ...this.addShiftData,
        [fieldName]: value
    };

    console.log('📩 addShiftData updated:', JSON.stringify(this.addShiftData));
}
  async getShiftTimingsByFacility(shifNames) {
    console.log("🚀 getShiftTimingsByFacility STARTED");
    console.log("📋 shifNames:", JSON.stringify(shifNames));
    console.log("👤 AddShiftStaffValue:", this.addShiftData.AddShiftStaffValue);
    console.log("🔄 staffOptions:", JSON.stringify(this.staffOptions));

    this.cutsomShiftTemplate = false;
    this.IsLongShift = false;
    this.SplitShiftVisible = true;
    this.isSplitCheckbox = false;
    this.diableGroupShift = false;
    this.disableSplitShift = false;

    let startTime24 = this.formatMillisecondsToTime(shifNames[0].Start_Time__c);
    let endTime24 = this.formatMillisecondsToTime(shifNames[0].End_Time__c);
    const startAmPm = this.convertToAmPmObject(startTime24);
    const endAmPm = this.convertToAmPmObject(endTime24);
    console.log("⏰ max duration ==>" + shifNames[0].Duration__c);
    this.addshiftMaxDuration = shifNames[0].Duration__c
      ? shifNames[0].Duration__c
      : 0;
    
    this.addShiftData.AddShiftType = shifNames[0].Shift_Type__c;
    console.log("🔧 AddShiftType set to:", this.addShiftData.AddShiftType);
    this.hourlyRateEditable = this.addShiftData.AddShiftType == "Sleepover Shift";
      this.hourlrRateLabel =this.addShiftData.AddShiftType == "Sleepover Shift" ? "Allowance" :"Rate($/hr)";
    this.addShiftData.AddShiftStartTime = startTime24
      ? `${startTime24}:00Z`
      : "00:00:00Z";
    this.addShiftData.AddShiftEndTime = endTime24
      ? `${endTime24}:00Z`
      : "00:00:00Z";
    this.addShiftData.AddShiftStartTimeAMPM = startAmPm.displayTime;
    this.addShiftData.AddShiftEndTimeAMPM = endAmPm.displayTime;

    this.addShiftData.AddShiftDuration = this.getDuration(
      this.addShiftData.AddShiftStartDate,
      this.addShiftData.AddShiftStartTime,
      this.addShiftData.AddShiftEndTime,
      this.addShiftData.AddShiftEndTimeAMPM,
      this.addShiftData.AddShiftType
    ).duration;

    this.addShiftData.AddShiftBreak = this.getDuration(
      this.addShiftData.AddShiftStartDate,
      this.addShiftData.AddShiftStartTime,
      this.addShiftData.AddShiftEndTime,
      this.addShiftData.AddShiftEndTimeAMPM,
      this.addShiftData.AddShiftType
    ).breakTime;

    this.dispalyAmPMFormat();
    
    let rate
    if (this.addShiftData.AddShiftStaffValue) {
        console.log("💰 Calculating rate for staff:", this.addShiftData.AddShiftStaffValue);
        rate = this.getServiceStaffHourlyRate(
        this.addShiftData.AddShiftHoliday,
        this.AddShiftDayName,
        this.addShiftData.AddShiftStaffValue,
        this.addShiftData.AddShiftType
        );
        this.addShiftData.AddShiftStaffHourlyRate = rate;
        this.serviceStaffHourlyRate = rate;
        console.log("💵 Rate calculated:", rate);
    }
   
  /*   this.AddShiftAndServices = this.AddShiftAndServices.map((service) => ({
        ...service,
        billablehours: this.getFinalDuration(
          this.addShiftData.AddShiftDuration,
          this.addShiftData.AddShiftBreak == 30 ? 0.5 : 0,
          service.staffPaidBreak
        ),
        breakTime: this.addShiftData.AddShiftBreak,
        hourlyrate:0
      })); */
        await this.updateStaffConflicts();

      this.AddShiftAndServices = this.AddShiftAndServices.map((service) => {

          const conflictStaff = this.staffOptions.find(
              staff => staff.value === service.staff
          );
           const breakHours = this.addShiftData.AddShiftBreak / 60;

          const calculatedBillableHours = this.getFinalDuration(
              this.addShiftData.AddShiftDuration,
              breakHours,
              service.staffPaidBreak
          );

          const updatedService = {
              ...service,
              filteredstaff: [...this.staffOptions],

              billablehours: calculatedBillableHours,
              originalBillableHours: calculatedBillableHours,
              rowBillableHoursChanged:false,
              breakTime: this.addShiftData.AddShiftBreak,

              hourlyrate: rate,

              warningCount: conflictStaff?.warningCount || 0,

              staffConflicts: this.decorateStaffConflicts(
                  conflictStaff?.conflicts || []
              ),

              hasStaffConflicts: (conflictStaff?.warningCount || 0) > 0
          };

          // Recalculate amount
          const quantity = updatedService.eachUnitService ? 1 : (updatedService.billablehours || 0);
          const amount = ((updatedService.unitprice || 0) * quantity).toFixed(2);
          updatedService.amount = amount;

          return updatedService;
      });

    console.log("🏠 Checking address type:", shifNames[0].Type_of_Address__c);
   if(shifNames[0].Type_of_Address__c && shifNames[0].Type_of_Address__c=='Facility' ){
      this.shiftAddressInRosterSettings=shifNames[0].Type_of_Address__c;
            this.addNewAddressCheckBox = false;
            this.participantAddressCheckBox = false;
            if (!this.addShiftData.AddShiftFacilityValue) {
              console.log("❌ No facility selected, showing error");
              this.confirMationMessage(
              "Error",
              "Please select " + this.facilityPreferredName,
              "Error"
              );
           
            this.facilityAddressCheckbox = false;
            this.addShiftData.AddShiftParticipantAddressCheckbox = false;
            } else {
              console.log('✅ Facility address selected, fetching address');
            this.facilityAddressCheckbox = true;
            this.addShiftData.AddShiftParticipantAddressCheckbox = false;
            this.addShiftData.AddShiftEnterOtherLocation = false;
            this.fetchFacilityAddressAndGeocode();
            this.isDisableSaveButton = false;
            }
    }else if(shifNames[0].Type_of_Address__c && shifNames[0].Type_of_Address__c=='Participant'){
         console.log("🏠 Participant address selected");
         this.shiftAddressInRosterSettings=shifNames[0].Type_of_Address__c;
            this.facilityAddressCheckbox = false;
            this.addNewAddressCheckBox = false;
            this.participantAddressCheckBox = true;
            this.addShiftData.AddShiftEnterOtherLocation = true;
            this.addShiftData.AddShiftParticipantAddressCheckbox = true;
            this.EmptyAddressFields();
           this.handleParticipantAddressSelection();
    } 

    console.log("🔍 Checking if Custom shift type...");
    if (this.addShiftData.AddShiftType === "Custom") {
        console.log("🎯 CUSTOM SHIFT DETECTED");
        this.addshiftMaxDuration = 0;
        this.rowShiftTypeEnable = true;
        this.rowShiftTimingsEnable = true;
        this.diableGroupShift = true;
        this.disableSplitShift = true;
        this.hourlyRateEditable = true;

        let customShifts = shifNames[0].Custom_Shift_Timings__r || [];
        console.log("📊 Custom shifts found:", customShifts.length);
        let shiftTypeDurationMap = {};
        
        console.log("🔎 Looking for staff in staffOptions...");
        console.log("🔍 Staff Value to find:", this.addShiftData.AddShiftStaffValue);
        console.log("📋 Available staffOptions:", JSON.stringify(this.staffOptions));
        
        let selectedStaff = null;
        let staffLabel = "No Staff Selected";
        let staffPaidBreak = false;

        // Safe staff lookup - handle null case
        if (this.addShiftData.AddShiftStaffValue) {
            selectedStaff = this.staffOptions.find(
                (rec) => rec.value === this.addShiftData.AddShiftStaffValue
            );

            console.log("👤 Selected staff result:", selectedStaff);
            
            if (selectedStaff) {
                console.log("✅ Staff found:", selectedStaff.label);
                staffLabel = selectedStaff.label;
                staffPaidBreak = selectedStaff.staffPaidBreak;
                console.log("📝 Staff label:", staffLabel, "Paid break:", staffPaidBreak);
            } else {
                console.log("⚠️ Staff value exists but not found in staffOptions");
                staffLabel = "Staff Not Found";
                staffPaidBreak = false;
            }
        } else {
            console.log("ℹ️ No staff selected, using default values");
            staffLabel = "No Staff Selected";
            staffPaidBreak = false;
        }

        // Handle custom shifts with edit mode preservation
        if (this.isEditShiftScreenFlag) {
            console.log("✏️ EDIT MODE - Preserving existing rows");
            customShifts.forEach((cs, index) => {
                console.log(`🔄 Processing custom shift ${index + 1}/${customShifts.length}`);
                let startTime24 = this.formatMillisecondsToTime(cs.Start_Time__c);
                let endTime24 = this.formatMillisecondsToTime(cs.End_Time__c);
                let startAmPmObj = this.convertToAmPmObject(startTime24);
                let endAmPmObj = this.convertToAmPmObject(endTime24);

                let row;
                if (index < this.AddShiftAndServices.length) {
                    row = this.AddShiftAndServices[index];
                    console.log(`📝 Using existing row ${index}`);
                } else {
                    row = this.initRow();
                    this.AddShiftAndServices.push(row);
                    console.log(`➕ Created new row ${index}`);
                }

                // Update row with custom shift data
                row.shifttype = cs.Shift_Type__c || "";
                if (cs.Shift_Type__c) {
                    if (!shiftTypeDurationMap[cs.Shift_Type__c]) {
                        shiftTypeDurationMap[cs.Shift_Type__c] = 0;
                    }
                    shiftTypeDurationMap[cs.Shift_Type__c] += cs.Duration__c
                    ? cs.Duration__c
                    : 0;
                }

                row.hourlyrate = "";
                row.rateLabel =
                    cs.Shift_Type__c === "Sleepover Shift" ? "Allowance" : "Rate";
                row.customshiftlabel = cs.Shift_Type__c;
                this.addshiftMaxDuration += cs.Duration__c ? cs.Duration__c : 0;
                
                // Update times
                row.starttime = startTime24 ? `${startTime24}:00Z` : "00:00:00Z";
                row.endtime = endTime24 ? `${endTime24}:00Z` : "00:00:00Z";

                row.startTimeSelectedHour = startAmPmObj.selectedHour;
                row.startTimeSelectedMinute = startAmPmObj.selectedMinute;
                row.startTimeSelectedAmPm = startAmPmObj.selectedAmPm.toUpperCase();
                row.startTimeDisplayTime = startAmPmObj.displayTime;

                row.endTimeSelectedHour = endAmPmObj.selectedHour;
                row.endTimeSelectedMinute = endAmPmObj.selectedMinute;
                row.endTimeSelectedAmPm = endAmPmObj.selectedAmPm.toUpperCase();
                row.endTimeDisplayTime = endAmPmObj.displayTime;
                row.staffPaidBreak = staffPaidBreak;
                row.participantlabel= this.selectedParticipantLabel,
                row.participant= this.serviceParticipant
            });
        } else {
            console.log("🆕 CREATE MODE - Initializing new rows");
            // Create mode - original logic
            customShifts.forEach((cs, index) => {
                console.log(`🔄 Processing custom shift ${index + 1}/${customShifts.length}`);
                let startTime24 = this.formatMillisecondsToTime(cs.Start_Time__c);
                let endTime24 = this.formatMillisecondsToTime(cs.End_Time__c);
                let startAmPmObj = this.convertToAmPmObject(startTime24);
                let endAmPmObj = this.convertToAmPmObject(endTime24);

                let row;
                if (index === 0 && this.AddShiftAndServices.length > 0) {
                    row = this.AddShiftAndServices[0];
                    console.log("📝 Using first existing row");
                } else {
                    row = this.initRow();
                    this.AddShiftAndServices.push(row);
                    console.log(`➕ Created new row ${index}`);
                }

                // override with custom shift data
                row.shifttype = cs.Shift_Type__c || "";
                if (cs.Shift_Type__c) {
                    if (!shiftTypeDurationMap[cs.Shift_Type__c]) {
                        shiftTypeDurationMap[cs.Shift_Type__c] = 0;
                    }
                    shiftTypeDurationMap[cs.Shift_Type__c] += cs.Duration__c
                    ? cs.Duration__c
                    : 0;
                }

                row.hourlyrate = 0;
                row.rateLabel =
                    cs.Shift_Type__c === "Sleepover Shift" ? "Allowance" : "Rate";
                row.customshiftlabel = cs.Shift_Type__c;
                  row.isCustomShift=cs.Shift_Type__c === "Sleepover Shift"
                this.addshiftMaxDuration += cs.Duration__c ? cs.Duration__c : 0;
                
                row.starttime = startTime24 ? `${startTime24}:00Z` : "00:00:00Z";
                row.endtime = endTime24 ? `${endTime24}:00Z` : "00:00:00Z";

                row.startTimeSelectedHour = startAmPmObj.selectedHour;
                row.startTimeSelectedMinute = startAmPmObj.selectedMinute;
                row.startTimeSelectedAmPm = startAmPmObj.selectedAmPm.toUpperCase();
                row.startTimeDisplayTime = startAmPmObj.displayTime;

                row.endTimeSelectedHour = endAmPmObj.selectedHour;
                row.endTimeSelectedMinute = endAmPmObj.selectedMinute;
                row.endTimeSelectedAmPm = endAmPmObj.selectedAmPm.toUpperCase();
                row.endTimeDisplayTime = endAmPmObj.displayTime;
                row.staffPaidBreak = staffPaidBreak;
                 row.participantlabel= this.selectedParticipantLabel,
                row.participant= this.serviceParticipant
            });
        }
        
        this.shiftTypeDurations = shiftTypeDurationMap;
        console.log("📊 Shift type durations:", JSON.stringify(this.shiftTypeDurations));
    }
    
        console.log("🔍 Checking staff validation conditions...");
        console.log("✅ Staff value exists, running validations");
        console.log("🔍 Checking for overlapping shifts...");
        
        if (this.addShiftData.AddShiftType === "Custom") {
            console.log("🎯 Calling prepareAndValidateCustomShifts...");
            const { enrichedSegments, updatedServices } = await this.prepareAndValidateCustomShifts();
            console.log("✅ prepareAndValidateCustomShifts completed");
            console.log("📊 Enriched Segments:", JSON.stringify(enrichedSegments));
            console.log("📋 Updated Services:", JSON.stringify(updatedServices));
        }

         setTimeout(() => {
          const rateNotConfigured =
              this.checkAllStaffHourlyRates();

          if (rateNotConfigured) {
              console.log(
                  '⚠️ At least one staff member does not have an hourly rate.'
              );

              return;
          }

          // Continue your existing logic here

      }, 1000);
   
    console.log("🏁 getShiftTimingsByFacility COMPLETED");
}

  // ✅ Utility method: prepares and validates custom shifts
 async prepareAndValidateCustomShifts() {
   if (!this.validateCustomShiftRows()) {
        return;
    }

    console.log("CUSTOM VALIDATION CALLED  => ");
    
    // Move the declaration to the top and fix variable name
    let selectedStaff = this.staffOptions.find(
      (rec) => rec.value === this.addShiftData.AddShiftStaffValue
    );
    console.log("selectedStaff => ", JSON.stringify(selectedStaff));
    
    let staffLabel = selectedStaff ? selectedStaff.label : '';
    console.log("staffLabel => ", staffLabel);
     const breakHours = this.addShiftData.AddShiftBreak / 60;
    // 1. Build segments array
    let customShiftsArray = this.AddShiftAndServices.map((custom, index) => ({
      shifttype: custom.shifttype,
      starttime: custom.starttime,
      endtime: custom.endtime,
      id: custom.id,
      rateLabel: custom.rateLabel,
       isCustomShift:custom.rateLabel === "Sleepover Shift",
      staff: this.addShiftData.AddShiftStaffValue,
      stafflabel: staffLabel,
      starttimeAmPm: custom.startTimeDisplayTime,
      endtimeAmPm: custom.endTimeDisplayTime,
      hourlyrate: custom.hourlyrate,
      index,

      startTimeSelectedHour: custom.startTimeSelectedHour,
      startTimeselectedMinute: custom.startTimeSelectedMinute,
      startTimeselectedAmPm: custom.startTimeSelectedAmPm,
      startTimdisplayTime: custom.startTimeDisplayTime,

      endTimeselectedHour: custom.endTimeSelectedHour,
      endTimeselectedMinute: custom.endTimeSelectedMinute,
      endTimeselectedAmPm: custom.endTimeSelectedAmPm,
      endTimeDdisplayTime: custom.endTimeDisplayTime,

      rowOnchangeOccured: custom.rowOnchangeOccured,
        rowBillableHoursChanged:custom.rowBillableHoursChanged,
      billablehours:custom.billablehours,
    }));

    // 2. Call Apex validation
    const result = await this.validateCustomShifts(customShiftsArray);

    let enrichedSegments = [];
    if (result && result.enrichedSegmentsJson) {
      try {
        enrichedSegments = JSON.parse(result.enrichedSegmentsJson);
        console.log(" custom out put  , " + JSON.stringify(enrichedSegments));
        // Update AddShiftAndServices with enriched data
        this.AddShiftAndServices = this.AddShiftAndServices.map((service) => {
          let customResult = enrichedSegments.find(
            (seg) => seg.id === service.id
          );
          if (customResult) {
            let maxAllowed =
              this.shiftTypeDurations && service.shifttype
                ? this.shiftTypeDurations[service.shifttype]
                : null;

              const amount = ((service.unitprice || 0) *(service.eachUnitService ? 1 : (customResult.duration || 0))).toFixed(2);
              const calculatedBillableHours = (service.rowBillableHoursChanged == false) 
                  ? this.getFinalDuration(
                      customResult.duration,
                       breakHours,
                      service.staffPaidBreak
                  ) 
              : customResult.duration;
           customResult.duration = calculatedBillableHours; 
            return {
              ...service,
            stafflabel: staffLabel,
            staff: this.addShiftData.AddShiftStaffValue,
            hourlyrate: customResult.hourlyrate,
            billablehours:calculatedBillableHours,
            amount: amount,
             breakTime: this.addShiftData.AddShiftBreak
            };
          }
          return service;
        });
        
        // Add null check for AddShiftAndServices[0]
        if (this.AddShiftAndServices.length > 0) {
          this.formattedLongShifts(enrichedSegments, this.AddShiftAndServices[0].staffPaidBreak);
        }
      } catch (e) {
        console.error("❌ Failed to parse enrichedSegmentsJson", e);
      }
    }

    console.log("📌 Parsed Segments:", JSON.stringify(enrichedSegments));

    return {
      ...result,
      enrichedSegments,
      updatedServices: this.AddShiftAndServices
    };
}

  async validateCustomShifts(cleanedSegments) {
    this.isDisableSaveButton = true;

    const payload = {
      shiftStartDate: this.addShiftData.AddShiftStartDate,
      shiftStartTime: this.addShiftData.AddShiftStartTime,
      shiftEndDate: this.addShiftData.AddShiftEndDate,
      shiftEndTime: this.addShiftData.AddShiftEndTime,
      segmentsJson: JSON.stringify(cleanedSegments),
      StaffId: this.addShiftData.AddShiftStaffValue,
      role: this.addShiftData.AddShiftRole
    };
    console.log("PAYLOAD BEFORE APEX " + JSON.stringify(payload));

    return validateSegments(payload) // ✅ return the Promise
      .then((result) => {
        if (result.enrichedSegmentsJson) {
          const enrichedSegments = JSON.parse(result.enrichedSegmentsJson);

          // ✅ Apply duration validation here
          if (this.shiftTypeDurations) {
            // make sure it's an object, not a string
            if (typeof this.shiftTypeDurations === "string") {
              this.shiftTypeDurations = JSON.parse(this.shiftTypeDurations);
            }

            for (let seg of enrichedSegments) {
              let maxAllowed = this.shiftTypeDurations[seg.shifttype];
              if (
                seg.shifttype !== "Sleepover Shift" && // skip Sleepover
                maxAllowed &&
                seg.duration > maxAllowed
              ) {
                this.isDisableSaveButton = true;
                this.confirMationMessage(
                  "Error",
                  `The shift type "${seg.shifttype}" exceeds the maximum allowed duration of ${maxAllowed} hours. Please adjust the timings or contact your Facility Admin.`,
                  "Error"
                );
                return {
                  isValid: false,
                  errorMessage: "Shift duration exceeded"
                };
              }
            }
          }
        } else {
          console.log("⚠️ No enrichedSegmentsJson available");
        }

        if (!result.isValid) {
          this.isDisableSaveButton = true;
          this.confirMationMessage(
            "Info",
            result.errorMessage,
            "Info"
          );
        } else {
          this.isDisableSaveButton = false;
        }

        return result; // ✅ pass back to caller
      })
      .catch((error) => {
        console.error("❌ Apex call failed:", error);
        this.isDisableSaveButton = true;
        throw error; // ✅ propagate error to caller
      });
  }

  validateShiftFields(start, end) {
    if (!start || !end) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: "Missing Shift Timing",
          message:
            "Please select the ABN from Facility Details and set the Roster timings in the Facility Settings.",
          variant: "info", // 👈 No 'mode' means default: dismissible
          mode: "sticky"
        })
      );
      return false;
    }
    return true;
  }

  async checkFatigueForStaff(staffId) {
    try {
      const result = await getFatigueData({
        staffId: staffId,
        strtTimeText: this.addShiftData.AddShiftStartTimeAMPM.toLowerCase(),
        startdate: this.addShiftData.AddShiftStartDate
      });
      console.log("Fatigue Status for staff", staffId, ":", result);
      return result === true;
    } catch (error) {
      console.error("Error fetching fatigue data:", error);
      return false; // Default to no fatigue on error
    }
  }

  async getOverLappingdata(staffId) {
    try {
      console.log(" staffId ==>" + staffId);
      if (staffId) {
        const result = await getOverlappingShiftsData({
          strtTimeText: this.addShiftData.AddShiftStartTimeAMPM.toLowerCase(),
          endTimeText: this.addShiftData.AddShiftEndTimeAMPM.toLowerCase(),
          StaffID: staffId,
          startdate: this.addShiftData.AddShiftStartDate,
          shiftType: this.addShiftData.AddShiftType,
          ShiftwithStaffId: this.ShiftwithStafftoApexId
        });

        console.log("over lapping data " + JSON.stringify(result));

        if (result.isError === true) {
          this.confirMationMessage("Error", result.reason, "Error");
          return true; // ✅ overlapping detected
        } else {
          return false; // ✅ no overlapping
        }
      }
    } catch (error) {
      console.error("Error fetching overlapping data:", error);
      throw error; // rethrow so caller knows it failed
    }
  }

  async checkShiftSetHours(avaliableId, staffId) {
    try {
      const dateObj = new Date(this.addShiftData.AddShiftStartDate);
      const formattedDate = `${dateObj.getDate()}/${String(
        dateObj.getMonth() + 1
      ).padStart(2, "0")}/${dateObj.getFullYear()}`;

      console.log("Shift Date For Set Hours >>", formattedDate);

      const shiftDate = formattedDate;
      const startTime = this.addShiftData.AddShiftStartTimeAMPM;
      const endTime = this.addShiftData.AddShiftEndTimeAMPM;
      const shiftId = this.ShiftwithStafftoApexId;

      const result = await processSingleShift({
        avaliableId,
        shiftDate,
        startTime,
        endTime,
        staffId,
        shiftId
      });

      console.log("✅ Apex raw response:", result);

      const parsedResult = JSON.parse(result);
      const isAllowed = parsedResult.result;

      console.log("✅ isAllowed:", isAllowed);

      if (isAllowed) {
        // ⛔ Not allowed -> exceeds set hours
        this.dispatchEvent(
          new ShowToastEvent({
            title: "Error",
            message: "Shift exceeds allowed set hours.",
            variant: "error"
          })
        );
        this.isShowSpinner = false;
        return false; // 🚫 Not allowed
      }

      return true; // ✅ Allowed
    } catch (error) {
      console.error("Error checking shift set hours:", error);
      throw error; // rethrow so caller knows it failed
    }
  }

    getServiceStaffHourlyRate(isHoliday, dayName, staffId, shiftType) {
        this.isShowSpinner=true;
        setTimeout(() => {
          this.isShowSpinner=false;
        }, 1000);
      // Get staff data with safe navigation
      const staffData = this.StaffHourlyRates[staffId]?.staffHoulryRate;
      console.log(
        `📌 staffData  ==>:
        ${JSON.stringify(staffData)}`
      );
      
      
      if (!staffData) {
        console.log("IN FALLBACK - No staff data found for staffId: " + staffId);
        return 0.0;
      }

    
      // Get child role (backend already filtered to matching role)
      const roles = staffData.StaffRoles__r || [];
        console.log(
        `📌 staffData roles ==>:
        ${JSON.stringify(roles)}`
      );
      console.log('addhsift role =>'+JSON.stringify(this.addShiftData.AddShiftRole));
    console.log('addhsift facility =>'+JSON.stringify(this.addShiftData.AddShiftFacilityValue));



    const childRole = roles.find(role => 
        role.RoleName__c === this.addShiftData.AddShiftRole &&
        role.Facility__c === this.addShiftData.AddShiftFacilityValue &&
        
        // ensure rate fields exist (important)
        role.Hourly_Rate__c != null &&
        role.Saturday_Hourly_Rate__c != null &&
        role.Sunday_Hourly_Rate__c != null &&
        role.Public_Holiday_Hourly_Rate__c != null &&
        role.Afternoon_Shift_Hourly_Rate__c != null &&
        role.Night_Shift_Hourly_Rate__c != null &&
        role.Sleepover_Allowance__c != null
    );

        console.log(
      `📌 StaffHourlyRates dump:
      ${JSON.stringify(childRole, null, 2)}`
    );
  
  
 // console.log("Staff Data: " + JSON.stringify(staffData));
  //console.log("Child Role: " + (childRole ? JSON.stringify(childRole) : "No child role found"));
  console.log("Shift Type: " + shiftType);
  console.log("Day Name: " + dayName);
  console.log("Is Holiday: " + isHoliday);
  console.log('start time in houlry rate '+this.addShiftData.AddShiftStartTime);
  console.log('End time in houlry rate '+this.addShiftData.AddShiftEndTime);
   console.log('shift penalty mode in hourly rate==>'+this.shiftPenaltyMode);

  let rate = 0;
  this.hourlrRateLabel = "Rate($/hr)";
  this.hourlyrateDisable = true;

  // Sleepover Shift with special cases
  if (shiftType == "Sleepover Shift") {
    console.log("IN SLEEPOVER SHIFT");
    this.hourlrRateLabel = "Allowance";
    this.hourlyrateDisable = false;
    rate = childRole?.Sleepover_Allowance__c || 0;
    console.log("Sleepover Rate: " + rate);
    return parseFloat(rate.toFixed(2));
  }
 

   if (
        this.shiftPenaltyMode === "Schads" &&
         !["Day 5", "Day 6", "Day 12", "Day 13"].includes(dayName) && this.addShiftData.AddShiftType != "Custom"
    ) {
      console.log('inside if penalty mode');

        // Convert Salesforce time (HH:mm:ssZ) → seconds
        const toSeconds = (sfTime) => {
            if (!sfTime) return null;
            const clean = sfTime.replace("Z", "");
            const [h, m, s] = clean.split(":").map(Number);
            return h * 3600 + m * 60 + s;
        };

        const startSec = toSeconds(this.addShiftData.AddShiftStartTime);
        const endSec = toSeconds(this.addShiftData.AddShiftEndTime);

        const SIX_AM = 6 * 3600;        // 06:00:00
        const EIGHT_PM = 20 * 3600;     // 20:00:00
        const MIDNIGHT = 24 * 3600;     // 24:00:00

        console.log("SCHADS Start Seconds:", startSec);
        console.log("SCHADS End Seconds:", endSec);

        // 🔴 NIGHT SHIFT — highest priority
        if (
            startSec !== null &&
            endSec !== null &&
            (startSec < SIX_AM || endSec >= MIDNIGHT)
        ) {
            rate = childRole?.Night_Shift_Hourly_Rate__c || 0;

            console.log("SCHADS NIGHT rate applied:", rate);
            return parseFloat(rate.toFixed(2));
        }

        // 🟠 AFTERNOON SHIFT
        if (
            endSec !== null &&
            endSec >= EIGHT_PM &&
            endSec < MIDNIGHT
        ) {
            rate = childRole?.Afternoon_Shift_Hourly_Rate__c || 0;

            console.log("SCHADS AFTERNOON rate applied:", rate);
            return parseFloat(rate.toFixed(2));
        }
    }


  // Public Holiday
  if (isHoliday) {
  
    /* this.confirMationMessage(
        "Public Holiday",
        "This shift falls on a public holiday. Holiday rates will be applied.",
        "warning"
      ); */
    
    this.hourlrRateLabel = "Rate($/hr)";
    this.hourlyrateDisable = true;
    rate = childRole?.Public_Holiday_Hourly_Rate__c || 0;
    console.log("Holiday Rate: " + rate);
    return parseFloat(rate.toFixed(2));
  }

  switch (dayName) {
    case "Day 6": // Sunday
     case "Day 13": 
      this.hourlrRateLabel = "Rate($/hr)";
      this.hourlyrateDisable = true;
      rate = childRole?.Sunday_Hourly_Rate__c || 0;
      console.log("Sunday Rate: " + rate);
      return parseFloat(rate.toFixed(2));

    case "Day 5": // Saturday
    case "Day 12":
      this.hourlrRateLabel = "Rate($/hr)";
      this.hourlyrateDisable = true;
      rate = childRole?.Saturday_Hourly_Rate__c || 0;
      console.log("Saturday Rate: " + rate);
      return parseFloat(rate.toFixed(2));

    default:
      switch (shiftType) {
        case "General":
        case "Morning":
          this.hourlrRateLabel = "Rate($/hr)";
          this.hourlyrateDisable = true;
          rate = childRole?.Hourly_Rate__c || 0;
          console.log("Working Hours/Morning Rate: " + rate);
          return parseFloat(rate.toFixed(2));

        case "Night":
          this.hourlrRateLabel = "Rate($/hr)";
          this.hourlyrateDisable = true;
          rate = childRole?.Night_Shift_Hourly_Rate__c || 0;
          console.log("Night Shift Rate: " + rate);
          return parseFloat(rate.toFixed(2));

        case "Afternoon":
          this.hourlrRateLabel = "Rate($/hr)";
          this.hourlyrateDisable = true;
          rate = childRole?.Afternoon_Shift_Hourly_Rate__c || 0;
          console.log("Afternoon Shift Rate: " + rate);
          return parseFloat(rate.toFixed(2));

        case "Custom":
          this.hourlrRateLabel = "Rate($/hr)";
          this.hourlyrateDisable = true;
          console.log("Custom Shift - Returning 0.0");
          return 0.0;

        default:
          this.hourlrRateLabel = "Rate($/hr)";
          this.hourlyrateDisable = true;
          rate = childRole?.Hourly_Rate__c || 0;
          console.log("Default Working Hours Rate: " + rate);
          return parseFloat(rate.toFixed(2));
      }
  }
}


  convertTo24HourFormat(timeStr) {
    const timeParts = timeStr.split(" ");
    let hours = parseInt(timeParts[0].split(":")[0]);
    const minutes = timeParts[0].split(":")[1];
    const period = timeParts[1].toLowerCase();

    if (period === "pm" && hours !== 12) {
      hours += 12;
    } else if (period === "am" && hours === 12) {
      hours = 0;
    }

    const formattedHours = hours < 10 ? `0${hours}` : hours.toString();
    console.log("Start Time (24-hour):", `${formattedHours}:${minutes}:00Z`); // Output: 09:30:00Z
    return `${formattedHours}:${minutes}:00Z`;
  }
  @track holidayPopup = false;
  handleRecurEveryChange(event) {
    this.isSingleClassForServiceCreation = false;
    switch (event.target.name) {
      case "recurEvery":
        this.recurEveryValue = event.target.value;
        this.clearFieldError(".recurEvery");
        break;
      case "recurEndDate":
        this.recurEndDate = event.target.value;
        let recurDateParts = this.recurEndDate.split("-");
        this.recurEndDateFormattedDate =
          recurDateParts[2] + "/" + recurDateParts[1] + "/" + recurDateParts[0];
          this.clearFieldError(".recurEndDate");
        this.callGetNumberOfRecurrences();
        break;
      case "monthLyOptions":
        this.monthOfDay = event.target.value;
        this.isRecurDateDisabled = false;
         this.clearFieldError(".monthLyOptions");
        //  this.validateMonthLyOptions();
        break;
      case "recurCheckBox":
        this.AddShiftRecurringCheckboxValue = event.target.checked;
        this.recurTemplate = this.AddShiftRecurringCheckboxValue;

        if (!this.AddShiftRecurringCheckboxValue) {
          // Reset recurring fields when unchecked
          this.RecurValue = "";
          this.recurEveryValue = null;
          this.selectedDays = [];
          this.monthOfDay = null;
          this.recurOccurencesValue = null;
          this.recurEndDate = null;
          this.recurEndDateFormattedDate = "";
          this.isRecurWeekFlag = false;
          // **Skip validation when unchecked**
          this.isDisableSaveButton = false;

          return;
        }
        if (
          this.AddShiftRecurringCheckboxValue == true &&
          this.isEditShiftScreenFlag == true &&
          this.isParticipantServiceCreated == true
        ) {
          this.AddShiftIncludePartcipants = false;
          this.RecurringWithIncludeAndNewParticipants = true;
        } else {
          this.isSingleClassForServiceCreation = true;
        }
        break;
      case "includeParticipants":
        this.AddShiftIncludePartcipants = event.target.checked;
        this.includeParticipantEvent = event.target.checked;

        break;
    }

    console.log("recurCheckBox: ", this.AddShiftRecurringCheckboxValue);

    // **Only validate if recurCheckBox is checked**
    if (this.AddShiftRecurringCheckboxValue) {
     /*  setTimeout(() => {
        this.isDisableSaveButton = this.validateRecurringOptions();
      }, 500); */

      // Ensure API call only runs when all required values are available
      if (this.RecurValue && this.recurEveryValue && this.recurEndDate) {
        /*   getNumberOfRecurrences({
          typeOfRecur: this.RecurValue,
          recurEvery: this.recurEveryValue,
          endDate: this.recurEndDate,
          shiftDate: this.addShiftData?.AddShiftStartDate,
          weeklyDays: this.selectedDays,
          monthlyDay: this.monthOfDay
        })
          .then((response) => {
            console.log("response: ", JSON.stringify(response));
            if (response.isSuccess) {
              this.recurOccurencesValue = response.NumberOfOccurrences;
              this.isDisableSaveButton = false; // Enable button if API succeeds
            } else {
              this.confirMationMessage(
                "Error",
                response.failureMessage,
                "Error"
              );
              this.isDisableSaveButton = true; // Disable on API failure
            }
            if (this.addShiftData.AddShiftType == "Custom") {
              this.validateCustomShifts(this.rateRows);
            }
          })
          .catch((error) => {
            console.error("Error in getNumberOfRecurrences: ", error);
            this.isDisableSaveButton = true; // Ensure button is disabled on error
          }); */
        this.callGetNumberOfRecurrences();
      }
    }
     this.saveCreateShiftState();
  }

   clearFieldError(selector) {
    const el = this.template.querySelector(selector);
    if (el) {
      el.setCustomValidity("");
      el.reportValidity();
    }
  }


  callGetNumberOfRecurrences() {
    getNumberOfRecurrences({
      typeOfRecur: this.RecurValue,
      recurEvery: this.recurEveryValue,
      endDate: this.recurEndDate,
      shiftDate: this.addShiftData.AddShiftStartDate,
      weeklyDays: this.selectedDays,
      monthlyDay: this.monthOfDay
    })
      .then((response) => {
        this.selectedHolidayDates = [];
        this.removeHolidayDate = [];
        console.log(
          "response from getNumberOfRecurrences:",
          JSON.stringify(response)
        );

        if (response.isSuccess) {
          this.recurOccurencesValue = response.NumberOfOccurrences;
          this.isDisableSaveButton = false;

          // Now pass the result directly to your next method
          this.sendRecurEveryforWeeklyToApex(response);
        } else {
          this.confirMationMessage("Error", response.failureMessage, "Error");
          this.isDisableSaveButton = true;
        }
      })
      .catch((error) => {
        console.error("Error in getNumberOfRecurrences:", error);
      });
  }

  handleholidayChange(event) {
    const index = event.target.dataset.index;
    const isChecked = event.target.checked;
    const originalDate = event.target.dataset.date;

    // Inline date formatter: converts "dd/MM/yyyy" to "yyyy-MM-dd"
    const formatDateToISO = (dateStr) => {
      if (!dateStr || typeof dateStr !== "string") return "";
      if (!dateStr.includes("/")) return dateStr; // already in ISO format
      const [day, month, year] = dateStr.split("/");
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    };

    const date = formatDateToISO(originalDate);

    console.log("--- handleholidayChange Triggered ---");
    console.log("Original Date:", originalDate);
    console.log("Formatted Date:", date);
    console.log("Checkbox Checked:", isChecked);
    console.log(
      "this.selectedHolidayDates",
      JSON.stringify(this.selectedHolidayDates)
    );
    console.log(
      "this.removeHolidayDate",
      JSON.stringify(this.removeHolidayDate)
    );

    // ✅ Update selected/unselected holiday arrays
    if (isChecked) {
      if (!this.selectedHolidayDates.includes(date)) {
        this.selectedHolidayDates.push(date);
        console.log("✅ Added to selectedHolidayDates:", date);
      }

      this.unselectedHolidayDates = this.unselectedHolidayDates.filter(
        (d) => d !== date
      );
      console.log("🗑 Removed from unselectedHolidayDates:", date);

      // ✅ Add date to recurrenceDatesList if not present
      if (!this.recurrenceDatesList.includes(date)) {
        this.recurrenceDatesList.push(date);
        console.log("📌 Added to recurrenceDatesList:", date);
      }
    } else {
      this.selectedHolidayDates = this.selectedHolidayDates.filter(
        (d) => d !== date
      );
      console.log("🗑 Removed from selectedHolidayDates:", date);

      if (!this.unselectedHolidayDates.includes(date)) {
        this.unselectedHolidayDates.push(date);
        console.log("✅ Added to unselectedHolidayDates:", date);
      }
    }

    // ✅ Fallback in case holidaysList is undefined
    this.removeHolidayDate = this.holidaysList;

    console.log("Holiday Dates:", JSON.stringify(this.removeHolidayDate));
    console.log(
      "recurrenceDatesList >>",
      JSON.stringify(this.recurrenceDatesList)
    );

    // Convert all holiday dates to yyyy-MM-dd
    const holidayDatesRaw = this.removeHolidayDate || [];
    const formattedHolidayDates = holidayDatesRaw.map((holiday) =>
      formatDateToISO(holiday.Date__c)
    );

    console.log(
      "📅 All Holiday Dates in yyyy-MM-dd format:",
      JSON.stringify(formattedHolidayDates)
    );
    console.log(
      "✅ Selected Holidays:",
      JSON.stringify(this.selectedHolidayDates)
    );

    // ✅ Filter recurrenceDatesList to keep:
    // 1. Dates NOT in the holiday list
    // 2. OR dates in the selected holiday list
    this.recurrenceDatesList = (this.recurrenceDatesList || []).filter(
      (d) =>
        !formattedHolidayDates.includes(d) ||
        this.selectedHolidayDates.includes(d)
    );

    console.log(
      "✅ Filtered recurrenceDatesList:",
      JSON.stringify(this.recurrenceDatesList)
    );

    this.HolidaySaveButton = this.selectedHolidayDates.length === 0;
    // HolidaySaveButton
  }

  handleholidayPopup() {
    //this.removeHolidayDate = this.holidaysList;

    // Inline date formatter: converts "dd/MM/yyyy" to "yyyy-MM-dd"
    const formatDateToISO = (dateStr) => {
      if (!dateStr || typeof dateStr !== "string") return "";
      if (!dateStr.includes("/")) return dateStr; // already in ISO format
      const [day, month, year] = dateStr.split("/");
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    };

    // Convert all holiday dates to yyyy-MM-dd
    const holidayDatesRaw = this.holidaysList || [];
    const formattedHolidayDates = holidayDatesRaw.map((holiday) =>
      formatDateToISO(holiday.Date__c)
    );

    console.log(
      "📅 All Holiday Dates in yyyy-MM-dd format:",
      JSON.stringify(formattedHolidayDates)
    );
    //  console.log('✅ Selected Holidays:', JSON.stringify(this.selectedHolidayDates));
    //  console.log('Holiday Dates:', JSON.stringify(this.removeHolidayDate));
    console.log(
      "recurrenceDatesList >>",
      JSON.stringify(this.recurrenceDatesList)
    );

    // ✅ Filter recurrenceDatesList to remove all holiday dates except selected ones
    this.recurrenceDatesList = (this.recurrenceDatesList || []).filter(
      (d) => !formattedHolidayDates.includes(d)
    );

    console.log(
      "✅ Updated recurrenceDatesList after filtering:",
      JSON.stringify(this.recurrenceDatesList)
    );
    this.holidayPopup = false;
    this.selectedHolidayDates = [];
    this.removeHolidayDate = [];
  }

  handleholidayPopupSave(event) {
    console.log("this.selectedHolidayDates >>" + this.selectedHolidayDates);
    if (!this.selectedHolidayDates || this.selectedHolidayDates.length === 0) {
      console.log("Selected Holiday Dates >> " + this.selectedHolidayDates);
      const holidayDatesToRemove = this.holidaysList.map((h) => h.Date__c);
      console.log(
        "Dates to remove from recurrenceDatesList:",
        JSON.stringify(holidayDatesToRemove)
      );

      // Filter out those dates from recurrenceDatesList
      this.recurrenceDatesList = this.recurrenceDatesList.filter(
        (date) => !holidayDatesToRemove.includes(date)
      );

      console.log(
        "Updated recurrenceDatesList after removal:",
        JSON.stringify(this.recurrenceDatesList)
      );
    }

    console.log("Save button clicked");
    this.holidayPopup = false;
    console.log(
      "this.recurrenceDatesList >> " + JSON.stringify(this.recurrenceDatesList)
    );
  }

  @track holidaysList = [];
  @track recurrenceDatesList = [];
  @track unselectedHolidayDates = [];
  sendRecurEveryforWeeklyToApex(response) {
    if (response.isSuccess && Array.isArray(response.RecurrenceDates)) {
      const recurrenceDates = response.RecurrenceDates.map((dateStr) => {
        const dateObj = new Date(dateStr);
        return dateObj.toISOString().split("T")[0]; // Convert to yyyy-MM-dd
      });

      console.log("recurrenceDates >>", recurrenceDates);
      this.recurrenceDatesList = recurrenceDates;
      this.unselectedHolidayDates = recurrenceDates;
      console.log("recurrenceDatesList >>", this.recurrenceDatesList);
      const StaffId = this.addShiftData.AddShiftStaffValue;
      console.log("StaffId >>" + StaffId);

      HolidaysPopup({
             recurrenceDates: recurrenceDates,
             StaffId: StaffId
           })
             .then((result) => {
               console.log("Returned result from Apex:", JSON.stringify(result));
     
               const holidays = result.holidays || [];
               const holidayrateList = result.Holidayrate || [];
     
               let rateValue = null;
               console.log(" holiday pop up " + JSON.stringify(holidayrateList));
               console.log(" holidayrateList.length " + holidayrateList.length);
               if (holidayrateList.length > 0) {
                 rateValue = holidayrateList[0].Public_holiday_Hourly_Rate__c;
                 console.log("rateValue >> " + rateValue);
               }
     
               const formatDate = (dateStr) => {
                 const d = new Date(dateStr);
                 const day = String(d.getDate()).padStart(2, "0");
                 const month = String(d.getMonth() + 1).padStart(2, "0"); // Months start from 0
                 const year = d.getFullYear();
                 return `${day}/${month}/${year}`;
               };
                 const selectedRole = this.addShiftData.AddShiftRole;
               console.log("Selected Role >> " + selectedRole);
     
                 let matchedRoleRate = null;
             if (holidayrateList.length > 0) {
                 const staffRecord = holidayrateList[0];
                 if (selectedRole && staffRecord.StaffRoles__r && staffRecord.StaffRoles__r.length > 0) {
                   const matchedRole = staffRecord.StaffRoles__r.find(role => 
                     role.RoleName__c && 
                     role.RoleName__c.trim().toLowerCase() === selectedRole.trim().toLowerCase() &&
                     role.Active__c === true
                   );
                   
                   if (matchedRole && matchedRole.Public_Holiday_Hourly_Rate__c != null) {
                     matchedRoleRate = matchedRole.Public_Holiday_Hourly_Rate__c;
                     console.log("Using Child Role Rate >> " + matchedRoleRate + " for Role: " + selectedRole);
                   }
                 }
                 
                 // Use child role rate if found, otherwise fallback to parent staff rate
                 rateValue = matchedRoleRate !== null 
                             ? matchedRoleRate 
                             : staffRecord.Public_holiday_Hourly_Rate__c;
                 
                 console.log("Final Rate Value >> " + rateValue + " (Source: " + (matchedRoleRate !== null ? "Child Role" : "Parent Staff") + ")");
               }
     
               this.holidaysList = holidays
                 .filter((h) => h && h.Id)
                 .map((h) => ({
                   Id: h.Id,
                   Name: h.Holiday_Name__c,
                   Date__c: formatDate(h.Date__c),
                   Rate__c: rateValue,
                   checked: false
                 }));
     
               this.holidayPopup = this.holidaysList.length > 0;
               this.HolidaySaveButton = true;
             })
             .catch((error) => {
               console.error("Error calling Apex:", error);
             });
    } else {
      console.warn("Recurrence result missing or invalid.");
    }
  }

  @track selectedHolidayDates = [];
  @track removeHolidayDate = [];

  async validateRecurringOptions() {
    console.log("Starting Recurring Options Validation...");
    /*  await this.DocExpiryCheck(
      this.addShiftData.AddShiftStaffValue,
      this.recurEndDate
    );
    if (this.documentExpired) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: "Error",
          message:
            "Some documents expire before the recurrence end date. Please update them before proceeding.",
          variant: "error"
        })
      );
      this.isDisableSaveButton = true;
      return;
    } */

    let allFieldsValid = true; // Assume all fields are valid initially

    let fields = [
      {
        name: "typeOfRecurOption",
        selector: ".typeOfRecurOption",
        errorMessage: "Recur type is required."
      },
      {
        name: "recurEvery",
        selector: ".recurEvery",
        errorMessage: "Frequency is required"
      },
      {
        name: "recurEndDate",
        selector: ".recurEndDate",
        errorMessage: "End Date is required."
      }
    ];

    if (this.AddShiftRecurringCheckboxValue) {
      console.log("Recurring checkbox is checked, performing validation...");

      fields.forEach((field) => {
        let inputElement = this.template.querySelector(field.selector);
        if (inputElement) {
          let value = inputElement.value;

          if (!value) {
            console.warn(
              `Validation failed for: ${field.name}, Error: ${field.errorMessage}`
            );
            inputElement.setCustomValidity(field.errorMessage);
            allFieldsValid = false; // Mark as invalid if any field is empty
          } else {
            console.log(`Validation passed for: ${field.name}`);
            inputElement.setCustomValidity("");
          }

          inputElement.reportValidity();
        } else {
          console.error(
            `Field not found: ${field.name}, Selector: ${field.selector}`
          );
          allFieldsValid = false; // Assume invalid if field is missing
        }
      });
    } else {
      console.log(
        "Recurring checkbox is unchecked, clearing validation messages..."
      );
      allFieldsValid = true; // If checkbox is not checked, disable save button

      // Clear all error messages if checkbox is unchecked
      fields.forEach((field) => {
        let inputElement = this.template.querySelector(field.selector);
        if (inputElement) {
          inputElement.setCustomValidity("");
          inputElement.reportValidity();
        }
      });
    }

    this.isDisableSaveButton = !allFieldsValid; // Disable button if any field is missing
    return allFieldsValid; // Return validation status
  }

  handleRecurChange(event) {
    const maxValues = {
      Day: 15,
      Week: 12,
      Month: 3
    };

    this.RecurValue = event.target.value;
    this.monthOfDay = 0;
    this.recurEndDate = "";
    this.recurEndDateFormattedDate = "";
     this.clearFieldError(".typeOfRecurOption");

    switch (event.target.value) {
      case "Daily":
        this.recurEveryOptions = this.generateOptionsdaily(15);
        this.isRecurWeekFlag = false;
        this.isRecurmontlyFlag = false;
         this.isRecurDateDisabled = false;
        break;

      case "Fortnightly":
        this.RecurLabel = "Day";
        this.recurEveryOptions = this.generateFortnightlyOptions(15);
        this.isRecurWeekFlag = false;
        this.isRecurmontlyFlag = false;
        this.isRecurDateDisabled = false;
        break;

      case "Weekly":
        this.RecurLabel = "Week";
        this.recurEveryOptions = this.generateWeeklyOptions(6);
        this.isRecurWeekFlag = true;
        this.isRecurmontlyFlag = false;
        this.isRecurDateDisabled = true;
        break;
      case "Monthly":
        this.RecurLabel = "Month";
        this.recurEveryOptions = this.generateMonthlyOptions(3);
        this.isRecurWeekFlag = false;
        this.isRecurmontlyFlag = true;
        this.isRecurDateDisabled = true;
    }
    /*if (maxValues[this.RecurLabel]) {
      this.recurEveryOptions = this.generateOptions(maxValues[this.RecurLabel]);
      // console.log('recurEveryoptions '+JSON.stringify( this.recurEveryOptions))
    }*/
   // this.isDisableSaveButton = this.validateRecurringOptions();
    this.isDisableSaveButton = true;
     this.saveCreateShiftState();
  }

  handleCheckboxChange(event) {
    const day = event.target.name; // Get the name of the checkbox (day)
    const isChecked = event.target.checked; // Check if the checkbox is selected
    this.recurEndDate = null;
    this.recurEndDateFormattedDate = "";
    this.isRecurDateDisabled = false;

    if (isChecked) {
      // Add the day if it's not already in the list
      if (!this.selectedDays.includes(day)) {
        this.selectedDays.push(day);
      }
    } else {
      // Remove the day from the list if it's unchecked
      this.selectedDays = this.selectedDays.filter((item) => item !== day);
    }
     this.saveCreateShiftState();

    console.log("Selected Days:", JSON.stringify(this.selectedDays)); // Log selected days
  }
  async handleAddShiftTimeData(event) {
    const childData = event.detail;
    const timeType = event.target.dataset.timetype;
    // console.log('childData '+JSON.stringify(childData))
    //console.log('date types1 '+event.currentTarget.dataset.timetype);
    // console.log('date types2 '+event.currentTarget.dataset.ampm)
    this.addShiftData[event.currentTarget.dataset.timetype] =
      childData.twentyFourHourFormat;
    this.addShiftData[event.currentTarget.dataset.ampm] = childData.displaytime;
    this.addShiftData.AddShiftDuration = this.getDuration(
      this.addShiftData.AddShiftStartDate,
      this.addShiftData.AddShiftStartTime,
      this.addShiftData.AddShiftEndTime,
      this.addShiftData.AddShiftEndTimeAMPM,
      this.addShiftData.AddShiftType
    ).duration;
    this.addShiftData.AddShiftBreak = this.getDuration(
      this.addShiftData.AddShiftStartDate,
      this.addShiftData.AddShiftStartTime,
      this.addShiftData.AddShiftEndTime,
      this.addShiftData.AddShiftEndTimeAMPM,
      this.addShiftData.AddShiftType
    ).breakTime;
    
        await this.updateStaffConflicts();
     if (this.addShiftData.AddShiftType !== "Custom") {
       this.AddShiftAndServices = this.AddShiftAndServices.map(row => {

            const conflictStaff = this.staffOptions.find(
                staff => staff.value === row.staff
            );

            return {
                ...row,

                hourlyrate: this.getServiceStaffHourlyRate(
                    this.addShiftData.AddShiftHoliday,
                    this.AddShiftDayName,
                    row.staff,
                    this.addShiftData.AddShiftType
                ),
                filteredstaff: [...this.staffOptions],
                warningCount: conflictStaff?.warningCount || 0,

                staffConflicts: this.decorateStaffConflicts( conflictStaff?.conflicts || [] ),

                hasStaffConflicts: (conflictStaff?.warningCount || 0) > 0
            };

        });

    }

     this.dispalyAmPMFormat();
    if (
      this.addShiftData.AddShiftType != "Sleepover Shift" &&
      this.addShiftData.AddShiftDuration > this.addshiftMaxDuration && this.addshiftMaxDuration  !=0
    ) {
      this.confirMationMessage(
        "Error",
        "This shift exceeds the maximum allowed duration of " +
          this.addshiftMaxDuration +
          " hours. Please shorten the shift or contact your Facility Admin to override this restriction.",
        "Error"
      );
      return;
    }
     const breakHours = this.addShiftData.AddShiftBreak / 60;
    if (this.addShiftData.AddShiftType != "Custom") {
       this.AddShiftAndServices = this.AddShiftAndServices.map((row) => {
          const conflictStaff = this.staffOptions.find(
                staff => staff.value === row.staff
            );
              const calculatedBillableHours = this.getFinalDuration(
                  this.addShiftData.AddShiftDuration,
                  breakHours,
                  row.staffPaidBreak
              );
            const updatedRow = {
              ...row,
              billablehours: this.getFinalDuration(
                this.addShiftData.AddShiftDuration,
                breakHours,
                row.staffPaidBreak
              ),
              breakTime: this.addShiftData.AddShiftBreak,
              warningCount: conflictStaff?.warningCount || 0,
              staffConflicts: this.decorateStaffConflicts( conflictStaff?.conflicts || [] ),
              hasStaffConflicts: (conflictStaff?.warningCount || 0) > 0
            };
            
            /* if (selectedServiceItem?.Unit__c === "E") {
                updatedRow.billablehours = 1;
                updatedRow.rowBillableHoursChanged=true;
            } */
            
            
           const quantity = updatedRow.eachUnitService ? 1 : (updatedRow.billablehours || 0);

            const amount = ((updatedRow.unitprice || 0) * quantity).toFixed(2);
            updatedRow.amount = amount;

            
            return updatedRow;
          });
    }
     if(this.brokenShift == true &&this.orignalShiftTime && timeType=='AddShiftEndTime'){
           console.log(' this.addShiftData ==>'+this.addShiftData.AddShiftEndTimeAMPM);
            this.recalculateBrokenExcessHours(this.addShiftData.AddShiftEndTimeAMPM);
             let selectedStaff = this.staffOptions.find(
                (rec) => rec.value === this.addShiftData.AddShiftStaffValue
              );

             if (selectedStaff) {
              const { label, staffPaidBreak,categoryType,typeOfJob } = selectedStaff; // get label + paidBreak (or other fields)
              const ALLOWED_CATEGORIES = [
                    'Part-time',
                    'Casual'
                ];

            const isAllowedCategory = ALLOWED_CATEGORIES.includes(typeOfJob);
             if (!isAllowedCategory) {
              console.log('⛔ Minimum engagement skipped (Not Part-time/Casual)');
              return;
          }
             this.recalculateMinimumEngagement(this.addShiftData.AddShiftStartTimeAMPM,this.addShiftData.AddShiftEndTimeAMPM);
    
         }
           
      }

   
  }
  addressInputChange(event) {
    this.address.street = event.detail.street;
    this.address.citySuburb = event.detail.city;
    this.address.postalcode = event.detail.postalCode;
    this.address.provinceState = event.detail.province;
    this.address.country = event.detail.country;
    this.fetchGeocode();
  }

  fetchGeocode() {
    console.log("this.street >>", this.address.street);
    console.log("this.city >>", this.address.citySuburb);
    console.log("this.postalCode >>", this.address.postalcode);
    const fullAddress = `${this.address.street}, ${this.address.citySuburb} ${this.address.postalcode}, AU`;
    const apiKey = GOOGLE_API_KEY;

    console.log("Fetching geocode for:", fullAddress);

    const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${apiKey}`;

    fetch(endpoint)
      .then((response) => response.json())
      .then((data) => {
        console.log("Geocode API response:", data);

        if (data.status === "OK" && data.results.length > 0) {
          const location = data.results[0].geometry.location;
          this.address.latitude = location.lat;
          this.address.longitude = location.lng;
          console.log("Parsed coordinates:", location.lat, location.lng);
          this.jsonData2 = [
            {
              coords: {
                latitude: this.address.latitude,
                longitude: this.address.longitude
              }
            }
          ];

          console.log(
            "jsonData prepared for map:",
            JSON.stringify(this.jsonData)
          );

          // ✅ Call your existing function
          this.setLatitudeLongitudeMarkersOnly();
        } else {
          console.warn("No geocode results found or status not OK");
        }
        console.log("  address  " + JSON.stringify(this.address));
      })
      .catch((error) => {
        console.error("Error calling Geocode API:", error);
        // Optional: handle error or fallback logic here
      });
  }

  @track mapMarkersOnly;
  @track jsonData2;

  setLatitudeLongitudeMarkersOnly() {
    setTimeout(() => {
      const mapContainer = this.template.querySelector(".map-markers-only");

      if (!mapContainer) {
        console.error("Map container (markers only) not found");
        return;
      }

      if (this.mapMarkersOnly) {
        this.mapMarkersOnly.off();
        this.mapMarkersOnly.remove();
        this.mapMarkersOnly = null;
      }

       this.mapMarkersOnly = L.map(mapContainer, {
        attributionControl: false
      }).setView(
        [this.jsonData2[0].coords.latitude, this.jsonData2[0].coords.longitude],
        20
      );

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: ""
      }).addTo(this.mapMarkersOnly);

      // Add markers only
      this.jsonData2.forEach((item) => {
        const lat = item.coords.latitude;
        const lng = item.coords.longitude;
        L.marker([lat, lng])
          .addTo(this.mapMarkersOnly)
          .bindPopup(`Location: ${lat}, ${lng}`);
      });
    }, 500);
  }

  getDuration(
    startDateString,
    startTimeString,
    endTimeString,
    endTimeAMPM,
    shiftType
  ) {
    // Validate input parameters
    if (
      !startDateString ||
      !startTimeString ||
      !endTimeString ||
      !endTimeAMPM ||
      !shiftType
    ) {
      return {
        duration: 0,
        breakTime: 0
      };
    }

    const dateParts = startDateString.split("-");
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1; // Months are zero-indexed
    const day = parseInt(dateParts[2], 10);

    const startParts = startTimeString.split(":");
    const startDate = new Date(
      year,
      month,
      day,
      parseInt(startParts[0], 10),
      parseInt(startParts[1], 10)
    );

    const endParts = endTimeString.split(":");
    let endDate = new Date(
      year,
      month,
      day,
      parseInt(endParts[0], 10),
      parseInt(endParts[1], 10)
    );

    const endTimeSplit = endTimeAMPM.split(" ");
    if (
      endTimeSplit[1] === "AM" &&
      (shiftType === "Night" ||
        shiftType === "Sleepover Shift" ||
        shiftType === "Custom")
    ) {
      endDate.setDate(endDate.getDate() + 1); // Adjust for overnight shifts
    }
    if (endTimeSplit[1] === "PM" && shiftType === "Custom") {
      const startMinutes =
        parseInt(startParts[0], 10) * 60 + parseInt(startParts[1], 10);
      const endMinutes =
        parseInt(endParts[0], 10) * 60 + parseInt(endParts[1], 10);

      if (startMinutes > endMinutes) {
        endDate.setDate(endDate.getDate() + 1); // Adjust for overnight shift
      }
    }
    //console.log(' sTART DATE '+startDate);
    // console.log(' END DATE '+endDate);
    const formattedEndDate = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;
    this.addShiftData.AddShiftEndDate = formattedEndDate;
    const durationInMilliseconds = endDate - startDate;
    const durationInMinutes = durationInMilliseconds / (1000 * 60);

    let hours = (durationInMinutes / 60).toFixed(2); // Calculate hours
    let breakTime = 0;

    /* if (hours >= 5) {
      breakTime = 30; // Apply 30-minute break
      const breaksInHours = (breakTime / 60).toFixed(2);
    } */
    if (Number(hours) >= 5) {
        if (this.isBreakEdited === true) {
            // User changed the break → use user's value
            breakTime = Number(this.addShiftData.AddShiftBreak) || 0;
        } else {
            // User did not change the break → default 30 minutes
            breakTime = 30;
        }
    } else {
        // Less than 5 hours → no default break
        if (this.isBreakEdited === true) {
            breakTime = Number(this.addShiftData.AddShiftBreak) || 0;
        } else {
            breakTime = 0;
        }
    }

    // Return the result as a JSON object
    return {
      duration: parseFloat(hours), // Ensure the duration is a number
      breakTime: breakTime
    };
  }
  confirMationMessage(title, message, variant) {
    this.dispatchEvent(
      new ShowToastEvent({
        title: title,
        message: message,
        variant: variant
      })
    );
  }
  handleDescriptionChange(event) {
    this.checkListDescription = event.target.value;
  }
  handleAddRow() {
    if(this.disablePostInsertButtons){
      return;
    }
  const trimmedDesc = this.checkListDescription.trim();
  if (!trimmedDesc) {
    this.confirMationMessage(
      "Error",
      "Description cannot be empty.",
      "Error"
    );
    return;
   }


  // ✅ Check character limit
  if (trimmedDesc.length > 1000) {
    this.confirMationMessage(
      "Error",
      "Description cannot exceed 1000 characters.",
      "Error"
    );
    return;
  }

  // ✅ Add row only if valid
  const newRow = {
    id: Date.now().toString(), // Store id as string
    index: this.ChekListrows.length + 1,
    description: trimmedDesc,
    mandatory: false,
    isCreatedFromStatic: false
  };

  this.ChekListrows = [...this.ChekListrows, newRow];
  this.checkListDescription = "";
   this.saveCreateShiftState();

  console.log("✅ Checklist after adding => " + JSON.stringify(this.ChekListrows));
}

  handleChecklistMandatoryChnage(event) {

    console.log('===== Mandatory Checkbox Changed =====');

    const rowId = event.target.dataset.id;
    const checkedValue = event.target.checked;

    console.log('Clicked RowId =>', rowId);
    console.log('Checked Value =>', checkedValue);

    console.log('Before Update =>', JSON.stringify(this.ChekListrows));

    this.ChekListrows = this.ChekListrows.map((row) => {

        console.log('Comparing Row =>', row.id, 'with', rowId);

        // ⭐ IMPORTANT FIX (convert both to string)
        if (String(row.id) === String(rowId)) {

            console.log('MATCH FOUND → Updating Mandatory');

            return {
                ...row,
                mandatory: checkedValue
            };
        }

        return row;
    });
     this.saveCreateShiftState();

    console.log('After Update =>', JSON.stringify(this.ChekListrows));
}
  // Delete a row
  handleDeleteRow(event) {
    const rowId = event.currentTarget.dataset.id; // Keep as string
    console.log("handleDeleteRow triggered");
    console.log("Received rowId:", rowId, typeof rowId);
    console.log(
      "Current ChekListrows before deletion:",
      JSON.stringify(this.ChekListrows)
    );

    const rowToDelete = this.ChekListrows.find(
      (row) => String(row.id) === rowId
    ); // Convert to string for comparison
    console.log(
      "Row found to delete:",
      rowToDelete ? JSON.stringify(rowToDelete) : "No matching row found"
    );

    if (!rowToDelete) {
      console.warn(`No row found with id=${rowId}, delete operation aborted.`);
      return;
    }

    if (rowToDelete.checkListId) {
      if (!this.deletedChecklist) {
        this.deletedChecklist = [];
        console.log("Initialized deletedChecklist array");
      }
      this.deletedChecklist = [...this.deletedChecklist, rowToDelete];
      console.log(
        "Updated deletedChecklist:",
        JSON.stringify(this.deletedChecklist)
      );
    } else {
      console.log(
        "Row does not have checkListId; skipping adding to deletedChecklist"
      );
    }

    this.removeRowFromList(rowId); // Pass the string
    console.log(
      "CheckListrows after removeRowFromList call:",
      JSON.stringify(this.ChekListrows)
    );
     this.saveCreateShiftState();
  }

  removeRowFromList(rowId) {
    this.ChekListrows = this.ChekListrows.filter(
      (row) => String(row.id) !== rowId
    ); // Convert to string for comparison
    console.log(
      "Check list row after delete:",
      JSON.stringify(this.ChekListrows)
    );
    this.updateIndexes();
  }
  // Update indexes after a row is deleted
  updateIndexes() {
    this.ChekListrows = this.ChekListrows.map((row, index) => {
      return { ...row, index: index + 1 };
    });
  }

  get addressComponentStyle() {
    return this.addNewAddressCheckBox ? "" : "display: none;";
  }
  AdreesCheckboxChange(event) {
    const selectedValue = event.target.checked;
    const checkboxName = event.target.name;

    // Reset all checkboxes and address field initially
    this.facilityAddressCheckbox = false;
    this.participantAddressCheckBox = false;
    this.addNewAddressCheckBox = false;
      this.addShiftData = {...this.addShiftData,addressNotApplicable: false};

    if (checkboxName === "facilityAddressCheckbox") {
      this.addNewAddressCheckBox = false;
      this.participantAddressCheckBox = false;
      if (!this.addShiftData.AddShiftFacilityValue) {
        this.confirMationMessage(
          "Error",
          "Please select " + this.facilityPreferredName,
          "Error"
        );
        this.isDisableSaveButton = true;
        this.facilityAddressCheckbox = false;
        this.addShiftData.AddShiftParticipantAddressCheckbox = false;
      } else {
        this.facilityAddressCheckbox = selectedValue;
        this.addShiftData.AddShiftParticipantAddressCheckbox = false;
        this.addShiftData.AddShiftEnterOtherLocation = false;
        this.fetchFacilityAddressAndGeocode();
        this.isDisableSaveButton = false;
      }
    } else if (checkboxName === "participantAddressCheckBox") {
      console.log("service participnat " + this.serviceParticipant);
      this.facilityAddressCheckbox = false;
      this.addNewAddressCheckBox = false;
      this.participantAddressCheckBox = selectedValue;
      this.addShiftData.AddShiftEnterOtherLocation = true;
      this.addShiftData.AddShiftParticipantAddressCheckbox = true;
      this.isDisableSaveButton = false;
      this.handleParticipantAddressSelection();
    } else {
      // addNewAddressCheckBox selected
      this.addNewAddressCheckBox = selectedValue;
      this.addShiftData.AddShiftEnterOtherLocation = selectedValue;
      this.addShiftData.AddShiftParticipantAddressCheckbox = false;
      this.facilityAddressCheckbox = false;
      this.participantAddressCheckBox = false;
      this.EmptyAddressFields();
    }
  }

  getPartcipantAddress() {
    getClientById({ recordId: this.serviceParticipant })
      .then((result) => {
        const facility = result[0];
        this.address.street = facility.Address__Street__s;
        this.address.citySuburb = facility.Address__City__s;
        if (facility.Address__CountryCode__s == "AU") {
          this.address.country = "Australia";
        }
        this.address.provinceState = facility.Address__StateCode__s;
        this.address.postalcode = facility.Address__PostalCode__s;
        this.fetchGeocode();
        this.isDisableSaveButton = false;
      })
      .catch((error) => {
        this.EmptyAddressFields();
        console.log(" error =>" + JSON.stringify(error));
        this.participantAddressCheckBox = false;
        this.confirMationMessage(
          "Error",
          "Please select " + this.participantPreferredName,
          "Error"
        );
        this.isDisableSaveButton = true;
      });
  }

  getFundOptions() {
    if (this.serviceParticipant) {
      getClientFunds({ clientId: this.serviceParticipant })
        .then((response) => {
          //  console.log('funds '+JSON.stringify(response));
          if (response.length > 0) {
            this.TotalFunds = response;
            this.fundOption = response.map((rec) => {
              return {
                label: rec.Registration_Group__c,
                value: rec.Id,
                Plan_Type__c: rec.Plan_Type__c
              };
            });
            console.log("funds option ==>" + JSON.stringify(this.fundOption));
            if (
              (this.otherThanNdis == true &&
                this.fundOption[0].label.includes("Other")) ||
              (this.otherThanNdis == false &&
                this.fundOption[0].label.includes("Miscellaneous"))
            ) {
              this.ServiceTypeIdInParticipant = this.fundOption[0].value;
              this.servicePlan = this.fundOption[0].Plan_Type__c;
              this.serviceFundSelection();
            }
          } /* else{
            this.confirMationMessage(
                "Warning",
                "Fund is missing or incomplete for the selected shift name. Please update accordingly.",
                "warning"
            );
          } */
        })
        .catch((error) => {});
      this.SplitShiftRows = this.SplitShiftRows.map((row) => {
        this.SplitShiftRowId = row.id;
        row.StaffId = this.ServiceStaffValue;
        row.participant = this.serviceParticipant;
        row.serviceStffaHourlyRate = this.serviceStaffHourlyRate;
        return row;
      });
      console.log("SPlit row Id" + JSON.stringify(this.SplitShiftRowId));
      console.log("Split shift" + JSON.stringify(this.SplitShiftRows));
    }
  }
  validateInputs() {
    let isValid = true; // Track overall form validity

    // Define fields to validate
    let fields = [
      {
        name: "AddShiftStartDate",
        selector: ".AddShiftStartDate",
        errorMessage: "Start Date is required."
      },
      {
        name: "AddShiftFacilityValue",
        selector: ".AddShiftFacilityValue",
        errorMessage: "Facility is required."
      },
      {
        name: "AddShiftRole",
        selector: ".AddShiftRole",
        errorMessage: "Role is required."
      }
      
    ];

    console.log("Starting Validation...");

    fields.forEach((field) => {
      let inputElement = this.template.querySelector(field.selector);

      if (inputElement) {
        let value = inputElement.value;
        let isFieldValid = true;

        // Use switch-case for validation logic
        switch (field.name) {
          case "AddShiftStartDate":
          case "AddShiftFacilityValue":
          case "AddShiftType":
          case "AddShiftRole":
            if (!value) {
              isFieldValid = false;
            }
            break;
        }

        // Apply validation message
        if (!isFieldValid) {
          inputElement.setCustomValidity(field.errorMessage);
          isValid = false;
        } else {
          inputElement.setCustomValidity("");
        }

        inputElement.reportValidity();
        //console.log(`${field.name} Validation Completed.`);
      }
    });

    // console.log("Overall Validation Status:", isValid);
    return isValid;
  }

  validateAddress() {
    let addressCmp = this.template.querySelector(".addressClass");

    if (addressCmp) {
      console.log("Validating Address Fields...");

      let isValid = true;

      // Retrieve address values
      let fields = {
        street: addressCmp.street,
        city: addressCmp.city,
        province: addressCmp.province,
        postalCode: addressCmp.postalCode,
        country: addressCmp.country
      };

      //  console.log("Address Data:", fields);

      // Custom error messages mapping
      const errorMessages = {
        city: "Suburb cannot be empty.",
        province: "Province cannot be empty.",
        postalCode: "Postal Code cannot be empty."
      };

      // Loop through fields and validate using switch
      for (let field in fields) {
        let value = fields[field];

        switch (field) {
          case "street":
          case "country":
            if (!value || value.trim() === "") {
              console.log(`${field} is empty.`);
              addressCmp.setCustomValidityForField(
                `${field.charAt(0).toUpperCase() + field.slice(1)} cannot be empty.`,
                field
              );
              isValid = false;
            } else {
              addressCmp.setCustomValidityForField("", field);
            }
            break;

          case "city":
          case "province":
          case "postalCode":
            if (!value || value.trim() === "") {
              console.log(`${field} is empty.`);
              addressCmp.setCustomValidityForField(errorMessages[field], field);
              isValid = false;
            } else {
              addressCmp.setCustomValidityForField("", field);
            }
            break;

          default:
            console.log(`No validation rule for field: ${field}`);
        }
      }

      // Show error messages if invalid
      addressCmp.reportValidity();
      if (!isValid && (this.participantAddressCheckBox || this.facilityAddressCheckbox)) {
      this.confirMationMessage(
        "Error",
        "Please fill in all required address fields before proceeding.",
        "Error"
      );
    }

      //  console.log("Address Validation Completed. isValid:", isValid);
      return isValid;
    } else {
      console.error("Error: lightning-input-address component not found.");
      return false;
    }
  }
    async handleEditShiftScreen(event) {

      event.stopPropagation();
      const shiftStaffId =event.currentTarget.dataset.shiftstaffid;
      const serviceId = event.currentTarget.dataset.serviceid;
      await this.openEditShiftScreen(shiftStaffId, serviceId);
  }


 async openEditShiftScreen(shiftStaffId,serviceId ) {
    /* event.stopPropagation(); */
    try{
    this.shiftStaffId = shiftStaffId;
   // let serviceId=serviceId;
    console.log('serviceId =>', serviceId);

    this.finalSelectedFacilities = [];
    this.isShowMap = false;
    this.geolabel = "Shift Location";

    // console.log(" selected facilities " + JSON.stringify(this.facilityValue));
    // console.log(" ORG facilities " + JSON.stringify(this.facilityOptions));
    this.finalSelectedFacilities = this.facilityOptions;
    this.participantDataflag = false;
    this.openParticipantshiftView = true;
    // this.dispatchEvent(new CustomEvent("shiftcreationparticipantview"));
    // this.dispatchEvent(new CustomEvent("shiftcreationparticipantview", {
    //     detail: { isEdit: true, shiftStaffId: this.shiftStaffId }
    // }));    
    this.isPublishShift = false;
    this.isEditShiftScreenFlag = true;
    this.AddShiftRecurringCheckboxValue = false;
    this.isOriginalStaffChanged = false;
    this.deletedChecklist = [];
    this.isDisableSaveButton = false;
    this.disableServiceSection = false;
    this.postInsertOperation == false;
    this.isTooltip = false;
    this.isModalOpen = false;
    this.SplitShiftVisible = true;
    this.headingLabel = "Edit Service";
    this.createShiftlabel = "Update Shift";
    this.isDisableParticipantCheckBox = false;
    this.cutsomShiftTemplate = false;
    this.ServiceTypeIdInParticipant = "";
    this.emptyFields();
    this.isCreateShiftButton = false;
    this.participantAddressCheckBox = false;
    this.addNewAddressCheckBox = false;
    this.isSingleClassForServiceCreation = false;
    this.AddShiftIncludePartcipants = false;
    this.isSplitCheckbox = false;
    this.RecurringWithIncludeAndNewParticipants = false;
    this.isParticipantServiceCreated = false;
    this.rowShiftTypeEnable=false;
    this.rowShiftTimingsEnable=false;
    this.unassignedFlagConfirmation = false
    this.disableNotification=false;
    this.showErrorModal=false;
    this.handleUnassignedConfirmationCompleted=false;
    this.staffDateConflicts = [];
    this.deletedServiceIds=[];
      this.originalServiceAmounts={};
       this.showComplianceWarningModal=false;
      this.staffDateWarnings=[];
 this.showExtendedBrokenUI=false;
 this.displayParticipantDropDown=false
    this.extendedBrokenMeta = {
        breakOne: 0,
        breakTwo: 0,
        doubleRate: 0,
        extraHours: 0,
        brokenBreakStartOne:null,
        brokenBreakEndOne:null,
        brokenBreakStartTwo:null,
        brokenBreakEndTwo:null,
    };
     this.recuringShiftsToDelete=[];
    this.recurringDatesForChild=[];
      this.isBreakEdited=false;

    getAddShiftDataById({ shiftId: this.shiftStaffId }).then(async (result) => {
      //  console.log("shift data " + JSON.stringify(result));
      this.ShiftwithStafftoApexId = result.shiftwithstaffdata.Id;
      this.shiftUIDFormula = result.shiftwithstaffdata.Shift_UID__c;
      this.shiftStaffId = this.ShiftwithStafftoApexId;      
      console.log(
        "this.ShiftwithStafftoApexId >>" + this.ShiftwithStafftoApexId
      );
      this.dispatchEvent(new CustomEvent("shiftcreationparticipantview", {
          detail: { isEdit: true, shiftStaffId: this.shiftUIDFormula }
      }));      
        const duration = result.shiftwithstaffdata.Shift_Calculated_Duration__c ??result.shiftwithstaffdata.Add_Shift__r.Duration__c;

      // Add back the unpaid break hours to get the original shift duration
      const breakHours = result.shiftwithstaffdata.Shift_Break__c || 0;

      let shouldAddBreak =!result.shiftwithstaffdata.Staff_Paid_Break__c ? breakHours : 0;

      this.addShiftData = {
        AddShiftId: result.shiftwithstaffdata.Add_Shift__r.Id,
        AddShiftStartDate: result.shiftwithstaffdata.Start_Date__c
          ? result.shiftwithstaffdata.Start_Date__c
          : result.shiftwithstaffdata.Add_Shift__r.Start_Date__c,
        AddShiftStaffValue: result.shiftwithstaffdata.Staff__c,
        AddShiftFacilityValue:result.shiftwithstaffdata.Shift_Facility__c ?result.shiftwithstaffdata.Shift_Facility__c : result.shiftwithstaffdata.Add_Shift__r.Facility__c,
           AddShiftRole:result.shiftwithstaffdata.Role__c ?result.shiftwithstaffdata.Role__c : result.shiftwithstaffdata.Add_Shift__r.Role__c,
        AddShiftType: result.shiftwithstaffdata.Shift_Category__c
          ? result.shiftwithstaffdata.Shift_Category__c
          : result.shiftwithstaffdata.Add_Shift__r.Shift_Type__c,
        AddShiftBreak: (breakHours * 60).toFixed(2), // Display in minutes
        AddShiftDuration: duration + shouldAddBreak,
        AddShiftStartTime: this.convertTo24HourFormat(
          result.shiftwithstaffdata.Start_time_Formula__c
        ),
        AddShiftStartTimeAMPM:
          result.shiftwithstaffdata.Start_time_Formula__c.toUpperCase(),
       AddShiftEndTime:result.shiftwithstaffdata.End_time_formula__c ? this.convertTo24HourFormat(result.shiftwithstaffdata.End_time_formula__c) :null,
        AddShiftEndTimeAMPM:result.shiftwithstaffdata.End_time_formula__c ?  result.shiftwithstaffdata.End_time_formula__c.toUpperCase() :null,
        AddShiftStaffHourlyRate:
          result.shiftwithstaffdata.Staff_Final_Hourly_Rate__c,
        AddShiftQuantity: result.shiftwithstaffdata.Add_Shift__r.Quantity__c,
        AddShiftNotes: result.shiftwithstaffdata.SignIn_Notes__c
          ? result.shiftwithstaffdata.SignIn_Notes__c
          : "",
        AddShiftEOI: result.shiftwithstaffdata.Add_Shift__r.Is_EOI__c,
        AddShiftHoliday:
          result.shiftwithstaffdata.Public_holiday__c == true ||
          result.shiftwithstaffdata.Recur_Holiday__c == true
            ? true
            : false,
        AddShiftEnterOtherLocation:
          result.shiftwithstaffdata.Add_Shift__r.Get_Facility__c,
        AddShiftStatus: result.shiftwithstaffdata.Status__c,
        AddShiftParticipantAddressCheckbox:
          result.shiftwithstaffdata.Add_Shift__r
            .Participant_Address_checkbox__c,
        AddShiftEndDate: result.shiftwithstaffdata.Shift_End_Date__c
          ? result.shiftwithstaffdata.Shift_End_Date__c
          : result.shiftwithstaffdata.Add_Shift__r.End_Date__c,
        AddShiftTypeName: result.shiftwithstaffdata.Shift_Name__c
          ? result.shiftwithstaffdata.Shift_Name__c
          : result.shiftwithstaffdata.Add_Shift__r.Shift_Name__c,
            sil:result.shiftwithstaffdata.SIL__c,
        shiftGeoLocation:result.shiftwithstaffdata.Shift_Geo_Location__c =='Enabled' ?true:false,
        addressNotApplicable:result.shiftwithstaffdata.Address_Not_Applicable__c,
         AddShiftnotification :result.shiftwithstaffdata.Notified__c
      };

      this.dispalyAmPMFormat();

      this.RolesStaffId = this.addShiftData.AddShiftStaffValue;
        this.enableTimeRounding=result.shiftwithstaffdata.Time_Rounded_Off__c;
        console.log("this.addShiftData.AddShiftStaffValue in edit  ==>" + this.addShiftData.AddShiftEndDate);

      this.hourlrRateLabel =
        this.addShiftData.AddShiftType == "Sleepover Shift"
          ? "Allowance"
          : "Rate($/hr)";
      console.log("this.hourlrRateLabel 2696>>" + this.hourlrRateLabel);
      this.hourlyrateDisable =
        this.addShiftData.AddShiftType == "Sleepover Shift" ? false : true;
      if (result.shiftwithstaffdata.Type_of_Address__c == "Facility") {
        this.facilityAddressCheckbox = true;
        this.addNewAddressCheckBox = false;
        this.participantAddressCheckBox = false;
      } else if (
        result.shiftwithstaffdata.Type_of_Address__c == "Participant"
      ) {
        this.facilityAddressCheckbox = false;
        this.addNewAddressCheckBox = false;
        this.participantAddressCheckBox = true;
      } else if (result.shiftwithstaffdata.Type_of_Address__c == "New") {
        this.facilityAddressCheckbox = false;
        this.addNewAddressCheckBox = true;
        this.participantAddressCheckBox = false;
      } else if (result.shiftwithstaffdata.Type_of_Address__c == "N/A") {
      this.facilityAddressCheckbox = false;
      this.addNewAddressCheckBox = false;
      this.participantAddressCheckBox = false;
       } else if (
        result.shiftwithstaffdata.Add_Shift__r
          .Participant_Address_checkbox__c == true
      ) {
        this.addNewAddressCheckBox = false;
        this.participantAddressCheckBox = true;
      } else if (
        result.shiftwithstaffdata.Add_Shift__r.Get_Facility__c == true &&
        result.shiftwithstaffdata.Add_Shift__r
          .Participant_Address_checkbox__c == false
      ) {
        this.addNewAddressCheckBox = true;
      } else {
        this.facilityAddressCheckbox = result.shiftwithstaffdata.Add_Shift__r
          .Get_Facility__c
          ? false
          : true;
      }

      this.address.street = result.shiftwithstaffdata.Shift_Address__Street__s
        ? result.shiftwithstaffdata.Shift_Address__Street__s
        : result.shiftwithstaffdata.Add_Shift__r.Location__Street__s;
      this.address.citySuburb = result.shiftwithstaffdata.Shift_Address__City__s
        ? result.shiftwithstaffdata.Shift_Address__City__s
        : result.shiftwithstaffdata.Add_Shift__r.Location__City__s;
      this.address.postalcode = result.shiftwithstaffdata
        .Shift_Address__PostalCode__s
        ? result.shiftwithstaffdata.Shift_Address__PostalCode__s
        : result.shiftwithstaffdata.Add_Shift__r.Location__PostalCode__s;
      this.address.provinceState = result.shiftwithstaffdata
        .Shift_Address__StateCode__s
        ? result.shiftwithstaffdata.Shift_Address__StateCode__s
        : result.shiftwithstaffdata.Add_Shift__r.Location__StateCode__s;
      this.address.country = result.shiftwithstaffdata
        .Shift_Address__CountryCode__s
        ? result.shiftwithstaffdata.Shift_Address__CountryCode__s
        : result.shiftwithstaffdata.Add_Shift__r.Location__CountryCode__s;
      this.address.latitude = result.shiftwithstaffdata
        .Shift_Address__Latitude__s
        ? result.shiftwithstaffdata.Shift_Address__Latitude__s
        : result.shiftwithstaffdata.Add_Shift__r.Location__Latitude__s;
      this.address.longitude = result.shiftwithstaffdata
        .Shift_Address__Longitude__s
        ? result.shiftwithstaffdata.Shift_Address__Longitude__s
        : result.shiftwithstaffdata.Add_Shift__r.Location__Longitude__s;

      this.AddShiftDayName =
        result.shiftwithstaffdata.Add_Shift__r.Day_Name__c == "Saturday"
          ? "Day 5"
          : result.shiftwithstaffdata.Add_Shift__r.Day_Name__c == "Sunday"
            ? "Day 6"
            : result.shiftwithstaffdata.Add_Shift__r.Day_Name__c;
      this.finalAddShiftData.shiftaddress = this.address;
      this.finalAddShiftData.shiftDetails = this.addShiftData;
      this.jsonData2 = [
        {
          coords: {
            latitude: this.address.latitude,
            longitude: this.address.longitude
          }
        }
      ];
      this.setLatitudeLongitudeMarkersOnly();
      this.shiftDeleteCOnfirmationInfo.refId = result.shiftwithstaffdata.RefId__c;
      this.shiftDeleteCOnfirmationInfo.recurStatus = result.shiftwithstaffdata.Do_you_want_to_set_this_Recurring_Roster__c;
      this.groupShift=result.shiftwithstaffdata.Add_Shift__r.Group_Shifts__c;
      this.timingEditReason=result.shiftwithstaffdata.Time_Edit_Reason__c;
      this.brokenShift =result.shiftwithstaffdata.Broken_Shift__c;
      this.isBreakEdited=result.shiftwithstaffdata.Break_Edited__c;

      this.isOnDemandShift=result.shiftwithstaffdata.On_Demand_Shift__c ?result.shiftwithstaffdata.On_Demand_Shift__c :result.shiftwithstaffdata.Add_Shift__r.On_Demand_Shift__c;
      this.isOnDemandShiftAssigned=result.shiftwithstaffdata.On_Demand_Shift_Assigned__c ?result.shiftwithstaffdata.On_Demand_Shift_Assigned__c :result.shiftwithstaffdata.Add_Shift__r.On_Demand_Shift_Assigned__c;
      this.showDeclineButton =this.isOnDemandShift === true && this.isOnDemandShiftAssigned === false && result.shiftwithstaffdata.Status__c === 'Pending';
      this.reviewerComment = result.shiftwithstaffdata.On_Demand_Rejection__c  ;
      this.rejectionReason = result.shiftwithstaffdata.On_Demand_Reject_Comments__c;
       this.disableNotification=true;
     
     if (result.shiftwithstaffdata.Status__c === 'Pending') {

       this.createShiftlabel = "Approve Shift";
        if (this.addShiftData?.AddShiftFacilityValue) {
            console.log( 'SHIFT facility in edit => ' +
                this.addShiftData.AddShiftFacilityValue
            );

            // Preserve the original array.
            this.facilityValue = Array.isArray(this.facilityValue) ? [...this.facilityValue]: [];

            // Normalize the incoming value into an array.
            const newFacilities = Array.isArray(this.addShiftData.AddShiftFacilityValue) ? this.addShiftData.AddShiftFacilityValue : [this.addShiftData.AddShiftFacilityValue];

            // Append only facility IDs that are not already present.
            newFacilities.forEach((facilityId) => {
                if (  facilityId &&!this.facilityValue.includes(facilityId)) {
                    this.facilityValue.push(facilityId);
                }
            });

            this.finalSelectedFacilities = this.facilityOptions.filter(
                (rec) => this.facilityValue.includes(rec.value)
            );

            console.log('this.facilityValue in edit => ' + JSON.stringify(this.facilityValue)
            );
        }
   }


      /* console.log(
             "finalAddShiftData  in EDIT ===> " +
             JSON.stringify(this.finalAddShiftData)
         ); */
      if (this.addShiftData.AddShiftFacilityValue) {
        this.processShifts(this.addShiftData.AddShiftFacilityValue);
      }

      const selectedFacility = this.finalSelectedFacilities.find(
        (f) => f.value === this.addShiftData.AddShiftFacilityValue
      );
      if (selectedFacility) {
        this.facilityPreferredName = selectedFacility.preferredName;
        this.participantPreferredName =
          selectedFacility.participantPreferredName;
        this.staffPreferredName = selectedFacility.staffPreferredName;
        this.shiftPenaltyMode=selectedFacility.shiftPenaltyMode;
          this.enableSilValue=selectedFacility.silValue;
      }
      if (
        result.shiftwithstaffdata.Status__c == "InProgress" ||
        result.shiftwithstaffdata.Status__c == "Completed"  || result.shiftwithstaffdata.Status__c == "Cancelled"
      ) {
        this.showLocation = true;
        this.disableServiceSection = true;
        this.disablePostInsertButtons = true;
        this.isDisableParticipantCheckBox = true;
        this.isDisableSaveButton = true;
     /*    this.disableTimeButton = true; */
        this.diableGroupShift=true;
       
      } else {
        this.showLocation = false;
        this.isDisableSaveButton = false;
     /*    this.disableTimeButton = false; */
      }
      if (result.shiftwithstaffdata.Split_Shifts__c == true) {
        this.disableServiceSection = true;
      }
       this.selectedShiftMode= result.shiftwithstaffdata.Status__c=='Draft'?'Draft':'Active';
      let cheklist = JSON.parse(result.checklistdata);
      console.log("check list rows " + JSON.stringify(cheklist));
      this.ChekListrows = cheklist.map((row, index) => {
        return {
          index: index + 1,
          id: Date.now() + index,
          checkListId: row.Id,
          description: row.Description__c,
          mandatory: row.Mandatory__c,
          addShift: row.Add_Shift__c,
          isCreatedFromStatic: row.Created_By_Static_Data__c,
          ShiftWithStaff__c: row.ShiftWithStaff__c
        };
      });
     // this.splitShift = result.shiftwithstaffdata.Split_Shifts__c;
      
      if(result.shiftwithstaffdata.Broken_Extended_Duration__c >0){
        this.showExtendedBrokenUI=true;
        this.extendedBrokenMeta.extraHours=result.shiftwithstaffdata.Broken_Extended_Duration__c;
        this.extendedBrokenMeta.hourlyRate=result.shiftwithstaffdata.Broken_Extended_Rate__c;
        this.extendedBrokenMeta.brokenExtendedWages=result.shiftwithstaffdata.Broken_Extended_Wage__c;
      }
      this.hideLocation = false;
      this.RecurValue = "";
      this.recurEveryValue = 0;
      this.selectedDays = [];
      this.monthOfDay = 0;
      this.recurOccurencesValue = 0;
      this.riskIndex = "";
      this.isRecurWeekFlag = false;
      this.isRecurmontlyFlag = false;
      this.showMuteIcon = false;
      this.showClearIcon = false;
      this.recurTemplate = false;
      const shiftType = result.shiftwithstaffdata.Shift_Category__c?result.shiftwithstaffdata.Shift_Category__c :  result.shiftwithstaffdata.Add_Shift__r?.Shift_Type__c;
      if (shiftType == "Custom") {
        this.rowShiftTypeEnable = true;
        this.rowShiftTimingsEnable = true;
        this.hourlyRateEditable=true;
        this.disableSplitShift=true;
        this.diableGroupShift=true;
      }else if(this.addShiftData.AddShiftType == "Sleepover Shift"){
            this.hourlyRateEditable = true;
      }
      const rows = [];
      const shift = result.shiftwithstaffdata;
      let selectedStaff = this.staffOptions.find(
      (rec) => rec.value === this.addShiftData.AddShiftStaffValue
    );

    
     //this.hourlyRateEditable = this.addShiftData.AddShiftType == "Sleepover Shift";
      //   console.log("shift in edit", shift);

      const buildRow = (
        label,
        startMs,
        endMs,
        rate,
        duration,
        index,
        sourceLabel,
        strtDateOnly,
        isNextDay,
        id
      ) => {
        const startTime24 = this.formatMillisecondsToTime(startMs);
        const endTime24 = this.formatMillisecondsToTime(endMs);
        const startAmPm = this.convertToAmPmObject(startTime24);
        const endAmPm = this.convertToAmPmObject(endTime24);
        const row = {
          id: id,
          starttime: startTime24 ? `${startTime24}:00Z` : "00:00:00Z",
          endtime: endTime24 ? `${endTime24}:00Z` : "00:00:00Z",
          startAmPm: startAmPm.displayTime,
          endAmPm: endAmPm.displayTime,
          hourlyrate: rate?.toString() || "",
          shifttype: label,
          duration: duration || 0,
          index: index,
          sourceLabel: sourceLabel,
          rateLabel: label == "Sleepover Shift" ? "Allowance" : "Rate",
           isCustomShift:label === "Sleepover Shift",
          startTimeselectedHour: startAmPm.selectedHour,
          startTimeselectedMinute: startAmPm.selectedMinute,
          startTimeselectedAmPm: startAmPm.selectedAmPm.toUpperCase(),
          startTimdisplayTime: startAmPm.displayTime,
          endTimeselectedHour: endAmPm.selectedHour,
          endTimeselectedMinute: endAmPm.selectedMinute,
          endTimeselectedAmPm: endAmPm.selectedAmPm.toUpperCase(),
          endTimeDdisplayTime: endAmPm.displayTime,
          startDateOnly: strtDateOnly,
          isNextDayStart: isNextDay
        };

        //  console.log("✅ Final row object built:", row);
        return row;
      };

      const tryBuildRow = (
        label,
        isActive,
        startTime,
        endTime,
        rate,
        duration,
        index,
        sourceLabel,
        strtDateOnly,
        isNextDay,
        id
      ) => {
        if (isActive) {
          rows.push(
            buildRow(
              label,
              startTime,
              endTime,
              rate,
              duration,
              index,
              sourceLabel,
              strtDateOnly,
              isNextDay,
              id
            )
          );
        }
      };

      tryBuildRow(
        "Morning",
        shift.Is_long_Morning__c,
        shift.Long_Morning_Start_Time__c,
        shift.Long_Morning_End_Time__c,
        shift.Long_Morning_Hourly_Rate__c,
        shift.Long_Morning_Shift_Duartion__c,
        shift.Long_Morning_Index__c,
        "morningShift",
        shift.Long_Morning_Start_Date_One__c,
        shift.Is_long_Morning_Next_Day_Start__c,
        shift.long_Morining_Service_Ref_Id__c
      );
      tryBuildRow(
        "Afternoon",
        shift.Is_Long_Afternoon__c,
        shift.Long_Afternoon_Start_Time__c,
        shift.Long_Afternoon_End_Time__c,
        shift.Long_Afternoon_Hourly_Rate__c,
        shift.Long_Afternoon_Shift_Duartion__c,
        shift.Long_Afternoon_Index__c,
        "afternoonShift",
        shift.Long_Afternoon_Start_Date_One__c,
        shift.Is_Long_Afternoon_Next_Day_Start__c,
        shift.long_Afternooon_Service_Ref_Id__c
      );
      tryBuildRow(
        "Night",
        shift.Is_Long_Night_Shift__c,
        shift.Long_Night_Start_Time__c,
        shift.Long_Night_End_Time__c,
        shift.Long_Night_Hourly_Rate__c,
        shift.Long_Night_Shift_Duartion__c,
        shift.Long_Night_Index__c,
        "nightShift",
        shift.Long_Night_Start_Date__c,
        shift.Is_Long_Night_Start_Next_Day__c,
        shift.long_Night_Service_Ref_Id__c
      );
      tryBuildRow(
        "Sleepover Shift",
        shift.Is_Long_SleepOver__c,
        shift.Long_Sleepover_Start_Time__c,
        shift.Long_Sleepover_End_Time__c,
        shift.Long_Sleepover_Allowance__c,
        shift.Long_Sleepover_Duartion__c,
        shift.Long_Sleepover_index__c,
        "sleepOverShift",
        shift.Long_Sleepover_Start_Date__c,
        shift.Is_Long_Sleepover_Next_Day_Start__c,
        shift.long_Sleepover_Service_Ref_Id__c
      );
      tryBuildRow(
        "Morning",
        shift.Is_long_Morning_Shift_two__c,
        shift.Long_Morning_Start_Time_Two__c,
        shift.Long_Morning_End_Time_Two__c,
        shift.Long_Morning_Rate_Two__c,
        shift.Long_Morning_Duartion_Two__c,
        shift.Long_Morning_Index_Two__c,
        "morningShiftTwo",
        shift.Long_Morning_Start_Date_Two__c,
        shift.Is_Long_Morning_Next_Day_Start_Two__c,
        shift.long_Morning_2_Service_Ref_Id__c
      );
      tryBuildRow(
        "Afternoon",
        shift.Is_Long_afternoon_shift_two__c,
        shift.Long_Afternoon_Start_Time_two__c,
        shift.Long_afternoon_End_Time_Two__c,
        shift.Long_Afternoon_Rate_Two__c,
        shift.Long_Afternoon_Duration_Two__c,
        shift.Long_Afternoon_Index_Two__c,
        "afternoonshiftTwo",
        shift.Long_Afternoon_Start_Date_Two__c,
        shift.Is_Long_Afternoon_Next_Day_Start_Two__c,
        shift.long_Afternooon_Two_Service_Ref_Id__c
      );

      //   this.IsLongShift = rows.length >= 1;

      rows.sort((a, b) => a.index - b.index);
      const rowsById = rows.reduce((acc, row) => {
        acc[row.id] = row;
        return acc;
      }, {});

      console.log("this.rateRows: in final edit", JSON.stringify(rowsById));

      await Promise.all([
        refreshApex(this.wiredServicesResult),
        this.fetchStaffRoles(),
        this.staffSlistOnSelection(),
        this.handleLinkParticipants()
      ]);
      
      console.log("service in edit ==> " + JSON.stringify(this.servicesList));
        console.log("👉 this.addShiftData.AddShiftStatus in edit ", this.addShiftData.AddShiftStatus);
      if (this.addShiftData.AddShiftStatus === "Unassigned") {
        const result = await unAssignedList({
          shiftWithStaffId: this.ShiftwithStafftoApexId
        });
        console.log("👉 unAssignedList result:", JSON.stringify(result));
        this.servicesList = result;
        // Process result here
      }
       await this.updateStaffConflicts();

      // 🔹 Main method
      //  this.AddShiftAndServices = [this.initRow()];
      if (shiftType === "Custom" && this.addShiftData.AddShiftStatus != "Unassigned" || (shiftType === "Custom" && this.addShiftData.AddShiftStatus == "Unassigned" &&  this.servicesList.length > 1)  ) {
        console.log("🔄 Processing CUSTOM shift type");

        // Form array of rows based on rowsById count instead of servicesList
        const rowCount = Object.keys(rowsById).length;
        console.log("📊 Forming", rowCount, "rows based on rowsById count");

        if (rowCount > 0) {
          this.isIncludeParticipants =
            this.servicesList && this.servicesList.length > 0;
          console.log(
            "📋 Setting isIncludeParticipants to:",
            this.isIncludeParticipants
          );

          this.AddShiftAndServices = await this.buildCustomShiftServices(
            rowsById,
            result
          );
          console.log(
            "🏗️  Built Custom Shift Services:",
            this.AddShiftAndServices.length,
            "rows created"
          );
          console.log(
            "AddShiftAndServices in edit ==>" +
              JSON.stringify(this.AddShiftAndServices)
          );
        } else {
          console.log("⚠️  No shift rows found for Custom shift");
          let row = this.initRow(); // Create empty row
          this.AddShiftAndServices = [row];
          this.isIncludeParticipants = false;
          console.log(
            "📋 Empty row created, isIncludeParticipants set to:",
            this.isIncludeParticipants
          );
        }

        console.log("🔢 Sorting AddShiftAndServices by shift index...");
        this.AddShiftAndServices.sort((a, b) => {
          const indexA = a.index ?? Number.MAX_SAFE_INTEGER;
          const indexB = b.index ?? Number.MAX_SAFE_INTEGER;

          console.log(
            `📊 Sorting - Row A Index: ${indexA}, Row B Index: ${indexB}`
          );

          return indexA - indexB;
        });
      } else if (
        this.servicesList &&
        this.servicesList.length > 0 &&
        this.addShiftData.AddShiftType != "Custom"
      ) {
        console.log("service ==> " + JSON.stringify(this.servicesList));
        this.isIncludeParticipants = true;

        this.AddShiftAndServices =  await this.buildStandardShiftServices(result,serviceId);
        if (result.shiftwithstaffdata.Status__c == "InProgress" || result.shiftwithstaffdata.Status__c == "Completed"  || result.shiftwithstaffdata.Status__c == "Cancelled") {
                this.isDisableParticipantCheckBox = true;
          }else{
             this.isDisableParticipantCheckBox = false;
          }
        console.log('  adshift services after render ==>'+JSON.stringify(this.AddShiftAndServices));
      } else if (
        this.servicesList &&
        this.servicesList.length > 0 &&
        this.addShiftData.AddShiftType == "Custom" &&
        this.addShiftData.AddShiftStatus === "Unassigned"
      ) {
        console.log(
          " this.addShiftData.AddShiftTypeName ==> " + this.addShiftData.AddShiftTypeName
        );
        let shifNames = this.shiftNameOptions.filter(
          (rec) => rec.value === this.addShiftData.AddShiftTypeName
        );

        this.addshiftMaxDuration = 0;
        this.rowShiftTypeEnable = true;
        this.rowShiftTimingsEnable = true;
        this.diableGroupShift = true;
        this.disableSplitShift = true;

        // get custom shift timings
        let customShifts = shifNames[0].Custom_Shift_Timings__r || [];
        let shiftTypeDurationMap = {};

        // ✅ take base service (first one)
        const baseService = this.servicesList[0];
        this.serviceParticipant = baseService.Client__c;

        // set participant label
       

        // ✅ fetch funds once
        const fetchedServiceTypes = await getClientFunds({
          clientId: this.serviceParticipant
        });

        const mappedTypes = fetchedServiceTypes.map((rec) => ({
          label: rec.Registration_Group__c,
          value: rec.Id,
          Plan_Type__c: rec.Plan_Type__c,
          thresholdCrossed: rec.Threshold_Crossed__c,
          approvedAmount: rec.Amount_approved__c,
          spentAmount: rec.Spent_Amt__c,
          threshold: rec.Usage_Threshold__c
        }));

        // ✅ fetch catalogue once (if serviceType exists)
        let mappedItems = [];
        if (baseService.Funds_Tracker__c) {
          const catalogueResult = await getCatalogueData({
            serviceType: baseService.Funds_Tracker__c,
            clientId: this.serviceParticipant,
             dateOfService: this.addShiftData.AddShiftStartDate
          });

          mappedItems = catalogueResult.catalogueData.map((rec) => ({
            label: rec.Support_Item_Name__c,
            value: rec.Id,
            unit: rec[catalogueResult.statesCombined] || 0,
            ...rec
          }));
        }

        // ✅ build rows in a single loop
        customShifts.forEach((cs, index) => {
          let startTime24 = this.formatMillisecondsToTime(cs.Start_Time__c);
          let endTime24 = this.formatMillisecondsToTime(cs.End_Time__c);
          let startAmPmObj = this.convertToAmPmObject(startTime24);
          let endAmPmObj = this.convertToAmPmObject(endTime24);

          let row;
          if (index === 0 && this.AddShiftAndServices.length > 0) {
            row = this.AddShiftAndServices[0];
          } else {
            row = this.initRow();
          }

          // ---- Shift-specific values ----
          row.shifttype = cs.Shift_Type__c || "";
          if (cs.Shift_Type__c) {
            if (!shiftTypeDurationMap[cs.Shift_Type__c]) {
              shiftTypeDurationMap[cs.Shift_Type__c] = 0;
            }
            shiftTypeDurationMap[cs.Shift_Type__c] += cs.Duration__c
              ? cs.Duration__c
              : 0;
          }
          row.staff = null;
          row.stafflabel = "Select Staff";
          row.participant = this.serviceParticipant;
          row.participantlabel = participantLabel;
          row.hourlyrate = "";
          row.rateLabel =
            cs.Shift_Type__c === "Sleepover Shift" ? "Allowance" : "Rate";
          row.customshiftlabel = cs.Shift_Type__c;

          this.addshiftMaxDuration += cs.Duration__c ? cs.Duration__c : 0;

          // timings
          row.starttime = startTime24 ? `${startTime24}:00Z` : "00:00:00Z";
          row.endtime = endTime24 ? `${endTime24}:00Z` : "00:00:00Z";

          row.startTimeSelectedHour = startAmPmObj.selectedHour;
          row.startTimeSelectedMinute = startAmPmObj.selectedMinute;
          row.startTimeSelectedAmPm =
            startAmPmObj.selectedAmPm.toUpperCase();
          row.startTimeDisplayTime = startAmPmObj.displayTime;

          row.endTimeSelectedHour = endAmPmObj.selectedHour;
          row.endTimeSelectedMinute = endAmPmObj.selectedMinute;
          row.endTimeSelectedAmPm =
            endAmPmObj.selectedAmPm.toUpperCase();
          row.endTimeDisplayTime = endAmPmObj.displayTime;
          row.unassignedStatus =
            this.addShiftData.AddShiftStatus === "Unassigned";
          row.unassignedRefId = baseService.ShiftwithStaff__r.RefId__c
            ? baseService.ShiftwithStaff__r.RefId__c
            : null;

          row.serviceId = index == 0 ? baseService.Id : null;
          row.shiftWithStaffId = this.ShiftwithStafftoApexId;

          // ---- Service-related values ----
          row.allservicetypes = [...mappedTypes];
          row.filteredservicetypes = [...mappedTypes];
          row.servicetype = baseService.Funds_Tracker__c;
          row.servicetypelabel =
            baseService.Funds_Tracker__r?.Registration_Group__c ||
            "Select Service Type";

          row.allserviceitems = [...mappedItems];
          row.filteredserviceitems = [...mappedItems];
          row.serviceitem = baseService.Service_Type__c;
          row.serviceitemlabel =
            baseService.Support_Item_Name__c || "Select Service Item";

          row.unitprice = baseService.Edited_Unit_Price__c || 0;
          row.billablehours = baseService.Qty__c || 0;
          row.amount = baseService.Amount__c
            ? baseService.Amount__c.toFixed(2)
            : "0.00";

          // push row if new
          if (!(index === 0 && this.AddShiftAndServices.length > 0)) {
            this.AddShiftAndServices.push(row);
          }
        });

        // save duration map
        this.shiftTypeDurations = shiftTypeDurationMap;

        console.log(
          "this.AddShiftAndServices AFTER CUSTOM SHIFTS ==> ",
          JSON.stringify(this.AddShiftAndServices)
        );
      } else {
        // 🔹 RESULT PASSED HERE TOO
        let row = this.populateRowCommon(this.initRow(), result);
        this.AddShiftAndServices = [row];
        this.isIncludeParticipants = false;
      }
       let participantLabel = this.participantoptions.find(
          (rec) => rec.value === this.serviceParticipant
        )?.label;
        this.selectedParticipantLabel = participantLabel;
    
      if(result.shiftwithstaffdata.Add_Shift__r.Group_Shifts__c){
          this.otherGroupShiftShiftIds  = [];
         this.displayParticipantDropDown=true;
        await this.loadOtherGroupShiftRows(
            result.shiftwithstaffdata.Add_Shift__c
        );
     }
      localStorage.setItem('isOpenedCreatePage',true);
      this.saveCreateShiftState();

    });
   }catch (error) {
      console.error("❌ Error in buildStandardShiftServices:", error);
   }

  }

  populateRowCommon(row, result) {
    console.log("result in populateRowCommon => ");
    row.staff =
      this.addShiftData.AddShiftStatus === "Unassigned"
        ? null
        : result.shiftwithstaffdata.Staff__c;
    row.stafflabel =
      this.addShiftData.AddShiftStatus === "Unassigned"
        ? "Select Staff"
        : result.shiftwithstaffdata.Staff__r.Display_Nickname__c;
    row.hourlyrate = result.shiftwithstaffdata.Staff_Final_Hourly_Rate__c || 0;
    row.shiftWithStaffId = this.ShiftwithStafftoApexId;

    row.startdate = result.shiftwithstaffdata.Start_Date__c || null;
    row.enddate = result.shiftwithstaffdata.Shift_End_Date__c || null;
    row.address = this.address;
    row.recurring =result.shiftwithstaffdata.Do_you_want_to_set_this_Recurring_Roster__c;
    row.splitShiftRefId=result.shiftwithstaffdata.Split_Shift_RefId__c?result.shiftwithstaffdata.Split_Shift_RefId__c:null;
    row.splitShifts=result.shiftwithstaffdata.New_Split_Shift__c;
     row.role=result.shiftwithstaffdata.Role__c ?result.shiftwithstaffdata.Role__c : result.shiftwithstaffdata.Add_Shift__r.Role__c;
     row.brokenShifts=result.shiftwithstaffdata.Broken_Shift__c || result.shiftwithstaffdata.Broken_Shift__c;
      if(result.shiftwithstaffdata.Broken_Shift__c){
        const parsedTimes = this.parseOriginalShiftTimes(result.shiftwithstaffdata.Add_Shift__r.Shift_Start_End_Time__c);
        this.orignalShiftTime = parsedTimes.start; 
      } 
   row.refId=result.shiftwithstaffdata.RefId__c;
     row.billablehours = result.shiftwithstaffdata.Shift_Calculated_Duration__c
      ? result.shiftwithstaffdata.Shift_Calculated_Duration__c
      : result.shiftwithstaffdata.Add_Shift__r.Duration__c;
    row.brokenExtendedWages =result.shiftwithstaffdata.Broken_Extended_Wage__c ||0;
    row.extraHours =result.shiftwithstaffdata.Broken_Extended_Duration__c ||0;
    row.doubleRate =result.shiftwithstaffdata.Broken_Extended_Rate__c || 0;
    row.brokenShiftAllowance =result.shiftwithstaffdata.Broken_Shift_Allowance__c || 0;
    row.isMinimumEngagementApplied=result.shiftwithstaffdata.Minimum_Engagement_Applied__c ;
    row.staffPaidBreak=result.shiftwithstaffdata.Staff_Paid_Break__c ;
     row.shiftStatus=result.shiftwithstaffdata.Status__c ;
    const startTime24 = this.formatMillisecondsToTime(
      result.shiftwithstaffdata.Shift_Start_Time__c
    );
    const endTime24 = this.formatMillisecondsToTime(
      result.shiftwithstaffdata.Shift_End_Time__c
    );

    const startAmPm = this.convertToAmPmObject(startTime24);
    const endAmPm = this.convertToAmPmObject(endTime24);

    row.starttime = startTime24 ? `${startTime24}:00Z` : "00:00:00Z" || null;
    row.endtime = endTime24 ? `${endTime24}:00Z` : "00:00:00Z" || null;

    row.startTimeSelectedHour = startAmPm.selectedHour;
    row.startTimeSelectedMinute = startAmPm.selectedMinute;
    row.startTimeSelectedAmPm = startAmPm.selectedAmPm.toUpperCase();
    row.startTimeDisplayTime = startAmPm.displayTime;

    row.endTimeSelectedHour = endAmPm.selectedHour;
    row.endTimeSelectedMinute = endAmPm.selectedMinute;
    row.endTimeSelectedAmPm = endAmPm.selectedAmPm.toUpperCase();
    row.endTimeDisplayTime = endAmPm.displayTime;

    row.strtDisableTimeButton = false;
    row.endDisableTimeButton = false;
    row.rowOnchangeOccured = false;
    row.rowBillableHoursChanged=false;

    return row;
  }

  // 🔹 NEW HELPER METHODS THAT ALSO RECEIVE result
  async buildCustomShiftServices(rowsById, result) {
    console.log("🔨 Building Custom Shift Services from rowsById...");
    console.log(
      "📊 rowsById contains:",
      Object.keys(rowsById).length,
      "shift rows"
    );

    // Create array from rowsById values and process each shift row
    const shiftRows = Object.values(rowsById);

    return await Promise.all(
      shiftRows.map(async (shiftRow, index) => {
        console.log(
          `\n🔧 Processing shift row ${index + 1}/${shiftRows.length}:`,
          shiftRow.id,
          shiftRow.shifttype,
          shiftRow.hourlyrate
        );

        // Create row from shift data instead of populateRowCommon
        let row = this.initRow();

        // Populate with shift row data
        Object.assign(row, {
          customshiftlabel: shiftRow.shifttype,
          shifttype: shiftRow.shifttype,
          starttime: shiftRow.starttime,
          endtime: shiftRow.endtime,
          startAmPm: shiftRow.startAmPm,
          endAmPm: shiftRow.endAmPm,
          hourlyrate: shiftRow.hourlyrate,
          duration: shiftRow.duration,
          index: shiftRow.index,
          sourceLabel: shiftRow.sourceLabel,
          rateLabel: shiftRow.rateLabel,
           isCustomShift:shiftRow.isCustomShift,
          startTimeSelectedHour: shiftRow.startTimeselectedHour,
          startTimeSelectedMinute: shiftRow.startTimeselectedMinute,
          startTimeSelectedAmPm: shiftRow.startTimeselectedAmPm,
          startTimeDisplayTime: shiftRow.startTimdisplayTime,
          endTimeSelectedHour: shiftRow.endTimeselectedHour,
          endTimeSelectedMinute: shiftRow.endTimeselectedMinute,
          endTimeSelectedAmPm: shiftRow.endTimeselectedAmPm,
          endTimeDisplayTime: shiftRow.endTimeDdisplayTime,
          startDateOnly: shiftRow.startDateOnly,
          isNextDayStart: shiftRow.isNextDayStart,
          id: shiftRow.id,
          billablehours: shiftRow.duration,
           rowOnchangeOccured: true,
          rowBillableHoursChanged:true,
          billablehours: shiftRow.duration
        });

        // Find matching service based on Custom_Shift_Reference_Id__c
        const matchingService = this.servicesList?.find(
          (service) => service.Custom_Shift_Reference_Id__c === shiftRow.id
        );

        if (matchingService) {
          console.log(
            "✅ Found matching service for shift row:",
            matchingService.Id,
            matchingService.Participant_Name__c
          );

          // Populate service-related data
          row.participant = matchingService.Client__c;
          this.serviceParticipant= matchingService.Client__c;
          row.participantlabel =
            matchingService.Participant_Name__c || "Select Participant";
          row.serviceId = matchingService.Id;
          row.selectedForms = matchingService.Participant_Forms__c ? matchingService.Participant_Forms__c.split(',').map(id => id.trim()) : [];
          row.formsIconClass = row.selectedForms.length > 0 ? "material-icons add-icon selected-address-icon-participant": "material-icons add-icon";

          console.log("📦 Loading service types and items...");
          await this.loadServiceTypesAndItems(row, matchingService);
          console.log("✅ Service types and items loaded");

          console.log("💰 Setting financial data...");
          this.setServiceFinancials(row, matchingService);
        } else {
          console.log(
            "⚠️  No matching service found for shift row ID:",
            shiftRow.id
          );
          // Keep row but mark as no participant
          row.participant = null;
          row.participantlabel = "Select Participant";
          row.serviceId = null;
        }

        // Add common data that doesn't depend on services
        row.staff = result.shiftwithstaffdata.Staff__c;
        row.stafflabel = result.shiftwithstaffdata.Staff__r.Display_Nickname__c;
        //  row.hourlyrate = result.shiftwithstaffdata.Staff_Final_Hourly_Rate__c || 0;
        row.shiftWithStaffId = this.ShiftwithStafftoApexId;
        row.startdate = result.shiftwithstaffdata.Start_Date__c || null;
        row.enddate = result.shiftwithstaffdata.Shift_End_Date__c || null;
        row.address = this.address;
        row.billablehours = shiftRow.duration;
        row.refId=result.shiftwithstaffdata.RefId__c;
        row.recurring =result.shiftwithstaffdata.Do_you_want_to_set_this_Recurring_Roster__c;
        row.role= result.shiftwithstaffdata.Role__c ?result.shiftwithstaffdata.Role__c : result.shiftwithstaffdata.Add_Shift__r.Role__c;
        row.unassignedStatus=this.addShiftData.AddShiftStatus === "Unassigned";
        row.staffPaidBreak=result.shiftwithstaffdata.Staff_Paid_Break__c ;

        console.log(`✅ Completed processing shift row ${index + 1}`);
        return row;
      })
    );
  }

 async buildStandardShiftServices(result, serviceId) {
    console.log("🔹 buildStandardShiftServices called");
    console.log("   ServiceId to process:", serviceId);
    console.log("   Result input:", result);

    // Map all services
    const rows = await Promise.all(
        this.servicesList.map(async (service) => {
            try {
                console.log("   🔸 Checking service:", service.Id);

                if (service.Id === serviceId  || this.groupShift==true ) {
                   // console.log("      ✅ Service matched:", service.Id);

                    // Initialize row
                    let row = this.populateRowCommon(this.initRow(), result);
                 //   console.log("      Row after populateRowCommon:", row);

                    // Set participant info
                    this.serviceParticipant = service.Client__c;
                 //   console.log("      Service participant:", this.serviceParticipant);

                    /* let participantLabel = this.participantoptions.find(
                        (rec) => rec.value === this.serviceParticipant
                    )?.label;
                    this.selectedParticipantLabel = participantLabel; */
                  //  console.log("      Selected participant label:", participantLabel);

                    row.participant = service.Client__c;
                    row.participantlabel = service.Participant_Name__c || "Select Participant";
                    row.serviceId = service.Id;
                  //  row.refId = service.Id;
                    console.log("      Row after setting participant and service IDs:", row);
                    row.selectedForms = service.Participant_Forms__c ? service.Participant_Forms__c.split(',').map(id => id.trim()) : [];
                    row.formsIconClass = row.selectedForms.length > 0 ? "material-icons add-icon selected-address-icon-participant": "material-icons add-icon";

                    // Unassigned logic
                    row.unassignedStatus = this.addShiftData.AddShiftStatus === "Unassigned";
                    if (row.unassignedStatus) {
                        row.unassignedRefId = service.ShiftwithStaff__r?.RefId__c || null;
                        console.log("      Row unassignedRefId:", row.unassignedRefId);
                    }

                    // Load service types and items
              //      console.log("      Loading service types and items for row...");
                    await this.loadServiceTypesAndItems(row, service);
                   // console.log("      Service types and items loaded.");

                    // Set financials
                    this.setServiceFinancials(row, service);
                   // console.log("      Financials set for row:", row);

                    return row;
                } else {
                    console.log("      ❌ Service skipped:", service.Id);
                    return null; // ensure a value for Promise.all
                }
            } catch (error) {
                console.error(
                    `      ⚠️ Error processing service ${service.Id}:`,
                    error
                );
                return null; // skip errored service
            }
        })
    );

    // Filter out any null values
    const filteredRows = rows.filter((r) => r !== null);

    console.log("   🔹 Final rows returned:", filteredRows);
    return filteredRows;
}



  // 🔹 OTHER HELPER METHODS
  async loadServiceTypesAndItems(row, service) {
    try {
      const fetchedServiceTypes = await getClientFunds({
        clientId: row.participant
      });
      const mappedTypes = fetchedServiceTypes.map((rec) => ({
        label: rec.Registration_Group__c,
        value: rec.Id,
        Plan_Type__c: rec.Plan_Type__c,
         thresholdCrossed: rec.Threshold_Crossed__c,
        approvedAmount: rec.Amount_approved__c,
        spentAmount: rec.Spent_Amt__c,
        threshold: rec.Usage_Threshold__c
      }));

      row.allservicetypes = [...mappedTypes];
      row.filteredservicetypes = [...mappedTypes];
      row.servicetype = service.Funds_Tracker__c;
      row.servicetypelabel =
        service.Funds_Tracker__r?.Registration_Group__c ||
        "Select Service Type";

     if (row.servicetype) {
        const catalogueResult = await getCatalogueData({
          serviceType: row.servicetype,
          clientId: row.participant,
          dateOfService: this.addShiftData.AddShiftStartDate
        });
        const mappedItems = catalogueResult.catalogueData.map((rec) => {
            let amountVal, nameVal;

            // Apply same condition logic as in your previous block
            if (
              this.otherThanNdis === true ||
              (this.otherThanNdis === false &&
                catalogueResult.catalogueData[0].Name.includes("Miscellaneous"))
            ) {
              amountVal = catalogueResult.clientJunctionMapAmount[rec.Id] || 0;
              nameVal =
                catalogueResult.clientJunctionMapName[rec.Id] ||
                rec.Support_Item_Name__c;
            } else {
              amountVal = rec[catalogueResult.statesCombined] || 0;
              nameVal = rec.Support_Item_Name__c;
            }

            return {
              ...rec,
              label: nameVal,
              value: rec.Id,
              unit: amountVal,
              isGovernment: rec.Is_Government__c
            };
          });

        

        row.allserviceitems = [...mappedItems];
        row.filteredserviceitems = [...mappedItems];
        row.serviceitem = service.Service_Type__c;
          let selectedItemLabel = "Select Service Item";
         row.eachUnitService = service.E_Unit_Service__c ?service.E_Unit_Service__c :false; 


          if (service.Support_Item_Name__c) {
          // Find the matching item from mappedItems
          const matchedItem = mappedItems.find(item => item.value === service.Service_Type__c);
          if (matchedItem) {
             selectedItemLabel = matchedItem.label; // label already has name - unit format
          } else {
          // fallback: show Support_Item_Name__c and its amount (if available)
          const amountVal =
          this.otherThanNdis === true ||(this.otherThanNdis === false && catalogueResult.catalogueData[0].Name.includes("Miscellaneous"))  ? catalogueResult.clientJunctionMapAmount[service.Service_Type__c] || 0
          : catalogueResult.statesCombined
          ? service[catalogueResult.statesCombined] || 0
          : 0;

          selectedItemLabel = `${service.Support_Item_Name__c} - ${amountVal}`;
          }
          }

          row.serviceitemlabel = selectedItemLabel;
      }
    } catch (err) {
      console.error("Error preloading service types/items", err);
    }
  }

  setServiceFinancials(row, service) {
    row.unitprice = service.Edited_Unit_Price__c || 0;
   // row.billablehours = service.Qty__c || 0;
    row.amount = service.Amount__c ? service.Amount__c.toFixed(2) : "0.00";
      this.originalServiceAmounts[row.serviceId] = {
          amount:  row.amount,
          serviceItem:  row.serviceitem
      };
      console.log('old amounts ',JSON.stringify( this.originalServiceAmounts));
  }

  async loadOtherGroupShiftRows(addShiftId) {
    try {
        const otherShifts = await getOtherGroupShiftDetails({
            addShiftId: addShiftId,
            currentShiftWithStaffId: this.ShiftwithStafftoApexId,
             dateOfService: this.addShiftData.AddShiftStartDate
        });

        for (const rec of otherShifts) {
            // Add shift ID to tracking array
            if (rec.shift.Id && !this.otherGroupShiftShiftIds.includes(rec.shift.Id)) {
                this.otherGroupShiftShiftIds.push(rec.shift.Id);
            }

            // Check if shift has services
            if (rec.services && rec.services.length > 0) {
                for (const serviceWrapper of rec.services) {
                    const service = serviceWrapper.service;
                    
                    // Initialize new row
                    let row = this.initRow();

                    // Populate shift data
                    row = this.populateGroupShiftRow(row, rec.shift);

                    // ---------------- Participant ----------------
                    this.serviceParticipant = service.Client__c;
                  /*   let participantLabel = this.participantoptions.find(
                        p => p.value === this.serviceParticipant
                    )?.label;
                    this.selectedParticipantLabel = participantLabel;
 */
                    row.participant = service.Client__c;
                    row.participantlabel = service.Participant_Name__c || "Select Participant";
                    row.serviceId = service.Id;

                    // ---------------- Forms ----------------
                    row.selectedForms = service.Participant_Forms__c 
                        ? service.Participant_Forms__c.split(',').map(id => id.trim()) 
                        : [];
                    row.formsIconClass = row.selectedForms.length > 0 
                        ? "material-icons add-icon selected-address-icon-participant" 
                        : "material-icons add-icon";

                    // ---------------- Unassigned ----------------
                    row.unassignedStatus = this.addShiftData.AddShiftStatus === "Unassigned";
                    if (row.unassignedStatus) {
                        row.unassignedRefId = rec.shift.RefId__c || null;
                    }

                    // ---------------- Service Types (Funds) ----------------
                    // Use the pre-loaded funds data from serviceWrapper
                    const mappedTypes = serviceWrapper.funds.map(fund => ({
                        label: fund.Registration_Group__c,
                        value: fund.Id,
                        Plan_Type__c: fund.Plan_Type__c,
                        thresholdCrossed: fund.Threshold_Crossed__c,
                        approvedAmount: fund.Amount_approved__c,
                        spentAmount: fund.Spent_Amt__c,
                        threshold: fund.Usage_Threshold__c,
                        // Additional useful fields
                        availableFunds: fund.Available_Funds__c,
                        state: fund.State__c,
                        status: fund.Status__c
                    }));

                    row.allservicetypes = [...mappedTypes];
                    row.filteredservicetypes = [...mappedTypes];
                    row.servicetype = service.Funds_Tracker__c;
                    row.servicetypelabel = service.Funds_Tracker__r?.Registration_Group__c 
                        || "Select Service Type";

                    // ---------------- Service Items (Catalogue) ----------------
                    const catalogueResult = serviceWrapper.catalogue;
                    
                    // Only process if we have catalogue data
                    if (catalogueResult && catalogueResult.catalogueData) {
                        const mappedItems = catalogueResult.catalogueData.map(catItem => {
                            let amountVal;
                            let nameVal;

                            // Check if we should use client junction map amount or state-based amount
                            if (
                                this.otherThanNdis === true ||
                                (this.otherThanNdis === false &&
                                catalogueResult.catalogueData.length > 0 &&
                                catalogueResult.catalogueData[0].Name.includes("Miscellaneous"))
                            ) {
                                amountVal = catalogueResult.clientJunctionMapAmount[catItem.Id] || 0;
                                nameVal = catalogueResult.clientJunctionMapName[catItem.Id] || catItem.Support_Item_Name__c;
                            } else {
                                amountVal = catItem[catalogueResult.statesCombined] || 0;
                                nameVal = catItem.Support_Item_Name__c;
                            }

                            return {
                                ...catItem,
                                label: nameVal,
                                value: catItem.Id,
                                unit: amountVal,
                                 isGovernment: rec.Is_Government__c
                            };
                        });

                        row.allserviceitems = [...mappedItems];
                        row.filteredserviceitems = [...mappedItems];
                        row.serviceitem = service.Service_Type__c;
                         row.eachUnitService  = service.E_Unit_Service__c;
                        // Set selected service item label
                        let selectedItemLabel = "Select Service Item";
                        if (service.Support_Item_Name__c) {
                            const matchedItem = mappedItems.find(
                                item => item.value === service.Service_Type__c
                            );

                            if (matchedItem) {
                                selectedItemLabel = matchedItem.label;
                            } else {
                                // Fallback: construct label from service fields
                                let amountVal;
                                if (
                                    this.otherThanNdis === true ||
                                    (this.otherThanNdis === false &&
                                    catalogueResult.catalogueData.length > 0 &&
                                    catalogueResult.catalogueData[0].Name.includes("Miscellaneous"))
                                ) {
                                    amountVal = catalogueResult.clientJunctionMapAmount[service.Service_Type__c] || 0;
                                } else {
                                    amountVal = service[catalogueResult.statesCombined] || 0;
                                }
                                selectedItemLabel = `${service.Support_Item_Name__c} - ${amountVal}`;
                            }
                        }
                        row.serviceitemlabel = selectedItemLabel;
                    } else {
                        // No catalogue data - set empty arrays
                        row.allserviceitems = [];
                        row.filteredserviceitems = [];
                        row.serviceitem = null;
                        row.serviceitemlabel = "Select Service Item";
                    }

                    // ---------------- Financials ----------------
                    row.unitprice = service.Edited_Unit_Price__c || 0;
                 //   row.billablehours = service.Qty__c || 0;
                    row.amount = service.Amount__c ? service.Amount__c.toFixed(2) : "0.00";

                    // Store original service amounts for comparison
                    this.originalServiceAmounts[row.serviceId] = {
                        amount: row.amount,
                        serviceItem: row.serviceitem
                    };

                    // Mark as group shift row
                    row.groupShiftRow = true;

                    // Push to main array
                    this.AddShiftAndServices.push(row);
                }
            } else {
                // No services - add empty row
                let row = this.initRow();
                row = this.populateGroupShiftRow(row, rec.shift);
                row.groupShiftRow = true;
                this.AddShiftAndServices.push(row);
            }
        }

        // Optional: Log success
        console.log('Group shifts loaded successfully:', this.AddShiftAndServices.length);

    } catch (error) {
        console.error('Error loading other group shifts:', error);
        // Handle error appropriately - show user message, etc.
    }
}

 /*  async loadOtherGroupShiftRows(addShiftId){

    const otherShifts = await getOtherGroupShifts({
            addShiftId: addShiftId, currentShiftWithStaffId:this.ShiftwithStafftoApexId
        });

        for(const rec of otherShifts){
          if (rec.shift.Id && !this.otherGroupShiftShiftIds.includes(rec.shift.Id)) {
            this.otherGroupShiftShiftIds.push(rec.shift.Id);
            }

            if(rec.services.length){

                for(const service of rec.services){

                  let row = this.initRow();

          row = this.populateGroupShiftRow(
              row,
              rec.shift
          );

        // Participant
        this.serviceParticipant = service.Client__c;

        let participantLabel = this.participantoptions.find(
            (p) => p.value === this.serviceParticipant
        )?.label;

        this.selectedParticipantLabel = participantLabel;

        row.participant = service.Client__c;
        row.participantlabel = service.Participant_Name__c || "Select Participant";

        row.serviceId = service.Id;

      
        row.selectedForms = service.Participant_Forms__c ? service.Participant_Forms__c.split(',').map(id => id.trim()) : [];

        row.formsIconClass = row.selectedForms.length > 0 ? "material-icons add-icon selected-address-icon-participant" : "material-icons add-icon";

        row.unassignedStatus = this.addShiftData.AddShiftStatus === "Unassigned";

        if (row.unassignedStatus) {

            row.unassignedRefId = rec.shift.RefId__c || null;

        }

          // Load dependent data
          await this.loadServiceTypesAndItems( row,
              service
          );

          this.setServiceFinancials( row,
              service
          );

        
          row.groupShiftRow = true;

          this.AddShiftAndServices.push(row);
      }

        }else{

            let row=this.initRow();

            row=this.populateGroupShiftRow(
                row,
                rec.shift
            );

            this.AddShiftAndServices.push(row);

        }

    }

} */

 populateGroupShiftRow(row, shift) {

    row.staff =
        this.addShiftData.AddShiftStatus === "Unassigned"
            ? null: shift.Staff__c;

    row.stafflabel = this.addShiftData.AddShiftStatus === "Unassigned"? "Select Staff": shift.Staff__r.Display_Nickname__c;
      row.shiftStatus=shift.Status__c ;

    row.hourlyrate = shift.Staff_Final_Hourly_Rate__c || 0;

    row.shiftWithStaffId = shift.Id;

    row.startdate = shift.Start_Date__c || null;
    row.enddate = shift.Shift_End_Date__c || null;

    // Same address as current shift
    row.address = this.address;

    row.recurring = shift.Do_you_want_to_set_this_Recurring_Roster__c;

    row.splitShiftRefId =shift.Split_Shift_RefId__c? shift.Split_Shift_RefId__c : null;

    row.splitShifts = shift.New_Split_Shift__c;

    row.role = shift.Role__c ? shift.Role__c: '';

    row.brokenShifts =shift.Broken_Shift__c;

    if (shift.Broken_Shift__c) {

        const parsedTimes = this.parseOriginalShiftTimes(
            this.addShiftData.AddShiftStartTimeAMPM +  " - " +
            this.addShiftData.AddShiftEndTimeAMPM
        );

        this.orignalShiftTime = parsedTimes.start;
    }

    row.refId = shift.RefId__c;

    row.brokenExtendedWages =shift.Broken_Extended_Wage__c || 0;

    row.extraHours =shift.Broken_Extended_Duration__c || 0;

    row.doubleRate = shift.Broken_Extended_Rate__c || 0;

    row.brokenShiftAllowance = shift.Broken_Shift_Allowance__c || 0;

    row.isMinimumEngagementApplied =shift.Minimum_Engagement_Applied__c;

    row.staffPaidBreak = shift.Staff_Paid_Break__c;

    row.billablehours =shift.Shift_Calculated_Duration__c || 0;

    const startTime24 =  this.formatMillisecondsToTime( shift.Shift_Start_Time__c  );

    const endTime24 = this.formatMillisecondsToTime(shift.Shift_End_Time__c );

    const startAmPm = this.convertToAmPmObject(startTime24);

    const endAmPm = this.convertToAmPmObject(endTime24);

    row.starttime = startTime24 ? `${startTime24}:00Z` : "00:00:00Z";

    row.endtime =endTime24? `${endTime24}:00Z`: "00:00:00Z";

    row.startTimeSelectedHour = startAmPm.selectedHour;

    row.startTimeSelectedMinute =startAmPm.selectedMinute;

    row.startTimeSelectedAmPm =startAmPm.selectedAmPm.toUpperCase();

    row.startTimeDisplayTime =startAmPm.displayTime;

    row.endTimeSelectedHour =endAmPm.selectedHour;

    row.endTimeSelectedMinute = endAmPm.selectedMinute;

    row.endTimeSelectedAmPm =endAmPm.selectedAmPm.toUpperCase();

    row.endTimeDisplayTime =endAmPm.displayTime;

    row.strtDisableTimeButton = false;
    row.endDisableTimeButton = false;

    row.rowOnchangeOccured = false;
    row.rowBillableHoursChanged = false;

    // Mark as an additional group shift row
    row.groupShiftRow = true;

    return row;
} 



  formatMillisecondsToTime(ms) {
    console.log(`formatMillisecondsToTime called with ms: ${ms}`);

    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    const hh = hours.toString().padStart(2, "0");
    const mm = minutes.toString().padStart(2, "0");

    const formattedTime = `${hh}:${mm}`;

    console.log(`Formatted Time in function: ${formattedTime}`);

    return formattedTime;
  }
  convertToAmPmObject(time24) {
    const [hourStr, minuteStr] = time24.split(":");
    let hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);
    const ampm = hour >= 12 ? "PM" : "AM";

    if (hour === 0) hour = 12;
    else if (hour > 12) hour = hour - 12;

    return {
      selectedHour: hour.toString().padStart(2, "0"),
      selectedMinute: minute.toString().padStart(2, "0"),
      selectedAmPm: ampm,
      displayTime: `${hour.toString().padStart(2, "0")}:${minuteStr} ${ampm}`
    };
  }

  showTooltip(event) {
    event.stopPropagation(); // Prevent immediate closing when clicking inside
    /*  console.log('shift time'+event.currentTarget.dataset.shifttime);
        console.log('servcie Id'+event.currentTarget.dataset.id);
        console.log('shift Id'+event.currentTarget.dataset.shiftstaffid);
        console.log('participant id '+event.currentTarget.dataset.participantid);
        console.log( 'staff name'+event.currentTarget.dataset.staffname);
        console.log('service staff image '+event.currentTarget.dataset.servicestaffimage);
 */
    this.isTooltip = true;

    // Capture mouse click position
    let mouseX = event.clientX;
    let mouseY = event.clientY;

    // Adjust position to show tooltip to the left of the mouse click
    let tooltipWidth = 150; // Approximate width of tooltip
    let offsetX = 10; // Small gap from cursor
    let leftPosition = mouseX - tooltipWidth - offsetX;

    // Ensure the tooltip does not go off-screen on the left side
    if (leftPosition < 0) {
      leftPosition = 10; // Keep a minimum margin from the left edge
    }

    // Store shift details
    this.shiftTooltipInformation = {
      shiftTime: event.currentTarget.dataset.shifttime,
      serviceid: event.currentTarget.dataset.id,
      servicestaffimage: event.currentTarget.dataset.servicestaffimage,
      participantid: event.currentTarget.dataset.participantid,
      shiftstaffid: event.currentTarget.dataset.shiftstaffid,
      staffname: event.currentTarget.dataset.staffname,
      position: `top: ${mouseY + 10}px; left: ${leftPosition}px;`,
      unassignedservice:
        event.currentTarget.dataset.unassignedservice == "true" ? true : false,
      rolename: event.currentTarget.dataset.rolename,
      uiStatus: event.currentTarget.dataset.status,
      cssUiStatus: event.currentTarget.dataset.cssuistatus
    };
    console.log(
      "Tooltip visible:",
      JSON.stringify(this.shiftTooltipInformation)
    );
  }
  /* async handleShowMoreModal(event) {
    console.log("Clicked More button");

    // Get the clicked <td> cell position
    const tdElement = event.currentTarget.closest("td");
    if (!tdElement) {
      console.error("Could not find parent TD element");
      return;
    }

    const tdRect = tdElement.getBoundingClientRect();
    // console.log('TD Element Position:', tdRect);

    // Get <td> width
    const tdWidth = tdRect.width;
    console.log("TD Width:", tdWidth);

    const modalHeightVh = 0.26 * window.innerHeight;
    const spacing = 8;
    const viewportHeight = window.innerHeight;

    // Get exact screen coordinates of the <td>
    const tdTop = tdRect.top + window.scrollY;
    const tdLeft = tdRect.left + window.scrollX;

    // Get available space above and below
    const spaceBelow = viewportHeight - tdRect.bottom;
    const spaceAbove = tdRect.top;

    // Vertical placement logic
    let topPosition;
    if (spaceBelow >= modalHeightVh + spacing) {
      topPosition = tdTop + tdRect.height + spacing; // show below
    } else if (spaceAbove >= modalHeightVh + spacing) {
      topPosition = tdTop - modalHeightVh - spacing; // show above
    } else {
      topPosition = tdTop + tdRect.height + spacing; // fallback
    }

    // ✅ THIS IS THE IMPORTANT PART: Align horizontally with the <td>
    this.modalStyle = `position: fixed;
                   top: ${topPosition}px;
                   left: ${tdLeft}px;
                   width: ${tdRect.width}px;
                   height: 26vh;
                   z-index: 1000;`;

    // console.log('Modal Position & Style:', this.modalStyle);

    // Open the modal
    this.isModalOpen = true;
    // console.log('Modal Open:', this.isModalOpen);
    console.log("staff id" + event.currentTarget.dataset.participantid);
    console.log("staff id" + event.currentTarget.dataset.weekdate);
    let shiftDate = event.currentTarget.dataset.weekdate;
    console.log("Shift Date " + shiftDate);
    this.moreShiftlist = [];
    getServicesByDate({
      participantId: event.currentTarget.dataset.participantid,
      startDate: shiftDate
    }).then((result) => {
      this.moreShiftlist = result;
      //this.openMoreShiftModal=true;
      this.moreShiftlist = this.moreShiftlist.map((rec) => {
        let uiStatus = "";

        if (rec.Un_Assigned_Service__c == true) {
          uiStatus = "Unassigned";
        }
        if (rec.ShiftwithStaff__r?.Attendence__c == true) {
          uiStatus =
            rec.ShiftwithStaff__r.Status__c === "InProgress"
              ? "In Progress"
              : rec.ShiftwithStaff__r.Status__c;
        }
        console.log("uiStatus " + uiStatus);
          let newInlineStyle = "";
          let facId = rec.ShiftwithStaff__r.Add_Shift__r.Facility__c;
          let shiftId = rec.ShiftwithStaff__r.Add_Shift__r.Shift_Name__c; // ⚠ check this field!
           console.log("ShiftTimeMap", JSON.stringify(this.shiftTimeMap));
          console.log("facId", facId);
          console.log("shiftId", shiftId);
          if (this.shiftTimeMap[facId] && this.shiftTimeMap[facId][shiftId]) {
          newInlineStyle = this.shiftTimeMap[facId][shiftId];
          }
             console.log("newInlineStyle", newInlineStyle);
          return {
          ...rec,
              unassignedService:
                  rec.Un_Assigned_Service__c === true ||
                  rec.Assigned_Service__c === true,
              uiStatus: uiStatus,
              cssUiStatus:
                rec.Un_Assigned_Service__c == true
                ? "Unassigned"
                : rec.ShiftwithStaff__r.Status__c,
              newInlineStyle: newInlineStyle
          };
      });

      console.log("More shift list" + JSON.stringify(this.moreShiftlist));
    });
  } */

  async handleShowMoreModal(event) {
    // ▶ Log that the function has been triggered
    console.log("▶ handleShowMoreModal fired");
    console.log("Clicked element:", event.currentTarget);

    // 🔹 Find the parent <td> element of the clicked button
    //    This is necessary to align the modal with the table cell
    const tdElement = event.currentTarget.closest("td");
    if (!tdElement) {
      console.error("❌ Could not find parent TD element");
      return; // Exit function if no <td> found
    }

    // 🔹 Get the bounding rectangle of the <td> relative to viewport
    //    Returns: {top, left, bottom, right, width, height}
    const tdRect = tdElement.getBoundingClientRect();
    console.log("📐 TD Rect:", JSON.stringify(tdRect));

    // 🔹 Width of <td> (used for setting modal width)
    const tdWidth = tdRect.width;
    console.log("📏 TD Width:", tdWidth);

    // 🔹 Calculate modal height (26% of viewport height)
    const modalHeightVh = 0.26 * window.innerHeight;
    const spacing = 8; // Space between modal and <td>
    const viewportHeight = window.innerHeight;
    console.log("🖥️ Viewport Height:", viewportHeight);
    console.log("📏 Modal Height (vh):", modalHeightVh);

    // 🔹 Get absolute position of <td> (accounting for page scroll)
    const tdTop = tdRect.top + window.scrollY;
    const tdLeft = tdRect.left + window.scrollX;
    console.log("📍 tdTop:", tdTop, "tdLeft:", tdLeft);

    // 🔹 Calculate available space above and below <td>
    const spaceBelow = viewportHeight - tdRect.bottom;
    const spaceAbove = tdRect.top;
    console.log("⬇ Space Below:", spaceBelow, "⬆ Space Above:", spaceAbove);

    // 🔹 Decide vertical placement of the modal
    let topPosition;
    if (spaceBelow >= modalHeightVh + spacing) {
      // Enough space below → place modal below the cell
      console.log("✅ Enough space below, placing modal below");
      topPosition = tdTop + tdRect.height + spacing;
    } else if (spaceAbove >= modalHeightVh + spacing) {
      // Enough space above → place modal above the cell
      console.log("✅ Enough space above, placing modal above");
      topPosition = tdTop - modalHeightVh - spacing;
    } else {
      // Not enough space → fallback below
      console.log("⚠ Not enough space, using fallback (below)");
      topPosition = tdTop + tdRect.height + spacing;
    }

    // 🔹 Build modal style string (fixed positioning)
    this.modalStyle = `position: fixed;
                   top: ${topPosition}px;
                   left: ${tdLeft}px;
                   width: ${tdRect.width}px;
                   height: 26vh;
                   z-index: 1000;`;
    console.log("🎨 Modal Style:", this.modalStyle);

    // 🔹 Open the modal
    this.isModalOpen = true;
    console.log("🟢 Modal Opened");

    // 🔹 Get participant ID and week date from dataset attributes
    console.log("👤 staffId:", event.currentTarget.dataset.participantid);
    console.log("📅 weekDate:", event.currentTarget.dataset.weekdate);

    // 🔹 Store the selected shift date
    let shiftDate = event.currentTarget.dataset.weekdate;
    console.log("🗓️ Shift Date:", shiftDate);

    // 🔹 Clear old shift list before fetching new data
    this.moreShiftlist = [];

    // 🔹 Log Apex call parameters
    console.log("📡 Calling getServicesByDate Apex with:", {
      participantId: event.currentTarget.dataset.participantid,
      startDate: shiftDate
    });

    // 🔹 Call Apex method to fetch shifts for participant on the given date
    getServicesByDate({
      participantId: event.currentTarget.dataset.participantid,
      startDate: shiftDate
    })
      .then((result) => {
        // 🔹 Log the returned result from Apex
        console.log("✅ Apex result received:", JSON.stringify(result));

        // 🔹 Transform each record for UI display
        this.moreShiftlist = result.map((rec, idx) => {
          console.log(`🔄 Processing record [${idx}]`, JSON.stringify(rec));

          // 🔹 Determine UI status text for the shift
          let uiStatus = "";
          if (rec.Un_Assigned_Service__c == true) {
            uiStatus = "Unassigned"; // Shift not assigned
          }
          if (rec.ShiftwithStaff__r?.Attendence__c == true) {
            // If staff attended, show In Progress or actual status
            uiStatus =
              rec.ShiftwithStaff__r.Status__c === "InProgress"
                ? "In Progress"
                : rec.ShiftwithStaff__r.Status__c;
          }
          console.log(`   ▶ uiStatus for record [${idx}]:`, uiStatus);

          // 🔹 Determine inline CSS style based on facility & shift
          let newInlineStyle = "";
          let facId = rec.ShiftwithStaff__r.Add_Shift__r.Facility__c;
          let shiftId = rec.ShiftwithStaff__r.Add_Shift__r.Shift_Name__c;
          console.log(`   ▶ facId: ${facId}, shiftId: ${shiftId}`);
          console.log("   ▶ shiftTimeMap:", JSON.stringify(this.shiftTimeMap));

          if (this.shiftTimeMap[facId] && this.shiftTimeMap[facId][shiftId]) {
            newInlineStyle = this.shiftTimeMap[facId][shiftId];
          }
          console.log(
            `   ▶ newInlineStyle for record [${idx}]:`,
            newInlineStyle
          );

          // 🔹 Construct the transformed record to use in template
          let transformed = {
            ...rec, // Spread original record

            // 🔹 unassignedService will be TRUE if either:
            //    - The record is marked as "Un_Assigned_Service__c"
            //    - OR the record has "Assigned_Service__c"
            //    This is the property used in template:
            //      <template if:true={shift.unassignedService}>
            unassignedService: rec.Un_Assigned_Service__c === true,

            // 🔹 Friendly UI status text
            uiStatus: uiStatus,

            // 🔹 CSS status for styling (Unassigned or actual status)
            cssUiStatus:
              rec.Un_Assigned_Service__c == true
                ? "Unassigned"
                : rec.ShiftwithStaff__r.Status__c,

            // 🔹 Inline style for coloring/shifts
            newInlineStyle: newInlineStyle
          };
          console.log(
            `✅ Final transformed record [${idx}]:`,
            JSON.stringify(transformed)
          );
          return transformed;
        });

        // 🔹 Log the final shift list ready to display in modal
        console.log(
          "📋 Final More shift list:",
          JSON.stringify(this.moreShiftlist)
        );
      })
      .catch((error) => {
        // 🔹 Handle Apex call errors
        console.error("❌ Error in getServicesByDate:", error);
      });
  }

  closeTooltip() {
    this.isTooltip = false;
  }

  // Close tooltip when scrolling
  handleScrollOrClick = () => {
    this.closeTooltip();
  };

  // Close tooltip when clicking outside
  handleOutsideClick = (event) => {
    const tooltip = this.template.querySelector(".tooltip");
    if (tooltip && !tooltip.contains(event.target)) {
      this.closeTooltip();
    }
  };
  handleCloseModal() {
    console.log("Closing Modal...");
    this.participantData = true;
    this.openParticipantshiftView = false;
     this.clearCreateShiftState();
    // const modal = this.template.querySelector(".custom-modal");

    // if (modal) {
    //   modal.classList.add("closing"); // Start CRT close animation

    //   setTimeout(() => {
    //     modal.classList.add("hidden"); // Hide modal visually but keep in DOM
    // Remove modal from DOM after animation completes
    //     console.log("Modal Closed:", this.isModalOpen);
    //   }, 500); // Matches CSS animation duration
    // }
  }
  handleSearchName(event) {
    console.log("Search Name:", event.target.value);

    if (event.target.value) {
      this.searchName = event.target.value;
    } else {
      this.searchName = ""; // Reset if input is cleared
    }

    // Clear any existing timeout before setting a new one
    // clearTimeout(this.searchTimeout);
    setTimeout(() => {
      // this.isShowSpinner = true;
      this.handleRefresh();
    }, 2000);
  }
  get isNoParticipantDataFound() {

    return (
        this.participantData &&
        Array.isArray(this.participantData.Participnat) &&
        this.participantData.Participnat.length === 0
    );
}

  

  handleDeleteService(event) {
    this.isShowSpinner = true;
    // let serviceId=event.currentTarget.dataset.id;
    deleteRecord(this.participantServiceDeleteInfo.serviceId).then(() => {
      this.confirMationMessage(
        "Success",
        "Service for " +
          this.participantServiceDeleteInfo.partcipantName +
          " deleted successfully.",
        "Success"
      );
      refreshApex(this.wiredServicesResult).then(() => {
        console.log(" service data is refrshed ");
        if (this.servicesList.length > 0) {
        } else {
          console.log(" else in service length after delete");
          console.log(
            " if in service length after delete" + this.servicesList.length
          );
          if (this.participantAddressCheckBox == true) {
            this.facilityAddressCheckbox = true;
            this.participantAddressCheckBox = false;
            this.addNewAddressCheckBox = false;
            this.addShiftData.AddShiftParticipantAddressCheckbox = false;
            this.addShiftData.AddShiftEnterOtherLocation = false;

            this.isDisableSaveButton = false;
            this.getFacilityAddress();
            this.handleCreateShift();
          }
          this.isShowSpinner = false;
        }
      });
      this.ServiceWarningMessage = false;
      this.isShowSpinner = false;
      this.handleRefresh();
    });
  }

  closeWarningMessage() {
    this.ServiceWarningMessage = false;
    this.shiftDeleteConfirmation = false;
    this.recurredShiftsDelete = false;
    this.isShiftDeleteCancelTempalte=false;
    this.shiftDeleteCancelHeaderTemplate=false;
    this.openRecurCheckList=false;
     this._selectedShiftMap = new Map();
    this._selectedShiftList = [];
   // this.recuringShiftsToDelete=[];

  }
  get iconName() {
    if (this.isListening) {
      return "utility:unmuted";
    } else {
      return "utility:muted";
    }
  }

  // Alternative text for accessibility
  get altText() {
    if (this.isListening) {
      return "Unmute";
    } else {
      return "Mute";
    }
  }
  // Toggle between mute/unmute
  toggleListening() {
    try {
      this.isListening = !this.isListening;
      if (this.isListening) {
        this.startListening();
      } else {
        this.stopListening();
      }
    } catch (error) {
      console.error("Error in toggleListening:", error.message);
    }
  }
  // Show icons when text area gains focus
  handleFocus() {
    console.log("handleFocus executing >>");
    try {
      this.showMuteIcon = true;
      this.isListening = false; // Ensure the state is not in listening mode
      if (this.recognition) {
        this.recognition.stop(); // Stop any ongoing recognition process
        this.recognition = null; // Clear recognition instance
      }
    } catch (error) {
      console.error("Error in handleFocus:", error.message);
    }
  }
  // Start speech recognition
  // startListening() {
  //   try {
  //     console.log("Listening started...");
  //     if (
  //       "SpeechRecognition" in window ||
  //       "webkitSpeechRecognition" in window
  //     ) {
  //       const SpeechRecognition =
  //         window.SpeechRecognition || window.webkitSpeechRecognition;
  //       const recognition = new SpeechRecognition();
  //       recognition.lang = "en-US";
  //       recognition.continuous = true;
  //       recognition.interimResults = false;

  //       recognition.onresult = (event) => {
  //         this.addShiftData.AddShiftNotes += Array.from(event.results)
  //           .map((result) => result[0].transcript)
  //           .join("");
  //         this.showClearIcon = true; // Show clear icon after transcription
  //       };

  //       recognition.onerror = (event) => {
  //         console.error("Error during speech recognition:", event.error);
  //       };

  //       recognition.onend = () => {
  //         console.log("Recognition ended");
  //         this.isListening = false;
  //       };

  //       recognition.start();
  //       this.recognition = recognition;
  //     } else {
  //       console.error("SpeechRecognition API not supported by this browser.");
  //       alert("SpeechRecognition API is not supported in this browser.");
  //     }
  //   } catch (error) {
  //     console.error("Error in startListening:", error.message);
  //   }
  // }

 startListening() {
  try {
    if (
      !("SpeechRecognition" in window) &&
      !("webkitSpeechRecognition" in window)
    ) {
      console.error("SpeechRecognition API not supported by this browser.");
      this.isListening = false;
      this.confirMationMessage(
        "Error",
        "Speech recognition is not supported in this browser.",
        "Error"
      );
      return;
    }

    // stop any old session so no double listeners
    if (this.recognition) {
      this.recognition.onend = null;
      this.recognition.stop();
      this.recognition = null;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let finalTranscript = "";

      // read ONLY new results since last event
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      finalTranscript = finalTranscript.trim();
      if (!finalTranscript) {
        return;
      }

      const existing = this.addShiftData.AddShiftNotes || "";
      const separator = existing && !existing.endsWith(" ") ? " " : "";

      this.addShiftData.AddShiftNotes = existing + separator + finalTranscript;
      this.showClearIcon = this.addShiftData.AddShiftNotes.length > 0;
    };

    recognition.onerror = (event) => {
      console.error("Error during speech recognition:", event.error);

      // permission denied → stop, do not auto-restart
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        this.isListening = false;
        this.confirMationMessage(
          "Error",
          "Microphone access is blocked. Please allow microphone permission.",
          "Error"
        );
      }
    };

    recognition.onend = () => {
      // browser auto-stops after long silence → restart if user still has mic on
      if (this.isListening) {
        try {
          recognition.start();
        } catch (e) {
          console.error("Could not restart recognition:", e);
          this.isListening = false;
        }
      }
    };

    recognition.start();
    this.recognition = recognition;
  } catch (error) {
    console.error("Error in startListening:", error);
    this.isListening = false;
  }
}

  // Stop speech recognition
  stopListening() {
    try {
      console.log("Listening stopped...");
      if (this.recognition) {
        this.recognition.stop();
        this.recognition = null;
      }
    } catch (error) {
      console.error("Error in stopListening:", error.message);
    }
  }

  // Clear text and hide clear icon
  clearText() {
    try {
      this.addShiftData.AddShiftNotes = "";
      this.showClearIcon = false;
      if (this.isListening) {
        //this.startListening();
        this.stopListening();
        this.addShiftData.AddShiftNotes = "";
      }
    } catch (error) {
      console.error("Error in clearText:", error.message);
    }
  }

  @track geolabel = "Shift Location";

  handleGetlocation() {
    this.isShowMap = !this.isShowMap;

    if (this.isShowMap) {
      getJSONdata({
        shiftid: this.shiftStaffId,
        shiftstatus: this.addShiftData.AddShiftStatus,
        sdate: this.addShiftData.AddShiftStartDate
      })
        .then((result) => {
          this.jsonData = JSON.parse(result);
          //console.log("JSON Data : " + JSON.stringify(this.jsonData));

          this.setLatitudeLongitudeData();
        })
        .catch((error) => {
          console.error("Error loading JSON:", error);
          this.dispatchEvent(
            new ShowToastEvent({
              title: "Error",
              message: "No data found .",
              variant: "Error"
            })
          );
        });
      this.geolabel = "Staff Tracking";
    } else {
      this.geolabel = "Shift Location";
    }
  }

  setLatitudeLongitudeData() {
    // Ensure the DOM is rendered before accessing it
    setTimeout(() => {
      const mapContainer = this.template.querySelector(".map-container");

      // Check if the mapContainer exists
      if (!mapContainer) {
        console.error("Map container not found");
        return; // Exit the function if the container is not found
      }
      if (this.map) {
        this.map.off(); // removes all listeners
        this.map.remove(); // completely destroys the map
        this.map = null;
      }

      // Initialize the Leaflet map if not already done
      if (!this.map) {
        this.map = L.map(mapContainer, {
        attributionControl: false 
      }).setView(
        [this.jsonData[0].coords.latitude, this.jsonData[0].coords.longitude],
        20
      );

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: ""
        }).addTo(this.map);
      }

      // Add markers to the map
      this.jsonData.forEach((item) => {
        const lat = item.coords.latitude;
        const lng = item.coords.longitude;

        L.marker([lat, lng])
          .addTo(this.map)
          .bindPopup(`Location: ${lat}, ${lng}`);
      });

      // Draw the polyline between coordinates
      const polylineCoordinates = this.jsonData.map((item) => [
        item.coords.latitude,
        item.coords.longitude
      ]);

      // Check if a polyline already exists, and remove it
      if (this.polyline) {
        this.map.removeLayer(this.polyline);
      }

      this.polyline = L.polyline(polylineCoordinates, {
        color: "blue",
        weight: 4,
        opacity: 0.6
      }).addTo(this.map);
    }, 1000); // Use setTimeout to ensure the DOM is rendered
  }

  get staffTrackingClass() {
    return this.isShowMap ? "map-container" : "map-container hidden";
  }

  get shiftLocationClass() {
    return this.isShowMap ? "map-markers-only hidden" : "map-markers-only";
  }

  hideHandleLocation() {
    this.hideLocation = false;
    this.isShowMap = false;
    this.mapMarkers = [];
    this.showLocation = true;
  }
  handleFinalAllocate() {
    this.fatigueManagementFlag = false;
  }
  handleDeselectStaff() {
    //   this.isCalenderShiftView=false;
    this.openParticipantshiftView = false;
     this.clearCreateShiftState();
    this.fatigueManagementFlag = false;
  }
  handleRiskNavigation(event) {
    const participantId = event.currentTarget.dataset.participantid;
     const typeOfService = event.currentTarget.dataset.typeofservice;
    //console.log("typeOfService", typeOfService);
    // const isNdis = typeOfService === "NDIS";
    let isNdis;
    if(typeOfService === "NDIS") {
      isNdis= true;
    } else {
      isNdis= false;
    }
  
    //console.log("participantId " + participantId);
    //console.log("isNdis", isNdis);
    const editEvent = new CustomEvent("risknavigation", {
      detail: { participantId: participantId, naviagte: "riskmanagement" , ndisFlag: isNdis},
      bubbles: true,
      composed: true
    });

    this.dispatchEvent(editEvent);
  }
  

  /* Auto Schedule Started*/

  handleCloseautoSchedule() {
    this.autoschdulePopup = false;
    this.isautoschedulepopup == "";
    //this.participantData = true;
    // this.loadParticipantData();
    this.handleRefresh();
  }

  draggedIndex;

  handleDragStart(event) {
    this.draggedIndex = +event.currentTarget.dataset.index;
  }

  handleDragOver(event) {
    event.preventDefault();
  }

  handleDrop(event) {
    const droppedIndex = +event.currentTarget.dataset.index;
    const rows = [...this.rows];

    const [movedItem] = rows.splice(this.draggedIndex, 1);
    rows.splice(droppedIndex, 0, movedItem);
    this.rows = rows;
    console.log("  auto schedule row in drop " + JSON.stringify(this.rows));
  }
  stopDragPropagation(event) {
    event.stopPropagation();
  }

  toggleArrow(event) {
    const index = +event.currentTarget.dataset.index;
    const currentDirection = this.rows[index].direction;
    const newDirection =
      currentDirection === "arrowup" ? "arrowdown" : "arrowup";
    const updatedRows = [...this.rows];

    updatedRows[index].direction = newDirection;
    updatedRows[index].iconName = `utility:${newDirection}`;
    updatedRows[index].directionLabel =
      newDirection === "arrowup" ? "Low to High" : "High to Low";

    this.rows = updatedRows; // trigger reactivity
    console.log("  auto schedule row " + JSON.stringify(this.rows));
  }

  get rowIconName() {
    return (row) => {
      return row.direction === "up" ? "utility:arrowup" : "utility:arrowdown";
    };
  }

  /* handleInputChange(event) {
    const index = +event.target.dataset.index;
    let value;

    if (event.target.type === "checkbox") {
      value = event.target.checked;
    } else {
      value = event.target.value; 
    }

    this.rows[index].value = value;
    this.rows = [...this.rows]; 

    console.log("Updated rows:", JSON.stringify(this.rows));
  } */
 handleInputChange(event) {
  const index = +event.target.dataset.index;
  let value;

  // single checkbox
  if (event.target.type === "checkbox") {
    value = event.target.checked;
  }
  // checkbox group (multi-select)
  else if (event.target.value instanceof Array) {
    value = [...event.target.value];
  }
  // slider / other inputs
  else {
    value = event.target.value;
  }

  this.rows[index].value = value;

  // force reactivity
  this.rows = [...this.rows];

  console.log("Updated rows:", JSON.stringify(this.rows));
}


  get previewRows() {
    return this.rows.map((row) => {
      let displayValue = "";

      if (row.isCheckbox) {
        displayValue = row.value ? "Checked" : "Unchecked";
      } else if (row.isRadio) {
        displayValue = row.value || "Not selected";
      } else if (row.isIcon) {
        displayValue = row.direction.toUpperCase();
      }

      return {
        id: row.id,
        label: row.label,
        displayValue: displayValue
      };
    });
  }

  get employmentTypeOptions() {
    return [
      { label: "Permanent", value: "Permanent" },
      { label: "Casual", value: "Casual" }
    ];
  }
  handleRun() {
    console.log("startDate: " + this.startDate);
    console.log("endDate: " + this.endDate);
    console.log("auto schedule row (before): " + JSON.stringify(this.rows));

    if (Array.isArray(this.rows)) {
      this.rows = this.rows.map((row, index) => {
        return {
          ...row,
          index: index + 1
        };
      });
    }

    console.log("auto schedule row (after): " + JSON.stringify(this.rows));
    this.isShowSpinner = true;
    assignShifts({
      startDate: this.startDate,
      endDate: this.endDate,
      AutoScheduleParameters: JSON.stringify(this.rows),
      facList: this.facIdlist
    })
      .then((result) => {
        console.log("Result  ==>", JSON.stringify(result));
        this.confirMationMessage(
          "Success",
          "Shifts assigned successfully.",
          "Success"
        );
        this.handleRefresh();
        this.autoschdulePopup = false;
        this.isShowSpinner = false;
      })
      .catch((error) => {
        console.error("Error updating shift:", error);
        this.confirMationMessage(
          "Error",
          "Error occured while assigning shifts.",
          "Error"
        );
        this.autoschdulePopup = false;
        this.isShowSpinner = false;
      });
  }
  handlePublishClose() {
    this.publishTempalte = false;
    this.publishEndDate = "";
    this.publishStartDate = "";
  }
  handleFinalPublish() {
    console.log("facIdlist " + JSON.stringify(this.facIdlist));
    console.log("orgId " + this.orgId);

    publishShifts({
      startDate: this.publishStartDate,
      endDate: this.publishEndDate,
      facList: this.facIdlist,
      orgId: this.orgId
    })
      .then(() => {
        this.confirMationMessage(
          "Success",
          "Shifts published successfully.",
          "Success"
        );
        this.handleRefresh();
        getPublishData({
          startDate: this.publishStartDate,
          endDate: this.publishEndDate,
          facList: this.facIdlist,
          orgId: this.orgId
        })
          .then((result) => {
            console.log(
              "âœ… Retrieved published shift data:",
              JSON.stringify(result)
            );
            this.shiftPublishStatus = "";

            if (!result || result.length === 0) {
              this.shiftPublishStatus = "";
            } else {
              const autoShifts = result.filter(
                (shift) => shift.Is_Auto_Schedule_Shift__c === true
              );

              if (
                autoShifts.some(
                  (shift) => shift.Is_Published_Shifts__c === false
                )
              ) {
                // Priority: if any auto-scheduled shift is unpublished → Unpublished
                this.shiftPublishStatus = "Unpublished";
                this.statusIcon = "light_off";
              } else if (
                autoShifts.length > 0 &&
                autoShifts.every(
                  (shift) => shift.Is_Published_Shifts__c === true
                )
              ) {
                // If all auto-scheduled shifts are published → Published
                this.shiftPublishStatus = "Published";
                this.statusIcon = "lightbulb";
              } else {
                // If there are no auto-scheduled shifts → empty
                this.shiftPublishStatus = "";
              }
            }

            console.log("ðŸ” Overall Status:", this.shiftPublishStatus);

            // ðŸ”¼ Notify parent (optional)
            this.dispatchEvent(
              new CustomEvent("publishstatuschange", {
                detail: this.shiftPublishStatus
              })
            );
          })
          .catch((error) => {
            console.error("âŒ Error retrieving shifts:", error);
            this.shiftPublishStatus = "";
            this.dispatchEvent(
              new CustomEvent("publishstatuschange", {
                detail: ""
              })
            );
          });
        this.publishTempalte = false;
        this.isShowSpinner = false;
      })
      .catch((error) => {
        console.error("Error updating shift:", error);
        this.confirMationMessage(
          "Error",
          "Error Occured While Publishing Shifts",
          "Error"
        );
        this.publishTempalte = false;
        this.isShowSpinner = false;
      });
  }

  async handleCreateNewShift() {
    console.log("splitShift " + this.splitShift);
    console.log("groupShift " + this.groupShift);

    this.finalAddShiftData.shiftaddress = this.address;
    this.finalAddShiftData.shiftDetails = this.addShiftData;

     let isRecurringValid = await this.validateRecurringOptions();
     console.log('isRecurringValid=>'+JSON.stringify(isRecurringValid));
      if (!this.shiftNameOptions || this.shiftNameOptions.length === 0) {
        this.confirMationMessage(
            "Warning",
            "No shifts are configured for the selected "+ this.facilityPreferredName +". Please configure shifts in Roster Settings before creating a shift.",
            "Warning"
        );
        this.isShowSpinner = false;
        return;
    }

     /*  if ( isRecurringValid &&this.validateInputs() &&(this.addShiftData.addressNotApplicable || this.validateAddress()) &&this.addShiftData.AddShiftDuration > 0) {
           this.handleSave();
    } else {
      this.isShowSpinner = false;
      if (this.addShiftData.AddShiftDuration <= 0) {
        this.confirMationMessage(
          "Error",
          "Start time should be earlier than end time.", 
          "Error"
        );
      }
    } */

      // 1. Recurring validation
      if (!isRecurringValid) {
          console.warn('VALIDATION FAILED: Recurring shift validation');

          this.isShowSpinner = false;
          this.confirMationMessage(
              'Warning',
              'Please check the recurring shift dates and settings.',
              'Warning'
          );
          return;
      }

        // 2. Input validation
      console.log('Running validateInputs()');

      const inputsValid = this.validateInputs();

      console.log('validateInputs() result:', inputsValid);

      if (!inputsValid) {
          console.warn('VALIDATION FAILED: Input fields');

          this.isShowSpinner = false;
          this.confirMationMessage(
              'Warning',
              'Please complete all required fields with valid values.',
              'Warning'
          );
          return;
      }

      // 3. Address validation
      let addressValid = true;

      if (!this.addShiftData.addressNotApplicable) {
          console.log('Running validateAddress()');

          addressValid = this.validateAddress();

          console.log('validateAddress() result:', addressValid);
      }

      if (!addressValid) {
          console.warn('VALIDATION FAILED: Address');

          this.isShowSpinner = false;
          this.confirMationMessage(
              'Warning',
              'Please enter a valid shift address.',
              'Warning'
          );
          return;
      }
      console.log(
            'Checking AddShiftTypeName:',
            this.addShiftData.AddShiftTypeName
        );

        if (!this.addShiftData.AddShiftTypeName?.trim()) {
            console.warn('VALIDATION FAILED: Shift name not selected');

            this.isShowSpinner = false;
            this.confirMationMessage(
                'Warning',
                'Please select a shift name.',
                'Warning'
            );
            return;
        }


      // 4. Duration validation
      console.log('Checking shift duration:', this.addShiftData.AddShiftDuration);

     if (! this.addShiftData.AddShiftEndTime){
          this.confirMationMessage(
              'Warning',
              'Please enter the End Time to create the shift. ',
              'Warning'
          );
          return;
     }

      if (!(Number(this.addShiftData.AddShiftDuration) > 0)) {
          console.warn(
              'VALIDATION FAILED: Shift duration must be greater than zero.',
              this.addShiftData.AddShiftDuration
          );

          this.isShowSpinner = false;
          this.confirMationMessage(
              'Warning',
              'Start time should be earlier than end time.',
              'Warning'
          );
          return;
      }

      // All validations passed
      console.log('ALL VALIDATIONS PASSED: Calling handleSave()');

      this.handleSave();
  }

  async handleSave() {
    this.isShowSpinner = true;
    console.log(
      "AddShiftAndServices BEFORE save ==>  PRE" +
        JSON.stringify(this.AddShiftAndServices)
    );
     if (!this.shiftNameOptions || this.shiftNameOptions.length === 0) {
        this.confirMationMessage(
            "Warning",
            "No shifts are configured for the selected "+ this.facilityPreferredName +". Please configure shifts in Roster Settings before creating a shift.",
            "Warning"
        );
        this.isShowSpinner = false;
        return;
    }

     if ( !this.serviceParticipant ) {
      this.confirMationMessage(
        "Error",
        this.participantPreferredName +" is required before saving." ,
        "Error"
      );
       this.isShowSpinner = false;
      return;
    }

    // Check if at least one row has staff value (first row validation)
     const allHaveStaff = this.AddShiftAndServices.every(row => row.staff);
     
    if (!allHaveStaff && this.handleUnassignedConfirmationCompleted==false) {
      this.unassignedFlagConfirmation =true;
      return;
    } 
     if (this.recurEndDate) {
      const startDate = new Date(this.addShiftData.AddShiftStartDate);
      const endDate = new Date(this.recurEndDate);

      console.log('Validation check:');
      console.log('Start Date:', startDate);
      console.log('End Date:', endDate);

      if (startDate > endDate) {
        //  console.error('Validation Error: Start date cannot be after the end date.');
          this.confirMationMessage(
              "Error",
              "Start date cannot be after the end date.",
              "Error"
          );
          this.isShowSpinner = false;
          return;
      }
    }
    if (
      this.addShiftData.AddShiftType != "Sleepover Shift" &&
      this.addShiftData.AddShiftDuration > this.addshiftMaxDuration && this.addshiftMaxDuration  !=0
    ) {
      this.confirMationMessage(
        "Error",
        "This shift exceeds the maximum allowed duration of " +
          this.addshiftMaxDuration +
          " hours. Please shorten the shift or contact your Facility Admin to override this restriction.",
        "Error"
      );
       this.isShowSpinner = false;
      return;
    }

    // Validate participant and service details
    for (let row of this.AddShiftAndServices) {
      if (row.participant && this.addShiftData.sil !=true) {
        if (!row.servicetype || !row.serviceitem) {
          this.confirMationMessage(
            "Error",
            "All Service details are required when Participant is selected.",
            "Error"
          );
          this.isShowSpinner = false;
          return;
        }
      }
    }
    const firstRow = this.AddShiftAndServices[0];
    const firstStaffId = firstRow?.staff;

    // Check only the first staff for fatigue, overlapping, and set hours
    if (firstStaffId) {
      // Skip fatigue check if this row already has fatigue confirmed
      if (!firstRow.fatigueConfirmed) {
        // Check fatigue for first staff
        const isFatigued = await this.checkFatigueForStaff(firstStaffId);
        if (isFatigued) {
          this.fatigueManagementFlag = true;
          this.pendingSaveOperation = true;
          this.pendingStaffName = firstRow.stafflabel; // Store staff name for UI
          this.pendingRowIndex = 0; // Store row index
          this.isShowSpinner = false;
          return; // Wait for user decision
        }
      }

    }

    if (this.addShiftData.AddShiftType === "Custom") {
      const result = await this.prepareAndValidateCustomShifts();
      console.log("✅ Raw Result: in custom ==>", JSON.stringify(result));
       if (!result.isValid) {
           this.isShowSpinner = false;
          return; // stop further processing if validation failed
        }
    }

      const rateNotConfigured = this.checkAllStaffHourlyRates();

          if (rateNotConfigured) {
                  console.log(
                      '⚠️ At least one staff member does not have an hourly rate.'
                  );

                  return;
      }
     let staffRows=this.prepareStaffRows();
     this.finalEndStaffRows=staffRows;
    const payload = {
      addShiftData: this.finalAddShiftData,
      staffRows:staffRows ,
      isSplitShift: this.splitShift,
      isGroupShift: this.groupShift,
      isCustomShift: this.customShift,
      isRecurringShift: this.AddShiftRecurringCheckboxValue,
      includeParticipants: true,
      isEdit: this.isEditShiftScreenFlag,
      LongShiftTimeSlots: JSON.stringify(this.LongShiftTimeSlots),
      selectedShiftMode:this.selectedShiftMode,
      isBrokenShift:this.brokenShift,
      brokenExtended:JSON.stringify(this.extendedBrokenMeta),
      shiftGeoLocation:this.addShiftData.shiftGeoLocation,
      isBreakEdited:this.isBreakEdited,
      addressNotApplicable:this.addShiftData.addressNotApplicable,
      isOnDemandShift :this.isOnDemandShift,
      isOnDemandShiftAssigned :this.isOnDemandShiftAssigned,
        shiftNotified :this.addShiftData.AddShiftnotification,
    };

    console.log("🚀 Sending Payload:", JSON.stringify(payload, null, 2));

    // Use recurring dates if available, otherwise single date array
    const recurrenceDates =
      this.AddShiftRecurringCheckboxValue == true
        ? this.recurrenceDatesList
        : [this.finalAddShiftData.shiftDetails.AddShiftStartDate];
         this.finalEndRecurrenceDates=recurrenceDates;
    console.log(
      " recurrence date list " + JSON.stringify(this.recurrenceDatesList)
    );
   
    const serviceTypeIdSet = new Set();

    payload.staffRows.forEach((item) => {
      let servicesArray = item.services || [];
      servicesArray.forEach((ser) => {
        if (ser.serviceType) {
          serviceTypeIdSet.add(ser.serviceType);
        }
      });
    });

    const serviceTypeIdList = Array.from(serviceTypeIdSet);
    console.log("services array==> " + serviceTypeIdList);
     if (serviceTypeIdList.length > 0 && this.addShiftData.sil !=true) {
           try {
                const result = await getFundsData({ fundsId: serviceTypeIdList });
                console.log("🔄 [Step 1] Apex returned funds:", JSON.stringify(result));
              console.log(
                "🔄 [Step 1] Apex returned funds:",
                JSON.stringify(result)
              );
    
              // Step 1: Map serviceTypeId → {available, spent}
              const fundMap = new Map();
              result.forEach((fund) => {
                console.log(
                  `🗃️  Mapping fund: ${fund.Id}, Available: ${fund.Available_Funds__c}, Spent: ${fund.Spent_Amt__c}`
                );
                fundMap.set(fund.Id, {
                  available: fund.Available_Funds__c || 0,
                  spent: fund.Spent_Amt__c || 0,
                  name: fund.Name || "Unknown Service"
                });
              });
    
              // Step 2: Aggregate usage by serviceTypeId - WITH EDIT LOGIC
              const usageMap = new Map();
    
              payload.staffRows.forEach((item) => {
                let servicesArray = item.services || [];
                servicesArray.forEach((ser) => {
                  if (!ser.serviceType || ser.amount == null) {
                    console.warn("⚠️ Skipping service due to missing data:", ser);
                    return;
                  }
    
                  let totalAmount;
                  const newAmount = parseFloat(ser.amount) || 0;
              console.log('old amounts ',JSON.stringify( this.originalServiceAmounts));
                 
              if (this.isEditShiftScreenFlag) {
                  // EDIT MODE: Calculate net change
                  const originalAmount = this.originalServiceAmounts[ser.serviceId] 
                    ? parseFloat(this.originalServiceAmounts[ser.serviceId].amount) || 0 
                    : 0;
                    console.log('originalAmount ==>' +originalAmount);
    
                   console.log('newAmount ==>' +newAmount);
                  const amountChange = newAmount - originalAmount;

              // ✅ Special case: Edit + Recurring + Include Participants
              if (this.AddShiftRecurringCheckboxValue) {
                  totalAmount = newAmount * (this.recurOccurencesValue || 1);

                  console.log(
                      `🔁 EDIT RECURRING - Service: ${ser.serviceType}, Amount per occurrence: $${newAmount}, Occurrences: ${this.recurOccurencesValue}, Total Impact: $${totalAmount}`
                  );
              } else {
                  // Existing functionality (unchanged)
                  if (amountChange <= 0) {
                      console.log(
                          `✅ EDIT MODE - No increase in amount, skipping funding check for service: ${ser.serviceType}`
                      );
                      return;
                  }

                  if (this.AddShiftRecurringCheckboxValue) {
                      totalAmount = amountChange * (this.recurOccurencesValue || 1);
                  } else {
                      totalAmount = amountChange;
                  }

                  console.log(
                      `✏️ EDIT MODE - Service: ${ser.serviceType}, Original: $${originalAmount}, New: $${newAmount}, Change: $${amountChange}, Total Impact: $${totalAmount}`
                  );
              }
                  console.log(`✏️ EDIT MODE - Service: ${ser.serviceType}, Original: $${originalAmount}, New: $${newAmount}, Change: $${amountChange}, Total Impact: $${totalAmount}`);
              }else {
                    // NEW SHIFT MODE: Use full amount
                    if (this.AddShiftRecurringCheckboxValue) {
                      totalAmount = newAmount * (this.recurOccurencesValue || 1);
                    } else {
                      totalAmount = newAmount;
                    }
                    console.log(`🆕 NEW SHIFT - Service: ${ser.serviceType}, Amount: $${newAmount}, Total: $${totalAmount}`);
                  }
    
                  // Add or update in usageMap
                  if (usageMap.has(ser.serviceType)) {
                    const updated = usageMap.get(ser.serviceType) + totalAmount;
                    usageMap.set(ser.serviceType, updated);
                    console.log(`🔁 Updated usageMap: ${ser.serviceType} → ${updated}`);
                  } else {
                    usageMap.set(ser.serviceType, totalAmount);
                    console.log(`🆕 Set usageMap: ${ser.serviceType} → ${totalAmount}`);
                  }
                });
              });
    
              // Step 3: Validate usage against available funds
              const exceededServices = [];
    
              usageMap.forEach((usedAmount, serviceType) => {
                const fund = fundMap.get(serviceType);
                if (fund) {
                  console.log(
                    `🔍 Checking serviceType=${serviceType}: used=${usedAmount}, available=${fund.available}`
                  );
    
                  if (usedAmount > fund.available) {
                    exceededServices.push({
                      serviceType,
                      usedAmount,
                      available: fund.available
                    });
                    console.error(`❌ Funding exceeded for ${serviceType}`);
                  }
                } else {
                  console.warn(
                    `⚠️ No fund data found for serviceType=${serviceType}`
                  );
                }
              });
    
              // Step 4: Show toast if exceeded
              if (exceededServices.length > 0) {
                this.isShowSpinner = false;
                console.error(
                  "🚨 Funding exceeded for these services:",
                  exceededServices
                );
    
                const message = exceededServices
                  .map((s) => {
                    const fund = fundMap.get(s.serviceType);
                    const serviceName = fund?.name || "Unknown Service";
    
                    if (this.AddShiftRecurringCheckboxValue) {
                      return `Recurring service "${serviceName}" exceeds available funds.\nTotal recurring amount: $${s.usedAmount.toFixed(
                        2
                      )}, Available: $${s.available.toFixed(2)}`;
                    } else {
                      return `Service "${serviceName}" exceeds available funds.\nUsed: $${s.usedAmount.toFixed(
                        2
                      )}, Available: $${s.available.toFixed(2)}`;
                    }
                  })
                  .join("\n\n");
    
                this.confirMationMessage(
                  "Funding Limit Exceeded",
                  message,
                  "error"
                );
                this.isShowSpinner = false;
                return;
              }
           
            } catch (error) {
              console.error("🔥 Apex call failed or validation error:", error);
              this.isShowSpinner = false;
              return; // Important: return here to stop execution
            }
        }
      const staffIds = staffRows
        .filter(staff => staff.staffId !== null && staff.staffId !== undefined)
        .map(staff => staff.staffId);

     
         const result = await validateStaffAvailabilityWithReasons({
               staffIds: staffIds,
               inputDates: recurrenceDates,
               startTimeStr: this.addShiftData.AddShiftStartTimeAMPM,
               endTimeStr: this.addShiftData.AddShiftEndTimeAMPM,
               isAvailability: 'Yes',
               isEditMode: this.isEditShiftScreenFlag,
               currentShiftId: this.ShiftwithStafftoApexId,
               currentAvailabilityId:null,
                shiftFacilityId:this.addShiftData.AddShiftFacilityValue,
               shiftRole :this.addShiftData.AddShiftRole,
               shiftType:this.addShiftData.AddShiftType,
            otherGroupShiftShiftIds:this.otherGroupShiftShiftIds
           });
           console.log('validateStaffAvailability  result==> '+JSON.stringify(result));
           const isOverlapping=  this.handleNonRecurringValidation(result);
                 if (!isOverlapping) {
                 this.isShowSpinner = false;
                 return;
           }

            const shiftCompliance = await shiftComplianceValidations({
                       facilityId :this.addShiftData.AddShiftFacilityValue,
                       staffIds: staffIds,
                       inputDates: recurrenceDates,
                       startTimeStr: this.addShiftData.AddShiftStartTimeAMPM,
                       endTimeStr: this.addShiftData.AddShiftEndTimeAMPM,
                       isEditMode: this.isEditShiftScreenFlag,
                       currentShiftId: this.ShiftwithStafftoApexId,
                       otherGroupShiftShiftIds:this.otherGroupShiftShiftIds
                 
                   });
                   console.log('shiftCompliance  result==> '+JSON.stringify(shiftCompliance));
                  
                       const isValid = this.handleShiftComplianceWarnings(shiftCompliance);
           
                     if (!isValid) {
                           this.isShowSpinner = false;
                         return;
                     }

            const Unavailresult = await  checkShiftWithinAvailability({
                       staffIds: staffIds,
                       inputDates: recurrenceDates,
                       startTimeStr: this.addShiftData.AddShiftStartTimeAMPM,
                       endTimeStr: this.addShiftData.AddShiftEndTimeAMPM,
                      shiftType:this.addShiftData.AddShiftType,
                      facilityMode:this.shiftPenaltyMode
                   });
                   console.log('result  in availability '+JSON.stringify(Unavailresult));
                  if (Unavailresult && Object.keys(Unavailresult).length > 0) {

                    // ✅ FIXED
                    this.unavailableStaffNames = Object.values(Unavailresult.unavailableStaff);

                    console.log('Unavailable staff:', JSON.stringify(this.unavailableStaffNames));
                    this.unavailableMarkedStaff = Object.values(Unavailresult.unavailableMarkedStaff || {});

                    this.rejectedStaffNames = Unavailresult.rejectedStaffNames;
                    console.log('rejectedStaffNames staff:', JSON.stringify(this.rejectedStaffNames));
                    this.fatigueStaffNames =Unavailresult.fatigueStaffNames || [];
                    this.schadsSleepoverWarningStaff =Unavailresult.schadsSleepoverWarningStaff || [];


                    this.isShowSpinner = false;
                     this.unavailableTemplate = this.unavailableStaffNames.length > 0 || this.rejectedStaffNames.length > 0 || this.fatigueStaffNames.length > 0 || this.schadsSleepoverWarningStaff.length > 0 ||
                     this.unavailableMarkedStaff.length > 0;
                      if (this.unavailableTemplate) {
                        return;
                    }
                }
             if (this.deletedChecklist.length > 0) {
                let AddShiftCheckListId = [];
                this.deletedChecklist.forEach((row) => {
                  AddShiftCheckListId.push(row.checkListId);
                });

                deleteCheckList({ checkListId: AddShiftCheckListId }).then((result) => {
                  console.log("checklist delete result " + result);
                });
              }
               if (this.deletedServiceIds.length > 0) {
                  deleteShiftServices({
                        serviceIds: this.deletedServiceIds
                    });

                    this.deletedServiceIds = [];
              }
                if (this.groupShiftDeletedID.length > 0) {
                         deleteShifts({
                          shiftWithStaffIds: this.groupShiftDeletedID
                         });
                      }
                      console.log('this.groupShiftDeletedID==>'+ JSON.stringify(this.groupShiftDeletedID));

           
            createShift({
              jsonPayload: JSON.stringify(payload),
              recurrenceDates: recurrenceDates,
                staffDateConflictsJson:JSON.stringify(this.staffDateConflicts)
            })
              .then((result) => {
                 if(this.recuringShiftsToDelete?.length){
                      this.updateChecklistInRecurring();
                  }
                      this.postSuccessOperation(result);
              })
              .catch((error) => {
                console.error("❌ Error:", error);
                this.isShowSpinner = false;
              });
     }
    handleCloseUnavailabletemplate(){
        this.unavailableTemplate=false;
        this.unavailableStaffNames=[];
           this.unavailableMarkedStaff=[];
        this.rejectedStaffNames=[];
        this.fatigueStaffNames=[];
        this.schadsSleepoverWarningStaff = [];
        this.showComplianceWarningModal=false;
        this.staffDateWarnings=[];

    }
   
    
      handleNonRecurringValidation(validationResult) {
       this.staffDateConflicts = [];
       
       for (const [staffId, dateReasons] of Object.entries(validationResult)) {
           if (Object.keys(dateReasons).length > 0) {
               const staffRecord = this.staffOptions.find(staff => staff.value === staffId);
               const staffName = staffRecord ? staffRecord.label : 'Unknown Staff';
               
               const conflictDates = [];
               for (const [dateString, reason] of Object.entries(dateReasons)) {
                   conflictDates.push({
                       dateString: this.formatDateForApex(dateString), // Format for backend
                       displayDate: this.formatDisplayDate(dateString), // Format for UI
                       reason: reason
                   });
               }
               
               this.staffDateConflicts.push({
                   staffId: staffId,
                   staffName: staffName,
                   conflictDates: conflictDates
               });
           }
       }
       
       if (this.staffDateConflicts.length > 0) {
           this.showErrorModal = true;
           return false;
       }
       return true;
   }
   
     formatDateForApex(dateString) {
         // Convert to YYYY-MM-DD format for backend
           const date = new Date(dateString);
           return date.toISOString().split('T')[0];
         }
   
   formatDisplayDate(dateString) {
           const date = new Date(dateString);
           return date.toLocaleDateString('en-US', { 
           weekday: 'short', 
           month: 'short', 
           day: 'numeric' 
           });
        }

    async hanleProceedWithShiftCompliance(){
            this.showComplianceWarningModal=false;
            this.staffDateWarnings=[];
             
                const staffIds = this.finalEndStaffRows.filter(staff => staff.staffId !== null && staff.staffId !== undefined).map(staff => staff.staffId);
                const Unavailresult = await  checkShiftWithinAvailability({
                    staffIds: staffIds,
                    inputDates: this.finalEndRecurrenceDates,
                    startTimeStr: this.addShiftData.AddShiftStartTimeAMPM,
                    endTimeStr: this.addShiftData.AddShiftEndTimeAMPM,
                    shiftType:this.addShiftData.AddShiftType,
                    facilityMode:this.shiftPenaltyMode
                });
                console.log('result  in availability '+JSON.stringify(Unavailresult));
                 if (Unavailresult && Object.keys(Unavailresult).length > 0) {

                    // ✅ FIXED
                    this.unavailableStaffNames = Object.values(Unavailresult.unavailableStaff);
                      this.unavailableMarkedStaff = Object.values(Unavailresult.unavailableMarkedStaff || {});

                    console.log('Unavailable staff:', JSON.stringify(this.unavailableStaffNames));

                    this.rejectedStaffNames = Unavailresult.rejectedStaffNames;
                    console.log('rejectedStaffNames staff:', JSON.stringify(this.rejectedStaffNames));
                    this.fatigueStaffNames =Unavailresult.fatigueStaffNames || [];
                    this.schadsSleepoverWarningStaff =Unavailresult.schadsSleepoverWarningStaff || [];


                    this.isShowSpinner = false;
                     this.unavailableTemplate = this.unavailableStaffNames.length > 0 || this.rejectedStaffNames.length > 0 || this.fatigueStaffNames.length > 0 || this.schadsSleepoverWarningStaff.length > 0 ||
                     this.unavailableMarkedStaff.length > 0;
                     if (this.unavailableTemplate) {
                        return;
                    }
                }
                
                 
             if (this.deletedChecklist.length > 0) {
                  let AddShiftCheckListId = [];
                  this.deletedChecklist.forEach((row) => {
                    AddShiftCheckListId.push(row.checkListId);
                  });
        
                  deleteCheckList({ checkListId: AddShiftCheckListId }).then((result) => {
                    console.log("checklist delete result " + result);
                  });
                }
                 if (this.deletedServiceIds.length > 0) {
                  deleteShiftServices({
                        serviceIds: this.deletedServiceIds
                    });

                    this.deletedServiceIds = [];
              }
                if (this.groupShiftDeletedID.length > 0) {
                         deleteShifts({
                          shiftWithStaffIds: this.groupShiftDeletedID
                         });
                      }
                      console.log('this.groupShiftDeletedID==>'+ JSON.stringify(this.groupShiftDeletedID));
                const payload = {
                  addShiftData: this.finalAddShiftData,
                  staffRows:this.finalEndStaffRows ,
                  isSplitShift: this.splitShift,
                  isGroupShift: this.groupShift,
                  isCustomShift: this.customShift,
                  isRecurringShift: this.AddShiftRecurringCheckboxValue,
                  includeParticipants: this.AddShiftIncludePartcipants,
                  isEdit: this.isEditShiftScreenFlag,
                  LongShiftTimeSlots: JSON.stringify(this.LongShiftTimeSlots),
                  selectedShiftMode:this.selectedShiftMode,
                  isBrokenShift:this.brokenShift,
                  brokenExtended:JSON.stringify(this.extendedBrokenMeta),
                  shiftGeoLocation:this.addShiftData.shiftGeoLocation,
                  isBreakEdited:this.isBreakEdited,
                  addressNotApplicable:this.addShiftData.addressNotApplicable,
                  isOnDemandShift :this.isOnDemandShift,
                  isOnDemandShiftAssigned :this.isOnDemandShiftAssigned,
                    shiftNotified :this.addShiftData.AddShiftnotification,
              };
    
                createShift({
                  jsonPayload: JSON.stringify(payload),
                  recurrenceDates: recurrenceDates,
                  staffDateConflictsJson:JSON.stringify(this.staffDateConflicts)
                })
                  .then((result) => {
                     if(this.recuringShiftsToDelete?.length){
                        this.updateChecklistInRecurring();
                    }
                        this.postSuccessOperation(result);
                  })
                  .catch((error) => {
                    console.error("❌ Error:", JSON.stringify(error));
                    this.isShowSpinner = false;
                  }); 
            
            }

            handleFinalRosterCreation(){
                    if (this.deletedChecklist.length > 0) {
                  let AddShiftCheckListId = [];
                  this.deletedChecklist.forEach((row) => {
                    AddShiftCheckListId.push(row.checkListId);
                  });
            
                  deleteCheckList({ checkListId: AddShiftCheckListId }).then((result) => {
                    console.log("checklist delete result " + result);
                  });
                }

                 if (this.deletedServiceIds.length > 0) {
                deleteShiftServices({
                      serviceIds: this.deletedServiceIds
                  });

                  this.deletedServiceIds = [];
              }
                this.unavailableTemplate=false;
             
                  const payload = {
                      addShiftData: this.finalAddShiftData,
                      staffRows:this.finalEndStaffRows ,
                      isSplitShift: this.splitShift,
                      isGroupShift: this.groupShift,
                      isCustomShift: this.customShift,
                      isRecurringShift: this.AddShiftRecurringCheckboxValue,
                      includeParticipants: this.AddShiftIncludePartcipants,
                      isEdit: this.isEditShiftScreenFlag,
                      LongShiftTimeSlots: JSON.stringify(this.LongShiftTimeSlots),
                      selectedShiftMode:this.selectedShiftMode,
                      isBrokenShift:this.brokenShift,
                      brokenExtended:JSON.stringify(this.extendedBrokenMeta),
                      shiftGeoLocation:this.addShiftData.shiftGeoLocation,
                      isBreakEdited:this.isBreakEdited,
                      addressNotApplicable:this.addShiftData.addressNotApplicable,
                      isOnDemandShift :this.isOnDemandShift,
                      isOnDemandShiftAssigned :this.isOnDemandShiftAssigned,
                        shiftNotified :this.addShiftData.AddShiftnotification,
                  };
                 console.log("🚀 Sending Payload:", JSON.stringify(payload, null, 2));
                   console.log("🚀 this.staffDateConflicts:", JSON.stringify(this.staffDateConflicts)); 
                 this.isShowSpinner = true;
                 this.showErrorModal = false;

              if (this.groupShiftDeletedID.length > 0) {
                      deleteShifts({
                        shiftWithStaffIds: this.groupShiftDeletedID
                      });
                    }
                 console.log('this.groupShiftDeletedID==>'+ JSON.stringify(this.groupShiftDeletedID));
               createShift({
                  jsonPayload: JSON.stringify(payload),
                  recurrenceDates: this.finalEndRecurrenceDates,
                   staffDateConflictsJson:JSON.stringify(this.staffDateConflicts)
                })
                  .then((result) => {
                      this.postSuccessOperation(result);
                       if(this.recuringShiftsToDelete?.length){
                          this.updateChecklistInRecurring();
                      }
                      this.closeErrorModal();
                  })
                  .catch((error) => {
                    console.error("❌ Error:", JSON.stringify(error));
                    this.isShowSpinner = false;
                  });
                }
    async hanleRecurShiftsCreation(){
        this.unavailableTemplate=false;
        this.showErrorModal=false;
         const staffIds = this.finalEndStaffRows.filter(staff => staff.staffId !== null && staff.staffId !== undefined).map(staff => staff.staffId);
          this.isShowSpinner = true;
        const shiftCompliance = await shiftComplianceValidations({
                       facilityId :this.addShiftData.AddShiftFacilityValue,
                       staffIds: staffIds,
                       inputDates: this.finalEndRecurrenceDates,
                       startTimeStr: this.addShiftData.AddShiftStartTimeAMPM,
                       endTimeStr: this.addShiftData.AddShiftEndTimeAMPM,
                       isEditMode: this.isEditShiftScreenFlag,
                       currentShiftId: this.ShiftwithStafftoApexId,
                      shiftRole :this.addShiftData.AddShiftRole,
                      otherGroupShiftShiftIds:this.otherGroupShiftShiftIds
                 
                   });
                   console.log('shiftCompliance  result==> '+JSON.stringify(shiftCompliance));
                  
                       const isValid = this.handleShiftComplianceWarnings(shiftCompliance);
           
                     if (!isValid) {
                           this.isShowSpinner = false;
                         return;
                     }

            const Unavailresult = await  checkShiftWithinAvailability({
                       staffIds: staffIds,
                       inputDates: this.finalEndRecurrenceDates,
                       startTimeStr: this.addShiftData.AddShiftStartTimeAMPM,
                       endTimeStr: this.addShiftData.AddShiftEndTimeAMPM,
                      shiftType:this.addShiftData.AddShiftType,
                      facilityMode:this.shiftPenaltyMode
                   });
                   console.log('result  in availability '+JSON.stringify(Unavailresult));
                     if (Unavailresult && Object.keys(Unavailresult).length > 0) {

                    // ✅ FIXED
                    this.unavailableStaffNames = Object.values(Unavailresult.unavailableStaff);
                     this.unavailableMarkedStaff = Object.values(Unavailresult.unavailableMarkedStaff || {});

                    console.log('Unavailable staff:', JSON.stringify(this.unavailableStaffNames));

                    this.rejectedStaffNames = Unavailresult.rejectedStaffNames;
                    console.log('rejectedStaffNames staff:', JSON.stringify(this.rejectedStaffNames));

                    this.fatigueStaffNames =Unavailresult.fatigueStaffNames || [];
                    this.schadsSleepoverWarningStaff =Unavailresult.schadsSleepoverWarningStaff || [];


                    this.isShowSpinner = false;
                     this.unavailableTemplate = this.unavailableStaffNames.length > 0 || this.rejectedStaffNames.length > 0 || this.fatigueStaffNames.length > 0 || this.schadsSleepoverWarningStaff.length > 0 ||
                     this.unavailableMarkedStaff.length > 0;
                    if (this.unavailableTemplate) {
                        return;
                    }
                }
         
        
         const payload = {
             addShiftData: this.finalAddShiftData,
             staffRows:this.finalEndStaffRows ,
             isSplitShift: this.splitShift,
             isGroupShift: this.groupShift,
             isCustomShift: this.customShift,
             isRecurringShift: this.AddShiftRecurringCheckboxValue,
             includeParticipants: this.AddShiftIncludePartcipants,
             isEdit: this.isEditShiftScreenFlag,
             LongShiftTimeSlots: JSON.stringify(this.LongShiftTimeSlots),
              selectedShiftMode:this.selectedShiftMode,
             isBrokenShift:this.brokenShift,
             brokenExtended:JSON.stringify(this.extendedBrokenMeta),
             shiftGeoLocation:this.addShiftData.shiftGeoLocation,
            isBreakEdited:this.isBreakEdited,
            addressNotApplicable:this.addShiftData.addressNotApplicable,
            isOnDemandShift :this.isOnDemandShift,
            isOnDemandShiftAssigned :this.isOnDemandShiftAssigned,
              shiftNotified :this.addShiftData.AddShiftnotification,
         };
        console.log("🚀 Sending Payload:", JSON.stringify(payload, null, 2));
          console.log("🚀 this.staffDateConflicts:", JSON.stringify(this.staffDateConflicts)); 
        this.isShowSpinner = true;
        this.showErrorModal = false;

          if (this.deletedChecklist.length > 0) {
                  let AddShiftCheckListId = [];
                  this.deletedChecklist.forEach((row) => {
                    AddShiftCheckListId.push(row.checkListId);
                  });
            
                  deleteCheckList({ checkListId: AddShiftCheckListId }).then((result) => {
                    console.log("checklist delete result " + result);
                  });
                }

                 if (this.deletedServiceIds.length > 0) {
                  deleteShiftServices({
                        serviceIds: this.deletedServiceIds
                    });

                    this.deletedServiceIds = [];
              }

            if (this.groupShiftDeletedID.length > 0) {
                      deleteShifts({
                      shiftWithStaffIds: this.groupShiftDeletedID
                      });
                  }
                  console.log('this.groupShiftDeletedID==>'+ JSON.stringify(this.groupShiftDeletedID));
          createShift({
            jsonPayload: JSON.stringify(payload),
            recurrenceDates: this.finalEndRecurrenceDates,
              staffDateConflictsJson:JSON.stringify(this.staffDateConflicts)
          })
            .then((result) => {
                    if(this.recuringShiftsToDelete?.length){
                      this.updateChecklistInRecurring();
                  }
                this.postSuccessOperation(result);
                this.closeErrorModal();
            })
            .catch((error) => {
              console.error("❌ Error:", JSON.stringify(error));
              this.isShowSpinner = false;
            });
   }
   
   closeErrorModal() {
           // Close the modal
      this.showErrorModal = false;
      // Clear the errors
      this.staffDateConflicts = [];
      this.unavailableTemplate=false;
      this.unavailableStaffNames=[];
      this.unavailableMarkedStaff=[];
      this.rejectedStaffNames=[];
      this.fatigueStaffNames=[];
      this.schadsSleepoverWarningStaff = [];
       }

 handleShiftComplianceWarnings(validationResult) {
    this.staffDateWarnings = [];

    // Iterate staff-wise
    for (const [staffId, dateMap] of Object.entries(validationResult)) {

        if (!dateMap || Object.keys(dateMap).length === 0) {
            continue;
        }

        const staffRecord =
            this.staffOptions.find(s => s.value === staffId);

        const staffName = staffRecord
            ? staffRecord.label
            : 'Unknown Staff';

        const conflictDates = [];

        // -----------------------------
        // SORT DATES CHRONOLOGICALLY
        // -----------------------------
        const sortedDates = Object.keys(dateMap)
            .sort((a, b) => new Date(a) - new Date(b));

        // -----------------------------
        // EXPAND REASONS PER DATE
        // -----------------------------
        for (const dateString of sortedDates) {

            const reasons = dateMap[dateString];

            if (!reasons || reasons.length === 0) {
                continue;
            }

            for (const reason of reasons) {

                conflictDates.push({
                    key: staffId + '_' + dateString + '_' + reason,
                    rawDate: dateString,
                    displayDate: this.formatDisplayDate(dateString),
                    reason: reason
                });
            }
        }

        // -----------------------------
        // PUSH STAFF BLOCK
        // -----------------------------
        if (conflictDates.length > 0) {
            this.staffDateWarnings.push({
                staffId: staffId,
                staffName: staffName,
                conflictDates: conflictDates
            });
        }
    }

    // -----------------------------
    // SHOW MODAL IF WARNINGS EXIST
    // -----------------------------
    if (this.staffDateWarnings.length > 0) {
        this.showComplianceWarningModal = true;
        return false;
    }

    return true;
}


  postSuccessOperation(result){
          let parts = result.split("shifts ==>"); 
        let message = parts[0].trim();
        let shiftsJson = parts[1] ? JSON.parse(parts[1]) : [];

        console.log("✅ Message:", message);
        console.log("✅ First shift:", shiftsJson[0]);

          console.log('AddShiftAndServices Length =>', this.AddShiftAndServices ? this.AddShiftAndServices.length : 0);
            // Log each staff id
            (this.AddShiftAndServices || []).forEach((row, index) => {console.log(`Row ${index} Staff Id =>`, row.staff);});

            // Create staffIds array
            const staffIds = (this.AddShiftAndServices || []).map(row => row.staff).filter(Boolean);
    if (this.bulkEditShiftOptions.length==0) {
        this.openParticipantshiftView = false;
         this.clearCreateShiftState();
        this.participantDataflag = true;
        this.isShowSpinner = false;
        this.AddShiftAndServices = [];
    }

     else{
            // =========================================
    // SHIFT IDS FROM BULK OPTIONS
    // =========================================
    
                const shiftIds =
    
                    (this.bulkEditShiftOptions || [])
    
                        .map(x => x.value)
    
                        .filter(Boolean);
    
                console.log(
                    'Reload shiftIds =>',
                    JSON.stringify(shiftIds)
                );
    
                // =========================================
                // VALIDATION
                // =========================================
    
                if (!shiftIds.length) {
    
                    this.confirMationMessage(
                        'Error',
                        'No shifts available.',
                        'error'
                    );
    
                    this.isShowSpinner = false;
    
                    return;
                }
    
                // =========================================
                // RELOAD PREVIEW
                // =========================================
    
                getRosterCopyPreview({
    
                    shiftIds
    
                }).then(result => {
    
                    result.forEach(shift => {
    
                        shift.isSelected = true;
                    });
    
                    console.log(
                        'Reloaded Preview =>',
                        JSON.stringify(result)
                    );
    
                    this.copyRosterData = result;
    
                    // 🔥 REBUILD OPTIONS AGAIN
                    this.bulkEditShiftOptions =
    
                        result.map(shift => {
    
                            return {
    
                                label:
                                    `${shift.shiftName} - ${shift.staffName}`,
    
                                value:
                                    shift.shiftId
                            };
                        });
    
                }).catch(error => {
    
                    console.error(
                        'Reload Preview Error =>',
                        error
                    );
                });
         }

         if (!this.isEditShiftScreenFlag && this.addShiftData.AddShiftnotification == true && shiftsJson[0] !=undefined  && this.selectedShiftMode=='Active') {
            const shift = shiftsJson[0];
              let rejectedStaffEmail = "";
              let typeOfShift = "";
              if (
                ( this.AddShiftRecurringCheckboxValue ==true )
              ) {
                typeOfShift = "Recurring";
              } else {
                typeOfShift = "createShift";
              }

            if (this.groupShift === true) {
              this.sendShiftEmailCommon(shift, '', true, false);
                generateAndSendNotification({
                              role: shift.Role__c,
                              strdate: this.addShiftData.AddShiftStartDate,
                              staffId: '',
                              isRjectedAllocation: false,
                              rejectedStaffEmail: rejectedStaffEmail,
                              facilityValue:shift.Facility__c,
                              typeofshift: typeOfShift,
                              ShiftId:shift.Id,
                              groupShift:true,
                            endDate: this.addShiftData.AddShiftEndDate,
                            shiftType:this.addShiftData.AddShiftType,
                            startTime:this.addShiftData.AddShiftStartTime,
                            endTime: this.addShiftData.AddShiftEndTime,
                            address:this.formattedAddress,
                            latitude:this.address.latitude,
                            longitude:this.address.longitude
                              
                 }).then((response) => {});
            }  else {
           
                      // Debug AddShiftAndServices
        

            console.log('StaffIds Length =>', staffIds.length);
            console.log('StaffIds Array =>', JSON.stringify(staffIds));
              const firstStaffId =  staffIds[0] ;

              this.sendShiftEmailCommon(
                shift,
                firstStaffId,
                false,
                false
              );
               generateAndSendNotification({
                              role:  shift.Role__c,
                              strdate: this.addShiftData.AddShiftStartDate,
                              staffId:firstStaffId,
                              isRjectedAllocation: false,
                              rejectedStaffEmail: rejectedStaffEmail,
                              facilityValue:
                                shift.Facility__c,
                              typeofshift: typeOfShift,
                                ShiftId:'',
                              groupShift:false,
                            endDate: this.addShiftData.AddShiftEndDate,
                            shiftType:this.addShiftData.AddShiftType,
                            startTime:this.addShiftData.AddShiftStartTime,
                            endTime: this.addShiftData.AddShiftEndTime,
                            address:this.formattedAddress,
                            latitude:this.address.latitude,
                            longitude:this.address.longitude
                              
                 }).then((response) => {});
            }
         }

        this.handleRefresh();
        if (this.bulkEditShiftOptions.length==0) {
           this.dispatchEvent(new CustomEvent("backparticipantview"));
        }
       
        // Group Shift
        if (this.groupShift) {
          const message = this.isEditShiftScreenFlag
            ? "Group shifts have been updated successfully."
            : "Group shifts have been successfully added.";
          this.confirMationMessage("Success", message, "success");
        }

        // General Shift
        if (!this.groupShift && !this.splitShift) {
          const title = this.isEditShiftScreenFlag
            ? "Shift Updated"
            : "Shift Created";
          const message = this.isEditShiftScreenFlag
            ? "Shift has been updated successfully."
            : "Shift has been created successfully.";
          this.confirMationMessage(title, message, "success");
        }
  }

   sendShiftEmailCommon(shift, staffId = '', groupShift = false, splitShift = false) {
    const emailPayload = {
      shiftId: shift.Id,
      roleId: shift.Role__c,
      facilityId: shift.Facility__c,
      staffId: staffId,
      isrecur: this.AddShiftRecurringCheckboxValue,
      Sdate: this.addShiftData.AddShiftStartDate,
      Edate: this.recurEndDate,
      typeOfRecur: this.RecurValue,
      recurEvery: this.recurEveryValue,
      weeklyDays: this.selectedDays,
      monthlyDay: this.monthOfDay,
      groupShift: groupShift,
      splitShift: splitShift,
      isAddshiftView:false, 
    };
  
    sendShiftEmails(emailPayload).then((response) => {
      // Optional: handle response
    });
  }

  // ✅ Group staff + services before sending to Apex
  // ✅ Group staff + services before sending to Apex
  prepareStaffRows() {
    console.log("splitShift value:", this.splitShift);
    console.log("groupShift value:", this.groupShift);

    let staffRows;

    if (this.splitShift) {
      console.log("Processing SPLIT shift case");
      // 🔥 Split shifts → return rows as-is (no grouping by staff)
      staffRows = this.AddShiftAndServices.map((row) => {
        console.log("Processing split shift row for staff:", row.staff);
        return {
          staffId: row.staff,
          staffLabel: row.stafflabel,
          role: row.role,
          shifttype: row.shifttype,
          shiftnotes: this.finalAddShiftData.shiftDetails.AddShiftNotes,
          shiftnames: this.finalAddShiftData.shiftDetails.AddShiftTypeName,
          starttime: row.starttime,
          starttimeAmPm: row.starttimeAmPm,
          endtime: row.endtime,
          endtimeAmPm: row.endtimeAmPm,
          startdate: row.startdate,
          enddate: row.enddate,
          address:
                 row.address &&
                      Object.values(row.address).some(v => v && v.toString().trim() !== "")
                  ? row.address : this.address,
          shiftWithStaffId: row.shiftWithStaffId,
          refId: row.refId,
          addressSource: row.addressSource,

          participantId: row.participant,
          participantLabel: row.participantlabel,
          hourlyRate: row.hourlyrate,
           shiftFacility:this.addShiftData.AddShiftFacilityValue,
            reasonForEdit:this.timingEditReason,
          services: [
            {
              participantName: row.participantlabel,
              participantId: row.participant,
              serviceId: row.serviceId,
              serviceType: row.servicetype,
              serviceItem: row.serviceitem,
              serviceTypeName: row.servicetypelabel,
              serviceItemName: row.serviceitemlabel,
              unitPrice: row.unitprice,
              billableHours: row.billablehours,
              amount: row.amount,
              eachUnitService:row.eachUnitService,
              hourlyRate: row.hourlyrate,
               selectedForms:
              row.selectedForms && row.selectedForms.length ? row.selectedForms.join(',') : ''
            }
          ],
          checkList: this.ChekListrows.map((item) => ({
            description: item.description,
            mandatory: item.mandatory,
            checkListId: item.checkListId,
            isCreatedFromStatic: item.isCreatedFromStatic,
            shiftWithStaffRefId: this.generateShiftStaffRefId(
              row.staff,
              row.startdate
            )
          }))
        };
      });
    } else {
      console.log("Processing GROUPED shift case");
      console.log("this.ChekListrows==> " + JSON.stringify(this.ChekListrows));

      const reducedResult = this.AddShiftAndServices.reduce((acc, row) => {
        console.log("Processing row with staff:", row.staff);
        const key = row.staff;

        if (!acc[key]) {
          console.log("Creating new staff entry for:", key);
          acc[key] = {
            staffId: row.staff,
            staffLabel: row.stafflabel,
            role: this.finalAddShiftData.shiftDetails.AddShiftRole,
            shifttype: this.finalAddShiftData.shiftDetails.AddShiftType,
            starttime: this.finalAddShiftData.shiftDetails.AddShiftStartTime,
            starttimeAmPm:
              this.finalAddShiftData.shiftDetails.AddShiftStartTimeAMPM,
            endtime: this.finalAddShiftData.shiftDetails.AddShiftEndTime,
            endtimeAmPm:
              this.finalAddShiftData.shiftDetails.AddShiftEndTimeAMPM,
            startdate: this.finalAddShiftData.shiftDetails.AddShiftStartDate,
            enddate: this.finalAddShiftData.shiftDetails.AddShiftEndDate,
            shiftnotes: this.finalAddShiftData.shiftDetails.AddShiftNotes,
              sil:this.finalAddShiftData.shiftDetails.sil,
             staffPaidBreak: row.staffPaidBreak,
             enableTimeRounding: this.enableTimeRounding,
            shiftnames: this.finalAddShiftData.shiftDetails.AddShiftTypeName,
            unassignedStatus: row.unassignedStatus,
            unassignedRefId: row.unassignedRefId,
            unAssignedServiceCreation :row.unAssignedServiceCreation,
            recurring :row.recurring==false?this.AddShiftRecurringCheckboxValue :row.recurring, 
            splitShifts:row.splitShifts,
            brokenShifts :row.brokenShifts,
            shiftFacility:this.addShiftData.AddShiftFacilityValue,
            reasonForEdit:this.timingEditReason,
             doubleRate: row.doubleRate,   
            extraHours: row.extraHours,
            brokenExtendedWages: row.brokenExtendedWages,
            brokenShiftAllowance:row.brokenShiftAllowance,
           isMinimumEngagementApplied:row.isMinimumEngagementApplied,
            address:
                 row.address &&
                      Object.values(row.address).some(v => v && v.toString().trim() !== "")
                  ? row.address : this.address,
            shiftWithStaffId: row.shiftWithStaffId,
            duration:  this.finalAddShiftData.shiftDetails.AddShiftType == "Custom"? this.finalAddShiftData.shiftDetails.AddShiftDuration:  row.billablehours,
          breakTime: this.addShiftData.AddShiftBreak,
            hourlyRate:
              this.finalAddShiftData.shiftDetails.AddShiftType == "Custom"
                ? 0
                : row.hourlyrate,
            refId: row.refId,
            addressSource: row.addressSource,
            participants: [],
            services: [],

            checkList: this.ChekListrows.map((item) => ({
              description: item.description,
              mandatory: item.mandatory,
              checkListId: item.checkListId,
              isCreatedFromStatic: item.isCreatedFromStatic,
              shiftWithStaffRefId: this.generateShiftStaffRefId(
                row.staff,
                this.finalAddShiftData.shiftDetails.AddShiftStartDate
              )
            }))
          };
        } else {
          console.log("Staff already exists in accumulator:", key);
        }

        console.log("Adding service for staff:", key);
        acc[key].services.push({
          participantName: row.participantlabel,
          participantId: row.participant,
          serviceType: row.servicetype,
          serviceId: row.serviceId,
          serviceTypeName: row.servicetypelabel,
          serviceItem: row.serviceitem,
          serviceItemName: row.serviceitemlabel,
          unitPrice: row.unitprice,
          billableHours: row.billablehours,
            eachUnitService:row.eachUnitService,
          amount: row.amount,
          hourlyRate: row.hourlyrate,
          customshiftRefId:
            this.finalAddShiftData.shiftDetails.AddShiftType == "Custom"
              ? row.id
              : "",
          starttime:
            this.finalAddShiftData.shiftDetails.AddShiftType == "Custom"
              ? row.starttime
              : null,
          endtime:
            this.finalAddShiftData.shiftDetails.AddShiftType == "Custom"
              ? row.endtime
              : null,
        selectedForms:
              row.selectedForms && row.selectedForms.length ? row.selectedForms.join(',') : ''
        });

        return acc;
      }, {});

      // console.log("Reduced result:", JSON.stringify(reducedResult));
      staffRows = Object.values(reducedResult);
      // console.log("Staff rows after Object.values:", JSON.stringify(staffRows));
    }

    console.log("✅ Final Staff Rows Payload:", JSON.stringify(staffRows));
    return staffRows;
  }

  // Add this method if it doesn't exist
  generateShiftStaffRefId(staffId, startDate) {
    const baseRefId = new Date().getTime().toString();
    return staffId + "_" + startDate + "_" + baseRefId;
  }

  dispalyAmPMFormat() {
  console.log("dispalyAmPMFormat() called");
  console.log("Shift Data:", this.addShiftData);

  if (this.addShiftData.AddShiftStartTimeAMPM) {
  //  console.log("Parsing Start Time:", this.addShiftData.AddShiftStartTimeAMPM);

    let [time, period] = this.addShiftData.AddShiftStartTimeAMPM.split(" ");
  //  console.log("Start Time split -> time:", time, "period:", period);

    let [startHour, startMinute] = time.split(":");
 //   console.log("Start Time further split -> hour:", startHour, "minute:", startMinute);

    this.startTimeSelectedHour = startHour;
    this.startTimeSelectedMinute = startMinute;
    this.startTimeAMPM = period == "AM" ? "AM" : "PM";

    
  }

  if (this.addShiftData.AddShiftEndTimeAMPM) {
   // console.log("Parsing End Time:", this.addShiftData.AddShiftEndTimeAMPM);

    let [time, period] = this.addShiftData.AddShiftEndTimeAMPM.split(" ");
  //  console.log("End Time split -> time:", time, "period:", period);

    let [endHour, endMinute] = time.split(":");
   // console.log("End Time further split -> hour:", endHour, "minute:", endMinute);

    this.endTimeSelectedHour = endHour;
    this.endTimeSelectedMinute = endMinute;
    this.endTimeAMPM = period == "AM" ? "AM" : "PM";

    /* console.log("Final End Time Values ->", {
      hour: this.endTimeSelectedHour,
      minute: this.endTimeSelectedMinute,
      ampm: this.endTimeAMPM
    }); */
  }
}


  getTdClass(dayShift) {
    return dayShift.isSizeZeroFlag
      ? "slds-text-align_center"
      : "slds-text-align_center styled-td";
  }
  handlePublishDateChange(event) {
    const field = event.target.name;
    const val = event.target.value;
    console.log(`ðŸ“… Date changed - ${field}: ${val}`);

    if (field === "start") {
      this.publishStartDate = val;
    } else if (field === "end") {
      this.publishEndDate = val;
    }

    this.evaluatePublishEnable();
  }

  handlePublishCheckboxChange(event) {
    this.isCheckboxChecked = event.target.checked;
    console.log("âœ… Checkbox checked:", this.isCheckboxChecked);
    this.evaluatePublishEnable();
  }

  evaluatePublishEnable() {
    console.log("ðŸ”Ž Evaluating Publish Button State...");
    console.log("âž¡ï¸ Start Date:", this.publishStartDate);
    console.log("âž¡ï¸ End Date:", this.publishEndDate);
    console.log("âž¡ï¸ Checkbox:", this.isCheckboxChecked);

    const isValidDates =
      this.publishStartDate &&
      this.publishEndDate &&
      new Date(this.publishEndDate) > new Date(this.publishStartDate);

    this.isPublishDisable = !(isValidDates && this.isCheckboxChecked);
    console.log("ðŸš¦ Submit button disabled:", this.isPublishDisable);
  }

  get getIconContainerClass() {
    return this.isExpandedView
      ? "icon-container icon-expanded"
      : "icon-container";
  }
  // get getIconItemClass() {
  //   return this.isExpandedView ? "icon-item expanded-font" : "icon-item";
  // }

/*   get getIconItemClass() {
    let classString = this.isExpandedView ? "icon-item expanded-font" : "icon-item";

    // ⭐ Check selectedViewType and append the font size class
    if (this.selectedViewType === 'fortnightly') {
        classString += " fortnightly-font-9";
    }

    return classString;
} */
 getBaseIconClass() {
    let classString = this.isExpandedView ? "icon-item expanded-font" : "icon-item";

    if (this.selectedViewType === 'fortnightly') {
        classString += " fortnightly-font-9";
    }
     // Print only
    if (this.isPrintMode && this.selectedViewType === 'fortnightly') {
        classString += " participant-print-font";
    }

    return classString;
} 

  get expandedShiftClass() {
    return this.isExpandedView
      ? "expanded-two-shift expanded-two-shift-expanded"
      : "expanded-two-shift";
  }

  expandedServiceId = null;

  handleParticipantServiceClick(event) {
    event.stopPropagation();
    event.preventDefault();

    const clickedServiceId = event.currentTarget.dataset.serviceid;
    const participantId = event.currentTarget.dataset.participantid;
    const clickedDay = event.currentTarget.dataset.day;

    console.log(
      "🔵 Service clicked → ID:",
      clickedServiceId,
      ", Participant ID:",
      participantId,
      ", Day:",
      clickedDay
    );

    // Deep clone for reactivity
    let clonedData = JSON.parse(JSON.stringify(this.participantData));

    clonedData.Participnat = clonedData.Participnat.map((participant) => {
      if (participant.participantId !== participantId) return participant;

      return {
        ...participant,
        servicesByDay: participant.servicesByDay.map((day) => {
          const isTargetDay = day.Shiftdate === clickedDay;

          const updatedServices = (day.services || []).map((service) => {
            const isHovered = isTargetDay && service.Id === clickedServiceId;
            return {
              ...service,
              isHovered,
              hideIfNotHovered: isTargetDay && !isHovered
            };
          });

          const hasHovered = updatedServices.some((s) => s.isHovered);

          if (isTargetDay) {
            console.log(
              `🟦 Target Day Found → ${clickedDay}, Hovered ID: ${clickedServiceId}`
            );
          }

          return {
            ...day,
            services: updatedServices,
            hasHovered: isTargetDay ? hasHovered : false
          };
        })
      };
    });

    this.participantData = clonedData;
    this.refreshParticipantDataUI();

    console.log(
      "✅ Participant data updated with isHovered + hasHovered flags"
    );
  }
  

  handleCollapseServiceCard(event) {
    event.stopPropagation();
    event.preventDefault();

    const serviceId = event.currentTarget.dataset.serviceid;
    const participantId = event.currentTarget.dataset.participantid;
    const shiftDate = event.currentTarget.dataset.day;

    console.log(
      "🔙 Collapse requested → Service ID:",
      serviceId,
      ", Participant ID:",
      participantId,
      ", Day:",
      shiftDate
    );

    // Deep clone for safety
    let clonedData = JSON.parse(JSON.stringify(this.participantData));

    clonedData.Participnat = clonedData.Participnat.map((participant) => {
      if (participant.participantId !== participantId) return participant;

      return {
        ...participant,
        servicesByDay: participant.servicesByDay.map((day) => {
          if (day.Shiftdate !== shiftDate) return day;

          return {
            ...day,
            hasHovered: false, // 👈 Reset this to show all cards
            services: (day.services || []).map((service) => ({
              ...service,
              isHovered: false,
              hideIfNotHovered: false
            }))
          };
        })
      };
    });

    this.participantData = clonedData;
    this.refreshParticipantDataUI();
  }
  async processShifts(facilityId) {
    try {
       const PRIORITY_ORDER = [
          'General',
          'Morning',
          'Afternoon',
          'Night',
          'Sleepover Shift'
      ];
       const data = await this.fetchShiftData(facilityId);

        // Sort shifts by required priority
        const sortedData = [...data].sort((a, b) => {
            const aType = (a.Shift_Type__c || '').toLowerCase();
            const bType = (b.Shift_Type__c || '').toLowerCase();

            const priority = PRIORITY_ORDER.map(t => t.toLowerCase());

            const aIndex = priority.indexOf(aType);
            const bIndex = priority.indexOf(bType);

            // Both are priority types
            if (aIndex !== -1 && bIndex !== -1) {
                return aIndex - bIndex;
            }

            // Only A is priority
            if (aIndex !== -1) return -1;

            // Only B is priority
            if (bIndex !== -1) return 1;

            // Neither is priority → keep backend order
            return 0;
        });

        // Map after sorting
        this.shiftNameOptions = sortedData.map(option => ({
            ...option,
            label: option.Name,
            value: option.Id,
            duration: option.Duration__c,
            enableTimeRounding:
                option.Facility__r?.Organisation__r?.Enable_Time_Rounding__c || false
        }));
      if (this.isEditShiftScreenFlag != true) {
             this.addShiftData.AddShiftTypeName= this.shiftNameOptions[0].value;
             this.getShiftTimingsByFacility(this.shiftNameOptions);
        }
     
      if (this.shiftNameOptions.length > 0) {
        this.otherThanNdis =
          this.shiftNameOptions[0].Facility__r.Type_of_Service__c != "NDIS";
      }
      if (this.isEditShiftScreenFlag == true) {
        console.log(
          " this.addShiftData.AddShiftTypeName ==> " +
            this.addShiftData.AddShiftTypeName
        );
        let shifNames = this.shiftNameOptions.filter(
          (rec) => rec.value === this.addShiftData.AddShiftTypeName
        );
          if (this.addShiftData.AddShiftType != "Custom") {
          this.addshiftMaxDuration = shifNames[0].duration;
          }else{
            this.addshiftMaxDuration=0;
          }
        console.log("shifNameOptions in edit  ==>" + JSON.stringify(shifNames));
        this.addshiftMaxDuration = shifNames[0].duration;

        let customShifts = shifNames[0].Custom_Shift_Timings__r || [];
        let shiftTypeDurationMap = {};

        customShifts.forEach((cs, index) => {
          if (cs.Shift_Type__c) {
            if (!shiftTypeDurationMap[cs.Shift_Type__c]) {
              shiftTypeDurationMap[cs.Shift_Type__c] = 0;
            }
            shiftTypeDurationMap[cs.Shift_Type__c] += cs.Duration__c
              ? cs.Duration__c
              : 0;
                this.addshiftMaxDuration += cs.Duration__c ? cs.Duration__c : 0;
          }
        });
        this.shiftTypeDurations = shiftTypeDurationMap;
        console.log(
          "shifNameOptions in edit  ==>" +
            JSON.stringify(this.shiftTypeDurations)
        );
      }

      /* console.log(
        "Fetched Shift TYPE Records: ",
        JSON.stringify(this.shiftNameOptions)
      ); */
      // Process the data here...
    } catch (err) {
      console.error("Error in processShifts: ", err);
    }
  }
  fetchShiftData(facilityId) {
    return getShiftsTypeByFacility({ facilityId })
      .then((result) => {
        return result;
      })
      .catch((error) => {
        console.error("Error fetching shifts: ", error);
        this.shiftNameOptions = [];
        throw error;
      });
  }
  get computedStaticChecklist() {
    return this.staticChecklistItems.map((item) => {
      return {
        ...item,
        // Check if any checklist row matches either by ID or by description
        checked: this.ChekListrows.some(
          (row) =>
            row.id === item.id ||
            (row.isCreatedFromStatic && row.description === item.label)
        )
      };
    });
  }
  handleStaticChecklistToggle(event) {
    const itemId = event.target.dataset.id;
    const itemLabel = event.target.dataset.label;
    const isChecked = event.target.checked;

    // Check if item exists by ID or by description (for static items)
    const rowToToggle = this.ChekListrows.find(
      (row) =>
        row.id === itemId ||
        (row.isCreatedFromStatic && row.description === itemLabel)
    );

    if (isChecked && !rowToToggle) {
      // Add new static row
      this.ChekListrows = [
        ...this.ChekListrows,
        {
          id: itemId, // Use the static ID
          index: this.ChekListrows.length + 1,
          description: itemLabel,
          mandatory: false,
          isCreatedFromStatic: true
        }
      ];
      this.updateIndexes();
    } else if (!isChecked && rowToToggle) {
      // ✅ If row has checkListId, add to deletedChecklist before removing
      if (rowToToggle.checkListId) {
        if (!this.deletedChecklist) {
          this.deletedChecklist = [];
        }
        this.deletedChecklist = [...this.deletedChecklist, rowToToggle];
        console.log(
          "Updated deletedChecklist:",
          JSON.stringify(this.deletedChecklist)
        );
      }

      // Remove the row
      this.ChekListrows = this.ChekListrows.filter(
        (row) =>
          !(
            row.id === itemId ||
            (row.isCreatedFromStatic && row.description === itemLabel)
          )
      );
      this.updateIndexes();
    }
     this.saveCreateShiftState();

    console.log("check list " + JSON.stringify(this.ChekListrows));
  }

  servicetypeoptions = [];
  customShiftTimings = [];

  handleDocumentClickDropdown(event) {
    
      const path = event.composedPath();
  
      // ✅ Ignore clicks inside Shift Mode radios
      const shiftModeContainers = this.template.querySelectorAll('.shift-mode-container');
      for (let container of shiftModeContainers) {
          if (path.includes(container)) {
            
              return;
          }
      }
    // Check if the click is inside any dropdown container
    const dropdownContainers = this.template.querySelectorAll(
      ".dropdown-container"
    );
    let clickedInside = false;

    dropdownContainers.forEach((container) => {
      if (container.contains(event.target)) {
        clickedInside = true;
      }
    });

    // Also check if clicked inside the service modal
    const serviceModal = this.template.querySelector(".slds-modal");
    if (serviceModal && serviceModal.contains(event.target)) {
      clickedInside = true;
    }

    if (!clickedInside) {
      console.log("🟦 Outside click: closing all table dropdowns==>");
      this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
        ...row,
        showstaffdropdown: false,
        showparticipantdropdown: false,
        showservicetypedropdown: false,
        showserviceitemdropdown: false,
        showcustomshiftdropdown: false,

        staffchevronclass: "",
        participantchevronclass: "",
        servicetypechevronclass: "",
        customshiftchevronclass: ""
      }));

      this.showserviceitemmodal = false;
    }
  }

  // Prevent event propagation for elements inside dropdowns

  get hasData() {
    return this.AddShiftAndServices && this.AddShiftAndServices.length > 0;
  }

  get showAddRowButton() {
    // ✅ Group shift → always allow add row
    if (this.groupShift) {
      return true;
    }

    // ✅ Custom or Split shift → limit to 4 rows
    if (this.addShiftData.AddShiftType === "Custom" || this.splitShift) {
      return this.AddShiftAndServices.length < 4;
    }

    return false;
  }

  initRow() {
    return {
      id: Date.now().toString() + Math.random(),
      staff: null,
      stafflabel: "Select Staff",
      staffsearch: "",
      participant: null,
      participantlabel: "Select Participant",
      participantsearch: "",
      servicetype: null,
      servicetypelabel: "Select Service Type",
      servicetypesearch: "",
      serviceitem: null,
      serviceitemlabel: "Select Service Item",
      unitprice: 0,
      billablehours: this.addShiftData.AddShiftDuration,
      amount: "0.00",
      hourlyrate: 0,
      showstaffdropdown: false,
      showparticipantdropdown: false,
      showservicetypedropdown: false,
      isservicetypedisabled: true,
      staffchevronclass: "",
      participantchevronclass: "",
      servicetypechevronclass: "",
      filteredstaff: [...this.staffOptions],
      filteredparticipants: [...this.participantoptions],
      filteredservicetypes: [...this.servicetypeoptions],
      allservicetypes: [...this.servicetypeoptions],
      recurring:false,
      starttime: null,
      starttimeAmPm: "",
      endtime: "",
      endtimeAmPm: "",
      startdate: null,
      enddate: null,
      role: "",
      shifttype: "",
      shiftnotes: null,
      shiftduartion: 0,
      isotherlocation: false,
      shifttypename: "",
      participantdddresscheckbox: false,
      address: {},
      refId: null,
      rateLabel: "",
       duration:0,
      breakTime:0,


      startTimeSelectedHour: null,
      startTimeSelectedMinute: null,
      startTimeSelectedAmPm: null,
      startTimeDisplayTime: "Select Time",

      endTimeSelectedHour: null,
      endTimeSelectedMinute: null,
      endTimeSelectedAmPm: null,

      endTimeDisplayTime: "Select Time",
      strtDisableTimeButton: false,
      endDisableTimeButton: false,
      rowOnchangeOccured: false,
      rowBillableHoursChanged:false,
      facilityIconClass: "material-icons add-icon",
      participantIconClass: "material-icons add-icon",
      newIconClass: "material-icons add-icon",
      customshiftsoptions: [...this.longShiftOptions],
      customshiftlabel: "",
      showcustomshiftdropdown: false,
      customshiftchevronclass: "",
      addressSource: "",
      staffPaidBreak:false,
      unAssignedServiceCreation:false,
       extraHours:0,
      doubleRate:0,
      brokenExtendedWages:0,
      isExtendedBroken:false,
      brokenShiftAllowance:0,
      brokenShifts:false,
      isMinimumEngagementApplied:false,
      selectedForms :[],
      formsSelected :false,
      formsIconClass : "material-icons add-icon",
      staffConflicts :[],
      warningCount:0,
      hasStaffConflicts:false,
       thresholdCrossed:false,
      hasThresholdWarning:false,
      approvedAmount:0,
      spentAmount:0,
      threshold:0,
       shiftFacility:"",
        eachUnitService:false
    };
  }
  /* */

  async handleShiftOptionChange(event) {
    const selected = event.currentTarget.dataset.name;
    const isChecked = event.target.checked;

    if (selected === "splitShift") {
      this.splitShift = isChecked;
      this.rowShiftTimingsEnable = true;
      this.rowShiftTypeEnable = false;
      if (isChecked) {
        this.facilityAddressDisable = true;
        this.isDisableParticipantCheckBox = true;
        this.newAddressDisable = true;
        this.groupShift = false;
      }
      if (!isChecked) this.rowShiftTimingsEnable = false;
      if (this.isEditShiftScreenFlag == true) {
        const addressType =
          this.facilityAddressCheckbox == true
            ? "Facility"
            : this.participantAddressCheckBox == true
              ? "Participant"
              : "New";

        this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
          if (i === 0) {
            return {
              ...row,
              addressType: addressType,
              /* endtime:null,
                     endTimeSelectedHour: 12,
                    endTimeSelectedMinute: "00",
                    endTimeSelectedAmPm: "AM",
                    endTimeDisplayTime:"Select Time" , */

              // Clear any existing address when changing type
              facilityIconClass:
                addressType === "Facility"
                  ? "material-icons add-icon selected-address-icon-facility"
                  : "material-icons add-icon",
              participantIconClass:
                addressType === "Participant"
                  ? "material-icons add-icon selected-address-icon-participant"
                  : "material-icons add-icon",
              newIconClass:
                addressType === "New"
                  ? "material-icons add-icon selected-address-icon-new"
                  : "material-icons add-icon"
            };
          }
          return row;
        });

        console.log(
          " add shift servies in split ==> " +
            JSON.stringify(this.AddShiftAndServices)
        );
        const isValid = await this.validateSplitShiftsSegments();
        if (!isValid) {
          return; // stop further processing if validation failed
        }
      }
    } else if (selected === "groupShift") {
      this.groupShift = isChecked;
      this.rowShiftTimingsEnable = false;
      this.rowShiftTypeEnable = false;
      if (this.groupShift == true) {
        this.isDisableParticipantCheckBox = false;
      }
      if (isChecked) this.splitShift = false;
    }
  }

  async handleAddServiceRow() {
    // Check if previous row has staff value
    if (this.AddShiftAndServices.length >= 1) {
      const previousRowIndex = this.AddShiftAndServices.length - 1;
      const previousRow = this.AddShiftAndServices[previousRowIndex];
      if(!this.addShiftData.AddShiftTypeName){
           this.confirMationMessage(
          "Warning",
          "Please select Shift Name before adding a new row.",
          "Warning"
        );
        return;
      }

      if (
        (this.addShiftData.AddShiftType === "Custom" || this.splitShift) &&
        this.addShiftData.AddShiftStaffValue == null
      ) {
        this.confirMationMessage(
          "Error",
          "Please select staff before adding a new row.",
          "Error"
        );
        return;
      }

    /*   if (!previousRow.staff) {
        this.confirMationMessage(
          "Error",
          "Please select staff for the previous row before adding a new row.",
          "Error"
        );
        return;
      } */

      if (!previousRow.fatigueConfirmed) {
        const isFatigued = await this.checkFatigueForStaff(previousRow.staff);
        if (isFatigued) {
          this.fatigueManagementFlag = true;
          this.pendingAddRowOperation = true;
          this.pendingStaffName = previousRow.stafflabel;
          this.pendingRowIndex = previousRowIndex;
          return;
        }
      }

     /*  const isOverlapping = await this.getOverLappingdata(previousRow.staff);
      if (isOverlapping) {
        return;
      } */

    /*   const isValid = await this.checkShiftSetHours(null, previousRow.staff);
      if (!isValid) {
        this.confirMationMessage(
          "Error",
          "Set hours limit exceeded for the staff member.",
          "Error"
        );
        return;
      } */

      // Continue with existing validations...
      for (let row of this.AddShiftAndServices) {
        if (row.participant && this.addShiftData.sil !=true) {
          if (!row.servicetype || !row.serviceitem) {
            this.confirMationMessage(
              "Error",
              "All Service details are required when Participant is selected.",
              "Error"
            );
            return;
          }
        }
      }
    }

    // Add new row first
    this.AddShiftAndServices = [...this.AddShiftAndServices, this.initRow()];

    // 🔧 FIX: Only fetch service types if serviceParticipant exists
    if (this.serviceParticipant) {
      try {
        const response = await getClientFunds({
          clientId: this.serviceParticipant
        });
        if (response) {
          const fetchedServiceTypes = response.map((rec) => ({
            label: rec.Registration_Group__c,
            value: rec.Id,
            Plan_Type__c: rec.Plan_Type__c,
            thresholdCrossed: rec.Threshold_Crossed__c,
            approvedAmount: rec.Amount_approved__c,
            spentAmount: rec.Spent_Amt__c,
            threshold: rec.Usage_Threshold__c
          }));

          this.servicetypeoptions = [...fetchedServiceTypes];
        }
      } catch (error) {
        console.error("Error fetching service types:", error);
        // Continue with existing service type options even if API fails
      }
    }

    // Update only the latest (last) row
    const lastIndex = this.AddShiftAndServices.length - 1;
    let lastRow = {
      ...this.AddShiftAndServices[lastIndex],
      allservicetypes: [...this.servicetypeoptions],
      filteredservicetypes: [...this.servicetypeoptions],
      participantlabel: this.selectedParticipantLabel,
      participant: this.serviceParticipant
    };

    // Replace the last row in the array
    this.AddShiftAndServices = [
      ...this.AddShiftAndServices.slice(0, lastIndex),
      lastRow
    ];

    // Existing logic for splitShift OR Custom...
    if (this.addShiftData.AddShiftType === "Custom") {
      const staffLabel = this.AddShiftAndServices[0].stafflabel;
      console.log("staffLabel => ", staffLabel);

      if (this.addShiftData.AddShiftType === "Custom") {
        const lastIndex = this.AddShiftAndServices.length - 1;
          const firstRow = this.AddShiftAndServices[0];
        let lastRow = { ...this.AddShiftAndServices[lastIndex] };
        lastRow.shifttype = "Morning";
        lastRow.hourlyrate = 0;
        lastRow.rateLabel =
          lastRow.Shift_Type__c === "Sleepover Shift" ? "Allowance" : "Rate";
          lastRow.isCustomShift=lastRow.Shift_Type__c === "Sleepover Shift";
        lastRow.customshiftlabel = "Morning";
         lastRow.staff = firstRow.staff;
        lastRow.stafflabel = firstRow.stafflabel;
        lastRow.billablehours = 0;
        this.AddShiftAndServices[lastIndex] = lastRow;
      }
    }
  }

  toggleDropdownForCustomisation(event) {
     event.stopPropagation();

    const field = event.currentTarget.dataset.field.toLowerCase();

    // For Cancelled shifts, disable every dropdown
    if (this.addShiftData?.AddShiftStatus === "Cancelled") {
        return;
    }

    // Skip the disable check only for Service Item
    if (field !== "serviceitem" && this.disablePostInsertButtons) {
        return;
    }

    const index = parseInt(event.currentTarget.dataset.index, 10);

    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        const dropdownKey = `show${field}dropdown`;
        const chevronKey = `${field}chevronclass`;
        const isOpen = !row[dropdownKey];
        console.log("open ==>" + isOpen);
        console.log("dropdownKey ==>" + dropdownKey);
        console.log("chevronKey ==>" + chevronKey);

        return {
          ...row,
          [dropdownKey]: isOpen,
          /*  [chevronKey]: isOpen
                              ? 'slds-icon-utility-chevrondown slds-icon_container slds-icon-utility-chevrondown_rotate'
                              : '', */
          // close other dropdowns in same row

          showstaffdropdown:
            field === "staff"
              ? this.splitShift == false
                ? isOpen
                : false
              : false,
          showparticipantdropdown: field === "participant" ? isOpen : false,
          showservicetypedropdown: field === "servicetype" ? isOpen : false,
          showserviceitemdropdown: field === "serviceitem" ? isOpen : false,
          showcustomshiftdropdown: field === "customshift" ? isOpen : false,
          activeHoverConflicts: null,
          activeHoverPopupStyle: 'display: none !important;',
          activeServiceHoverConflicts: null,
          activeServiceHoverStyle: 'display: none !important;',

          staffchevronclass:
            this.splitShift == true && field === "staff"
              ? "slds-icon-utility-chevrondown slds-icon_container"
              : field === "staff" && isOpen
                ? "slds-icon-utility-chevrondown slds-icon_container slds-icon-utility-chevrondown_rotate"
                : field === "staff"
                  ? ""
                  : row.staffchevronclass,
          participantchevronclass:
            field === "participant" && isOpen
              ? "slds-icon-utility-chevrondown slds-icon_container slds-icon-utility-chevrondown_rotate"
              : field === "participant"
                ? ""
                : row.participantchevronclass,
          servicetypechevronclass:
            field === "servicetype" && isOpen
              ? "slds-icon-utility-chevrondown slds-icon_container slds-icon-utility-chevrondown_rotate"
              : field === "servicetype"
                ? ""
                : row.servicetypechevronclass,
          serviceitemchevronclass:
            field === "serviceitem" && isOpen
              ? "slds-icon-utility-chevrondown slds-icon_container slds-icon-utility-chevrondown_rotate"
              : field === "serviceitem"
                ? ""
                : row.serviceitemchevronclass,
          customshiftchevronclass:
            field === "customshift" && isOpen
              ? "slds-icon-utility-chevrondown slds-icon_container slds-icon-utility-chevrondown_rotate"
              : field === "customshift"
                ? ""
                : row.customshiftchevronclass
        };
      } else {
        // close all dropdowns in other rows
        return {
          ...row,
          showstaffdropdown: false,
          showparticipantdropdown: false,
          showservicetypedropdown: false,
          showserviceitemdropdown: false,
          staffchevronclass: "",
          participantchevronclass: "",
          servicetypechevronclass: "",
          serviceitemchevronclass: "",
          customshiftchevronclass: ""
        };
      }
    });
  }

  handleSearchInput(event) {
    const index = parseInt(event.currentTarget.dataset.index, 10);
    const field = event.currentTarget.dataset.field.toLowerCase();
    const value = event.currentTarget.value;

    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        const searchKey = `${field}search`;
        let filteredKey, optionsSource;

        switch (field) {
          case "staff":
            filteredKey = "filteredstaff";
            optionsSource = this.staffOptions;
            break;
          case "participant":
            filteredKey = "filteredparticipants";
            optionsSource = this.participantoptions;
            break;
          case "servicetype":
            filteredKey = "filteredservicetypes";
            // Always filter from full list
            optionsSource = row.allservicetypes || [];
            break;
          case "serviceitem":
            filteredKey = "filteredserviceitems";
            // Always filter from full list
            optionsSource = row.allserviceitems || [];
            break;
          default:
            return row;
        }

        // If search input empty, show all options (reset filter)
        const filtered =
          value.trim() === ""
            ? optionsSource
            : optionsSource.filter((opt) =>
                opt.label.toLowerCase().includes(value.toLowerCase())
              );

        return {
          ...row,
          [searchKey]: value,
          [filteredKey]: filtered,
          [`show${field}dropdown`]: true
        };
      }
      return row;
    });
  }

  async handleDropdownSelect(event) {
    event.stopPropagation();

    const index = parseInt(event.currentTarget.dataset.index, 10);
    const field = event.currentTarget.dataset.field.toLowerCase();
    const value = event.currentTarget.dataset.value;
    const label = event.currentTarget.dataset.label;
    this.activeRowIndex = index;

    this.AddShiftAndServices = await Promise.all(
      this.AddShiftAndServices.map(async (row, i) => {
        if (i === index) {
          let updatedRow = { ...row };

          // Generic updates
          updatedRow[`${field}label`] = label;
          updatedRow[`show${field}dropdown`] = false;
          updatedRow[`${field}chevronclass`] = "";

          // Field-specific logic
          if (field === "participant") {
            updatedRow.participant = value;
            updatedRow.filteredservicetypes = this.servicetypeoptions;
            if (this.groupShift == false) {
              this.isDisableParticipantCheckBox = false;
            }
            try {
               if(this.shiftAddressInRosterSettings !='' && this.shiftAddressInRosterSettings != null && this.shiftAddressInRosterSettings != undefined ){
                   this.handleParticipantAddressSelection();
              } 

              
              const response = await getClientFunds({ clientId: value });
              if (response) {
                const fetchedServiceTypes = response.map((rec) => ({
                  label: rec.Registration_Group__c,
                  value: rec.Id,
                  Plan_Type__c: rec.Plan_Type__c,
                  thresholdCrossed: rec.Threshold_Crossed__c,
                  approvedAmount: rec.Amount_approved__c,
                  spentAmount: rec.Spent_Amt__c,
                  threshold: rec.Usage_Threshold__c
                }));

                this.servicetypeoptions = [...fetchedServiceTypes];
                

                updatedRow = {
                  ...updatedRow,
            

                  allservicetypes: [...fetchedServiceTypes],
                  filteredservicetypes: [...fetchedServiceTypes],
                  servicetype: null,
                  servicetypelabel: "Select Service Type",
                  allserviceitems: [],
                  filteredserviceitems: [],
                  serviceitem: null,
                  serviceitemlabel: "Select Service Item",
                  unitprice: 0,
                  amount: "0.00",
                  isservicetypedisabled: true,
                   eachUnitService:false
                };
              }
            } catch (error) {
              console.error("Error fetching client funds:", error);
            }
            } else if (field === "servicetype") {
          console.log("🔄 SERVICE TYPE FIELD CHANGED");
          console.log("📝 Field:", field);
          console.log("🎯 Value:", value);
          console.log("👤 Participant ID:", updatedRow.participant);
          console.log("📊 Current row data:", JSON.stringify(updatedRow));
           this.originalAmountsMap={};
           this.serviceGroupName=[];
           this.isEqualAmountChecked=false;
          
          updatedRow.servicetype = value;
          
          try {
              console.log("🚀 Calling getCatalogueData API...");
              console.log("📋 Parameters - serviceType:", value, "clientId:", updatedRow.participant);
              
              const result = await getCatalogueData({
                  serviceType: value,
                  clientId: updatedRow.participant,
                   dateOfService: this.addShiftData.AddShiftStartDate
              });

              console.log("✅ getCatalogueData API SUCCESS");
              console.log("📦 Raw API result:", JSON.stringify(result));
              
              const catalogueData = result.catalogueData;
              const stateField = result.statesCombined;
              this.stateValue = stateField;

              console.log("📋 Catalogue data received:", catalogueData ? catalogueData.length : 0, "items");
              console.log("🏛️ State field:", stateField);
              console.log("🔍 Other than NDIS flag:", this.otherThanNdis);

              this.serviceGroupName = catalogueData.map((rec, index) => {
                 // console.log(`📊 Processing catalogue item ${index + 1}/${catalogueData.length}`);
              //    console.log("📝 Item details:", JSON.stringify(rec));
                  
                  let amountVal, nameVal;

                  if (
                      this.otherThanNdis === true ||
                      (this.otherThanNdis === false &&
                          result.catalogueData[0].Name.includes("Miscellaneous"))
                  ) {
                      console.log("💰 Using client junction map pricing");
                      amountVal = result.clientJunctionMapAmount[rec.Id] || 0;
                      nameVal =
                          result.clientJunctionMapName[rec.Id] ||
                          rec.Support_Item_Name__c;
                          
                      console.log("🔍 Client junction amount:", amountVal);
                      console.log("🏷️ Client junction name:", nameVal);
                  } else {
                      console.log("💰 Using state field pricing");
                      amountVal = rec[stateField] || 0;
                      nameVal = rec.Support_Item_Name__c;
                      
                      console.log("🔍 State field amount:", amountVal);
                      console.log("🏷️ Support item name:", nameVal);
                  }
                  const processedItem = {
                      ...rec,
                      label: nameVal,
                      value: rec.Id,
                      unit: amountVal,
                      isGovernment: rec.Is_Government__c
                  };
                  
                 // console.log(`✅ Processed item ${index + 1}:`, JSON.stringify(processedItem));
                  return processedItem;
              });

     
             console.log("🔄 Updating row with new service items...");

                let matchingService = null;
                let autoSelectedServiceItem = null;
                let autoSelectedUnitPrice = 0;

                console.log("ShiftTypeMap:", JSON.stringify(result.ShiftTypeMap));
                console.log("Current Shift Type:", this.addShiftData.AddShiftType);
                console.log("📋 Final serviceGroupName:", JSON.stringify(this.serviceGroupName));

                if (result.ShiftTypeMap && this.addShiftData.AddShiftType) {
                    // Find first service item that matches current shift type
                    matchingService = this.serviceGroupName.find(item => {
                        const shiftTypes = result.ShiftTypeMap[item.Id];
                        return shiftTypes && shiftTypes.split(';').includes(this.addShiftData.AddShiftType);
                    });

                    console.log("Matching Service:", matchingService);

                    if (matchingService) {
                        autoSelectedServiceItem = matchingService.value;
                        autoSelectedUnitPrice = matchingService.unit;
                    }
                }

                console.log("updatedRow.allservicetypes:", JSON.stringify(updatedRow.allservicetypes));

                const selectedServiceType = updatedRow.allservicetypes.find(
                    item => item.value === value
                );

                console.log("Selected Service Type:", selectedServiceType);

                updatedRow = {
                    ...updatedRow,

                    hasThresholdWarning: selectedServiceType?.thresholdCrossed || false,
                    approvedAmount: selectedServiceType?.approvedAmount,
                    spentAmount: selectedServiceType?.spentAmount,
                    threshold: selectedServiceType?.threshold,

                    allserviceitems: [...this.serviceGroupName],
                    filteredserviceitems: [...this.serviceGroupName],

                    serviceitem: autoSelectedServiceItem,

                    serviceitemlabel: autoSelectedServiceItem
                        ? this.serviceGroupName.find(item => item.value === autoSelectedServiceItem)?.label
                        : "Select Service Item",

                    unitprice: autoSelectedUnitPrice,
                    unit: autoSelectedUnitPrice,

                    amount: autoSelectedServiceItem
                        ? (
                            autoSelectedUnitPrice *
                            (matchingService?.Unit__c === "E" ? 1 : (updatedRow.billablehours || 0))
                          ).toFixed(2)
                        : "0.00",

                    isservicetypedisabled: false,

                    eachUnitService: matchingService?.Unit__c === "E" ? true : false
                };
              console.log("✅ Row updated successfully");
              console.log("📊 Updated row data:", JSON.stringify(updatedRow));
              console.log("📦 All service items count:", updatedRow.allserviceitems.length);
              console.log("🔍 Filtered service items count:", updatedRow.filteredserviceitems.length);

          } catch (error) {
              console.error("❌ ERROR fetching catalogue data:", error);
              console.error("🔍 Error details:", {
                  message: error.message,
                  stack: error.stack,
                  serviceType: value,
                  clientId: updatedRow.participant
              });
              
              // Fallback: set empty arrays if API fails
              updatedRow = {
                  ...updatedRow,
                  allserviceitems: [],
                  filteredserviceitems: [],
                  serviceitem: null,
                  serviceitemlabel: "Select Service Item",
                  unitprice: 0,
                  unit:0,
                  amount: "0.00",
                  isservicetypedisabled: false
              };
              
              console.log("🔄 Fallback: Setting empty service items due to error");
          }
          
          console.log("🏁 SERVICE TYPE PROCESSING COMPLETED");
            } else if (field === "staff") {
                  updatedRow.staff = value;
                  const rate = this.getServiceStaffHourlyRate( 
                    this.addShiftData.AddShiftHoliday,
                    this.AddShiftDayName,
                    updatedRow.staff,
                    this.addShiftData.AddShiftType
                  );
                   const conFlictStaff = this.staffOptions.find(
                      item => item.value === value
                    );
                        const breakHours = this.addShiftData.AddShiftBreak / 60;

                  updatedRow.staff = value;

                  updatedRow.staffConflicts = this.decorateStaffConflicts( conFlictStaff?.conflicts || []);

                  updatedRow.warningCount =conFlictStaff?.warningCount || 0;

                  updatedRow.hasStaffConflicts =conFlictStaff?.warningCount > 0;
                  updatedRow.hourlyrate = rate; 
                  updatedRow.staffPaidBreak=this.staffOptions.find(rec=>rec.value==value).staffPaidBreak;
                  updatedRow.billablehours =this.getFinalDuration(this.addShiftData.AddShiftDuration, breakHours,updatedRow.staffPaidBreak);
                  const selectedStaff = this.staffOptions.find(rec => rec.value === value);

                  setTimeout(() => {
                    const rateNotConfigured = this.checkHourlyRateAndShowPopup(
                        rate,
                        updatedRow.staff,
                        selectedStaff
                    );

                    if (rateNotConfigured) {
                        console.log(
                            '⚠️ Rate is 0 for staff:',
                            updatedRow.staff
                        );
                    }
                }, 1000);
                  /* 
                  const isOverlapping = await this.getOverLappingdata(updatedRow.staff);
                  if (isOverlapping) {
                    return row; // 🚫 stop update, keep old row
                  }
        
                  const isValid = await this.checkShiftSetHours(null, updatedRow.staff);
                  if (!isValid) {
                    return row; // 🚫 stop update, keep old row
                  } */
            } else if (field === "serviceitem") {
              this.originalAmountsMap={};
             this.isEqualAmountChecked=false;
            updatedRow.serviceitem = value;
            updatedRow.unitprice = event.currentTarget.dataset.unit || 0;
             updatedRow.unit=event.currentTarget.dataset.unit || 0;
               const selectedServiceItem = updatedRow.filteredserviceitems.find(
                  item => item.value === value
              );

                if (selectedServiceItem?.Unit__c === "E") {
                    updatedRow.eachUnitService = true;
                }else{
                    updatedRow.eachUnitService = false;
                }
            
              const quantity = updatedRow.eachUnitService ? 1 : (updatedRow.billablehours || 0);

              const amount = ((updatedRow.unitprice || 0) * quantity).toFixed(2);
              updatedRow.amount = amount;
          }  else if (field === "customshift") {
            const rate = this.getServiceStaffHourlyRate(
              this.addShiftData.AddShiftHoliday,
              this.AddShiftDayName,
               updatedRow.staff,
              value
             );
            updatedRow.shifttype = value;
            updatedRow.customshiftlabel = value;
            updatedRow.rowOnchangeOccured = true;
            updatedRow.hourlyrate=rate;
             updatedRow.isCustomShift=value=== "Sleepover Shift";
          }

          return updatedRow;
        }
        return row;
      })
    );
    let zeroPositionStaffValue = this.AddShiftAndServices?.[0]?.staff;

      let geoLocationStaff = this.staffOptions?.find(
          rec => rec.value === zeroPositionStaffValue
      );

      if (geoLocationStaff) {
          this.addShiftData.AddShiftnotification = geoLocationStaff.staffShiftNotifications;
          this.addShiftData.shiftGeoLocation = geoLocationStaff.staffGeoLocation;
      }
    this.checkServiceTypeAndItemMatch();
  }

  handleDropdownWarningHover(event) {
    const rowIndex = parseInt(event.currentTarget.dataset.index, 10);
    const optValue = event.currentTarget.dataset.value;
    
    const row = this.AddShiftAndServices[rowIndex];
    if (row && row.filteredstaff) {
      const opt = row.filteredstaff.find(o => o.value === optValue);
      if (opt && opt.conflicts) {
         const rect = event.currentTarget.getBoundingClientRect();
         const container = event.currentTarget.closest('.dropdown-container-groupshifts');
         if (container) {
             const dropdownRect = container.getBoundingClientRect();
             const topPosition = rect.top - dropdownRect.top - 10;
             
             this.AddShiftAndServices = this.AddShiftAndServices.map((r, idx) => {
               if (idx === rowIndex) {
                 return {
                   ...r,
                   activeHoverConflicts: this.decorateStaffConflicts(opt.conflicts),
                   activeHoverPopupStyle: `position: absolute; left: calc(100% + 10px); top: ${topPosition}px; display: block !important;`
                 };
               }
               return r;
             });
         }
      }
    }
  }

  handleDropdownWarningLeave(event) {
    const rowIndex = parseInt(event.currentTarget.dataset.index, 10);
    this.AddShiftAndServices = this.AddShiftAndServices.map((r, idx) => {
      if (idx === rowIndex) {
        return {
          ...r,
          activeHoverConflicts: null,
          activeHoverPopupStyle: 'display: none !important;'
        };
      }
      return r;
    });
  }

  handleServiceWarningHover(event) {
    const rowIndex = parseInt(event.currentTarget.dataset.index, 10);
    const optValue = event.currentTarget.dataset.value;
    
    const row = this.AddShiftAndServices[rowIndex];
    if (row && row.filteredservicetypes) {
      const opt = row.filteredservicetypes.find(o => o.value === optValue);
      if (opt) {
         const rect = event.currentTarget.getBoundingClientRect();
         const container = event.currentTarget.closest('.dropdown-container-groupshifts');
         if (container) {
             const dropdownRect = container.getBoundingClientRect();
             const topPosition = rect.top - dropdownRect.top - 10;
             
             this.AddShiftAndServices = this.AddShiftAndServices.map((r, idx) => {
               if (idx === rowIndex) {
                 return {
                   ...r,
                   activeServiceHoverConflicts: opt,
                   activeServiceHoverStyle: `position: absolute; left: calc(100% + 10px); top: ${topPosition}px; display: block !important; z-index: 999999;`
                 };
               }
               return r;
             });
         }
      }
    }
  }

  handleServiceWarningLeave(event) {
    const rowIndex = parseInt(event.currentTarget.dataset.index, 10);
    this.AddShiftAndServices = this.AddShiftAndServices.map((r, idx) => {
      if (idx === rowIndex) {
        return {
          ...r,
          activeServiceHoverConflicts: null,
          activeServiceHoverStyle: 'display: none !important;'
        };
      }
      return r;
    });
  }

 handleClearSelection(event) {
  event.stopPropagation();

   if(this.disablePostInsertButtons){
    return;
  }

  const index = parseInt(event.currentTarget.dataset.index, 10);
  const field = event.currentTarget.dataset.field.toLowerCase();

  this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
    if (i === index) {
      let updatedRow = { ...row };

      if (field === 'staff') {
        updatedRow.staff = null;
        updatedRow.stafflabel = 'Select Staff';
        updatedRow.hourlyrate = 0;
        updatedRow.hasStaffConflicts=false
      }

     /*  if (field === 'participant') {
        updatedRow.participant = null;
        updatedRow.participantlabel = 'Select Participant';

        // 🔹 Reset dependent fields (IMPORTANT)
        updatedRow.allservicetypes = [];
        updatedRow.filteredservicetypes = [];
        updatedRow.servicetype = null;
        updatedRow.servicetypelabel = 'Select Service Type';

        updatedRow.allserviceitems = [];
        updatedRow.filteredserviceitems = [];
        updatedRow.serviceitem = null;
        updatedRow.serviceitemlabel = 'Select Service Item';

        updatedRow.unitprice = 0;
        updatedRow.amount = '0.00';
      }

      if (field === 'serviceitem') {
        updatedRow.serviceitem = null;
        updatedRow.serviceitemlabel = 'Select Service Item';

        updatedRow.unitprice = 0;
        updatedRow.amount = '0.00';
      } */

      return updatedRow;
    }
    return row;
  });
}

  closeModal() {
    this.showserviceitemmodal = false;
  }

  handleUnitPriceOrHoursChange(event) {
    const index = parseInt(event.target.dataset.index, 10);
    const value = parseFloat(event.target.value) || 0;
    const field = event.target.dataset.field;
    if (parseFloat(value) < 0) {

        event.target.value = 0;

        return;
    }

    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        const updatedRow = {
          ...row,
          [field]: value
        };

        // Recalculate amount whenever either field changes
        const quantity = updatedRow.eachUnitService ? 1 : (updatedRow.billablehours || 0);

        const amount = ((updatedRow.unitprice || 0) * quantity).toFixed(2);
        updatedRow.amount = amount;
        updatedRow.rowBillableHoursChanged=field=='billablehours';
        return updatedRow;
      }
      return row;
    });
     this.checkServiceTypeAndItemMatch();
  }
  handleHourlyRateChange(event) {
    const index = parseInt(event.target.dataset.index, 10);
    const value = parseFloat(event.target.value) || 0;
    const field = event.target.dataset.field;
     if (parseFloat(value) < 0) {

        event.target.value = 0;

        return;
    }

    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        const updatedRow = {
          ...row,
          [field]: value
        };
        updatedRow.rowOnchangeOccured = true;

        return updatedRow;
      }
      return row;
    });
  }

  async handleDeleteConfirmation(event) {
    const action = event.currentTarget.dataset.value;
    const index = parseInt(event.currentTarget.dataset.index, 10);

    console.log("⚡ Delete action triggered");
    console.log(
      "👉 Event dataset:",
      JSON.stringify(event.currentTarget.dataset)
    );
    console.log("👉 Index from dataset:", index);
    console.log("👉 Action from dataset:", action);

    this.participantServiceDeleteInfo = {};
     if(this.addShiftData.AddShiftStatus =='InProgress' || this.addShiftData.AddShiftStatus =='Completed' ){
       this.confirMationMessage(
        "Warning",
        "Service or shift cannot be deleted when the status is In Progress or Completed.",
        "Warning"
      );
      return;
     }

    // Log current row data
    //console.log("📋 AddShiftAndServices full list:", JSON.stringify(this.AddShiftAndServices));
    console.log(
      "📋 Row at index:",
      JSON.stringify(this.AddShiftAndServices[index])
    );
    const row = this.AddShiftAndServices[index];

    if ( row.shiftStatus === 'InProgress' || row.shiftStatus === 'Completed' ) {
          this.confirMationMessage(
              "Warning",
              "Service or shift cannot be deleted when the status is In Progress or Completed.",
              "Warning"
          );
          return;
     }
    this.participantServiceDeleteInfo = {
      partcipantName: row.participantlabel,
      serviceId: row.serviceId,
      serviceName: row.serviceitemlabel,
      index: index
    };
    console.log(' shift status ==> '+this.addShiftData.AddShiftStatus)

    if (this.participantServiceDeleteInfo.serviceId) {
      console.log(
        "✅ participantServiceDeleteInfo populated:",
        JSON.stringify(this.participantServiceDeleteInfo)
      );

      this.ServiceWarningMessage = true;
      console.log(
        "⚠️ ServiceWarningMessage set to:",
        this.ServiceWarningMessage
      );
    } else {
        this.ServiceWarningMessage = false;

      if (this.AddShiftAndServices.length === 1) {
          this.showToast("Warning", "Cannot delete the last row", "warning");
          return;
      }

      const rowToDelete = this.AddShiftAndServices[index];

      // Show custom confirmation modal
      this.deleteShiftIndex = index;
      this.deleteShiftStaffName = rowToDelete.stafflabel; // or staffName
      this.showDeleteShiftModal = true;

      return;
    }
   
  }

    async handleDeleteShiftConfirm() {
    const index = this.deleteShiftIndex;
    const rowToDelete = this.AddShiftAndServices[index];

    if (rowToDelete.shiftWithStaffId) {
        this.groupShiftDeletedID = [
            ...this.groupShiftDeletedID,
            rowToDelete.shiftWithStaffId
        ];
    }

    this.AddShiftAndServices.splice(index, 1);
    this.AddShiftAndServices = [...this.AddShiftAndServices];

    if (this.addShiftData.AddShiftType === "Custom") {
        await this.prepareAndValidateCustomShifts();
    }

    this.checkServiceTypeAndItemMatch();

    this.showDeleteShiftModal = false;
  }

  handleDeleteShiftCancel() {
    this.groupShiftDeletedID=[];
    this.showDeleteShiftModal = false;
    this.deleteShiftIndex = null;
    this.deleteShiftStaffName = '';
  }

  handleDeleteService(event) {
    this.isShowSpinner = true;

    // safety check
    if (!this.participantServiceDeleteInfo?.serviceId) {
      console.warn("⚠️ No serviceId found to delete.");
      this.isShowSpinner = false;
      return;
    }

    // Case 1: more than 1 row → delete + remove from array
    if (this.AddShiftAndServices.length > 1) {
      console.log(
        "🗑️ Deleting row at index:",
        this.participantServiceDeleteInfo.index
      );

      deleteRecord(this.participantServiceDeleteInfo.serviceId)
        .then(() => {
          this.confirMationMessage(
            "Success",
            "Service for " +
              this.participantServiceDeleteInfo.partcipantName +
              " deleted successfully.",
            "Success"
          );

        /*   this.AddShiftAndServices = this.AddShiftAndServices.filter(
            (_, i) => i !== this.participantServiceDeleteInfo.index
          ); */

           const rowIndex = this.participantServiceDeleteInfo.index;

          this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) =>
              i === rowIndex
                  ? {
                        ...row, // Preserve hidden properties (id, index, shiftWithStaffId, etc.)
                        participant: "",
                        participantlabel: "Select Participant",
                        participantsearch: "",
                        servicetype: "",
                        servicetypelabel: "Select Service Type",
                        servicetypesearch: "",
                        serviceitem: "",
                        serviceitemlabel: "Select Service Item",
                        serviceId: "",
                        unitprice: 0,
                        amount: 0 ,// Reset amount as well
                         eachUnitService:false
                    }
                  : row
          );
        })
        .catch((error) => {
          console.error("❌ Error deleting service:", error);
          this.confirMationMessage(
            "Error",
            "Failed to delete service.",
            "Error"
          );
        })
        .finally(async () => {
          this.isShowSpinner = false;
          this.ServiceWarningMessage = false;

          if (this.addShiftData.AddShiftType === "Custom") {
            const { enrichedSegments, updatedServices } =
              await this.prepareAndValidateCustomShifts();
          }
        });

      // Case 2: only 1 row → delete + clear row
    } else {
      console.log(
        "⚠️ Only one row left, deleting record but clearing row instead of removing."
      );

      deleteRecord(this.participantServiceDeleteInfo.serviceId)
        .then(() => {
          this.confirMationMessage(
            "Success",
            "Service for " +
              this.participantServiceDeleteInfo.partcipantName +
              " deleted successfully (row cleared).",
            "Success"
          );

          this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) =>
            i === 0
              ? {
                  ...row, // keep any hidden props like id/index
                  participant: "",
                  participantlabel: "Select Participant",
                  participantsearch: "",
                  servicetype: "",
                  servicetypelabel: "Select Service Type",
                  servicetypesearch: "",
                  serviceitem: "",
                  serviceitemlabel: "Select Service Item",
                  serviceId: "",
                  unitprice: 0,
                  unit:0,
                  eachUnitService:false
                }
              : row
          );
           this.handleRefresh();
        })
        .catch((error) => {
          console.error("❌ Error deleting service:", error);
          this.confirMationMessage(
            "Error",
            "Failed to delete service.",
            "Error"
          );
        })
        .finally(async () => {
          this.isShowSpinner = false;
          this.ServiceWarningMessage = false;

          if (this.addShiftData.AddShiftType === "Custom") {
            const { enrichedSegments, updatedServices } =
              await this.prepareAndValidateCustomShifts();
          }
        });
    }
  }

  get computedStaticChecklist() {
    return this.staticChecklistItems.map((item) => {
      return {
        ...item,
        // Check if any checklist row matches either by ID or by description
        checked: this.ChekListrows.some(
          (row) =>
            row.id === item.id ||
            (row.isCreatedFromStatic && row.description === item.label)
        )
      };
    });
  }

  handleStaticChecklistToggle(event) {
    const itemId = event.target.dataset.id;
    const itemLabel = event.target.dataset.label;
    const isChecked = event.target.checked;

    // Check if item exists by ID or by description (for static items)
    const rowToToggle = this.ChekListrows.find(
      (row) =>
        row.id === itemId ||
        (row.isCreatedFromStatic && row.description === itemLabel)
    );

    if (isChecked && !rowToToggle) {
      // Add new static row
      this.ChekListrows = [
        ...this.ChekListrows,
        {
          id: itemId, // Use the static ID
          index: this.ChekListrows.length + 1,
          description: itemLabel,
          mandatory: false,
          isCreatedFromStatic: true
        }
      ];
      this.updateIndexes();
    } else if (!isChecked && rowToToggle) {
      // ✅ If row has checkListId, add to deletedChecklist before removing
      if (rowToToggle.checkListId) {
        if (!this.deletedChecklist) {
          this.deletedChecklist = [];
        }
        this.deletedChecklist = [...this.deletedChecklist, rowToToggle];
        console.log(
          "Updated deletedChecklist:",
          JSON.stringify(this.deletedChecklist)
        );
      }

      // Remove the row
      this.ChekListrows = this.ChekListrows.filter(
        (row) =>
          !(
            row.id === itemId ||
            (row.isCreatedFromStatic && row.description === itemLabel)
          )
      );
      this.updateIndexes();
    }

    console.log("check list " + JSON.stringify(this.ChekListrows));
  }

  showToast(title, message, variant) {
    const event = new ShowToastEvent({
      title: title,
      message: message,
      variant: variant
    });
    this.dispatchEvent(event);
  }
   async handleGroupShiftTimeChange(event) {
    console.log("=== handleGroupShiftTimeChange START ===");

    const index = parseInt(event.target.dataset.index, 10);
    console.log("Index of changed row:", index);

    const field = event.target.dataset.field;
    console.log("Field being updated:", field);

    const ampm = event.target.dataset.amapm;
    console.log("AM/PM field being updated:", ampm);

    const childData = event.detail;
    console.log("Child data received from event:", JSON.stringify(childData));

    console.log(
      "Before updating AddShiftAndServices:",
      JSON.stringify(this.AddShiftAndServices)
    );

    // Update the changed field
     this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
            // Update the time field if it's the edited row
            if (i === index) {
                row = {
                    ...row,
                    [field]: childData.twentyFourHourFormat,
                    [ampm]: childData.displaytime
                }; 
                console.log("Row after applying change:", JSON.stringify(row));
            }

            const formatStartTimes = row.starttime
                ? this.convertToAmPmObject(row.starttime)
                : null;

            const formatEndTimes = row.endtime
                ? this.convertToAmPmObject(row.endtime)
                : null;

            console.log("formatStartTimes ==>" + JSON.stringify(formatStartTimes));
            console.log("formatEndTimes ==>" + JSON.stringify(formatEndTimes));

            // Preserve the latest calculated billable hours
            let billableHours = row.billablehours;
            let originalBillableHours = billableHours;
            let billableHoursChanged=false;

             /* const selectedServiceItem = row.filteredserviceitems?.find(
                item => item.value === row.serviceitem
            );

            if (selectedServiceItem?.Unit__c === "E") { 
                billableHours = 1;
                billableHoursChanged=true;
            } */

            return {
                ...row,
                startTimeSelectedHour: formatStartTimes?.selectedHour || null,
                startTimeSelectedMinute: formatStartTimes?.selectedMinute || null,
                startTimeSelectedAmPm: formatStartTimes?.selectedAmPm.toUpperCase(),
                startTimeDisplayTime: formatStartTimes?.displayTime || "Select Time",

                endTimeSelectedHour: formatEndTimes?.selectedHour || null,
                endTimeSelectedMinute: formatEndTimes?.selectedMinute || null,
                endTimeSelectedAmPm: formatEndTimes?.selectedAmPm.toUpperCase(),
                endTimeDisplayTime: formatEndTimes?.displayTime || "Select Time",

                rowBillableHoursChanged: billableHoursChanged,
                shifttype:
                    this.addShiftData.AddShiftType === "Custom"
                        ? row.shifttype
                        : this.addShiftData.AddShiftType,

                // Added logic
                originalBillableHours,
                billablehours: billableHours,
                amount: (
                    (row.unitprice || 0) * (billableHours || 0)
                ).toFixed(2)
            };
        });

    console.log(
      "Updated AddShiftAndServices:",
      JSON.stringify(this.AddShiftAndServices)
    );

    if (this.AddShiftAndServices.length > 0) {
      console.log("=== STARTING VALIDATION ===");
      console.log("Shift Start Date:", this.addShiftData.AddShiftStartDate);
      console.log("Shift Start Time:", this.addShiftData.AddShiftStartTime);
      console.log("Shift End Date:", this.addShiftData.AddShiftEndDate);
      console.log("Shift End Time:", this.addShiftData.AddShiftEndTime);
      console.log("Staff ID:", this.addShiftData.AddShiftStaffValue);
      console.log("Segments count:", this.AddShiftAndServices.length);
      console.log("Segments data:", JSON.stringify(this.AddShiftAndServices));

      if (this.addShiftData.AddShiftType === "Custom") {
        console.log("Preparing and validating custom shifts...");
        const result = await this.prepareAndValidateCustomShifts();
        console.log(
          "✅ Raw Result from prepareAndValidateCustomShifts:",
          JSON.stringify(result)
        );
      }

      if (this.splitShift === true) {
        console.log("Validating split shift segments...");
        const isValid = await this.validateSplitShiftsSegments();
        console.log("Split shift validation result:", isValid);
        if (!isValid) {
          console.log("Validation failed. Exiting function.");
          return; // stop further processing if validation failed
        }
      }
    } else {
      console.log("No segments to validate.");
    }

    console.log("=== handleGroupShiftTimeChange END ===\n");
  }

  formattedLongShifts(enrichedSegments) {
    if (enrichedSegments.length > 0) {
      const shiftTypeMap = {};
      const typeCount = {};

      enrichedSegments.forEach((row, idx) => {
        const baseType = row.shifttype || "Custom"; // fallback if missing
        if (!typeCount[baseType]) {
          typeCount[baseType] = 1;
        } else {
          typeCount[baseType]++;
        }

        const uniqueKey =
          typeCount[baseType] === 1
            ? baseType
            : `${baseType} ${typeCount[baseType]}`;
      const breakHours = this.addShiftData.AddShiftBreak / 60;
        shiftTypeMap[uniqueKey] = {
          ...row,
           duration:(row.rowBillableHoursChanged==false )? this.getFinalDuration(
            row.duration,
            breakHours,
            staffBreak
          ): row.duration,
          index: idx,
           breakTime: this.addShiftData.AddShiftBreak
        };
      });

      this.LongShiftTimeSlots = shiftTypeMap;
    }
    console.log(
      "Long shifts rows before creation  " +
        JSON.stringify(this.LongShiftTimeSlots)
    );
  }

  async validateSplitShiftsSegments() {
    console.log("=== VALIDATION start ===");
    try {
      const result = await validateAndEnrichShifts({
        shiftStartDate: this.addShiftData.AddShiftStartDate,
        shiftStartTime: this.addShiftData.AddShiftStartTime,
        shiftEndDate: this.addShiftData.AddShiftEndDate,
        shiftEndTime: this.addShiftData.AddShiftEndTime,
        segmentsJson: JSON.stringify(this.AddShiftAndServices),
        staffId: this.addShiftData.AddShiftStaffValue,
        
      });

      console.log("=== VALIDATION RESULT ===");
      console.log("isValid:", result.isValid);
      console.log("errorMessage:", result.errorMessage);
      console.log(
        "enrichedSegments count:",
        result.enrichedSegments ? result.enrichedSegments.length : 0
      );
      console.log("Full validation result:", JSON.stringify(result));

      if (result.isValid) {
        console.log("✅ Validation successful");

        // Update AddShiftAndServices with enriched values
        this.AddShiftAndServices = this.AddShiftAndServices.map((rec) => {
          let segmentResult = result.enrichedSegments.find(
            (seg) => seg.id === rec.id
          );

          if (segmentResult) {
            if (
              this.addShiftData.AddShiftType != "Sleepover Shift" &&
              segmentResult.duration > this.addshiftMaxDuration && this.addshiftMaxDuration  !=0
   
            ) {
              this.confirMationMessage(
                "Error",
                "This shift exceeds the maximum allowed duration of " +
                  this.addshiftMaxDuration +
                  " hours. Please shorten the shift or contact your Facility Admin to override this restriction.",
                "Error"
              );
            }

            return {
              ...rec,
              billablehours: segmentResult.duration,
              startdate: segmentResult.startDate,
              enddate: segmentResult.endDate,
              hourlyrate: segmentResult.hourlyRate
            };
          } else {
            console.warn(
              "No matching enriched segment found for record ID:",
              rec.id
            );
            return rec;
          }
        });

        console.log(
          "Updated AddShiftAndServices:",
          JSON.stringify(this.AddShiftAndServices)
        );
        return true; // indicate success
      } else {
        console.error("❌ Validation failed:", result.errorMessage);
        this.confirMationMessage("Info", result.errorMessage, "Info");
        return false; // indicate failure
      }
    } catch (error) {
      console.error("=== VALIDATION ERROR ===");
      console.error("Error message:", error.message);
      console.error(
        "Error body:",
        error.body ? JSON.stringify(error.body) : "No body"
      );
      console.error("Error stack:", error.stack);

      if (
        error.body &&
        error.body.message &&
        error.body.message.includes("Unable to find Apex action method")
      ) {
        console.error("❌ APEX METHOD NOT FOUND - Check class/method name");
        console.error(
          "Expected method: SplitShiftValidations.validateAndEnrichShifts"
        );
      }
      return false;
    }
  }

  handleAddressSelection(event) {
    const addressType = event.currentTarget.dataset.type;
    const index = parseInt(event.currentTarget.dataset.index, 10);
    this.activeRowIndex = index;

    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        return {
          ...row,
          addressType: addressType,
          // Clear any existing address when changing type
          address: null,
          facilityIconClass:
            addressType === "facility"
              ? "material-icons add-icon selected-address-icon-facility"
              : "material-icons add-icon",
          participantIconClass:
            addressType === "participant"
              ? "material-icons add-icon selected-address-icon-participant"
              : "material-icons add-icon",
          newIconClass:
            addressType === "new"
              ? "material-icons add-icon selected-address-icon-new"
              : "material-icons add-icon"
        };
      }
      return row;
    });

    if (addressType === "facility") {
      this.handleFacilityAddressSelection(index);
      this.facilityAddressDisable = true;
      this.isDisableParticipantCheckBox = false;
      this.newAddressDisable = true;
    } else if (addressType === "participant") {
      this.handleParticipantAddressSelection();
      this.facilityAddressDisable = true;
      this.isDisableParticipantCheckBox = false;
      this.newAddressDisable = true;
    } else if (addressType === "new") {
      this.addNewAddressCheckBox = true;
      this.activeRowIndex = index;
      this.addShiftData.AddShiftEnterOtherLocation = true;
      this.addShiftData.AddShiftParticipantAddressCheckbox = false;
      this.facilityAddressCheckbox = false;
      this.participantAddressCheckBox = false;
      this.facilityAddressDisable = true;
      this.isDisableParticipantCheckBox = false;
      this.newAddressDisable = false;
      this.EmptyAddressFields();
    }
  }

  async getFacilityAddress(facilityId) {
    try {
      const result = await getFacilityAddress({ facilityId: facilityId });

      if (result && result.length > 0) {
        const facility = result[0];
        const addressData = {
          street: facility.Address__Street__s,
          citySuburb: facility.Address__City__s,
          provinceState: facility.Address__StateCode__s,
          postalcode: facility.Address__PostalCode__s,
          country:
            facility.Address__CountryCode__s == "AU"
              ? "Australia"
              : facility.Address__CountryCode__s
        };

        return {
          success: true,
          address: addressData,
          facility: facility
        };
      } else {
        return {
          success: false,
          error: "No facility found with the provided ID"
        };
      }
    } catch (error) {
      console.error("Error fetching facility address:", error);
      return {
        success: false,
        error: error.message || "Failed to fetch facility address"
      };
    }
  }

  async fetchGeocode(addressData) {
    try {
      console.log("this.street >>", addressData.street);
      console.log("this.city >>", addressData.citySuburb);
      console.log("this.postalCode >>", addressData.postalcode);

      const fullAddress = `${addressData.street}, ${addressData.citySuburb} ${addressData.postalcode}, ${addressData.country || "AU"}`;
      const apiKey = GOOGLE_API_KEY;
      const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${apiKey}`;

      console.log("Fetching geocode for:", fullAddress);

      const response = await fetch(endpoint);
      const data = await response.json();

      console.log("Geocode API response:", data);

      if (data.status === "OK" && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        const geocodedAddress = {
          ...addressData,
          latitude: location.lat,
          longitude: location.lng
        };

        console.log("Parsed coordinates:", location.lat, location.lng);
        console.log("Geocoded address:", JSON.stringify(geocodedAddress));
        this.jsonData2 = [
          { coords: { latitude: location.lat, longitude: location.lng } }
        ];

        console.log(
          "jsonData prepared for map:",
          JSON.stringify(this.jsonData2)
        );

        // ✅ Call your existing function
        this.setLatitudeLongitudeMarkersOnly();

        return {
          success: true,
          address: geocodedAddress,
          rawResponse: data
        };
      } else {
        console.warn("No geocode results found or status not OK");
        return {
          success: false,
          error: data.status || "Geocoding failed",
          rawResponse: data
        };
      }
    } catch (error) {
      console.error("Error calling Geocode API:", error);
      return {
        success: false,
        error: error.message || "Failed to fetch geocode"
      };
    }
  }

  // Usage in your original method
  async fetchFacilityAddressAndGeocode() {
    const facilityId = this.addShiftData.AddShiftFacilityValue;
    const facilityResult = await this.getFacilityAddress(facilityId);

    if (facilityResult.success) {
      this.address = { ...this.address, ...facilityResult.address };

      // Fetch geocode for the address
      const geocodeResult = await this.fetchGeocode(this.address);
      if (geocodeResult.success) {
        this.address = { ...this.address, ...geocodeResult.address };
      } else {
        console.warn("Geocoding failed:", geocodeResult.error);
      }
      this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
        ...row,
          address: this.address,
        addressSource: "Facility"
      }));
      console.log(
        " this.AddShiftAndServices ==>  " +
          JSON.stringify(this.AddShiftAndServices)
      );
    } else {
      console.error("Failed to get facility address:", facilityResult.error);
    }
  }

  async handleFacilityAddressSelection(index) {
    const facilityId = this.addShiftData.AddShiftFacilityValue;

    const facilityResult = await this.getFacilityAddress(facilityId);

    if (facilityResult.success) {
      // Update the row with facility address
      this.updateRowAddress(index, facilityResult.address, "Facility");
      console.log("Row address updated successfully");

      console.log("Fetching geocode for facility address...");
      this.addNewAddressCheckBox = false;
      this.addShiftData.AddShiftEnterOtherLocation = false;
      this.addShiftData.AddShiftParticipantAddressCheckbox = false;
      this.facilityAddressCheckbox = true;
      this.participantAddressCheckBox = false;
      // Fetch geocode for the address
      const geocodeResult = await this.fetchGeocode(facilityResult.address);

      if (geocodeResult.success) {
        // Update row with geocoded coordinates if needed
        this.updateRowWithGeocode(index, geocodeResult.address);
        console.log("Row geocode update completed");
      } else {
        console.log("Geocode failed with error:", geocodeResult.error);
      }
    } else {
      console.error("Failed to get facility address:", facilityResult.error);
      console.error("Error details:", JSON.stringify(facilityResult));
    }

    console.log("handleFacilityAddressSelection completed for index:", index);
  }

  // Helper method to update row with geocode data
  updateRowWithGeocode(index, geocodedAddress) {
    console.log("updateRowWithGeocode called with index:", index);

    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        console.log("Updating row at index:", i);
        const updatedRow = {
          ...row,
          address: {
            ...row.address,
            latitude: geocodedAddress.latitude,
            longitude: geocodedAddress.longitude
          }
        };
        console.log(
          "Updating row adress  at index:",
          JSON.stringify(updatedRow)
        );
        this.address = {
          latitude: geocodedAddress.latitude,
          longitude: geocodedAddress.longitude,
          street: row.address.street,
          citySuburb: row.address.citySuburb,
          postalcode: row.address.postalcode,
          provinceState: row.address.provinceState,
          country: row.address.country || "Australia"
        };

        return updatedRow;
      }

      return row;
    });

    console.log(
      "AddShiftAndServices after geocode update:",
      JSON.stringify(this.AddShiftAndServices)
    );
    console.log(
      "Geocoded address in facility change:",
      JSON.stringify(this.AddShiftAndServices)
    );
  }

  // Helper method to update row address
  updateRowAddress(index, addressData, source) {
    console.log(
      "updateRowAddress called with index:",
      index,
      "source:",
      source
    );

    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        console.log("Updating row at index:", i);
        const updatedRow = {
          ...row,
          address: addressData,
          addressSource: source,
          addressDisplay: `${addressData.street}, ${addressData.citySuburb}, ${addressData.provinceState}, ${addressData.postalcode}`
        };
        console.log("Row after address update:", JSON.stringify(updatedRow));
        return updatedRow;
      }
      return row;
    });

    console.log(
      "AddShiftAndServices after address update:",
      JSON.stringify(this.AddShiftAndServices)
    );
  }

  // Usage for participant address with geocoding
  async getParticipantAddress(participantId) {
    try {
      const result = await getClientById({ recordId: participantId });

      if (result && result.length > 0) {
        const participant = result[0];
        const addressData = {
          street: participant.Address__Street__s,
          citySuburb: participant.Address__City__s,
          provinceState: participant.Address__StateCode__s,
          postalcode: participant.Address__PostalCode__s,
          country:
            participant.Address__CountryCode__s == "AU"
              ? "Australia"
              : participant.Address__CountryCode__s
        };

        return {
          success: true,
          address: addressData,
          participant: participant
        };
      } else {
        return {
          success: false,
          error: "No participant found with the provided ID"
        };
      }
    } catch (error) {
      console.error("Error fetching participant address:", error);
      return {
        success: false,
        error: error.message || "Failed to fetch participant address"
      };
    }
  }

  async handleParticipantAddressSelection() {
    try {
      const participantId = this.serviceParticipant; // use tracked variable instead of index
      if (!participantId) {
        console.error("No participant selected");
        return;
      }

      // Fetch participant address
      const participantResult = await this.getParticipantAddress(participantId);

      if (!participantResult.success) {
        console.error(
          "Failed to get participant address:",
          participantResult.error
        );
        this.EmptyAddressFields();
        this.participantAddressCheckBox = false;
        this.confirMationMessage(
          "Error",
          "Please select a valid participant",
          "Error"
        );
        this.isDisableSaveButton = true;
        return;
      }

      const addressData = participantResult.address;

      // Fetch geocode for the address
      const geocodeResult = await this.fetchGeocode(addressData);

      let finalAddress = { ...addressData };
      if (geocodeResult.success) {
        finalAddress = {
          ...finalAddress,
          latitude: geocodeResult.address.latitude,
          longitude: geocodeResult.address.longitude
        };
      }

      // Update all rows with this address
      this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
        ...row,
        address: finalAddress,
        addressSource: "Participant",
        addressDisplay: `${finalAddress.street}, ${finalAddress.citySuburb}, ${finalAddress.provinceState}, ${finalAddress.postalcode}`
      }));

      // Update top-level this.address
      this.address = {
        latitude: finalAddress.latitude,
        longitude: finalAddress.longitude,
        street: finalAddress.street,
        citySuburb: finalAddress.citySuburb,
        postalcode: finalAddress.postalcode,
        provinceState: finalAddress.provinceState,
        country: finalAddress.country || "Australia"
      };

      // Update UI flags
      this.addNewAddressCheckBox = false;
      this.addShiftData.AddShiftEnterOtherLocation = true;
      this.addShiftData.AddShiftParticipantAddressCheckbox = true;
      this.facilityAddressCheckbox = false;
      this.participantAddressCheckBox = true;

      // Enable save button
      this.isDisableSaveButton = false;

      console.log(
        "All rows updated with participant address:",
        JSON.stringify(this.AddShiftAndServices)
      );
      console.log("Top-level address:", JSON.stringify(this.address));
    } catch (error) {
      console.error("Error in handleParticipantAddressSelection:", error);
      this.EmptyAddressFields();
      this.confirMationMessage(
        "Error",
        "Something went wrong while fetching address",
        "Error"
      );
      this.isDisableSaveButton = true;
    }
  }

  async addressInputChange(event) {
    console.log("addressInputChange called, splitShift:", this.splitShift);
    console.log("Event detail:", JSON.stringify(event.detail));
      setTimeout(() =>  this.validateAddress(), 300);

    if (this.splitShift) {
      // splitShift = true → Table row address (for split shifts)
      await this.updateTableRowAddress(event.detail);
    } else {
      // splitShift = false → Main address (for regular shifts)
      await this.updateMainAddress(event.detail);
    }

    console.log("addressInputChange completed");
  }

  async updateMainAddress(addressDetail) {
    console.log("Updating main address");
    return await this.updateAddress(addressDetail, true);
  }

  // Simplified table row address update
  async updateTableRowAddress(addressDetail) {
    console.log(
      "Updating table row address, activeRowIndex:",
      this.activeRowIndex
    );

    if (this.activeRowIndex !== null) {
      return await this.updateAddress(
        addressDetail,
        false,
        this.activeRowIndex
      );
    } else {
      console.warn("No active row index found for address update");
      return false;
    }
  }

  // Unified method to update address (main or table row)
  async updateAddress(addressDetail, isMainAddress = true, index = null) {
    if (!isMainAddress) {
      // Changed from isMainAddress to !isMainAddress
      // Update table row address (for split shifts)
      if (index !== null) {
        this.updateRowAddressFromEvent(index, addressDetail);
        console.log("Table row address updated successfully");

        // Fetch geocode for table row
        const rowAddress = this.AddShiftAndServices[index].address;
        return await this.fetchGeocodeForAddress(rowAddress, false, index);
      } else {
        console.warn("No active row index found for address update");
        return false;
      }
    } else {
      // Update main address (for regular shifts)
      this.address = {
        ...this.address,
        street: addressDetail.street,
        citySuburb: addressDetail.city,
        postalcode: addressDetail.postalCode,
        provinceState: addressDetail.province,
        country: addressDetail.country || "Australia"
      };
      console.log("Main address after update:", JSON.stringify(this.address));

      // Fetch geocode for main address
      return await this.fetchGeocodeForAddress(this.address, true);
    }
  }

  // Unified geocode method
  async fetchGeocodeForAddress(
    addressData,
    isMainAddress = true,
    index = null
  ) {
    console.log("Fetching geocode for address...");
    const geocodeResult = await this.fetchGeocode(addressData);

    if (geocodeResult.success) {
      if (!isMainAddress && index !== null) {
        this.updateRowWithGeocode(index, geocodeResult.address);
        console.log("Table row geocode completed");
      } else if (isMainAddress) {
        this.address = { ...this.address, ...geocodeResult.address };
          this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
        ...row,
        address: this.address,
        addressSource: "New",
       
      }));
        console.log("Main address geocode completed");
      }
      return true;
    }
    console.log("Geocode failed");
    return false;
  }

  // Simplified main address update

  // Shared helper method to update row address from event
  updateRowAddressFromEvent(index, addressDetail) {
    this.AddShiftAndServices = this.AddShiftAndServices.map((row, i) => {
      if (i === index) {
        const updatedAddress = {
          ...row.address,
          street: addressDetail.street,
          citySuburb: addressDetail.city,
          postalcode: addressDetail.postalCode,
          provinceState: addressDetail.province,
          country: addressDetail.country || "Australia"
        };

        return {
          ...row,
          address: updatedAddress,
          addressSource: "New",
          addressDisplay: `${addressDetail.street}, ${addressDetail.city}, ${addressDetail.province}, ${addressDetail.postalCode}`
        };
      }
      return row;
    });
    this.activeRowIndex = null;
  }
  handleShiftCreationParticipantView(event) {
    // this.shiftCreationParticipantView = true;
    this.isStaffView = false;
  }
  handleParticipantViewBack() {
    this.isStaffView = true;
    this.isHome = true;
    this.isParticipanTViewEnable = true;
  }
  // Handle "Yes" button in fatigue modal
  handleFinalAllocate() {
    if (this.pendingSaveOperation) {
      // Mark the row as fatigue confirmed
      if (this.pendingRowIndex !== null) {
        this.AddShiftAndServices[this.pendingRowIndex].fatigueConfirmed = true;
      }

      this.pendingSaveOperation = false;
      this.fatigueManagementFlag = false;
      this.handleSave(); // Retry the save operation
    } else if (this.pendingAddRowOperation) {
      // Mark the row as fatigue confirmed
      if (this.pendingRowIndex !== null) {
        this.AddShiftAndServices[this.pendingRowIndex].fatigueConfirmed = true;
      }

      this.pendingAddRowOperation = false;
      this.fatigueManagementFlag = false;
      this.continueAddServiceRow(); // Continue adding row
    }
  }

  // Handle "No" button in fatigue modal
  handleDeselectStaff() {
    // Simply remove staff from previous row if it was an add row operation
    if (this.pendingAddRowOperation && this.pendingRowIndex !== null) {
      this.AddShiftAndServices[this.pendingRowIndex].staff = null;
      this.AddShiftAndServices[this.pendingRowIndex].stafflabel =
        "Select Staff";
      this.AddShiftAndServices[this.pendingRowIndex].fatigueConfirmed = false; // Reset fatigue flag
    }
    if (this.addShiftData.AddShiftType === "Custom" || this.splitShift) {
      this.addShiftData.AddShiftStaffValue = null;
    }

    // Reset all flags
    this.pendingSaveOperation = false;
    this.pendingAddRowOperation = false;
    this.pendingStaffName = null;
    this.pendingRowIndex = null;
    this.fatigueManagementFlag = false;
  }

  // Continue adding row after fatigue check
  continueAddServiceRow() {
    // Add new row (rest of the handleAddServiceRow logic without validations)
    this.AddShiftAndServices = [...this.AddShiftAndServices, this.initRow()];

    if (this.splitShift || this.addShiftData.AddShiftType === "Custom") {
      const staffLabel = this.AddShiftAndServices[0].stafflabel;

      if (this.splitShift) {
        this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
          ...row,
          stafflabel: staffLabel,
          staff: this.addShiftData.AddShiftStaffValue
        }));
      }

      if (this.addShiftData.AddShiftType === "Custom") {
        const lastIndex = this.AddShiftAndServices.length - 1;
        let lastRow = { ...this.AddShiftAndServices[lastIndex] };
        lastRow.shifttype = "Morning";
        lastRow.hourlyrate = 0;
        lastRow.rateLabel =
          lastRow.Shift_Type__c === "Sleepover Shift" ? "Allowance" : "Rate";
           lastRow.isCustomShift=lastRow.Shift_Type__c === "Sleepover Shift";
        lastRow.customshiftlabel = "Morning";
        lastRow.billablehours = 0;
        this.AddShiftAndServices[lastIndex] = lastRow;
      }
    }
  }
  getFinalDuration(duration, breakTime, paidBreak) {
    const d = Number(duration) || 0;
    const b = Number(breakTime) || 0;

    console.log("👉 Input Duration:", duration);
    console.log("👉 Input Break:", breakTime);
    console.log("👉 Paid Break flag:", paidBreak);
    console.log("👉 Parsed Duration (d):", d);
    console.log("👉 Parsed Break (b):", b);
 
    if (paidBreak === true) {
      console.log("✅ Staff has paid break → Returning Duration only");
      return Number(d.toFixed(2));
    } else {
  
        console.log("❌ Staff does NOT have paid break → Subtracting Break");
        console.log(`⏱ Final Duration = ${d} - ${b} = ${d - b}`);

        return Number(Math.max(0, d - b).toFixed(2));
      
    }
  }
stopPropagation(event) {
    event.stopPropagation();
  }
get formattedAddress() {
  const parts = [
      this.address?.street,
      this.address?.citySuburb,
      this.address?.provinceState,
      this.address?.postalcode
  ].filter(part => part && part.trim() !== '');
  return parts.join(', ');
}

get getFirstCellClass() {
    let classString = "firstcellwidth";

    // Append the specific class for the fortnightly width change
    if (this.selectedViewType === 'fortnightly') {
        classString += " fortnightly-cell-width";
    }

    return classString;
}

get getStaffCellClass() {
    let classString = "staffcellwidth";

    // Append the specific class for the fortnightly width change
    if (this.selectedViewType === 'fortnightly') {
        classString += " fortnightly-cell-width";
    }

    return classString;
}


get getNameClass() {
    let classString = "name";

    // Append the specific class for the fortnightly font size change
    if (this.selectedViewType === 'fortnightly') {
        classString += " fortnightly-name-font";
    }

    return classString;
}

get getAddIconClass() {
    let classString = "material-icons add-icon";

    // Append the specific class for the fortnightly font size change
    if (this.selectedViewType === 'fortnightly') {
        classString += " add-icon-fortnightly-15px";
    }

    return classString;
}

get getOverflowTextClass() {
    let classString = "overflowtext";

    // Append the specific class for the fortnightly max-width change
    if (this.selectedViewType === 'fortnightly') {
        classString += " fortnightly-overflow-width";
    }

    return classString;
}

get getFontSizeClass() {
    let classString = "overflowtext";

    // Append the specific class for the fortnightly max-width change
    if (this.selectedViewType === 'fortnightly') {
        classString += " fortnightly-font-size";
    }

    return classString;
}

get dayCellClass() {
    return this.selectedViewType === 'fortnightly'
        ? 'day-cell-header fortnightly'
        : 'day-cell-header';
}

get infoClass() {
    return this.selectedViewType === 'fortnightly'
        ? 'info fortnight-view'
        : 'info';
}

// get rosterTableClass() {

//     let cls = this.selectedViewType === 'fortnightly'
//         ? 'slds-table fortnightly-scroll-container'
//         : 'slds-table';

//     if (this.isPrintMode && this.selectedViewType === 'fortnightly') {
//         cls += 'slds-table participant-print-fortnight';
//     }

//     return cls;
// }

get rosterTableClass() {
    if (this.isPrintMode) {
        if (this.selectedViewType === 'fortnightly') {
            return 'slds-table participant-print-fortnight print-fortnight';
        }
        return 'slds-table participant-print-week print-week';
    }

    return this.selectedViewType === 'fortnightly'
        ? 'slds-table fortnightly-scroll-container'
        : 'slds-table';
}
handleBodyScroll(event) {
    if (this.selectedViewType === 'fortnightly') {
        const target = event.target;
        const headerWrapper = this.template.querySelector('.header-scroll-wrapper');
        if (headerWrapper) {
            headerWrapper.scrollLeft = target.scrollLeft;
        }
    }
}

handleCloseUnassigned() {
    this.unassignedFlagConfirmation = false;
    this.isShowSpinner = false;
    this.handleUnassignedConfirmationCompleted=false;
 }
  handleUnassignedFinalAllocate() {
    console.log('handleUnassignedFinalAllocate');
    this.isShowSpinner = true;
    setTimeout(() => {
      this.isShowSpinner = false;
    }, 2500);

    
    this.unassignedFlagConfirmation = false;
    this.handleUnassignedConfirmationCompleted=true;
    this.AddShiftAndServices = this.AddShiftAndServices.map((row) => ({
        ...row,
        unAssignedServiceCreation: row.staff == null, 
    }));

    console.log(
      'addShiftService ' + JSON.stringify(this.AddShiftAndServices) 
    );

      this.handleSave(); 
  }

  parseOriginalShiftTimes(rangeStr) {
      console.log('rangeStr ==>'+rangeStr);
  
      if (!rangeStr || !rangeStr.includes("-")) {
          return { start: null, end: null };
      }
  
      const parts = rangeStr.split("-");
  
      const startTime = parts[0].trim(); // "9:00 AM"
      const endTime   = parts[1].trim(); // "10:00 PM"
  
      console.log("Parsed Original Start:", startTime);
      console.log("Parsed Original End:", endTime);
  
      return {
          start: startTime,
          end: endTime
      };
  }
  
  recalculateBrokenExcessHours(endTimeChange) {
  
      console.log("========== BROKEN SHIFT DEBUG START ==========");
  
      // Only run for broken shifts
      if (!this.orignalShiftTime) {
          console.log("❌ originalShiftTime is missing");
          return;
      }
  
    
  
      // Convert original shift start to 24h
      let shiftStart24 = this.convertTo24HourFormat(
          this.orignalShiftTime.toLowerCase()
      );
  
      // remove Z just in case
     // Convert BOTH times to 24h ISO-safe format
      let endTime24 = this.convertTo24HourFormat(
          endTimeChange.toLowerCase()
      );
  
     
  
      let startTimeClean = shiftStart24?.replace("Z", "");
      let endTimeClean   = endTime24?.replace("Z", "");
  
      let startString = `${this.addShiftData.AddShiftEndDate}T${startTimeClean}`;
      let endString   = `${this.addShiftData.AddShiftEndDate}T${endTimeClean}`;
  
  
      let startDT = new Date(startString);
      let endDT   = new Date(endString);
  
  
  
      // Handle overnight scenario
      if (endDT <= startDT) {
        //  console.log("🌙 Overnight detected — adding 1 day to endDT");
          endDT.setDate(endDT.getDate() + 1);
      }
  
      let spanHours =
          (endDT.getTime() - startDT.getTime()) / (1000 * 60 * 60);
  
      let excess = spanHours > 12 ? (spanHours - 12) : 0;
       console.log("🔄 Broken Shift Span:", spanHours, " Excess:", excess);
      console.log("========== BROKEN SHIFT DEBUG END ==========");
  
      let extraHours = Number(excess.toFixed(2));
      let rate       = extraHours <= 0 ? 0 :  this.AddShiftAndServices[0].hourlyrate;
      let wages      = Number((rate * extraHours).toFixed(2));
  
      console.log("✅ recalculated extraHours:", extraHours);
      console.log("✅ recalculated rate:", rate);
      console.log("✅ recalculated wages:", wages);
  
      // ⚡ IMPORTANT: Assign NEW OBJECT reference (triggers UI refresh)
      this.extendedBrokenMeta = {
          extraHours: extraHours,
          hourlyRate: rate,
          brokenExtendedWages: wages
      };
      this.AddShiftAndServices[0].brokenExtendedWages = wages;
      this.AddShiftAndServices[0].doubleRate = rate;
      this.AddShiftAndServices[0].extraHours = extraHours;
  
  
      // control UI visibility
      this.showExtendedBrokenUI = extraHours > 0;
  
     
  }
  
  async recalculateMinimumEngagement(editStartAMPM, editedEndAMPM) {
  
      console.log("===== MIN ENG (APEX FETCH) START =====");
  
      console.log("🔎 Incoming editStartAMPM >>>", editStartAMPM);
      console.log("🔎 Incoming editedEndAMPM >>>", editedEndAMPM);
      console.log("🔎 AddShiftId >>>", this.addShiftData?.AddShiftId);
      console.log("🔎 AddShiftEndDate >>>", this.addShiftData?.AddShiftEndDate);
  
      try {
  
          // 🔥 Call Apex
          const brokenShiftData = await getBrokenShiftsData({
              AddshiftId: this.addShiftData.AddShiftId
          });
  
          console.log("🔎 brokenShiftData RAW >>>", JSON.stringify(brokenShiftData));
  
          if (!brokenShiftData || !brokenShiftData.length) {
              console.log("❌ No broken shift records returned");
              return;
          }
  
          // 🔎 Helper to convert AM/PM to Date
          const toDate = (timeAMPM) => {
  
              console.log("🕒 toDate INPUT >>>", timeAMPM);
              console.log("🕒 typeof INPUT >>>", typeof timeAMPM);
  
              const t24 = this.convertTo24HourFormat(
                  timeAMPM.toLowerCase()
              ).replace("Z","");
  
              console.log("🕒 converted 24hr >>>", t24);
  
              const dateStr = `${this.addShiftData.AddShiftEndDate}T${t24}`;
              console.log("🕒 Final Date String >>>", dateStr);
  
              return new Date(dateStr);
          };
  
          let totalWorkedHours = 0;
          let editedBaseDuration = 0;
  
          brokenShiftData.forEach((seg, index) => {
  
              console.log("========== LOOP START ==========");
              console.log("Row Index >>>", index);
              console.log("Start_time_Formula__c >>>", seg.Start_time_Formula__c);
              console.log("End_time_formula__c >>>", seg.End_time_formula__c);
  
              let startAMPM = seg.Start_time_Formula__c;
              let endAMPM   = seg.End_time_formula__c;
  
              console.log("Comparing START >>>", startAMPM, " WITH EDIT >>>", editStartAMPM);
  
              // 🔥 Detect edited row by START TIME
              if (
                  startAMPM?.trim()?.toLowerCase() ===
                  editStartAMPM?.trim()?.toLowerCase()
              ) {
                  console.log("✅ MATCHED EDITED SEGMENT — Replacing End Time");
                  endAMPM = editedEndAMPM;
              }
  
              console.log("Final START used >>>", startAMPM);
              console.log("Final END used >>>", endAMPM);
  
              let startDT = toDate(startAMPM);
              let endDT   = toDate(endAMPM);
  
              console.log("startDT >>>", startDT);
              console.log("endDT >>>", endDT);
  
              if (endDT <= startDT) {
                  console.log("🌙 Overnight detected — adding 1 day");
                  endDT.setDate(endDT.getDate() + 1);
              }
  
              let duration =
                  (endDT.getTime() - startDT.getTime()) / (1000 * 60 * 60);
  
              console.log("Calculated duration >>>", duration);
  
              totalWorkedHours += duration;
  
              if (
                  startAMPM?.trim()?.toLowerCase() ===
                  editStartAMPM?.trim()?.toLowerCase()
              ) {
                  editedBaseDuration = duration;
                  console.log("🎯 editedBaseDuration updated >>>", editedBaseDuration);
              }
  
              console.log("========== LOOP END ==========");
          });
  
          console.log("🔢 totalWorkedHours FINAL >>>", totalWorkedHours);
  
          let uplift = totalWorkedHours < 2 ? (2 - totalWorkedHours) : 0;
  
          console.log("📈 uplift calculated >>>", uplift);
  
          // 🔹 Apply uplift ONLY to LAST service row
          const lastIndex = this.AddShiftAndServices.length - 1;
  
          console.log("🧩 Last Row Index >>>", lastIndex);
  
          let lastRow = { ...this.AddShiftAndServices[lastIndex] };
  
          console.log("🧩 Last Row BEFORE >>>", JSON.stringify(lastRow));
  
          lastRow.isMinimumEngagementApplied = uplift > 0;
          lastRow.billablehours = editedBaseDuration + uplift;
  
         lastRow.amount = ( (lastRow.unitprice || 0) *(lastRow.eachUnitService ? 1 : (lastRow.billablehours || 0))).toFixed(2);
  
          console.log("🧩 Last Row AFTER >>>", JSON.stringify(lastRow));
  
          this.AddShiftAndServices = this.AddShiftAndServices.map((row, idx) =>
              idx === lastIndex ? lastRow : row
          );
  
          console.log("===== MIN ENG (APEX FETCH) END SUCCESS =====");
  
      } catch (error) {
          console.error("❌ Error fetching broken shifts:", error);
      }
  }

  get showMinimumEngagementMessage() {

    return this.AddShiftAndServices?.some(
        row => row.isMinimumEngagementApplied === true
    );
}

  async handleFormsIconClick(event){
    this.allParticipantForms=[];
    this.selectedParticipantForms=[];
      const index = parseInt(event.currentTarget.dataset.index,10);
      const row = this.AddShiftAndServices[index];
      console.log('row.selectedForms' +JSON.stringify(row.selectedForms));
  
      if(!row.participant){
         this.confirMationMessage(
          "Warning",
          "Please select a "+this.participantPreferredName+" before opening Forms.",
          "Warning"
         );
  
          return;
      }
  
      this.currentRowIndex = index;
  
      try{
      
          const result = await getParticipantForms({
              participantId : row.participant
          });
            console.log(' participants form ' +JSON.stringify(result));
            if(!result || result.length === 0){
                this.confirMationMessage(
                    "Warning",
                    "No Forms available for the selected " + this.participantPreferredName + ".",
                    "Warning"
                );
                return; // do NOT open popup
        }
  
          this.allParticipantForms = result.map(f => ({
              ...f,
              isSelected : (row.selectedForms || []).includes(f.formId)
          }));
  
          this.selectedParticipantForms = [...(row.selectedForms || [])];
  
          this.showFormsModal = true;
           console.log('allParticipantForms in in handleFormsIconClick ==>' +JSON.stringify(this.allParticipantForms));
          console.log('selectedParticipantForms in handleFormsIconClick ==>' +JSON.stringify(this.selectedParticipantForms));
  
      }catch(e){
          console.error(e);
      }
  }
  
    handleFormSelection(event){
  
        const formId = event.target.value;
        const isChecked = event.target.checked;
  
        if(isChecked){
            this.selectedParticipantForms.push(formId);
        }else{
            this.selectedParticipantForms =
                this.selectedParticipantForms.filter(id => id !== formId);
        }
  
        // update UI selection
        this.allParticipantForms = this.allParticipantForms.map(f => ({
            ...f,
            isSelected : this.selectedParticipantForms.includes(f.formId)
        }));
         console.log('allParticipantForms in in form slection ==>' +JSON.stringify(this.allParticipantForms));
          console.log('selectedParticipantForms in in form slection ==>' +JSON.stringify(this.selectedParticipantForms));
    }
  
    applySelectedForms(){
  
      const index = this.currentRowIndex;
  
      this.AddShiftAndServices = this.AddShiftAndServices.map((row,i)=>{
  
          if(i === index){
  
              const formsIconClass =
                  this.selectedParticipantForms.length > 0
                  ? "material-icons add-icon selected-address-icon-participant"
                  : "material-icons add-icon";
  
              return {
                  ...row,
                  selectedForms : [...this.selectedParticipantForms],
                  formsIconClass : formsIconClass
              };
          }
          return row;
      });
      console.log('Forms data after selction ==>' +JSON.stringify(this.AddShiftAndServices));
  
      this.closeFormsModal();
  }
  
  closeFormsModal(){
      this.showFormsModal = false;
      this.currentRowIndex = null;
  }


  handleChildSelection(event){
  
      const selectedDates = event.detail.selectedDates;
      console.log('Parent received selected dates', JSON.stringify(selectedDates));
      this.recuringShiftsToDelete=selectedDates;
   
  }
  get showRecurringIcon() {
      //console.log('Checklistrows:', JSON.stringify(this.ChekListrows));
      //console.log('shiftDeleteCOnfirmationInfo:', JSON.stringify(this.shiftDeleteCOnfirmationInfo));
  
      return (
          (this.ChekListrows?.length ?? 0) > 0 &&
          this.shiftDeleteCOnfirmationInfo?.recurStatus === true && this.isEditShiftScreenFlag == true
      );
  }
  async handleOpenRecurChecklist(){
      console.log('recuring shifts to previously selcted==>'+JSON.stringify(this.recuringShiftsToDelete));
        console.log('this.shiftDeleteCOnfirmationInfo.refId==>'+this.shiftDeleteCOnfirmationInfo.refId);
      this.openRecurCheckList=true;
      const recurDates = await getRecurringShiftDates({
          refId: this.shiftDeleteCOnfirmationInfo.refId
          });
          console.log('recurDates in check list ==>'+JSON.stringify(recurDates));
           this.recurringDatesForChild=recurDates;
           this.recurredShiftsDelete=this.recurringDatesForChild.length>0;
  }
  closeWarningMessageForCheckList(){
    this.openRecurCheckList=false;
     console.log('recuring shifts to delete ==>'+JSON.stringify(this.recuringShiftsToDelete));
  }
  
  
  updateChecklistInRecurring(){
  
      updateRecurringShiftChecklist({
          refId: this.shiftDeleteCOnfirmationInfo.refId,
          recuringShiftsToDelete: this.recuringShiftsToDelete,
          checklistJson: JSON.stringify(this.ChekListrows),
           deletedChecklistJson: JSON.stringify(this.deletedChecklist)
      })
      .then((result) => {
  
          console.log('Checklist updated successfully');
  
          this.confirMationMessage(
              "Success",
              "Recurring checklist updated successfully.",
              "success"
          );
  
      })
      .catch((error) => {
  
          console.log('Error updating checklist => ', JSON.stringify(error));
  
          this.confirMationMessage(
              "Error",
              "Error updating recurring checklist.",
              "error"
          );
  
      });
  }

get getTypeIconClass() {
    // Start with the classes based on isExpandedView (which likely corresponds to fortnightly)
    let classString = this.isExpandedView
      ? "material-icons shiftTypeIcon"
      : "material-icons shiftTypeIcon";

    // ⭐ Check selectedViewType and append the font size class
    if (this.selectedViewType === 'fortnightly') {
        classString += " delete-icon-fortnightly";
    }

    return classString;
}  
 get isDraft() {
        return this.selectedShiftMode === 'Draft';
    }

    get isAssign() {
        return this.selectedShiftMode === 'Active';
    }
     get shiftModeOptions() {
        return [
            { label: 'Draft Shift', value: 'Draft' },
            { label: 'Active Shift', value: 'Active' }
        ];
    }

    // onchange handler
    handleShiftModeChange(event) {
       console.log('Selected Mode:', this.selectedShiftMode);
       event.stopPropagation();
        this.selectedShiftMode = event.target.value;
        console.log('Selected Mode:', this.selectedShiftMode);
         this.saveCreateShiftState();
    }
  

  async getDayDetailsData(startDate, endDate, orgId) {
      try {
          if (!startDate || !endDate || !orgId) {
              console.warn('Missing parameters for getDayDetails');
              return [];
          }
  
          const result = await getDayDetails({
              startDate,
              endDate,
              orgId
          });
  
          if (!result || result.length === 0) {
              console.warn('No day details returned');
              return [];
          }
  
          return result;
  
      } catch (error) {
          console.error('Error in getDayDetailsData:', error);
          throw error; // important for reuse
      }
  }

  get hasUnavailableStaff() {
    return this.unavailableStaffNames && this.unavailableStaffNames.length > 0;
}

get hasRejectedStaff() {
    return this.rejectedStaffNames && this.rejectedStaffNames.length > 0;
}
get hasFatigueStaff() {
    return this.fatigueStaffNames && this.fatigueStaffNames.length > 0;
}
get hasSchadsSleepoverWarning() {
    return this.schadsSleepoverWarningStaff?.length > 0;
}
get hasUnavailableMarkedStaff() {
    return this.unavailableMarkedStaff &&this.unavailableMarkedStaff.length > 0;
}

get getDropdownClass() {
  let baseClass =
    "dropdown-label slds-button slds-button_neutral slds-text-align_left slds-p-horizontal_xx-small";

  console.log('getDropdownClass called → disablePostInsertButtons:', this.disablePostInsertButtons);

  const finalClass = this.disablePostInsertButtons == true
    ? baseClass + " disabled-class"
    : baseClass;

  console.log('getDropdownClass result →', finalClass);

  return finalClass;
}

get serviceTypeDropDownclass() {
  const baseClass =
    "dropdown-label slds-button slds-button_neutral slds-p-horizontal_xx-small slds-grid slds-align_absolute-center";

  console.log('serviceTypeDropDownclass called → disablePostInsertButtons:', this.disablePostInsertButtons);

  const finalClass = this.disablePostInsertButtons == true
    ? baseClass + " disabled-class"
    : baseClass;

  console.log('serviceTypeDropDownclass result →', finalClass);

  return finalClass;
}

get serviceItemDropDownClass() {
    const baseClass =
        "dropdown-label slds-button slds-button_neutral slds-p-horizontal_xx-small slds-grid slds-align_absolute-center";

    return this.addShiftData?.AddShiftStatus === "Cancelled"
        ? `${baseClass} disabled-class`
        : baseClass;
}

 onServiceKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c') {
        console.log('📋 Selected Services:', this._selectedServiceList);
    }
}
handleServiceCopyClick(event) {

    // 🔹 Ctrl check
    if (!(event.ctrlKey || event.metaKey)) {
        console.log('⛔ Ignored click (no Ctrl)');
        return;
    }

    event.stopPropagation();

    const serviceId = event.currentTarget.dataset.serviceid;
    const participantId = event.currentTarget.dataset.participantid;
    const day = event.currentTarget.dataset.day;
    const shiftId=event.currentTarget.dataset.shiftwithstaffid;

    const key = `${participantId}_${day}_${serviceId}`;

   // console.log('🟡 Clicked:', { serviceId, participantId, day });

    if (!this._selectedServiceMap) {
        this._selectedServiceMap = new Map();
        console.log('🆕 Map initialized');
    }

    // 🔁 toggle
    let action = '';

    if (this._selectedServiceMap.has(key)) {
        this._selectedServiceMap.delete(key);
        action = '❌ Removed';
    } else {
        this._selectedServiceMap.set(key, {
            serviceId,
            participantId,
            day,
            shiftId
        });
        action = '✅ Added';
    }

    const isSelected = this._selectedServiceMap.has(key);

    console.log(`${action}:`, key, '| Selected:', isSelected);

    // 🔥 UI update
    this.updateServiceSelectionUI(key, isSelected);

    this._selectedServiceList = Array.from(this._selectedServiceMap.values());

    console.log('📦 Current Selection Count:', JSON.stringify(this._selectedServiceList));
}

updateServiceSelectionUI(key, isSelected) {

    this.participantData = {
        ...this.participantData,
        Participnat: this.participantData.Participnat.map(participant => ({

            ...participant,

            servicesByDay: participant.servicesByDay.map(day => ({

                ...day,

                services: day.services.map(serv => {

                    const serviceKey = `${participant.participantId}_${day.Shiftdate}_${serv.Id}`;

                    if (serviceKey === key) {

                        const baseClass = (serv.dynamicClass || 'icon-item')
                            .replace(' selected-service', '');

                        return {
                            ...serv,
                            isSelected,
                           dynamicClass: isSelected
                              ? baseClass.includes('selected-service')
                                  ? baseClass
                                  : `${baseClass} selected-service`
                              : baseClass
                        };
                    }

                    return serv;
                })

            }))
        }))
    };

    // force re-render
    this.participantData = JSON.parse(JSON.stringify(this.participantData));
    this.refreshParticipantDataUI();
}

handleDaySelection(event) {

    // ✅ only Ctrl
    if (!(event.ctrlKey || event.metaKey)) {
        console.log('⛔ Ctrl not pressed');
        return;
    }

    event.stopPropagation();

    const clickedDate = event.currentTarget.dataset.weekdate;
    const clickedParticipantId = event.currentTarget.dataset.participantid;

    console.log('🟡 Clicked Date:', clickedDate);

    if (!this._selectedServiceMap) {
        this._selectedServiceMap = new Map();
        console.log('🆕 Map initialized');
    }

    const keysToUpdate = [];
    let matchCount = 0;

    this.participantData.Participnat.forEach(participant => {
       if (participant.participantId !== clickedParticipantId) return;

        const participantId = participant.participantId;

        participant.servicesByDay.forEach(d => {
            (d.services || []).forEach(serv => {

                const key = `${participantId}_${d.Shiftdate}_${serv.Id}`;

                matchCount++;

                if (this._selectedServiceMap.has(key)) {
                    this._selectedServiceMap.delete(key);
                } else {
                    this._selectedServiceMap.set(key, {
                        serviceId: serv.Id,
                        participantId,
                        day: d.Shiftdate,
                        shiftId: serv.shiftWithStaffId
                    });
                }

                keysToUpdate.push(key);
            });
        });
    });

    console.log('🔢 Services Matched:', matchCount);
    console.log('🧩 Keys to update:', keysToUpdate.length);

    // 🔥 batch UI update
    this.updateServiceSelectionBatch(keysToUpdate);

    this._selectedServiceList = Array.from(this._selectedServiceMap.values());

    console.log('📦 Final Selected Count:', this._selectedServiceList.length);
}
updateServiceSelectionBatch(keys) {

    this.participantData = {
        ...this.participantData,
        Participnat: this.participantData.Participnat.map(participant => ({

            ...participant,

            servicesByDay: participant.servicesByDay.map(day => ({

                ...day,

                services: day.services.map(serv => {

                    const key = `${participant.participantId}_${day.Shiftdate}_${serv.Id}`;

                    if (keys.includes(key)) {

                        const isSelected = this._selectedServiceMap.has(key);
                        const baseClass = this.getBaseIconClass();

                        return {
                            ...serv,
                            isSelected,
                           dynamicClass: isSelected
                              ? baseClass.includes('selected-service')
                                  ? baseClass
                                  : `${baseClass} selected-service`
                              : baseClass
                        };
                    }

                    return serv;
                })

            }))
        }))
    };

    // force re-render
    this.participantData = JSON.parse(JSON.stringify(this.participantData));
    this.refreshParticipantDataUI();
}

get showBulkActionBar() {
   
   //  this.staffReassignLabel= "Re-assign "+ this.staffPreferredName
   this.staffReassignLabel= "Assign/Reassign";
    const result =
        this._selectedServiceMap &&
        this._selectedServiceMap.size > 0;


    return result;
}

get calendarPartClass() {

    let cls = this.showBulkActionBar
        ? 'calendar-part custom-scroll bulk-action-cal'
        : 'calendar-part custom-scroll';

    if (this.isPrintMode && this.selectedViewType === 'fortnightly') {
        cls += ' participant-print-calendar';
    }

    return cls;
}


   handleDeselectRosters() {

    console.log('🧹 Clearing all selected roster UI');


    // =====================================================
    // 🔹 PARTICIPANT SERVICE RESET
    // =====================================================

    if (this.participantData?.Participnat?.length) {

        this.participantData = {

            ...this.participantData,

            Participnat:
                this.participantData.Participnat.map(participant => ({

                    ...participant,

                    servicesByDay:
                        participant.servicesByDay.map(day => ({

                            ...day,

                            services:
                                day.services.map(serv => ({

                                    ...serv,

                                    isSelected: false,

                                    dynamicClass:
                                        (serv.dynamicClass || 'icon-item')
                                            .replace(' selected-service', '')
                                }))

                        }))

                }))
        };
    }


    // =====================================================
    // 🔹 CLEAR MAPS
    // =====================================================

   
    if (this._selectedServiceMap) {
        this._selectedServiceMap.clear();
    }

    this._selectedServiceList = [];


    // =====================================================
    // 🔹 FORCE RE-RENDER
    // ====================================================

    this.participantData =
        JSON.parse(JSON.stringify(this.participantData));
    this.refreshParticipantDataUI();

    console.log('✅ All roster selections cleared');
}

checkServiceTypeAndItemMatch() {

    // ====================================
    // GROUP SHIFT VALIDATION
    // ====================================

    if (this.groupShift !== true) {

        this.isEqualAmountCheckboxEnabled = false;
        this.isEqualAmountChecked = false;

        return;
    }

    // ====================================
    // MINIMUM ROWS
    // ====================================

    if (!this.AddShiftAndServices ||
        this.AddShiftAndServices.length < 2) {

        this.isEqualAmountCheckboxEnabled = false;
        this.isEqualAmountChecked = false;

        return;
    }

    // ====================================
    // TAKE FIRST ROW VALUES
    // ====================================

    const firstRow = this.AddShiftAndServices[0];

    const firstServiceType =
        firstRow.servicetypelabel;

    const firstServiceItem =
        firstRow.serviceitemlabel;

    const firstUnitPrice =
        parseFloat(firstRow.unitprice || 0);

    // ====================================
    // CHECK ALL ROWS MATCH
    // ====================================

    const allMatched =
        this.AddShiftAndServices.every(row =>

            row.servicetypelabel === firstServiceType &&
            row.serviceitemlabel === firstServiceItem &&
            parseFloat(row.unitprice || 0) === firstUnitPrice
        );

    this.isEqualAmountCheckboxEnabled = allMatched;

    // ====================================
    // AUTO UNCHECK IF INVALID
    // ====================================

    if (!allMatched) {

        this.isEqualAmountChecked = false;

        return;
    }

    // ====================================
    // REAPPLY SPLIT
    // AFTER DELETE / ADD
    // ====================================

    if (
        this.isEqualAmountCheckboxEnabled &&
        this.isEqualAmountChecked
    ) {

        this.applyEqualAmountDistribution();
    }
}

handleEqualAmountChange(event) {

    this.isEqualAmountChecked =
        event.target.checked;

    console.log(
        'Equal Amount Checkbox => ',
        this.isEqualAmountChecked
    );

    // ====================================
    // UNCHECK
    // ====================================

    if (!this.isEqualAmountChecked) {

        this.AddShiftAndServices =
            this.AddShiftAndServices.map(
                (row, index) => {

                const updatedRow = {
                    ...row,
                    unitprice:
                        this.originalAmountsMap[index]
                        || row.unitprice
                };

                const amount = ((updatedRow.unitprice || 0) * (updatedRow.eachUnitService ? 1 : (updatedRow.billablehours || 0))).toFixed(2);

                updatedRow.amount = amount;
                updatedRow.rowBillableHoursChanged = true;

                return updatedRow;
            });

        console.log(
            'Original unit prices restored'
        );

        return;
    }

    // ====================================
    // VALIDATION
    // ====================================

    if (!this.AddShiftAndServices ||
        this.AddShiftAndServices.length < 2) {

        console.log(
            'Less than 2 rows. Division skipped.'
        );

        this.isEqualAmountChecked = false;

        return;
    }

    const firstUnitPrice = parseFloat(
        this.AddShiftAndServices[0]?.unit || 0
    );

    const allUnitPricesSame =
        this.AddShiftAndServices.every(row => {

        return parseFloat(row.unit || 0)
            === firstUnitPrice;
    });

    console.log(
        'All Unit Prices Same => ',
        allUnitPricesSame
    );

    if (!allUnitPricesSame) {

        console.log(
            'Unit prices are different. Division not allowed.'
        );

        this.isEqualAmountChecked = false;

        return;
    }

    // ====================================
    // BACKUP ORIGINAL PRICES
    // ====================================

    this.originalAmountsMap = {};

    this.AddShiftAndServices.forEach(
        (row, index) => {

        this.originalAmountsMap[index] =
            row.unitprice;
    });

    // ====================================
    // APPLY DISTRIBUTION
    // ====================================

    this.applyEqualAmountDistribution();
}

applyEqualAmountDistribution() {

    if (!this.AddShiftAndServices ||
        this.AddShiftAndServices.length < 2) {

        return;
    }

    const firstUnitPrice = parseFloat(
        this.AddShiftAndServices[0]?.unit || 0
    );

    const dividedUnitPrice =
        (
            firstUnitPrice /
            this.AddShiftAndServices.length
        ).toFixed(2);

    this.AddShiftAndServices =
        this.AddShiftAndServices.map(row => {

        const updatedRow = {
            ...row,
            unitprice: dividedUnitPrice
        };

       const amount = ( (updatedRow.unitprice || 0) *(updatedRow.eachUnitService ? 1 : (updatedRow.billablehours || 0))).toFixed(2);

        updatedRow.amount = amount;
        updatedRow.rowBillableHoursChanged = true;

        return updatedRow;
    });

    console.log(
        'Unit Price divided equally => ',
        dividedUnitPrice
    );
}
handlePasteRoster() {

    console.log(
        'selected Shift roster ',
        JSON.stringify(this._selectedServiceList)
    );

    const evt = new CustomEvent(
        'servicepaste',
        {
            detail: {
                selectedServices:
                    this._selectedServiceList
            },
            bubbles: true,
            composed: true
        }
    );

    this.dispatchEvent(evt);
}

handleRosterPasteShortcut(event) {

   const path =
        event.composedPath();

    const ignorePaste =
        path.some(
            el =>
                el?.dataset?.pasteIgnore === 'true' ||
                el?.classList?.contains(
                    'ignore-roster-paste'
                )
        );

    // =========================================
    // ONLY RUN WHEN NOT IGNORING
    // =========================================
    if (
        !ignorePaste &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'v'
    ) {

        event.preventDefault();

        console.log(
            '✅ Child Ctrl + V Triggered'
        );

        if (
            this._selectedServiceList &&
            this._selectedServiceList.length
        ) {

            this.handlePasteRoster();
        }
    }
}
  handleCreateTemplateInCopyPaste(){

    console.log(
        'selected Shift roster ',
        JSON.stringify(this._selectedServiceList)
    );

    const evt = new CustomEvent(
        'createtemplate',
        {
            detail: {
                selectedServices:
                    this._selectedServiceList
            },
            bubbles: true,
            composed: true
        }
    );

    this.dispatchEvent(evt);
    
  }

  handlePublishFromCopyPaste(){
      const evt = new CustomEvent(
        'publishfromparticipantview',
        {
            detail: {
                selectedServices:
                    this._selectedServiceList
            },
            bubbles: true,
            composed: true
        }
    );

    this.dispatchEvent(evt);
    /*  if (this._selectedServiceMap) {
        this._selectedServiceMap.clear();
    }

    this._selectedServiceList = []; */

  }
  handleUnpublishFromCopyPaste(){
     const evt = new CustomEvent(
        'unpublishfromparticipantview',
        {
            detail: {
                selectedServices:
                    this._selectedServiceList
            },
            bubbles: true,
            composed: true
        }
    );

    this.dispatchEvent(evt);
    /*  if (this._selectedServiceMap) {
        this._selectedServiceMap.clear();
    }

    this._selectedServiceList = []; */

  }

  handleStaffReassignFromCopyPaste(){
     const evt = new CustomEvent(
        'staffreassignmentfromparticipantview',
        {
            detail: {
                selectedServices:
                    this._selectedServiceList
            },
            bubbles: true,
            composed: true
        }
    );

    this.dispatchEvent(evt);
  }
 

  async handleUnassignFromCopyPaste() {

     const evt = new CustomEvent(
        'unassignfromparticipantview',
        {
            detail: {
                selectedServices:
                    this._selectedServiceList
            },
            bubbles: true,
            composed: true
        }
    );

    this.dispatchEvent(evt);
    /*  if (this._selectedServiceMap) {
        this._selectedServiceMap.clear();
    }

    this._selectedServiceList = []; */
}
@api
clearParticipantSelections() {

    console.log(
        '🔥 Clearing child selections'
    );

    if (this._selectedServiceMap) {

        this._selectedServiceMap.clear();
    }

    this._selectedServiceList = [];

    // optional UI refresh
    this.handleRefresh();
}

async handleBulkEditFromCopyPaste(){
        this.bulkEditShiftOptions=[]
        let shiftIds = [];

        if (
            this._selectedServiceList &&
            this._selectedServiceList.length
        ) {

            shiftIds.push(

                ...this._selectedServiceList.map(
                    x => x.shiftId
                )
            );
        }

        // =========================================
        // REMOVE DUPLICATES
        // =========================================

        shiftIds = [...new Set(shiftIds)];

        console.log(
            'Unpublish shiftIds =>',
            JSON.stringify(shiftIds)
        );

        if (!shiftIds.length) {

            this.confirMationMessage(
                'Error',
                'No shifts selected.',
                'error'
            );
           this.isShowSpinner = false;
            return;
        }

         getRosterCopyPreview({ shiftIds }) .then(result => {
              // 🔥 PREPARE UI FLAGS
            result.forEach(shift => {

              // 🔥 DEFAULT PARENT SELECTED
              shift.isSelected = true;
              // 🔥 DEFAULT CHILD SELECTED

             
          });
            console.log(
                'Copy Preview =>',
                JSON.stringify(result)
            );

            // 🔥 assign to UI
            this.copyRosterData = result; 
           this.bulkEditShiftOptions = result.map(shift => {
                    const matchedService =
                        (shift.services || []).find(

                            svc =>

                                this._selectedServiceList.some(

                                    s => s.serviceId === svc.serviceId
                                )
                        );

                    return {

                        label:
                            `${shift.shiftName} - ${shift.staffName}`,

                        value:
                            shift.shiftId,

                        // 🔥 NEW
                        serviceId:
                            matchedService
                                ? matchedService.serviceId
                                : null
                    };
                });
              if (this.bulkEditShiftOptions.length) {
                    this.selectedBulkEditShiftId = this.bulkEditShiftOptions[0].value;
                     const selectedOption = this.bulkEditShiftOptions.find(x => x.value ===this.selectedBulkEditShiftId );
                    console.log( 'selectedOption =>', JSON.stringify(selectedOption));
                    this.openEditShiftScreen(this.selectedBulkEditShiftId, selectedOption?.serviceId);
                    this.handleDeselectRosters();
              }
          });

  }
  async handleBulkShiftChange(event) {

    this.selectedBulkEditShiftId = event.detail.value;

    // 🔥 find selected option
    const selectedOption = this.bulkEditShiftOptions.find(x => x.value ===this.selectedBulkEditShiftId );
    console.log( 'selectedOption =>', JSON.stringify(selectedOption));
    await this.openEditShiftScreen(this.selectedBulkEditShiftId, selectedOption?.serviceId);
}
get computedDayCellClass() {
    let cls = this.selectedViewType === 'fortnightly' ? 'day-cell fortnightly' : 'day-cell';

    // Ctrl held OR bulk action bar active — suppress hover & plus icon
    if (this.isCtrlHeld || this.showBulkActionBar) {
        cls += ' ctrl-active ctrl-selecting';
    }

    // Ctrl physically held — ALSO disable hyperlink click
    if (this.isCtrlHeld) {
        cls += ' ctrl-held';
    }

    return cls;
}

  get staffRowClass() {
      return this.addShiftData.sil ==true ?'staffRow-width' : 'staffRow-width'
            
  }
    async updateStaffConflicts(){
  
      try{
  
          const staffIds = this.staffOptions.map(s => s.value);
  
  
          console.log('===== STAFF CONFLICT INPUT START =====');
          console.log('Staff Ids => ', JSON.stringify(staffIds));
          console.log('Start Date => ', this.addShiftData.AddShiftStartDate);
          console.log('End Date => ', this.addShiftData.AddShiftEndDate);
          console.log('Start Time => ', this.addShiftData.AddShiftStartTime);
          console.log('End Time => ', this.addShiftData.AddShiftEndTime);
          console.log('Facility Id => ', this.addShiftData.AddShiftFacilityValue);
          console.log('Shift Role => ', this.addShiftData.AddShiftRole);
          console.log('Shift Type => ', this.addShiftData.AddShiftType);
          console.log('Current Shift Id => ', this.shiftStaffId);
          console.log('===== STAFF CONFLICT INPUT END =====');
  
  
          if(!staffIds || staffIds.length === 0){
              return;
          }
  
  
          const conflictResponse = await checkStaffConflicts({
  
              staffIds : staffIds,
  
              startDate : this.addShiftData.AddShiftStartDate,
  
              endDate : this.addShiftData.AddShiftEndDate,
  
              startTimeStr : this.addShiftData.AddShiftStartTime,
  
              endTimeStr : this.addShiftData.AddShiftEndTime,
  
              facilityId : this.addShiftData.AddShiftFacilityValue,
  
              shiftRole : this.addShiftData.AddShiftRole,
  
              shiftType : this.addShiftData.AddShiftType,
  
              currentShiftId : this.shiftStaffId ? this.shiftStaffId : null,
               otherGroupShiftShiftIds : this.otherGroupShiftShiftIds &&this.otherGroupShiftShiftIds.length > 0? this.otherGroupShiftShiftIds: null
  
          });
  
  
  
          /* console.log(
              'STAFF CONFLICTS ',
              JSON.stringify(conflictResponse)
          );
   */
  
  
          this.staffOptions = this.staffOptions.map(staff => {
  
  
              let conflict = conflictResponse[staff.value];
  
  
              return {
  
                  ...staff,
  
  
                  warningCount : conflict ? conflict.count : 0,
  
  
                  conflicts : conflict ? conflict.conflicts : [],
  
  
                  hasStaffConflicts :
                      conflict && conflict.count > 0
  
              };
  
          });

          this.AddShiftAndServices = this.AddShiftAndServices.map(row => {
              let selectedStaffConflict = conflictResponse[row.staff];
              let updatedFilteredStaff = (row.filteredstaff || []).map(opt => {
                  let optConflict = conflictResponse[opt.value];
                  return {
                      ...opt,
                      warningCount: optConflict ? optConflict.count : 0,
                      conflicts: optConflict ? optConflict.conflicts : [],
                      hasStaffConflicts: optConflict && optConflict.count > 0
                  };
              });

              return {
                  ...row,
                  filteredstaff: updatedFilteredStaff,
                  warningCount: selectedStaffConflict ? selectedStaffConflict.count : 0,
                  staffConflicts: this.decorateStaffConflicts(selectedStaffConflict ? selectedStaffConflict.conflicts : []),
                  hasStaffConflicts: selectedStaffConflict && selectedStaffConflict.count > 0
              };
          });
  
  
  
           console.log(
              'UPDATED STAFF OPTIONS ',
              JSON.stringify(this.staffOptions)
          ); 
  
  
      }
      catch(error){
  
          console.error(
              'updateStaffConflicts Error => ',
              error
          );
  
      }
  
  }
  
  get selectedStaffConflict() {
  
      if (this.addShiftData.AddShiftType !== 'Custom') {
          return null;
      }
  
      return this.AddShiftAndServices.find(
          row => row.staff === this.addShiftData.AddShiftStaffValue
      );
  
  }
  
  get hasSelectedStaffConflicts() {
  
      return (
          this.selectedStaffConflict &&
          this.selectedStaffConflict.hasStaffConflicts
      );
  
  }
  
  decorateStaffConflicts(conflicts = []) {
  
      return conflicts.map(conflict => {
  
          let cardClass = 'conflict-card conflict-blue';
          let icon = 'utility:warning';
  
          switch (conflict.type) {
  
              case 'Shift Overlap':
                  cardClass = 'conflict-card conflict-red';
                  icon = 'utility:event';
                  break;
  
              case 'Set Hours':
                  cardClass = 'conflict-card conflict-yellow';
                  icon = 'utility:clock';
                  break;
  
              case 'Compliance':
                  cardClass = 'conflict-card conflict-blue';
                  icon = 'utility:file';
                  break;
  
              default:
                  cardClass = 'conflict-card conflict-blue';
                  icon = 'utility:warning';
                  break;
          }
  
          return {
              ...conflict,
              cardClass,
              icon
          };
  
      });
  
  }
  handleGroupShiftClick(event) {

    event.stopPropagation();

    const serviceId = event.currentTarget.dataset.serviceid;

    this.selectedGroupShift = null;
  

    for (const participant of this.participantData.Participnat) {

        for (const day of participant.servicesByDay) {

            for (const serv of day.services) {

                if (serv.Id === serviceId) {

                    this.selectedGroupShift = serv.groupShiftData;
                    this.groupShiftRatio = serv.groupShiftRatio;

                    console.log('Group Shift Data',
                        JSON.stringify(this.selectedGroupShift));

                    console.log('Ratio',
                        this.groupShiftRatio);

                    this.showGroupShiftModal = true;
                    return; // stop searching
                }
            }
        }
    }
}

extractHexColor(styleStr) {
    if (!styleStr) return '#ff3366';
    const match = styleStr.match(/#([0-9a-fA-F]{6})/);
    return match ? match[0] : '#ff3366';
}

adjustShiftHeight(computedStyle, isExpanded, showGroupShiftIcon) {
    let style = computedStyle || '';
    if (isExpanded) {
        if (!style.includes('height: auto !important;')) {
            style += ' height: auto !important;';
        }
    } else {
        style = style.replace(' height: auto !important;', '');
        if (showGroupShiftIcon) {
            const heightMatch = style.match(/height:\s*(\d+(\.\d+)?)\s*px/);
            if (heightMatch) {
                const originalHeight = parseFloat(heightMatch[1]);
                if (originalHeight <= 84) {
                    const newHeight = originalHeight + 30;
                    style = style.replace(heightMatch[0], `height: ${newHeight}px`);
                }
            }
        }
    }
    return style;
}

processGroupShiftData(groupShiftData, originalColor) {
    if (!groupShiftData) return null;
    
    const hex = this.extractHexColor(originalColor);
    const barStyle = `background-color: ${hex}12; border: 1px solid ${hex}30; color: ${hex};`;
    const textStyle = `color: ${hex};`;
    const circleStaffStyle = `background-color: ${hex};`;

    const staffList = (groupShiftData.staffList || []).map(staff => {
        const name = staff.displayName || staff.staffName || '';
        return {
            ...staff,
            displayNameLetter: name ? name.trim().charAt(0).toUpperCase() : '',
            circleStaffStyle
        };
    });

    const participantList = (groupShiftData.participantList || []).map(part => {
        const name = part.participantName || '';
        return {
            ...part,
            participantNameLetter: name ? name.trim().charAt(0).toUpperCase() : ''
        };
    });

    return {
        ...groupShiftData,
        staffList,
        participantList,
        barStyle,
        textStyle
    };
}

refreshParticipantDataUI() {
    if (this.participantData && this.participantData.Participnat) {
        this.participantData.Participnat = this.participantData.Participnat.map(participant => {
            const servicesByDay = (participant.servicesByDay || []).map(day => {
                let dayHasGroupShift = false;
                const services = (day.services || []).map(serv => {
                    if (serv.showGroupShiftIcon) {
                        dayHasGroupShift = true;
                    }
                    if (!serv.originalInLineHeight) {
                        serv.originalInLineHeight = serv.inLineHeight || '';
                    }
                    const isExpanded = this.expandedCardIds.has(serv.Id);
                    const newHeight = this.adjustShiftHeight(serv.originalInLineHeight, isExpanded, serv.showGroupShiftIcon);
                    
                    let processedGroup = serv.groupShiftData;
                    if (serv.showGroupShiftIcon && serv.groupShiftData && !serv.groupShiftData.barStyle) {
                        const colorSource = serv.originalColor || serv.inLineHeight || '';
                        processedGroup = this.processGroupShiftData(serv.groupShiftData, colorSource);
                    }
                    
                    return {
                        ...serv,
                        isHovered: serv.isHovered || false,
                        hideIfNotHovered: serv.hideIfNotHovered || false,
                        dynamicClass: serv.dynamicClass || this.getBaseIconClass(),
                        inLineHeight: newHeight,
                        isGroupShiftExpanded: isExpanded,
                        groupShiftChevron: isExpanded ? 'expand_less' : 'expand_more',
                        groupShiftData: processedGroup,
                        groupShiftRatio: serv.groupShiftRatio || (processedGroup ? `Group ${processedGroup.staffList?.length || 0}:${processedGroup.participantList?.length || 0}` : '')
                    };
                });

                return {
                    ...day,
                    services,
                    iconContainerStyle: dayHasGroupShift ? 'height: auto !important;' : ''
                };
            });

            return {
                ...participant,
                servicesByDay
            };
        });

        this.participantData = { ...this.participantData };
    }
}

handleGroupShiftBarToggle(event) {
    event.stopPropagation();
    const serviceId = event.currentTarget.dataset.serviceid;
    if (!serviceId) return;

    if (this.expandedCardIds.has(serviceId)) {
        this.expandedCardIds.delete(serviceId);
    } else {
        this.expandedCardIds.add(serviceId);
    }

    this.refreshParticipantDataUI();
}

handlePreventBubbling(event) {
    event.stopPropagation();
}

handleAddShiftGeoLocationChange(event) {
    const geoLocationEnabled = event.target.checked;

    this.addShiftData = {
        ...this.addShiftData,
        shiftGeoLocation: geoLocationEnabled
    };

    // If Geo Location is enabled while N/A is selected,
    // switch back to Facility Address by default
    if (geoLocationEnabled && this.addShiftData.addressNotApplicable) {

        this.addShiftData = {
            ...this.addShiftData,
            addressNotApplicable: false,
            AddShiftParticipantAddressCheckbox: false,
            AddShiftEnterOtherLocation: false
        };

        // Select Facility Address
        this.facilityAddressCheckbox = true;
        this.participantAddressCheckBox = false;
        this.addNewAddressCheckBox = false;

        // Load facility address
        this.fetchFacilityAddressAndGeocode();
    }

    console.log(
        'this.addShiftData.shiftGeoLocation =>',
        this.addShiftData.shiftGeoLocation
    );

    console.log(
        'this.addShiftData.addressNotApplicable =>',
        this.addShiftData.addressNotApplicable
    );
}
handleAddressNotApplicable(event) {
    const selectedValue = event.target.checked;

    // N/A selected → clear all other address selections
    this.facilityAddressCheckbox = false;
    this.participantAddressCheckBox = false;
    this.addNewAddressCheckBox = false;

    this.addShiftData = {
        ...this.addShiftData,
        addressNotApplicable: selectedValue,
        AddShiftParticipantAddressCheckbox: false,
        AddShiftEnterOtherLocation: false
    };
    this.EmptyAddressFields();

    if (!selectedValue) {
        this.facilityAddressCheckbox = true;
        this.fetchFacilityAddressAndGeocode();
    }


    console.log(
        'N/A selected:',
        this.addShiftData.addressNotApplicable
    );
}

  async refreshServiceItemsForRows() {

      this.AddShiftAndServices = await Promise.all(

          this.AddShiftAndServices.map(async (updatedRow) => {

              // Skip rows without Participant or Service Type
              if (!updatedRow.participant || !updatedRow.servicetype) {
                  return updatedRow;
              }

              try {

                  console.log("🔄 REFRESHING SERVICE ITEMS");
                  console.log("Participant:", updatedRow.participant);
                  console.log("Service Type:", updatedRow.servicetype);
                  console.log("Current Service Item:", updatedRow.serviceitem);
                  console.log("Current Service Label:", updatedRow.serviceitemlabel);

                  const result = await getCatalogueData({
                      serviceType: updatedRow.servicetype,
                      clientId: updatedRow.participant,
                      dateOfService: this.addShiftData.AddShiftStartDate
                  });

                  console.log("Refreshed Catalogue:", JSON.stringify(result));

                  const catalogueData = result.catalogueData;
                  const stateField = result.statesCombined;

                  this.stateValue = stateField;

                  this.serviceGroupName = catalogueData.map((rec) => {

                      let amountVal;
                      let nameVal;

                      if (
                          this.otherThanNdis === true ||
                          (
                              this.otherThanNdis === false &&
                              result.catalogueData[0].Name.includes("Miscellaneous")
                          )
                      ) {

                          amountVal =
                              result.clientJunctionMapAmount[rec.Id] || 0;

                          nameVal =
                              result.clientJunctionMapName[rec.Id] ||
                              rec.Support_Item_Name__c;

                      } else {

                          amountVal = rec[stateField] || 0;

                          nameVal = rec.Support_Item_Name__c;

                      }

                      return {

                          ...rec,

                          label: nameVal,

                          value: rec.Id,

                          unit: amountVal,
                          isGovernment: rec.Is_Government__c

                      };

                  });

                  console.log(
                      "Refreshed serviceGroupName",
                      JSON.stringify(this.serviceGroupName)
                  );
                  //=====================================================
                // Preserve existing Service Item if available
                // Otherwise use existing Shift Type auto selection
                //=====================================================

                let autoSelectedServiceItem = null;
                let autoSelectedUnitPrice = 0;
                let serviceItemLabel = "Select Service Item";

                //-----------------------------------------------------
                // First preference : Match current Service Item Label
                //-----------------------------------------------------

                const existingService = this.serviceGroupName.find(item =>
                    item.label === updatedRow.serviceitemlabel
                );

                if (existingService) {

                    console.log("Existing Service Item found in refreshed catalogue");

                    autoSelectedServiceItem = existingService.value;
                    autoSelectedUnitPrice = existingService.unit;
                    serviceItemLabel = existingService.label;

                } else {

                    console.log("Existing Service Item not found.");
                    console.log("Trying Shift Type auto selection...");

                    //-------------------------------------------------
                    // Your ORIGINAL Shift Type logic
                    //-------------------------------------------------

                    console.log("ShiftTypeMap:", JSON.stringify(result.ShiftTypeMap));
                    console.log("Current Shift Type:", this.addShiftData.AddShiftType);

                    if (result.ShiftTypeMap && this.addShiftData.AddShiftType) {

                        const matchingService = this.serviceGroupName.find(item => {

                            const shiftTypes = result.ShiftTypeMap[item.Id];

                            return (
                                shiftTypes &&
                                shiftTypes.split(';').includes(this.addShiftData.AddShiftType)
                            );

                        });

                        console.log("Matching Service:", matchingService);

                        if (matchingService) {

                            autoSelectedServiceItem = matchingService.value;
                            autoSelectedUnitPrice = matchingService.unit;
                            serviceItemLabel = matchingService.label;

                        }

                        // Preserve your existing logic
                        if (
                            this.AddShiftRecurringCheckboxValue === true &&
                            this.AddShiftIncludePartcipants === false
                        ) {
                            this.AddShiftIncludePartcipants = true;
                        }

                    }

                }

                console.log("Selected Service Item:", autoSelectedServiceItem);
                console.log("Selected Unit Price:", autoSelectedUnitPrice);
                console.log("Selected Label:", serviceItemLabel);
                //----------------------------------------------------
                // Preserve Threshold Information
                //----------------------------------------------------

                console.log("updatedRow.allservicetypes:", JSON.stringify(updatedRow.allservicetypes));

                const selectedServiceType = updatedRow.allservicetypes.find(
                    item => item.value === updatedRow.servicetype
                );

                console.log("Selected Service Type:", selectedServiceType);

                //----------------------------------------------------
                // Update Row
                //----------------------------------------------------

                updatedRow = {

                    ...updatedRow,

                    hasThresholdWarning:
                        selectedServiceType?.thresholdCrossed || false,

                    approvedAmount:
                        selectedServiceType?.approvedAmount,

                    spentAmount:
                        selectedServiceType?.spentAmount,

                    threshold:
                        selectedServiceType?.threshold,

                    allserviceitems: [...this.serviceGroupName],

                    filteredserviceitems: [...this.serviceGroupName],

                    serviceitem: autoSelectedServiceItem,

                    serviceitemlabel: serviceItemLabel,

                    unitprice: autoSelectedUnitPrice,

                    unit: autoSelectedUnitPrice,

                    amount: autoSelectedServiceItem
                        ? (
                            autoSelectedUnitPrice *
                            (updatedRow.billablehours || 0)
                        ).toFixed(2)
                        : "0.00",

                    isservicetypedisabled: false

                };

                console.log("Updated Row:", JSON.stringify(updatedRow));

                return updatedRow;

                } catch (error) {

                    console.error("❌ Error refreshing catalogue:", error);

                    console.error("Error Details:", {

                        message: error.message,

                        stack: error.stack,

                        serviceType: updatedRow.servicetype,

                        participant: updatedRow.participant

                    });

                    return updatedRow;
                }

                })
                );

                console.log(
                    "Refresh Completed",
                    JSON.stringify(this.AddShiftAndServices)
                );

                this.checkServiceTypeAndItemMatch();
  }
  get isUnitPriceDisabled() {
    return (
        this.disablePostInsertButtons ||
        this.addShiftData?.AddShiftStatus === "Cancelled"
    );
}

get isBillableHoursDisabled() {
    return this.addShiftData?.AddShiftStatus === "Cancelled";
}

saveCreateShiftState() {
    const createShiftState = {
        // Shift Mode
        selectedShiftMode: this.selectedShiftMode, 
         addShiftData: this.addShiftData,
        // Recurrence
        recurTemplate: this.recurTemplate,
        RecurValue: this.RecurValue,
        RecurLabel: this.RecurLabel,
        recurEveryValue: this.recurEveryValue,
        isRecurmontlyFlag: this.isRecurmontlyFlag,
        isRecurWeekFlag: this.isRecurWeekFlag,
        monthOfDay: this.monthOfDay,
        recurEndDate: this.recurEndDate,
        recurOccurencesValue: this.recurOccurencesValue,
        ShiftwithStafftoApexId :this.ShiftwithStafftoApexId,
        shiftStaffId: this.shiftStaffId,

        // Weekday selection
        selectedWeekDays: this.selectedWeekDays,

        // Checklist
        ChekListrows: this.ChekListrows,

        // Required existing value
        shiftPenaltyMode: this.shiftPenaltyMode,
        isEditShiftScreenFlag: this.isEditShiftScreenFlag,
        headingLabel:this.headingLabel,
        createShiftlabel:this.createShiftlabel,

        // Store services only for Edit Shift
        AddShiftAndServices: this.isEditShiftScreenFlag
            ? JSON.parse(JSON.stringify(this.AddShiftAndServices))
            : null
    };

    localStorage.setItem(
        "currentCreateShift",
        JSON.stringify(createShiftState)
    );
     console.log(
        "Stored value:",
        localStorage.getItem("currentCreateShift")
    );
}


restoreCreateShiftStateFromLocalStorage() {
    const savedState = localStorage.getItem("currentCreateShift"); 

    if (!savedState) {
        return;
    }

    const state = JSON.parse(savedState);
    console.log('state in restore=>'+JSON.stringify(state));

      this.addShiftData = {
        ...this.addShiftData,
        AddShiftStartDate: state.addShiftData.AddShiftStartDate, 
        AddShiftQuantity: 1,
        AddShiftNotes: state.addShiftData.AddShiftNotes,
        AddShiftId: state.addShiftData.AddShiftId,
        AddShiftHoliday: state.addShiftData.AddShiftHoliday,
        AddShiftEndDate: state.addShiftData.AddShiftStartDate,
        shiftGeoLocation: state.addShiftData.shiftGeoLocation,
        AddShiftnotification:state.addShiftData.AddShiftnotification,
        AddShiftEOI:state.addShiftData.AddShiftEOI
    };
    this.selectedShiftMode = state.selectedShiftMode || 'Active' ;

    this.recurTemplate = state.recurTemplate || false;
    this.RecurValue = state.RecurValue;
    this.RecurLabel = state.RecurLabel;
    this.recurEveryValue = state.recurEveryValue;
    this.isRecurmontlyFlag = state.isRecurmontlyFlag || false;
    this.isRecurWeekFlag = state.isRecurWeekFlag || false;
    this.monthOfDay = state.monthOfDay;
    this.recurEndDate = state.recurEndDate;
    this.recurOccurencesValue = state.recurOccurencesValue;
      this.headingLabel=state.headingLabel;
    this.createShiftlabel=state.createShiftlabel;

    this.selectedWeekDays = state.selectedWeekDays || [];

    this.ChekListrows = state.ChekListrows || [];

    this.shiftPenaltyMode = state.shiftPenaltyMode; 
    this.ShiftwithStafftoApexId =state.ShiftwithStafftoApexId;
    this.shiftStaffId= state.shiftStaffId,
    this.isEditShiftScreenFlag= state.isEditShiftScreenFlag
}
clearCreateShiftState() {
    localStorage.removeItem("currentCreateShift");
    localStorage.removeItem("isOpenedCreatePage");
}

prepareRosterForPrint() {

    if (this.printPrepared) {
        return;
    }

    this.printPrepared = true;

    const body = this.template.querySelector('[data-id="calendarBody"]');

    console.log('Child calendarBody:', body);

    if (body) {
        body.classList.add('print-body');
    }

    const header = this.template.querySelector('[data-id="calendarHeader"]');

    console.log('Child calendarHeader:', header);

    if (header) {
        header.classList.add('print-header');
    }

    const table = this.template.querySelector('table.table1');

    console.log('Child table:', table);

    if (table) {
        console.log('Table width:', table.clientWidth);
        console.log('Table scrollWidth:', table.scrollWidth);
    }
}

validateCustomShiftRows() {
    const incompleteRow = this.AddShiftAndServices.find(
        (row) => !row.starttime || !row.endtime
    );

    if (incompleteRow) {
        this.confirMationMessage(
            "Info",
            "Please complete all custom shift rows before saving.",
            "Info"
        );
        return false;
    }

    return true;
}

scrollToTodayColumn() {
    console.log('📜 scrollToTodayColumn() called in Participant View');
    
    // Wait for DOM to render
    requestAnimationFrame(() => {
        // Find the day cells in the table header
        const headerCells = this.template.querySelectorAll('.day-cell-header');
        
        if (!headerCells || headerCells.length === 0) {
            console.log('⚠️ No day cells found in participant view');
            return;
        }
        
        const todayStr = new Date().toISOString().split('T')[0];
        let targetElement = null;
        
        // Find today's column by checking the date attribute
        for (let cell of headerCells) {
            const dateSpan = cell.querySelector('.day-date');
            if (dateSpan) {
                // We need to find the actual date from the weekDataJson
                const weekData = this.participantData?.weekData || [];
                const idx = Array.from(headerCells).indexOf(cell);
                if (idx < weekData.length) {
                    const dateStr = weekData[idx]?.weekDays;
                    if (dateStr) {
                        // weekDays format: "DD-MM-YYYY"
                        const parts = dateStr.split('-');
                        const formatted = `${parts[2]}-${parts[1]}-${parts[0]}`;
                        if (formatted === todayStr) {
                            targetElement = cell.closest('td') || cell;
                            break;
                        }
                    }
                }
            }
        }
        
        if (!targetElement) {
            console.log('⚠️ Today\'s column not found in participant view');
            return;
        }
        
        // Find the scrollable container
        const scrollContainer = this.template.querySelector('.calendar-part');
        if (!scrollContainer) {
            console.log('⚠️ Scroll container not found in participant view');
            return;
        }
        
        // Calculate scroll position
        const containerRect = scrollContainer.getBoundingClientRect();
        const targetRect = targetElement.getBoundingClientRect();
        
        // Center the target column
        const scrollLeft = targetRect.left - containerRect.left + (targetRect.width / 2) - (containerRect.width / 2);
        
        console.log(`📐 Scrolling to column at position: ${scrollLeft}px`);
        
        // Smooth scroll
        scrollContainer.scrollTo({
            left: Math.max(0, scrollLeft),
            behavior: 'smooth'
        });
    });
}

isDateInCurrentView(dateString) {
    // Check if the given date (in YYYY-MM-DD format) is within the current loaded range
    const weekData = this.participantData?.weekData || [];
    if (weekData.length === 0) return false;
    
    const firstDayStr = weekData[0].weekDays;
    const firstDayParts = firstDayStr.split('-');
    const firstDayFormatted = `${firstDayParts[2]}-${firstDayParts[1]}-${firstDayParts[0]}`;
    
    const lastDayStr = weekData[weekData.length - 1].weekDays;
    const lastDayParts = lastDayStr.split('-');
    const lastDayFormatted = `${lastDayParts[2]}-${lastDayParts[1]}-${lastDayParts[0]}`;
    
    return dateString >= firstDayFormatted && dateString <= lastDayFormatted;
}




/**
 * Called by parent to reload participant view with a new date
 */
reloadWithDate(date) {
    console.log('📢 Child reloadWithDate() called with:', date);
    
    // Update the date range
    const startOfWeek = this.getStartOfWeek(date);
    this.currentStartOfWeek = startOfWeek;
    
    // Update week data
    this.weekDaysWithDates = this.calculateWeekDaysWithDates(startOfWeek);
    
    // Update start/end dates
    if (this.weekDaysWithDates.length > 0) {
        const startParts = this.weekDaysWithDates[0].weekDays.split('-');
        const endParts = this.weekDaysWithDates[this.weekDaysWithDates.length - 1].weekDays.split('-');
        this.startDate = `${startParts[2]}-${startParts[1]}-${startParts[0]}`;
        this.endDate = `${endParts[2]}-${endParts[1]}-${endParts[0]}`;
    }
    
    // Store in local storage
    localStorage.setItem("rosterSelectedDate", startOfWeek.toISOString());
    
    // Reload data
    this.handleRefresh();
    
    // After data loads, scroll to today
    setTimeout(() => {
        this.scrollToToday();
    }, 500);
}

/**
 * Get start of week (same as parent)
 */
getStartOfWeek(date) {
    const weekDayMap = {
        Sunday: 0,
        Monday: 1,
        Tuesday: 2,
        Wednesday: 3,
        Thursday: 4,
        Friday: 5,
        Saturday: 6
    };
    
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const selectedStartDay = weekDayMap[this.WeekStartDay || 'Monday'];
    let diff = day - selectedStartDay;
    if (diff < 0) diff += 7;
    startOfWeek.setDate(startOfWeek.getDate() - diff);
    return startOfWeek;
}

/**
 * Calculate week days with dates
 */
calculateWeekDaysWithDates(startOfWeek, numberOfDays = 7) {
    const weekDaysWithDates = [];
    for (let i = 0; i < numberOfDays; i++) {
        const currentDate = new Date(startOfWeek);
        currentDate.setDate(startOfWeek.getDate() + i);
        const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'short' });
        const day = String(currentDate.getDate()).padStart(2, '0');
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const year = currentDate.getFullYear();
        const formattedDate = `${day}-${month}-${year}`;
        const uiFormattedDate = `${day}`;
        weekDaysWithDates.push({
            day: dayName,
            weekDays: formattedDate,
            UiFormattedDate: uiFormattedDate
        });
    }
    return weekDaysWithDates;
}



  checkHourlyRateAndShowPopup(rate, staffId, selectedStaff) {
    console.log('🔍 Checking hourly rate:', rate);
    console.log('👤 Staff Id:', staffId);

     if (!staffId) {
        console.log('⚠️ No Staff Id found. Skipping hourly rate check.');
        return false;
    }


    // Rate is configured
    if (rate && Number(rate) > 0) {
        this.showHourlyRateModal = false;
        return false;
    }

    // Rate is 0 / not configured
    if (Number(rate) === 0) {
        this.hourlyRateStaffId = staffId;

        this.hourlyRateStaffName = selectedStaff?.label || '';

        this.hourlyRateFacilityName = selectedStaff?.facilityName || '';

        this.showHourlyRateModal = true;

        console.log('⚠️ Hourly rate not configured');
        console.log('Staff Id:', this.hourlyRateStaffId);
        console.log('Staff Name:', this.hourlyRateStaffName);
        console.log('Facility:', this.hourlyRateFacilityName);

        return true;
    }

    return false;
}
checkAllStaffHourlyRates() {
    console.log('🔍 Starting hourly rate validation...');

    if (
        !this.AddShiftAndServices ||
        this.AddShiftAndServices.length === 0
    ) {
        console.log('⚠️ No staff rows available.');
        return false;
    }

    // Check whether ALL rows have a staff selected
    const allStaffSelected = this.AddShiftAndServices.every(
        row => row.staff
    );

    if (!allStaffSelected) {
        console.log('⚠️ Not all rows have staff selected. Skipping hourly rate validation.');
        return false;
    }

    // All rows have staff, so now validate hourly rates
    for (const row of this.AddShiftAndServices) {

        const staffId = row.staff;

        const selectedStaff = this.staffOptions.find(
            rec => rec.value === staffId
        );

        console.log('🔍 Checking staff rate:', {
            staffId: staffId,
            staffName: selectedStaff?.label,
            hourlyRate: row.hourlyrate
        });

        const rateNotConfigured =
            this.checkHourlyRateAndShowPopup(
                row.hourlyrate,
                staffId,
                selectedStaff
            );

        // Stop immediately when rate is 0
        if (rateNotConfigured) {
            console.log(
                '⚠️ Rate not configured. STOPPING.',
                {
                    staffId: staffId,
                    staffName: selectedStaff?.label,
                    hourlyRate: row.hourlyrate
                }
            );

            return true;
        }
    }

    console.log('✅ All staff have configured hourly rates.');

    return false;
}

handleCloseHourlyRateModal() {
    this.showHourlyRateModal = false;
    localStorage.removeItem('configureHourlyRateTrackedData');
    sessionStorage.removeItem('configureHourlyRateTrackedData');
    sessionStorage.removeItem('returnToRosterCreationUrl');
}

get facilityNameForHourlyRate() {
    const selectedFacility = this.finalSelectedFacilities?.find(
        facility => facility.value === this.addShiftData?.AddShiftFacilityValue
    );

    return selectedFacility?.label || 'Facility';
}




async handleConfigureHourlyRate() {
    console.log('⚙️ Configure Hourly Rate clicked');
    console.log('Staff Id:', this.hourlyRateStaffId);
 
    if (!this.hourlyRateStaffId) {
        console.error('❌ Staff Id is missing');
        return;
    }
      this.isShowSpinner = true;
      setTimeout(() => {
            this.isShowSpinner = false;
        }, 600);
 
    try {
        console.log('🔄 Getting staff record...');
 
        const staffRecords = await getStaffById1({
            recordId: this.hourlyRateStaffId
        });
 
        console.log( '✅ Staff records:',JSON.stringify(staffRecords));
 
        if (!staffRecords || staffRecords.length === 0) {
            console.error('❌ Staff record not found');
            return;
        }
 
        // Existing Apex returns List<Staff__c>
        const staffRecord = staffRecords[0];
 
        console.log('👤 Staff record:', JSON.stringify(staffRecord));
        console.log('🆔 Staff Name / UID:', staffRecord.Name);
 
        if (!staffRecord.Name) {
            console.error('❌ Staff UID/Name is missing');
            return;
        }
 
    
        this.showHourlyRateModal = false;
        localStorage.setItem('isOpenedCreatePage',true);
        this.saveCreateShiftState();
          let savedMapMarkersOnly = null;

      if (this.mapMarkersOnly) {
          const center = this.mapMarkersOnly.getCenter();

          savedMapMarkersOnly = {
              lat: center.lat,
              lng: center.lng,
              zoom: this.mapMarkersOnly.getZoom()
          };
      }

            // Track role and facility details for Edit Staff pre-selection
      const trackedData = {
    // Track role and facility details
    role: this.addShiftData?.AddShiftRole || '',
    facilityName: this.hourlyRateFacilityName ||this.facilityNameForHourlyRate ||'',
    facilityValue:this.addShiftData?.AddShiftFacilityValue || '',
    staffId:this.hourlyRateStaffId || '',
    orgId:this.orgId || '',
    addShiftData: JSON.parse(JSON.stringify(this.addShiftData || {})),

    AddShiftAndServices: JSON.parse(JSON.stringify(this.AddShiftAndServices || [])),
    AddShiftTypeName:this.addShiftData?.AddShiftTypeName || '',

    AddShiftType:this.addShiftData?.AddShiftType || '',

    AddShiftStartTime:this.addShiftData?.AddShiftStartTime || '',

    AddShiftStartTimeAMPM:this.addShiftData?.AddShiftStartTimeAMPM || '',

    AddShiftEndTime: this.addShiftData?.AddShiftEndTime || '',

    AddShiftEndTimeAMPM: this.addShiftData?.AddShiftEndTimeAMPM || '',

    AddShiftBreak: this.addShiftData?.AddShiftBreak ?? null,

    AddShiftStaffValue:this.addShiftData?.AddShiftStaffValue || '',

    AddShiftDuration:this.addShiftData?.AddShiftDuration ?? 0,

    AddShiftHoliday:this.addShiftData?.AddShiftHoliday === true,
    address: JSON.parse(JSON.stringify(this.address || {})),

    facilityAddressCheckbox:this.facilityAddressCheckbox === true,

    participantAddressCheckBox:this.participantAddressCheckBox === true,

    addNewAddressCheckBox: this.addNewAddressCheckBox === true,
    sil:this.addShiftData?.sil === true,

    groupShift:this.groupShift === true,

    isEqualAmountChecked: this.isEqualAmountChecked === true,

    // =====================================================
    // Time selection
    // =====================================================
    startTimeSelectedHour: this.startTimeSelectedHour,

    startTimeSelectedMinute:this.startTimeSelectedMinute,

    startTimeAMPM:this.startTimeAMPM,

    endTimeSelectedHour:this.endTimeSelectedHour,

    endTimeSelectedMinute:this.endTimeSelectedMinute,

    endTimeAMPM: this.endTimeAMPM,
    shiftNameOptions: JSON.parse( JSON.stringify(this.shiftNameOptions || [])),

    shiftTypeOptions: JSON.parse( JSON.stringify(this.shiftTypeOptions || [])),

    staffOptions: JSON.parse(JSON.stringify(this.staffOptions || [])),

    // =====================================================
    // Other existing values
    // =====================================================
    AddShiftDayName:this.AddShiftDayName || '',

    rowStaffValues: this.AddShiftAndServices.map(row => row.staff || '' ),

    AddShiftRole: this.addShiftData?.AddShiftRole || '',

    enableSilValue: this.enableSilValue === true,
    isShowMap: this.isShowMap === true,
    hideLocation: this.hideLocation === true,
    showLocation: this.showLocation === true,

    mapMarkers: JSON.parse(JSON.stringify(this.mapMarkers || [])),
   
    mapMarkersOnly: savedMapMarkersOnly,
    rowShiftTypeEnable: this.rowShiftTypeEnable,
    hourlyRateEditable: this.hourlyRateEditable,
    rowShiftTimingsEnable: this.rowShiftTimingsEnable,
    displayParticipantDropDown:this.displayParticipantDropDown===true,
    openedParticipantView:true,
    storingForRate: true
};


    console.log('✅ Saved trackedData:',JSON.stringify(trackedData));
    localStorage.setItem('configureHourlyRateTrackedData', JSON.stringify(trackedData));
    sessionStorage.setItem('configureHourlyRateTrackedData', JSON.stringify(trackedData));
    sessionStorage.setItem('returnToRosterCreationUrl', window.location.href || '/s/#/roster-manager/staff-view/create');
    console.log('[Tracked Hourly Rate] Saved to sessionStorage:', JSON.stringify(trackedData));

      // Build URL using existing Staff Name value
      const url = `/s/#/admin/staff/${staffRecord.Staff_UID__c}/employee/edit/step2`;

      console.log('Navigating to:', url);

      window.location.href = url;
  
 
    } catch (error) {
        console.error('❌ Error getting staff record:', error);
        console.error('❌ Error body:', error?.body);
    }
}


get getDeleteIconClass() {
    // Start with the classes based on isExpandedView (which likely corresponds to fortnightly)
    let classString = this.isExpandedView
      ? "material-icons-delete delete-icon delete-icon-expanded"
      : "material-icons-delete delete-icon";

    return classString;
}

  @track shiftCancellationPeriod=0;
  @track recurredShiftsDelete = false;
  @track recurredShiftsDelete = false;
  @track shiftDeleteOrCancelOptions=[ { label: "Cancel Shift", value: "Cancel" },
                                { label: "Delete Shift", value: "Delete" }];
  @track isShiftDeleteCancel ='Delete';
  @track isShiftDeleteCancelTempalte=false;
  @track shiftDeleteCancelHeaderTemplate=false;
  @track shiftCanceltemplate=false;
  @track shiftDeleteTempalte=false;
  @track shiftRecurDeleteInCancel=false;
   _selectedShiftMap = new Map();
   @track numberOfDays = 7;
    _selectedShiftList = [];
   
      @track shifCancelData = {
       shiftLabel: "",
       staffName: "",
       participantName: "Unallocated",
       reason: "Other",
       cancelledBy: "Participant",
       staffPayment: 0,
       originalStaffValue: "0",
       originalParticipantValue: "0",
       note: "",
       shortNotice: "Yes",
       billParticipant: true
     };
      reasonOptions = [
       { label: "Participant Request", value: "Participant Request" },
       { label: "Staff Unavailable", value: "Staff Unavailable" },
       { label: "Provider Cancelled", value: "Provider Cancelled" },
       { label: "Medical Reason", value: "Medical Reason" },
       { label: "Weather", value: "Weather" },
       { label: "Other", value: "Other" },
     ];
   
     cancelledByOptions = [
       { label: "Participant", value: "Participant" },
       { label: "Admin", value: "Admin" }
     ];
      billOptions = [
           { label: "Yes - Bill participant", value: "yes" },
           { label: "No - No billing will occur", value: "no" }
       ];
       cancelModeOptions = [
     { label: 'Combined', value: 'combined' },
     { label: 'Individual', value: 'individual' }
   ];
   
  

async handleShiftDeleteConfirmation(event) {
    console.log("handleShiftDeleteConfirmation");
    console.log("status==>" + event.currentTarget.dataset.status);
    console.log("refid==>" + event.currentTarget.dataset.refid);
    console.log("facilityId==>" + event.currentTarget.dataset.facilityid);
    const facilityId = event.currentTarget.dataset.facilityid;

    // Find selected facility
    const selectedFacility = this.facilityOptions.find(
      (fac) => fac.value === facilityId
    );
    console.log('selectedFacility=>'+JSON.stringify(selectedFacility));

     // Assign shift cancellation period
       this.shiftCancellationPeriod = selectedFacility
         ? Number(selectedFacility.shiftCancellationPeriod)
         : 0;
   
       console.log("Assigned Shift Cancellation Period:",this.shiftCancellationPeriod);
   
       const status = event.currentTarget.dataset.status;
        if (status === 'Cancelled' || status === 'Completed' || status === 'InProgress') {
          const message =
              status === 'Cancelled' ? "This shift cannot be cancelled because it is already cancelled." : "This shift cannot be deleted/cancelled because it is already " + status.toLowerCase() + ".";

          this.confirMationMessage("Action Not Allowed", message,"warning");

          return;
      }
       this.recurredShiftsDelete = false;
       this.isShiftDeleteCancel ='Delete';
       this.shiftDeleteCOnfirmationInfo = {};
       this.shiftDeleteCOnfirmationInfo.status = event.currentTarget.dataset.status;
       this.shiftDeleteCOnfirmationInfo.shiftID = event.currentTarget.dataset.shiftid;
        
       this.shiftDeleteCOnfirmationInfo.refId = event.currentTarget.dataset.refid;
       this.shiftDeleteCOnfirmationInfo.recurStatus = event.currentTarget.dataset.recurstatus == "true" ? true : false;
   
       
       this.shiftDeleteCOnfirmationInfo.recurStartDate =
         event.currentTarget.dataset.weekdate;
       console.log(
         "  this.shiftDeleteCOnfirmationInfo.recurStartDate " +
           this.shiftDeleteCOnfirmationInfo.recurStartDate
       );
       console.log(
         "  this.shiftDeleteCOnfirmationInfo.refid " +
           this.shiftDeleteCOnfirmationInfo.refId
       );
      this.shiftCanceltemplate=false;
      this.shiftDeleteTempalte=false;
      this.shiftRecurDeleteInCancel=false;
          const dateStr = this.shiftDeleteCOnfirmationInfo.recurStartDate; // "YYYY-MM-DD"
        const [year, month, day] = dateStr.split('-').map(Number);
  
        // recur date at LOCAL midnight (no time portion)
        const recurMidnight = new Date(year, month - 1, day);
  
        // today at LOCAL midnight (drop hours/minutes/seconds)
        const now = new Date();
        const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
        // difference in whole days (integer)
        const msPerDay = 1000 * 60 * 60 * 24;
        const diffDays = Math.round((recurMidnight - todayMidnight) / msPerDay);
        const bufferDays = Number(this.shiftCancellationPeriod);
        console.log("diffDays >>", diffDays);
        console.log("Buffer Days >>", bufferDays);
       
       let servResult= await getServicesByShiftImperative({shiftStaffId:this.shiftDeleteCOnfirmationInfo.shiftID});
        console.log('servResult '+servResult.length);
   
         console.log("diffDays:", diffDays);
   
       if (diffDays < 0) {
           // negative → confirmation only
           this.shiftDeleteConfirmation = true;
           this.isShiftDeleteCancelTempalte = false;
           this.shiftDeleteCancelHeaderTemplate=false;
         } else if (diffDays < bufferDays && servResult.length && status !='Draft' ) {
           // 0 to 6 → show template
           this.isShiftDeleteCancelTempalte = true;
           this.shiftDeleteCancelHeaderTemplate=true;
           this.shiftDeleteConfirmation = false;
          this.shiftRecurDeleteInCancel=this.shiftDeleteCOnfirmationInfo.recurStatus;
         } else {
           // 7+ days → confirmation only
           this.shiftDeleteConfirmation = true;
           this.isShiftDeleteCancelTempalte = false;
           this.shiftDeleteCancelHeaderTemplate=false;
         }
          if(this.shiftDeleteCOnfirmationInfo.recurStatus ==true){
          const recurDates = await getRecurringShiftDates({
           refId: this.shiftDeleteCOnfirmationInfo.refId
           });
           console.log('recurDates ==>'+JSON.stringify(recurDates));
            this.recurringDatesForChild=recurDates;
   
       }
       
   
       console.log("isShiftDeleteCancelTempalte:", this.isShiftDeleteCancelTempalte); 
       console.log("shiftDeleteConfirmation:", this.shiftDeleteConfirmation);
   
     }

     
    handleDeleteShift(event) {
      this.isShowSpinner = true;
       this._selectedShiftMap = new Map();
      this._selectedShiftList = [];
      // Prevent deletion if status is "In Progress"
   console.log('this.isShiftDeleteCancel in delete conf',this.isShiftDeleteCancel);
      if (
        this.shiftDeleteCOnfirmationInfo.status === "InProgress" ||
        this.shiftDeleteCOnfirmationInfo.status === "Completed"
      ) {
        this.confirMationMessage(
          "Error",
          "Shift cannot be deleted when it is In Progress or already Completed.",
          "error"
        );
        this.shiftDeleteConfirmation = false;
        this.isShowSpinner = false;
        return;
      }
      console.log("Before this.shiftStaffId==>" + this.shiftStaffId);
      // Assign shift ID
      this.shiftStaffId = this.shiftDeleteCOnfirmationInfo.shiftID;
      console.log("this.shiftStaffId==>" + this.shiftStaffId);
  
      // Refresh the service list before attempting to delete
      refreshApex(this.wiredServicesResult).then(() => {
        console.log("Updated Service List:", JSON.stringify(this.servicesList));
  
        // Check if services exist for the shift
        if (
          this.servicesList.length > 0 &&
          this.shiftDeleteCOnfirmationInfo.status === "InProgress" &&
          this.shiftDeleteCOnfirmationInfo.status === "Completed"
        ) {
          console.log("Services exist for shift.");
          this.confirMationMessage(
            "Error",
            "Cannot delete shift. Services are still associated.",
            "error"
          );
          this.shiftDeleteConfirmation = false;
          this.isShowSpinner = false;
        }else if (this.isShiftDeleteCancel === 'Cancel') {
          this.shiftCanceltemplate = true;
          this.isShiftDeleteCancelTempalte = false;
          this.shiftDeleteCancelHeaderTemplate=false;
          this.shiftDeleteConfirmation = false;
          this.isShowSpinner = false;
  
      getShiftDataByShiftId({ ShiftId: this.shiftDeleteCOnfirmationInfo.shiftID })
          .then(result => {
              console.log('result during shift cancel ' + JSON.stringify(result));
  
              // default placeholders
              let participantName = "Unallocated";
              let servicesRows = [];
              let totalOriginal = 0;
  
              if (result && result.length > 0) {
                  const shift = result[0];
  
                  // build shift label
                  const startDate = new Date(shift.Start_Date__c);
              let formattedDate = startDate.toLocaleDateString('en-US', {
                month: '2-digit', day: '2-digit', year: 'numeric'
              });
            formattedDate =String(startDate.getDate()).padStart(2, "0") + "/" +String(startDate.getMonth() + 1).padStart(2, "0") + "/" +  startDate.getFullYear();
                  const startTime = shift.Start_time_Formula__c; // e.g. "9:00 AM"
                  const endTime = shift.End_time_formula__c;     // e.g. "5:00 PM"
                  const shiftLabel = `${formattedDate}, ${startTime} - ${endTime}`;
                  const orginalStaffPayment= shift.Shift_Created_Wage__c;
  
                  // Build service rows if present
                  if (shift.Services_and_Support_Plans__r?.length > 0) {
                      const services = shift.Services_and_Support_Plans__r;
  
                      // unique participant names
                      participantName = [
                          ...new Set(
                              services.map(s => s.Client__r?.Display_Nickname__c || "Unallocated")
                          )
                      ].join(', ');
  
                      // build service rows for UI (id, displayName, originalAmount, payment, billParticipant)
                     servicesRows = services.map(s => {
                        const orig = Number(s.Amount__c) || 0;
                        const billBool = true; // default boolean
                        return {
                            id: s.Id,
                            displayName: s.Client__r?.Display_Nickname__c || 'Unallocated',
                            originalAmount: orig,
                            serviceLevelstaffPayment: orginalStaffPayment.toFixed(2),
                            payment: orig,
                            billParticipant: billBool,         // boolean for backend
                            billValue: billBool ? 'yes' : 'no', // string for template binding
                            serviceName: s.Support_Item_Name__c,
                            billParticipant:true,
                            participantAmount:orig
                        };
                    });
  
                      totalOriginal = servicesRows.reduce((sum, r) => sum + (Number(r.originalAmount) || 0), 0);
                  }
  
                  const staffName = shift.Staff__r?.Display_Nickname__c || "Unassigned";
                  const defaultMode = (servicesRows.length > 1) ? 'combined' : 'individual';
  
                  // single assignment for shifCancelData (numbers used for amounts)
                 
                    this.shifCancelData = {
                      shiftLabel: shiftLabel,
                      staffName: staffName,
                      participantName: participantName,
  
                      services: servicesRows,
                      // totals
                      staffPayment: orginalStaffPayment.toFixed(2),
                      originalStaffValue: orginalStaffPayment.toFixed(2),
                      originalParticipantValue: servicesRows.reduce((sum,x) => sum + (Number(x.originalAmount)||0), 0),
                      participantPayment:servicesRows.reduce((sum,x) => sum + (Number(x.originalAmount)||0), 0),
                      participantAmount:servicesRows.reduce((sum,x) => sum + (Number(x.originalAmount)||0), 0),
                      // defaults
                      reason: "Other",
                      cancelledBy: "Participant",
                      note: "",
                      shortNotice: "Yes",
                      billParticipant: true,
                      cancelMode: defaultMode
                    };
  
                  console.log('Shift-cancel screen data → ', JSON.stringify(this.shifCancelData));
              }
          })
          .catch(err => {
              console.error('Error fetching shift for cancel:', err);
          });
       }else if (this.recurredShiftsDelete == true) {
          this.shiftDeleteConfirmation = false;
          this.shiftCanceltemplate=false;
          this.isShiftDeleteCancelTempalte=false;
          this.shiftDeleteCancelHeaderTemplate=false;
          console.log(' ref id '+this.shiftDeleteCOnfirmationInfo.refId);
          console.log(' ref id '+this.shiftDeleteCOnfirmationInfo.recurStartDate);
          console.log('recuring shifts to delete ==>'+JSON.stringify(this.recuringShiftsToDelete));
          deleterecurShifts({
            refId: this.shiftDeleteCOnfirmationInfo.refId,
            recurDate: this.shiftDeleteCOnfirmationInfo.recurStartDate,
            recuringShiftsToDelete :this.recuringShiftsToDelete
          })
            .then((result) => {
              // console.log('result '+result)
              this.confirMationMessage(
                "Success",
                "Shift deleted successfully.",
                "success"
              );
              // Refresh the service list after deletion
              this.isShowSpinner = false;
              this.recuringShiftsToDelete=[];
               this.handleRefresh();
             
              return refreshApex(this.wiredServicesResult);
            })
            .catch((error) => {
              this.confirMationMessage("Error", "Error deleting shift.", "error");
              this.shiftDeleteConfirmation = false;
              this.isShowSpinner = false;
              console.log("error " +JSON.stringify(error) );
            });
        } else {
          console.log("No Services exist for shift."); // Proceed with record deletion
              this.shiftDeleteConfirmation = false;
              this.shiftCanceltemplate=false;
              this.isShiftDeleteCancelTempalte=false;
              this.shiftDeleteCancelHeaderTemplate=false;
              deleteShiftNotification({shiftId :this.shiftDeleteCOnfirmationInfo.shiftID}).then(result=>{
                console.log('result ==> '+JSON.stringify());
                 deleteRecord(this.shiftDeleteCOnfirmationInfo.shiftID)
                    .then(() => {
                      this.confirMationMessage(
                        "Success",
                        "Shift deleted successfully.",
                        "success"
                      );
                      this.isShowSpinner = false;
                      
                      // Refresh the service list after deletion
                      this.handleRefresh();
                    
                      return refreshApex(this.wiredServicesResult);
                    })
                    .catch((error) => {
                      console.error("Error deleting shift:", error);
                      this.confirMationMessage("Error", "Error deleting shift.", "error");
                      this.shiftDeleteConfirmation = false;
                      this.isShowSpinner = false;
                    });
              })
         
        }
      });
    }

    handleShiftDeleteOrCancel(event){
    this.isShiftDeleteCancel=event.target.value;
  //  this.shiftCanceltemplate=this.isShiftDeleteCancel=='Cancel'?true:false;
    this.shiftDeleteTempalte=this.isShiftDeleteCancel=='Delete'?true:false;
     this.shiftRecurDeleteInCancel=this.isShiftDeleteCancel=='Delete' && this.shiftDeleteCOnfirmationInfo.recurStatus==true ?true:false;
    console.log('this.isShiftDeleteCancel',this.isShiftDeleteCancel);
}
handleShiftCancelClose(){
    this.shiftCanceltemplate=false;
    this.shiftDeleteTempalte=false;
}

async handleShiftCancelConfirm() {
        // choose the shift Id (replace with your actual variable if different)
         this.isShowSpinner = true;
          this.shiftCanceltemplate=false;
        // prepare payload from your shifCancelData
         const payload = {
          reason: this.shifCancelData.reason,
          note: this.shifCancelData.note,
          cancelledBy: this.shifCancelData.cancelledBy,
          staffPayment: Number(this.shifCancelData.staffPayment) || 0,
          billParticipant: !!this.shifCancelData.billParticipant,
          cancelMode: this.shifCancelData.cancelMode || 'individual',
          services: (this.shifCancelData.services || []).map(s => ({
            serviceId: s.id,
            payment: Number(s.payment) || 0,
            billParticipant: !!s.billParticipant,
            participantAmount: Number(s.participantAmount) || 0    // NEW
          }))
      };

        const payloadJson = JSON.stringify(payload);
        console.log('payloadJson ' +payloadJson);

        // optional: show spinner flag if you have one
      
            let shiftId =this.shiftDeleteCOnfirmationInfo.shiftID
        
            const result = await updateShiftCancellation({
                shiftId,
                payloadJson
            });
            
             console.log('result during shift cancel '+JSON.stringify(result));
  
            if (result && result.success) {
              this.confirMationMessage( "Success", "Shift cancellation updated successfully", "success");
                 this.isShowSpinner = false;

            } else {
                const message = (result && result.message) ? result.message : 'Unknown server error';
                 this.confirMationMessage('Update failed', message, 'error');
                this.isShowSpinner = false;
            } 
            this.shiftCanceltemplate = false;
           this.handleRefresh();
          
        
    }
handlebackToCancelHeader(){
  this.recurredShiftsDelete=false;
  this.shiftDeleteCancelHeaderTemplate=true;
}
 handleDeleteRecurShifts(event) {
    this.recurredShiftsDelete = event.target.checked;
    this.isShiftDeleteCancelTempalte=true;
    this.shiftDeleteCancelHeaderTemplate=false;
    console.log("recurredShiftsDelete" + this.recurredShiftsDelete);
  }
 handleShiftCancelChange = (event) => {
    const field = event.target.dataset.field || event.target.name;
    if (!field) return;

    // unified value extraction
    const serviceId = event.target.dataset.serviceId;
    const rawValue = (event.detail && event.detail.value !== undefined) ? event.detail.value : event.target.value;

    // Mode change (Combined / Individual)
    if (field === 'cancelMode') {
        const mode = String(rawValue);
        // update model
        this.shifCancelData = { ...this.shifCancelData, cancelMode: mode };
        // if switching to combined, recompute staffPayment from services totals
        if (mode === 'combined') {
            const total = (this.shifCancelData.services || []).reduce((s, it) => s + (Number(it.payment) || 0), 0);
           // this.shifCancelData.staffPayment = total;
        }
        return;
    }

    // SERVICE-LEVEL updates (Individual Mode)
      if (serviceId) {
          const services = (this.shifCancelData.services || []).map(s => {
              if (s.id !== serviceId) {
                  return { ...s };
              }

              const updated = { ...s };

              // Staff Payment
              if (field === 'servicePayment') {
                  let entered = rawValue === '' ? 0 : Number(rawValue);
                  const max = Number(s.originalAmount) || 0;

                  if (entered > max) {
                      this.confirMationMessage(
                          "Invalid Amount",
                          `Payment cannot exceed the original service value (${max}).`,
                          "warning"
                      );
                      entered = max;
                  }

                  updated.serviceLevelstaffPayment = Number(entered.toFixed(2));
              }

              // Bill Participant
              else if (field === 'serviceBill') {
                  const bill = String(rawValue).toLowerCase() === 'yes';

                  updated.billParticipant = bill;
                  updated.billValue = bill ? 'yes' : 'no';

                  if (bill) {
                      // Restore original amount
                      updated.participantAmount =
                          Number(updated.participantAmount || updated.originalAmount || 0);
                  } else {
                      // Don't bill participant
                      updated.participantAmount = 0;
                  }
              }

              // Participant Amount
              else if (field === 'serviceParticipantAmount') {
                  let entered = rawValue === '' ? 0 : Number(rawValue);
                  const max = Number(s.originalAmount) || 0;

                  if (entered > max) {
                      this.confirMationMessage(
                          "Invalid Amount",
                          `Participant amount cannot exceed the original service value (${max}).`,
                          "warning"
                      );
                      entered = max;
                  }

                  updated.participantAmount = Number(entered.toFixed(2));
              }

              return updated;
          });

          // Recalculate total staff payment
          const total = services.reduce(
              (sum, item) => sum + (Number(item.serviceLevelstaffPayment) || 0),
              0
          );

          this.shifCancelData = {
              ...this.shifCancelData,
              services,
              staffPayment: Number(total.toFixed(2))
          };

          return;
      }

    // COMBINED-mode top-level staffPayment or billParticipant change
    if (field === 'staffPayment' && this.isCombinedMode) {
        // entered total must not exceed originalStaffValue (unless originalStaffValue==0)
        const entered = Number(rawValue) || 0;
        const max = Number(this.shifCancelData.originalStaffValue) || 0;
        if (max > 0 && entered > max) {
            this.confirMationMessage("Invalid Amount", `Staff payment cannot exceed ${max}`, "warning");
            // clamp
            this.shifCancelData = { ...this.shifCancelData, staffPayment: Number(max.toFixed(2))};
            return;
        }
        // distribute proportionally across services
        const services = this.distributePaymentsAcrossServices(entered, this.shifCancelData.services);
        this.shifCancelData = { ...this.shifCancelData, services, staffPayment: Number(parseFloat(entered).toFixed(2)) };
        return;
    }
    // COMBINED-MODE: participantPayment entry (apply same value to all services)
      if (field === 'participantPayment' && this.isCombinedMode) {
          let entered = Number(rawValue) || 0;
          const max = Number(this.shifCancelData.originalParticipantValue) || 0;

          if (entered > max) {
              this.confirMationMessage(
                  "Invalid Amount",
                  `Participant payment cannot exceed ${max}.`,
                  "warning"
              );
              entered = max;
          }

          const services = (this.shifCancelData.services || []).map(s => ({
              ...s,
              participantAmount: Number(parseFloat(entered).toFixed(2))
          }));

          this.shifCancelData = {
              ...this.shifCancelData,
              participantPayment: Number(parseFloat(entered).toFixed(2)),
              services
          };
          return;
      }


      if (field === 'billParticipant' && this.isCombinedMode) {
        const flag = String(rawValue).toLowerCase() === 'yes';

        const services = (this.shifCancelData.services || []).map(s => ({
            ...s,
            billParticipant: flag,
            billValue: flag ? 'yes' : 'no',
            participantAmount: flag ? Number(s.originalAmount || 0) : 0
        }));

        this.shifCancelData = {
            ...this.shifCancelData,
            billParticipant: flag,
            participantPayment: flag ? this.shifCancelData.originalParticipantValue : 0,
            services
        };
        return;
    }

    // fallback for other fields (reason, cancelledBy, note, etc.)
    let value = rawValue;
    if (field === 'billParticipant') {
        value = String(rawValue).toLowerCase() === 'yes';
    }
    this.shifCancelData = { ...this.shifCancelData, [field]: value };
};

    get showModeSelector() {
    return Array.isArray(this.shifCancelData?.services) && this.shifCancelData.services.length > 1;
   }
 // Getter for radio-group value
    get billParticipantValue() {
        return this.shifCancelData.billParticipant ? "yes" : "no";
    }

    // Getter for radio checked logic
    get notBillParticipant() {
        return !this.shifCancelData.billParticipant;
    }
    get isCombinedMode() {
    // default to combined when services > 1 and cancelMode not set
    const mode = this.shifCancelData?.cancelMode || (this.showModeSelector ? 'combined' : 'individual');
    return mode === 'combined';
    }

    get isIndividualMode() {
    return !this.isCombinedMode;
    }

    // used to bind combined bill radio (string)
    get combinedBillValue() {
    return this.shifCancelData?.billParticipant ? 'yes' : 'no';
    }


  
  async openHistory() {
  
      this.isHistoryModalOpen = true;
      console.log('this.ShiftwithStafftoApexId in history=>'+this.ShiftwithStafftoApexId);
  
      try {
  
          const data = await getShiftHistory({
              shiftId: this.ShiftwithStafftoApexId
          });
  
          this.historyData = data;
  
          console.log(
              'Shift History:',
              JSON.stringify(this.historyData)
          );
  
      } catch (error) {
  
          console.error(
              'Error loading shift history:',
              error
          );
  
          this.historyData = [];
  
      }
  }


  closeHistory() {
      this.isHistoryModalOpen = false;
  }
  
  handleTimingEditReasonChange(event) {
      this.timingEditReason = event.target.value;
  
      console.log('Timing Edit Reason:', this.timingEditReason );
  }

  updateNotificationByShiftDate(shiftDate) {
    console.log('=== updateNotificationByShiftDate ===');
    console.log('Input shiftDate:', shiftDate);

    if (!shiftDate) return;

    const today = new Date().toISOString().split('T')[0];
    const isPastDate = shiftDate < today;

    console.log('Today:', today);
    console.log('Is Past Date:', isPastDate);

    this.addShiftData = {
        ...this.addShiftData,
        AddShiftnotification: !isPastDate
    };

    console.log('Notification Value:', this.addShiftData.AddShiftnotification);
    console.log('Updated addShiftData:', JSON.stringify(this.addShiftData));
}

  get formattedShiftDate() {
      const dateValue = this.addShiftData?.AddShiftStartDate;

      if (!dateValue) {
          return '';
      }

      // Create date at midnight Australia timezone
      const date = new Date(dateValue + 'T00:00:00');

      const weekday = new Intl.DateTimeFormat('en-AU', {
          weekday: 'short',
          timeZone: 'Australia/Sydney'
      }).format(date);

      const day = new Intl.DateTimeFormat('en-AU', {
          day: 'numeric',
          timeZone: 'Australia/Sydney'
      }).format(date);

      const month = new Intl.DateTimeFormat('en-AU', {
          month: 'long',
          timeZone: 'Australia/Sydney'
      }).format(date);

      const year = new Intl.DateTimeFormat('en-AU', {
          year: 'numeric',
          timeZone: 'Australia/Sydney'
      }).format(date);

      return `${weekday}, ${day} ${month} ${year}`;
  }

   async handleBreakChange(event) {
     const value = event.target.value;
    let breakMinutes = Number(event.target.value) || 0;

    // Validate break value
    if (value === "") {
        this.addShiftData.AddShiftBreak = 0;
        this.isBreakEdited = true;
        return;
    }



    if (breakMinutes > 120) {
        breakMinutes = 120;

        this.confirMationMessage(
            "Warning",
            "Please enter a break between 0 and 120 minutes.",
            "Warning"
        );
    }

    // Store the corrected value
    this.addShiftData.AddShiftBreak = breakMinutes;


    // Convert minutes to hours
    const breakHours = breakMinutes / 60;

    console.log("Break Minutes:", breakMinutes);
    console.log("Break Hours:", breakHours);
     this.isBreakEdited=true;

    // Custom shift
    if (this.addShiftData.AddShiftType === "Custom") {
        const result = await this.prepareAndValidateCustomShifts();

        console.log("✅ Raw Result:", JSON.stringify(result));

        // Do not execute normal service-row calculation
        return;
    }

  
    // Normal shift only
    this.AddShiftAndServices = this.AddShiftAndServices.map(row => ({
        ...row,
        billablehours: this.getFinalDuration(
            this.addShiftData.AddShiftDuration,
            breakHours,
            row.staffPaidBreak
        ),
        breakTime: breakMinutes
    }));
}

get isSleepoverShift() {
    return this.addShiftData?.AddShiftType === "Sleepover Shift";
}


handleDeclineClick() {
    this.rejectionReason = '';
    this.reviewerComment = '';
    this.showDeclineModal = true;
}

handleRejectionReasonChange(event) {
    this.rejectionReason = event.target.value;
}

handleReviewerCommentChange(event) {
    this.reviewerComment = event.target.value;
}

handleDeclineCancel() {
    this.showDeclineModal = false;
    this.rejectionReason = '';
    this.reviewerComment = '';
}

async handleConfirmDecline() {
    const reasonInput = this.template.querySelector(
        '[data-id="rejectionReason"]'
    );
 

 /*  if (!this.reviewerComment?.trim()) {
      this.confirMationMessage(
          "Warning",
          "Please enter a Comment for declining the shift.",
          "Warning"
      );
      
      return;
} */

      if (!this.rejectionReason?.trim()) {
        this.confirMationMessage(
            "Warning",
            "Please enter a reason for declining the shift.",
            "Warning"
        );
        return;
  }
     this.isShowSpinner = true;
       this.showDeclineModal = false;

    try {
      const result = await processReview({
          shiftWithStaffId: this.shiftStaffId,
          decision: 'Reject',
          rejectionReason: this.rejectionReason.trim(),
          reviewerComment: this.reviewerComment?.trim() || ''
      });

      if (result.success) {
          this.confirMationMessage(
              "Success",
              result.message,
              "Success"
          );

          this.showDeclineModal = false;
          this.rejectionReason = '';
          this.reviewerComment = '';


       

          // Refresh your task/shift list here if required.
      } else {
          this.confirMationMessage(
              "Error",
              result.message || "Unable to decline the shift.",
              "Error"
          );
           
      }
  } catch (error) {
      this.confirMationMessage(
          "Error",
          error?.body?.message || "Unable to decline the shift.",
          "Error"
      );
  } finally {
             this.handleRefresh();
         this.openParticipantshiftView = false;
         this.clearCreateShiftState();
        this.participantDataflag = true;
        this.isShowSpinner = false;
        this.AddShiftAndServices = [];
  }
}





}
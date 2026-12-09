import { LightningElement, api, track,wire } from 'lwc';
import orgDetails from '@salesforce/apex/OrgDetails.orgDetails';
//import getRolesByFacility from '@salesforce/apex/SmartReportsHandler.getRolesByFacility';
import getStaffByFacilityAndRoles from '@salesforce/apex/SmartReportsHandler.getStaffByFacilityAndRoles';
import getShiftWithSmartStaffData from '@salesforce/apex/SmartReportsHandler.getShiftWithSmartStaffData';
import getAllExportData from '@salesforce/apex/ShiftReportsController.getAllExportData';
import getFacilityData from '@salesforce/apex/HrHomeHandler.fetchFacilitiess';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import createTemplate from '@salesforce/apex/ShiftReportsController.createTemplate';
import getTemplatesByFacility from '@salesforce/apex/ShiftReportsController.getTemplatesByFacility';
import deleteTemplate from '@salesforce/apex/ShiftReportsController.deleteTemplate';
import getRejectedShiftsForSmartReports from '@salesforce/apex/SmartReportsHandler.getRejectedShiftsForSmartReports'; 
//import getPayslipsForSmartReports from '@salesforce/apex/SmartReportsHandler.getPayslipsForSmartReports';
//import getLoggedInUserName from '@salesforce/apex/SmartReportsHandler.getLoggedInUserName';
//import getTimesheetsReportsForSmartReports from '@salesforce/apex/SmartReportsHandler.getTimesheetsReportsForSmartReports';
import getStaffUtilizationData from '@salesforce/apex/SmartReportsHandler.getStaffUtilizationData';

export default class SmartReportsLwc extends LightningElement {

    @track loggedInUserName;
    @api orgid;//from dashboard
    @track supportsSummary = false;
    @track supportsDetailed = false;

    @track facilityOptions = [];
    @track selectedFacilityId;
    @track roleCheckboxes = [];
    // @track selectedRole = 'All';
    @track generateTimesheetReportselectedRoles = []; 
    @track isLoadingRoles = false;
    @track selectedReportKey;
    roleCount;
    @track reportSearchText = '';
    @track filteredReportOptions = [];
    @track activeReportKey = null;     // e.g. 'SHIFT'
    @track activeReportModule = null;  // e.g. 'SHIFT' | null
    @track isAllStaff = true;
    @track isIndividualStaff = false;
    @track orgName;
    @track selectedEmploymentType = 'All';
    @track selectedLocation = 'All';
    @track RejectedShiftexportFlag=false;

    // staff
    @track staffList = [];          // all staff for facility + roles
    @track filteredStaffList = [];  // search result (individual tab)
    @track selectedStaffId = null;
    @track showStaffDropdown = false; //Hide Search results
    @track selectedStaffName = null;
    @track staffSearchKey = '';
    outsideClickHandler;
    // loading
    @track isLoadingStaff = false;
    // dates
    @track selectedDateRange = 'TODAY';
    @track startDate;
    @track endDate;
    @track isCustomRange = false;
    @track isMenuContainer = true;

    @track isBuilderView = true;
    @track isResultView = false;

    @track reportRows = [];
    @track reportSummary = {};

    @track isAllStaff = true; // toggled by tab click
    @track selectedRoleNames = [];
    @track selectedDateRangeLabel;


    //model
    @track showExportModal = false;
    @track exportType = 'SUMMARY'; // SUMMARY | DETAILED
    @track showSaveNameModal = false;
    @track detailedFields = [
        { key: 'shiftInformation', label: 'Shift Information', checked: false },
        { key: 'incidentRegister', label: 'Incident Register', checked: false },
        { key: 'forms', label: 'Forms', checked: false },
        { key: 'participantJournal', label: 'Participant Journal', checked: false },
        { key: 'activityLogs', label: 'Activity Logs', checked: false },
        { key: 'servicesDelivered', label: 'Services Delivered', checked: false },
        { key: 'reimbursements', label: 'Reimbursements', checked: false },
        { key: 'shiftNotes', label: 'Shift Notes', checked: false },
        { key: 'checklist', label: 'Checklist', checked: false },
        { key: 'signature', label: 'Signature', checked: false }
    ];
    @track employmentTypeOptions = [
        { label: 'All', value: 'All' },
        { label: 'Full-time and part-time', value: 'Full-time and part-time' },
        { label: 'Casual', value: 'Casual' }
    ];
    @track metrics = {
        underRostered: 0,
        overRostered: 0,
        totalUnallocatedHours: 0,
        totalOvertimeHours: 0
    };
    @track locationOptions = [
            { label: 'All', value: 'All' },
            { label: 'Facility', value: 'Facility' },
            { label: 'Participant', value: 'Participant' },
            { label: 'Other', value: 'Other' }
    ];
    @track templates = [];
    @track selectedTemplateId = 'NEW';
    @track hasUnsavedChanges = false;
    @track newTemplateName = '';

    //template state variables for reports types
    @track isShiftReport = false;
    @track isRejectedShiftReport = false;
    @track isPayslipReport = false;
    @track isTimesheetReport = false;
    @track isEfficiencyReport = false;


    //Tracks for rejected shifts
    @track rejectedShifts = [];
    @track totalRejected = 0;
    @track avgPerWeek = 0;
    @track uniqueStaff = 0;
    @track mostRejectedRole;
    @track mostRejectedRoleCount = 0;
    @track staffPreferredName = 'Staff';
    @track facilityPreferredName = 'Facility';

    // export modal
    @track showRejectedExportModal = false;
    @track rejectedExportType = 'summary'
    @track payslipRows = [];
    @track payslipRaw = [];

    //Timesheets
    @track timesheetRawShifts = [];
    @track timesheetStaffMap = [];
    @track timesheetDates = [];
    @track timesheetRows = []; 
    // ===== TIMESHEET (legacy compatible) =====
    @track processedSummaries = [];   // REQUIRED for CSV & PDF
    @track ExportStartDate;
    @track ExportEndDate;
    @track facSelectedLabel = '';
    @track trackedStaffIds = [];
    @track staffShiftData = [];      // raw apex result
    @track dailyShiftMap = {};       // date → shifts
    @track memberSummaries = [];  
    @track isExportModalOpen = false;
    @track exportFormat = '';    
    @track  favouriteReports = [];
    @track recentReports = [];

            // processed per staff
    reportList = [
        { label: 'Shift Reports', key: 'SHIFT', module: 'SHIFT', supportsSummary: true, supportsDetailed: true },
        { label: 'Rejected Shift Reports', key: 'REJECTED_SHIFT', module: 'SHIFT' },
        { label: 'Payslips Report', key: 'PAYSLIPS', module: 'PAYROLL' },/* 
        { label: 'Timesheet Report', key: 'TIMESHEET', module: 'SHIFT' },
        { label: 'Under/Over-Efficiency Reports', key: 'OVER_EFF', module: 'EFFICIENCY',supportsSummary: true, supportsDetailed: false},  */
    ];

    dateRangeOptions = [
        { label: 'Today', value: 'TODAY' },
        { label: 'Yesterday', value: 'YESTERDAY' },
        { label: 'Last 7 Days', value: 'LAST_7_DAYS' },
        { label: 'Last 30 Days', value: 'LAST_30_DAYS' },
        { label: 'This Month', value: 'THIS_MONTH' },
        { label: 'Last Month', value: 'LAST_MONTH' },
        { label: 'Last 3 Months', value: 'LAST_3_MONTHS' },
        { label: 'Last 6 Months', value: 'LAST_6_MONTHS' },
        { label: 'This Year', value: 'THIS_YEAR' },
        { label: 'Custom Range', value: 'CUSTOM' }
    ];

            
    @track pageSizeOptions = [10, 25, 50, 75, 100];
    @track pageSize = 10;
    @track pageNumber = 1;
    @track totalPages = 0;
    @track totalRecords = 0;
    @track paginationVisible = false;

    // IMPORTANT
    @track filteredRecords = [];   // FULL shift result set
    @track recordsToDisplay = []; 


    @track rejectedPageSizeOptions = [10, 25, 50, 75, 100];
    @track rejectedPageSize = 10;
    @track rejectedPageNumber = 1;
    @track rejectedTotalPages = 0;
    @track rejectedTotalRecords = 0;
    @track rejectedPaginationVisible = false;


    @track rejectedFilteredRecords = [];   // ALL rejected shifts
    @track rejectedRecordsToDisplay = [];  // CURRENT PAGE




    @track payslipPageSizeOptions = [10, 25, 50, 75, 100];
    @track payslipPageSize = 10;
    @track payslipPageNumber = 1;
    @track payslipTotalPages = 0;
    @track payslipTotalRecords = 0;
    @track payslipPaginationVisible = false;

    // FULL + PAGED DATA
    @track payslipFilteredRecords = [];   // ALL payslips
    @track payslipRecordsToDisplay = [];  // CURRENT PAGE


    get reportTypeOptions() {
        return this.reportList.map(r => ({
            label: r.label,
            value: r.key
        }));
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }

    get isStaffBasedReport() {
        return this.isShiftReport || 
        this.isRejectedShiftReport || 
        this.isPayslipReport || this.isTimesheetReport || this.isEfficiencyReport;
    }
    
    get isSummary() {
        return this.selectedOption === 'summary';
    }

    get isDetailed() {
        return this.selectedOption === 'detailed';
    }

    async connectedCallback() {

        // ✅ Set default start & end date as today (YYYY-MM-DD)
        const today = new Date().toISOString().split('T')[0];
        this.startDate = today;
        this.endDate = today;

        console.log('Default dates set in connectedCallback =>', {
            startDate: this.startDate,
            endDate: this.endDate
        });

        this.staffPreferredName =
            localStorage.getItem('defaultStaffPreferredName') || 'Staff';

        this.facilityPreferredName =
            localStorage.getItem('defaultFacilityPreferredName') || 'Facility';

        this.participantPreferredName =
            localStorage.getItem('defaultParticipantPreferredName') || 'Participant';

        console.log(
            'Preferred Names:',
            this.staffPreferredName,
            this.facilityPreferredName
        );

        getLoggedInUserName()
            .then(name => {
                this.loggedInUserName = name;
            })
            .catch(err => {
                console.error('Failed to load user name', err);
            });

        this.handleOrgData();

        const facilities = await getFacilityData();

        this.facilityOptions = facilities.map(f => ({
            label: f.Name,
            value: f.Id
        }));

        console.log('this.facilityOptions size : ', this.facilityOptions.length);
    }

    disconnectedCallback() {
            //  document.removeEventListener('click', this._outsideClickHandler);
            //     document.removeEventListener('click', this.handleOutsideClick);
    }

    handleOrgData() {
        orgDetails().then(response => {
            this.orgRecord = response;

            console.log('Org details loaded:', JSON.stringify(response));

            this.abn = response.ABN__c;
            this.orgName = response.Name;
            this.orgStreet = response.Address_Latest__Street__s;
            this.orgCity = response.Address_Latest__City__s;
            this.stateCode = response.Address_Latest__StateCode__s;
            this.postalCode = response.Address_Latest__PostalCode__s;
            this.countryCode = response.Address_Latest__CountryCode__s;
            this.contactNo = response.Contact_No__c;

            
            // this.facilityPreferredName = response.Facility_Preferred_Name_Formula__c;
            // this.participantPreferredName = response.Participant_Preferred_Name_Formula__c;
        }).catch(error => {
            console.error('Error loading org details', error);
        });
    }

    renderedCallback() {
        if (this.weekHeaders?.length) {
            this.template
                .querySelector('.timesheetExportTable')
                ?.style.setProperty('--days-count', this.weekHeaders.length);
        }
    }


    handleReportSearch(event) {
        const search = event.target.value.toLowerCase();
        this.reportSearchText = search;

        if (!search) {
            this.filteredReportOptions = [];
            return;
        }

        this.filteredReportOptions = this.reportList.filter(r =>
            r.label.toLowerCase().includes(search)
        );
    }

    handleReportSelectFromSearch(event) {
    const reportKey = event.currentTarget.dataset.key;
        this.handleReportSelection(reportKey);
        this.filteredReportOptions = [];
    }

    handleReportDropdownChange(event) {
        this.handleReportSelection(event.detail.value);
    }

    handleChange(event) {
        const fieldName = event.target.name;
        const fieldValue = event.target.value;

        switch (fieldName) {
            case 'employmentType':
                this.selectedEmploymentType = fieldValue;
                if (this.selectedFacilityId && this.selectedRoles.length) {
                    this.fetchStaff();
                }
                break;
            
            case 'location':
                this.selectedLocation = fieldValue;
                break;

            default:
                break;
        }
    }    

    handleReportSelection(reportKey) {
        this.activeReportKey = reportKey;

        // reset everything
        this.resetAllFilters();

        //REPORT TYPE FLAGS
        this.isShiftReport = false;
        this.isRejectedShiftReport = false;
        this.isPayslipReport = false;
        this.isTimesheetReport = false;
        this.isEfficiencyReport = false;
        this.isAllStaff = true;
        this.isIndividualStaff = false;

        switch (reportKey) {
            case 'SHIFT':
                this.isShiftReport = true;
                this.supportsSummary = true;
                this.supportsDetailed = true;
            break;

            case 'REJECTED_SHIFT':
                this.isRejectedShiftReport = true;
                this.supportsSummary = true;
                this.supportsDetailed = true;
            break;

            case 'PAYSLIPS':
                this.isPayslipReport = true;
                this.supportsSummary = true;
                this.supportsDetailed = true;
            break;

            case 'TIMESHEET':
                this.isTimesheetReport = true;
                this.supportsSummary = true;
                this.supportsDetailed = true;
            break;

            case 'OVER_EFF':
                this.isEfficiencyReport = true;
                this.supportsSummary = true;
                this.supportsDetailed = false;
            break;
        }
            this.isBuilderView = true;
            this.isResultView = false;
    }


    resetAllFilters() {
        this.selectedFacilityId = null;
        this.roleOptions = [{ label: 'All', value: 'All' }];
        this.roleCount = 0;
    }

    @track selectedFacilityName = '';
            
    async handleFacilityChange(event) {
        this.selectedFacilityId = event.detail.value;

        const selected = this.facilityOptions.find(
        f => f.value === this.selectedFacilityId
        );
        this.selectedFacilityName = selected ? selected.label : '';
        // reset roles
        this.roleCheckboxes = [];
        this.selectedRoles = 'All';

        if (!this.selectedFacilityId) {
            console.log('No facility selected');
            return;
        }

        this.isLoadingRoles = true;

        try {
            const roles = await getRolesByFacility({
                facilityId: this.selectedFacilityId
            });

            console.log('Roles from Apex:', roles);

            this.roleCheckboxes = roles.map(r => ({
                label: r.Role_Name__c,
                value: r.Role_Name__c,
                checked: false
            }));

            console.log('roleCheckboxes populated:', this.roleCheckboxes);
        } catch (error) {
            console.error('Error loading facility roles', error);
        } finally {
            this.isLoadingRoles = false;
        }
    }

    handleRoleCheckboxChange(event) {
        console.log('===== handleRoleCheckboxChange START =====');

        const role = event.target.value;
        const checked = event.target.checked;

        // ✅ FIX: always make sure selectedRoles is an array
        if (!Array.isArray(this.selectedRoles)) {
            console.warn(
                'selectedRoles was not an array. Converting from:',
                this.selectedRoles
            );

            this.selectedRoles =
                this.selectedRoles && this.selectedRoles !== 'All'
                    ? [this.selectedRoles]
                    : [];
        }

        console.log('Checkbox change =>', JSON.stringify({
            role,
            checked,
            beforeSelectedRoles: this.selectedRoles
        }));

        if (checked) {

            if (!this.selectedRoles.includes(role)) {
                this.selectedRoles = [...this.selectedRoles, role];
                console.log('Role added =>', role);
            }

        } else {

            this.selectedRoles = this.selectedRoles.filter(r => r !== role);
            console.log('Role removed =>', role);
        }

        console.log(
            'Selected roles (after update) =>',
            JSON.stringify(this.selectedRoles)
        );

        // 🔴 RESET STAFF STATE ON EVERY ROLE CHANGE
        this.staffList = [];
        this.filteredStaffList = [];
        this.selectedStaffId = null;
        this.showStaffDropdown = false;

        console.log('Staff state after reset =>', {
            staffListCount: this.staffList.length,
            filteredStaffListCount: this.filteredStaffList.length,
            selectedStaffId: this.selectedStaffId,
            showStaffDropdown: this.showStaffDropdown
        });

        if (this.selectedRoles.length > 0) {
            console.log(
                'Roles present, calling fetchStaff() with roles =>',
                JSON.stringify(this.selectedRoles)
            );
            this.fetchStaff();
        } else {
            console.log('No roles selected → staff cleared, fetch skipped');
        }

        console.log('===== handleRoleCheckboxChange END =====');
    }

    handleAllStaffClick() {
        this.isAllStaff = true;
        this.isIndividualStaff = false;
        this.selectedStaffId = null;
        console.log('Clicked ALL STAFF');
        console.log('isAllStaff:', this.isAllStaff);
        console.log('isIndividualStaff:', this.isIndividualStaff);
        console.log('roleCheckboxes length:', this.roleCheckboxes?.length);
    }

    handleIndividualStaffClick() {
        this.isAllStaff = false;
        this.isIndividualStaff = true;
        console.log('Clicked Individual STAFF');
        console.log('All Staff :', this.isAllStaff);
        console.log('roleCheckboxes length:', this.roleCheckboxes?.length);
    }

    @track rejectedShiftsRaw = [];

    handleStaffSelect(event) {
        const staffId = event.currentTarget.dataset.id;

        const staff = this.staffList.find(s => s.Id === staffId);
        if (!staff) return;

        this.selectedStaffId = staff.Id;
        this.selectedStaffName = staff.Name;

        // Visually filter list to selected staff (picklist behavior)
        this.filteredStaffList = [staff];

        console.log('Selected staff:', staff.Name, staff.Id);
        this.showStaffDropdown = false;
    }

    async fetchStaff() {
        console.log('===== fetchStaff START =====');

        console.log('Input state =>', JSON.stringify({
            selectedFacilityId: this.selectedFacilityId,
            selectedRoles: this.selectedRoles,
            selectedEmploymentType: this.selectedEmploymentType
        }));

        // Defensive log (helps catch the "All" string bug again)
        if (!Array.isArray(this.selectedRoles)) {
            console.warn(
                'selectedRoles is NOT an array in fetchStaff =>',
                this.selectedRoles
            );
        }

        console.log('Fetching staff for Facility =>', this.selectedFacilityId);
        console.log('Roles passed to Apex =>', JSON.stringify(this.selectedRoles));
        console.log('Employment Type =>', this.selectedEmploymentType);

        if (!this.selectedFacilityId || !Array.isArray(this.selectedRoles) || this.selectedRoles.length === 0) {

            console.warn('Facility or roles missing / invalid, abort fetch', {
                selectedFacilityId: this.selectedFacilityId,
                selectedRoles: this.selectedRoles
            });

            this.staffList = [];
            this.filteredStaffList = [];
            return;
        }

        // 🔹 Clear previous staff to avoid stale data
        console.log('Clearing previous staff state');

        this.staffList = [];
        this.filteredStaffList = [];
        this.selectedStaffId = null;

        try {
            console.log('Calling getStaffByFacilityAndRoles Apex...');

            const result = await getStaffByFacilityAndRoles({
                facilityId: this.selectedFacilityId,
                roleNames: this.selectedRoles,
                employmentType: this.selectedEmploymentType
            });

            console.log(
                'Apex response received. Raw result =>',
                result
            );

            this.staffList = result || [];
            this.filteredStaffList = [];

            console.log('Staff loaded count =>', this.staffList.length);

            if (this.staffList.length > 0) {
                console.log(
                    'First staff record (sample) =>',
                    JSON.stringify(this.staffList[0])
                );
            }

        } catch (error) {

            console.error('Error fetching staff =>', error);

            if (error?.body) {
                console.error('Apex error body =>', JSON.stringify(error.body));
            }

            this.staffList = [];
            this.filteredStaffList = [];
        }

        console.log('===== fetchStaff END =====');
    }

    handleStaffSearch(event) {
        this.showStaffDropdown = true;
        this.staffSearchKey = event.target.value.toLowerCase();

        this.filteredStaffList = this.staffList.filter(s =>
            s.Name.toLowerCase().includes(this.staffSearchKey)
        );
    }

    handleStaffSearchFocus() {
        console.log('Staff search focused');
        console.log('Available staff count:', this.staffList.length);   
        this.showStaffDropdown = true;
        // Auto-populate full list when clicked
        this.filteredStaffList = [...this.staffList];
    }

    handleDropdownMouseDown(event) {
        event.preventDefault();
    }

    get bDisableFirst() {
        return this.pageNumber === 1;
    }

    get bDisableLast() {
        return this.pageNumber === this.totalPages;
    }

    handleRecordsPerPage(event) {
        this.pageSize = Number(event.target.value);
        this.pageNumber = 1;
        this.paginationHelper();
    }

    previousPage() {
        this.pageNumber -= 1;
        this.paginationHelper();
    }

    nextPage() {
        this.pageNumber += 1;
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

    formatDateToDDMMYYYY(dateStr) {
        if (!dateStr) return '-';

        const [yyyy, mm, dd] = dateStr.split('-');
        return `${dd}/${mm}/${yyyy}`;
    }

    async generateShiftReport() {
        console.log('===== generateShiftReport START =====');

        try {
            console.log('Input Filters =>', JSON.stringify({
                startDate: this.startDate,
                endDate: this.endDate,
                isAllStaff: this.isAllStaff,
                isIndividualStaff: this.isIndividualStaff,
                selectedRoles: this.selectedRoles,
                selectedEmploymentType: this.selectedEmploymentType,
                selectedLocation: this.selectedLocation,
                selectedFacilityId: this.selectedFacilityId,
                selectedStaffId: this.selectedStaffId
            }));

            if (!this.startDate || !this.endDate) {
                console.error('Date range missing');
                return;
            }

            let staffIds = [];

            // ================= ALL STAFF =================
            if (this.isAllStaff) {

                console.log('Mode => ALL STAFF');

                /* if (!this.selectedRoles.length) {
                    console.error('No roles selected');
                    return;
                }

                if (!this.staffList.length) {
                    console.error('No staff found for selected roles');
                    return;
                } */

                staffIds = this.staffList.map(s => s.Id);

                console.log('All staffIds =>', staffIds);
            }

            // ================= INDIVIDUAL STAFF =================
            if (this.isIndividualStaff) {

                console.log('Mode => INDIVIDUAL STAFF');

                if (!this.selectedStaffId) {
                    console.error('No staff selected');
                    return;
                }

                staffIds = [this.selectedStaffId];

                console.log('Individual staffId =>', staffIds);
            }

            console.log('Calling getShiftWithSmartStaffData...');
            console.log('this.selectedRoles >>>>> ', this.selectedRoles);
            console.log('this.selectedEmploymentType >>>>> ', this.selectedEmploymentType);
            console.log('this.startDate >>>>> ', this.startDate);
            console.log('this.endDate >>>>> ', this.endDate);
            console.log('this.selectedLocation >>>>> ', this.selectedLocation);
            console.log('this.selectedFacilityId >>>>> ', this.selectedFacilityId);
            console.log('staffIds >>>>> ', staffIds);

            const shifts = await getShiftWithSmartStaffData({
                role: this.selectedRoles,
                employmentType: this.selectedEmploymentType || 'All',
                startWeekDate: this.startDate,
                endWeekDate: this.endDate,
                location: this.selectedLocation || 'All',
                facilityIds: [this.selectedFacilityId],
                staffIds: staffIds
            });

            console.log('Shifts response =>', JSON.stringify(shifts));
            console.log('Shifts count =>', shifts ? shifts.length : 0);

            if (!shifts || shifts.length === 0) {
                console.warn('No shifts found');
                this.showToast(
                    'No Data',
                    'No shifts found for the selected filters.',
                    'info'
                );
                return;
            }

            // ================= STEP 2: EXTRACT SHIFT IDS =================
            const shiftIds = shifts.map(s => s.Id);

            console.log('Shift Ids =>', shiftIds);

            // ================= STEP 3: FETCH DETAILED DATA =================
            console.log('Calling getAllExportData...');

            const detailedData = await getAllExportData({
                role: 'All',
                employmentType: 'All',
                startWeekDate: this.startDate,
                endWeekDate: this.endDate,
                location: 'All',
                facilityIds: [this.selectedFacilityId],
                shiftIds: shiftIds
            });

            console.log('Detailed export response =>', detailedData);

            if (detailedData.status !== 'success') {
                console.error('Export data failed', detailedData.message);
                return;
            }

            console.log(
                'Detailed shift records count =>',
                detailedData.shiftDetails ? detailedData.shiftDetails.length : 0
            );

            // ================= STEP 4: PREPARE RESULT VIEW =================
            console.log('Preparing filteredRecords...');

            this.filteredRecords = detailedData.shiftDetails.map(d => {

                const shift = d.shift;

                const participants =
                    // 1️⃣ From export payload (if present)
                    (Array.isArray(d.servicesDelivered) && d.servicesDelivered.length
                        ? [
                            ...new Set(
                                d.servicesDelivered
                                    .map(s => s.Participant_Name__c)
                                    .filter(Boolean)
                            )
                        ].join(', ')
                        : ''
                    )
                    // 2️⃣ Fallback from shift child relationship
                    || (
                        Array.isArray(shift.Services_and_Support_Plans__r)
                            ? [
                                ...new Set(
                                    shift.Services_and_Support_Plans__r
                                        .map(s => s.Participant_Name__c)
                                        .filter(Boolean)
                                )
                            ].join(', ')
                            : ''
                    );


                const row = {
                    Id: shift.Id,

                    staffName:
                        shift.Staff__r?.Display_Nickname__c ||
                        shift.Staff__r?.Name ||
                        '',

                    date: this.formatDateToDDMMYYYY(shift.Date__c),

                    shiftType:
                        shift.Shift_Category__c ||
                        shift.Type_of_shift__c ||
                        '',

                    shiftTime:
                        shift.Shift_Start_End_Time__c || '',

                    participants: participants ? participants : '-',

                    role:
                        shift.Role_formula__c ||
                        shift.Role_Name__c ||
                        '',

                    status: shift.Status__c
                };

                return row;
            });

            console.log(
                'filteredRecords prepared =>',
                JSON.stringify(this.filteredRecords, null, 2)
            );

            this.pageNumber = 1;
            this.pageSize = this.pageSize || 10;

            console.log('Pagination settings =>', {
                pageNumber: this.pageNumber,
                pageSize: this.pageSize
            });

            // APPLY PAGINATION
            this.paginationHelper();

            this.reportSummary = {
                staffType: this.isAllStaff ? 'All Staff' : 'Individual Staff',
                period: `${this.startDate} → ${this.endDate}`
            };

            console.log('Report summary =>', this.reportSummary);

            // ================= STEP 5: SWITCH SCREEN =================
            this.isBuilderView = false;
            this.isResultView = true;

            console.log('View switched to result screen');

            console.log('===== generateShiftReport END =====');

        } catch (error) {
            console.error('Error generating report', error);
        }
    }

    handleDateRangeChange(event) {
        console.log('Date range change fired', event.detail.value);
        this.selectedDateRange = event.detail.value;
        this.isCustomRange = this.selectedDateRange === 'CUSTOM';

        if (!this.isCustomRange) {
            const { start, end } = this.computeDateRange(this.selectedDateRange);
            this.startDate = start;
            this.endDate = end;
        } else {
            this.startDate = null;
            this.endDate = null;
        }

        console.log('Date Range:', this.selectedDateRange, this.startDate, this.endDate);
    }

    handleFromDateChange(event) {
        console.log('handleFromDateChange fired');
        console.log('Old startDate :', this.startDate);

        this.startDate = event.target.value;

        console.log('New startDate :', this.startDate);
    }

    handleToDateChange(event) {
        console.log('handleToDateChange fired');
        console.log('Old endDate :', this.endDate);

        this.endDate = event.target.value;

        console.log('New endDate :', this.endDate);
    }

    computeDateRange(type) {
        const today = new Date();
        let start, end;

        end = new Date(today);

        switch (type) {
            case 'TODAY':
                start = new Date(today);
                break;

            case 'YESTERDAY':
                start = new Date(today);
                start.setDate(start.getDate() - 1);
                end = new Date(start);
                break;

            case 'LAST_7_DAYS':
                start = new Date(today);
                start.setDate(start.getDate() - 6);
                break;

            case 'LAST_30_DAYS':
                start = new Date(today);
                start.setDate(start.getDate() - 29);
                break;

            case 'THIS_MONTH':
                start = new Date(today.getFullYear(), today.getMonth(), 1);
                break;

            case 'LAST_MONTH':
                start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                end = new Date(today.getFullYear(), today.getMonth(), 0);
                break;

            case 'LAST_3_MONTHS':
                start = new Date(today.getFullYear(), today.getMonth() - 2, 1);
                break;

            case 'LAST_6_MONTHS':
                start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
                break;

            case 'THIS_YEAR':
                start = new Date(today.getFullYear(), 0, 1);
                break;
        }

        return {
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0]
        };
    }

    handleBackToBuilder() {
        this.isResultView = false;
        this.isBuilderView = true;
        this.isMenuContainer = true;
    }

    async handleOpenExport() {

        console.log('===== handleOpenExport START =====');

        this.exportType = 'SUMMARY';
        this.showExportModal = true;

        console.log('selectedFacilityId:', this.selectedFacilityId);
        console.log('activeReportKey:', this.activeReportKey);
        console.log('activeModuleKey:', this.activeModuleKey);

        if (this.selectedFacilityId) {
            console.log('Loading templates...');
            await this.loadTemplates();
        }

        const reportKey =
            (this.activeReportKey || '').trim().toUpperCase();

        const moduleKey =
            (this.activeModuleKey || '').trim().toUpperCase();

        console.log('Normalized reportKey:', reportKey);
        console.log('Normalized moduleKey:', moduleKey);

        // ✅ Single, correct condition
        if (reportKey === 'OVER_EFF' || moduleKey === 'EFFICIENCY') {

            console.log('Calling exportOverEfficiencyCSV()');

            this.exportOverEfficiencyCSV();
            return;
        }

        // ✅ Normal export flow
        this.selectedTemplateId = 'NEW';
        //this.clearAllDetailedSelections();
        this.hasUnsavedChanges = false;

        console.log('===== handleOpenExport END =====');
    }

    handleExportTypeChange(event) {
        this.exportType = event.target.value; // SUMMARY / DETAILED
    }

    handleSummaryExportCSV() {
        // reuse your EXISTING summary export logic
        if (this.activeReportKey === 'SHIFT') {
            this.exportFilteredCSV();
        } 
        
        if (this.activeReportKey === 'REJECTED_SHIFT') {
            this.exportRejectedSummaryCSV();
        } 

        this.showExportModal = false;
    }

    exportRejectedSummaryCSV() {

        // ✅ Use the same data shown in the UI
        if (!this.rejectedFilteredRecords || !this.rejectedFilteredRecords.length) {
            this.showToast('Error', 'No data to export', 'error');
            return;
        }

        let csv = '';

        // ===== HEADER =====
        csv += 'Rejected Shift Report\n';
        csv += `Period: ${this.startDate} to ${this.endDate}\n\n`;

        // ===== TABLE HEADERS (same as your rejected shift table UI) =====
        const headers = [
            'Date',
            this.staffPreferredName,
            this.facilityPreferredName,
            'Role',
            'Shift Type',
            'Timings',
            'Comments',
            'Reassigned To',
            'Reassigned Time'
        ];

        csv += headers.join(',') + '\n';

        // ===== DATA ROWS =====
        this.rejectedFilteredRecords.forEach(row => {

            const dataRow = [
                row.formattedDate || '',
                row.staffName || '',
                row.facility || '',
                row.role || '',
                row.shiftType || '',
                row.timings || '',
                row.comments || '',
                row.reassignedStaffName || '',
                row.reassignedDate || ''
            ];

            csv += dataRow.map(v => this.escapeCSV(v)).join(',') + '\n';
        });

        // ===== DOWNLOAD =====
        this.downloadCSV(
            csv,
            `Rejected_Shift_Summary_${this.startDate}_to_${this.endDate}.csv`
        );
    }

    //Detailed Export
    get selectedDetailedFields() {
        return this.detailedFields.filter(f => f.checked);
    }

    handleDetailedExportCSV() {

        // ============================
        // 🔹 REJECTED SHIFT REPORT
        //    (NO templates, NO validation)
        // ============================
        if (this.activeReportKey === 'REJECTED_SHIFT') {
            this.exportRejectedDetailedCSV();
            this.showExportModal = false;
            return;
        }

        // ============================
        // 🔹 SHIFT REPORT
        //    (template-based)
        // ============================
        if (this.activeReportKey === 'SHIFT') {

            if (this.selectedTemplateId === 'NEW') {
                this.showToast(
                    'Error',
                    'Please save or select a template before exporting',
                    'error'
                );
                return;
            }

            if (!this.selectedDetailedFields.length) {
                this.showToast(
                    'Error',
                    'Select at least one field',
                    'error'
                );
                return;
            }

            this.exportDetailedCSV();
            this.showExportModal = false;
        }


    }

    //SUMMARY CSV for SHift report
    exportFilteredCSV() {

        // ✅ Use the same data shown in the UI
        if (!this.filteredRecords || !this.filteredRecords.length) {
            this.showToast('Error', 'No data to export', 'error');
            return;
        }

        let csv = '';

        // ===== HEADER =====
        csv += 'Shift Summary Report\n';
        csv += `Period: ${this.startDate} to ${this.endDate}\n\n`;

        // ===== TABLE HEADERS (same as UI) =====
        const headers = [
            'Staff Name',
            'Date',
            'Shift Type',
            'Shift Time',
            'Role',
            'Participants',
            'Status'
        ];

        csv += headers.join(',') + '\n';

        // ===== DATA ROWS =====
        this.filteredRecords.forEach(row => {

            const dataRow = [
                row.staffName || '',
                row.date || '',
                row.shiftType || '',
                row.shiftTime || '',
                row.role || '',
                row.participants || '',
                row.status || ''
            ];

            csv += dataRow.map(v => this.escapeCSV(v)).join(',') + '\n';
        });

        // ===== DOWNLOAD =====
        this.downloadCSV(
            csv,
            `Shift_Summary_${this.startDate}_to_${this.endDate}.csv`
        );
    }

    //Detailed shilft report
    buildShiftInformation(shift) {
        if (!shift) return '';

        const lines = [];

        const staffName =
            shift.Staff__r?.Display_Nickname__c ||
            shift.Staff_Name__c ||
            '';

        const role =
            shift.Role__c ||
            shift.Role_Name__c ||
            '';

        const date = shift.Date__c || '';

        const time =
            shift.Shift_Start_End_Time__c ||
            '';

        if (staffName) lines.push(`Staff: ${staffName}`);
        if (role) lines.push(`Role: ${role}`);
        if (date) lines.push(`Date: ${date}`);
        if (time) lines.push(`Time: ${time}`);

        return lines.join('\n');
    }

    buildServicesDelivered(services = []) {
        if (!Array.isArray(services) || services.length === 0) return '';

        return services
            .map(service => {
                if (!service) return '';

                const lines = [];

                const time =
                    service.time ||
                    service.Start_Time_Formula__c ||
                    '';

                const serviceType =
                    service.service ||
                    service.Service_Type_Name__c ||
                    '';

                const hours =
                    service.hours ??
                    service.Qty__c ??
                    '';

                const participant =
                    service.Participant_Name__c ||
                    '';

                if (time) lines.push(`Time: ${time}`);
                if (serviceType) lines.push(`Service: ${serviceType}`);
                if (hours !== '') lines.push(`Hours: ${hours}`);
                if (participant) lines.push(`Participant: ${participant}`);

                return lines.join('\n');
            })
            .filter(Boolean)
            .join('\n\n');
    }

    buildChecklist(checklist = []) {
        if (!Array.isArray(checklist) || checklist.length === 0) return '';

        return checklist
            .map(item => {
                if (!item) return '';

                const lines = [];

                const description = item.Description__c || '';
                const completed = item.Completed__c === true;

                if (description) {
                    lines.push(`Description: ${description}`);
                }

                if (completed) {
                    lines.push('Status: Completed');
                }

                return lines.join('\n');
            })
            .filter(Boolean)
            .join('\n\n');
    }

    buildReimbursements(reimbursements = []) {
        if (!Array.isArray(reimbursements) || reimbursements.length === 0) return '';

        return reimbursements
            .map(r => {
                if (!r) return '';

                const lines = [];

                const vehicleType =
                    r.item ||
                    r.Type_of_Vehicle__c ||
                    '';

                const amount =
                    r.amount ??
                    r.Total_Amount__c ??
                    '';

                const comments =
                    r.comments ||
                    r.Comments__c ||
                    '';

                const status =
                    r.approvalStatus ||
                    r.Approval_Status__c ||
                    '';

                if (vehicleType) lines.push(`Type of Vehicle: ${vehicleType}`);
                if (amount !== '') lines.push(`Total Amount: ${amount}`);
                if (comments) lines.push(`Comments: ${comments}`);
                if (status) lines.push(`Approval Status: ${status}`);

                return lines.join('\n');
            })
            .filter(Boolean)
            .join('\n\n');
    }

    buildActivityLogs(activityLogs = []) {
        if (!Array.isArray(activityLogs) || activityLogs.length === 0) return '';

        return activityLogs
            .map(activity => {
                if (!activity) return '';

                const lines = [];

                const time =
                    activity.time ||
                    activity.Time__c ||
                    '';

                const task =
                    activity.task ||
                    activity.Task__c ||
                    '';

                if (time) lines.push(`Time: ${time}`);
                if (task) lines.push(`Task: ${task}`);

                return lines.join('\n');
            })
            .filter(Boolean)
            .join('\n\n');
    }

    buildNotes(notes = []) {
        if (!notes) return '';

        if (Array.isArray(notes)) {
            return notes
                .filter(n => typeof n === 'string' && n.trim())
                .join('\n');
        }

        if (typeof notes === 'string') {
            return notes.trim();
        }

        return '';
    }

    buildForms(forms = []) {
        if (!Array.isArray(forms) || forms.length === 0) return '';

        return forms
            .map(form => {
                if (!form) return '';

                const lines = [];

                const formType =
                    form.Name__c ||
                    form.Form_Type__c ||
                    '';

                const participant =
                    form.Participant_Name__c ||
                    '';

                if (formType) lines.push(`Form Type: ${formType}`);
                if (participant) lines.push(`Participant: ${participant}`);

                return lines.join('\n');
            })
            .filter(Boolean)
            .join('\n\n');
    }

    buildParticipantJournal(journals = []) {
        if (!Array.isArray(journals) || journals.length === 0) return '';

        return journals
            .map(journal => {
                if (!journal) return '';

                const lines = [];

                const notes =
                    journal.notes ||
                    journal.Care_Notes__c ||
                    '';

                const description =
                    journal.description ||
                    journal.Description__c ||
                    '';

                if (notes) lines.push(`Notes: ${notes}`);
                if (description) lines.push(`Description: ${description}`);

                return lines.join('\n');
            })
            .filter(Boolean)
            .join('\n\n');
    }

    buildIncidentRegister(incidents = []) {
        console.log('🚨 buildIncidentRegister → count:', incidents.length);    
        if (!incidents.length) return '';
            
        return incidents
            .map(incident => {
                const caseNumber = incident.CaseNumber || '';
                const subject = incident.Subject || '';
                const status = incident.Status || incident.Status_1__c || '';
                const priority = incident.Priority || '';
                const description = incident.Description || '';
                
                // Format with labels and proper line breaks
                const lines = [
                    `Case Number: ${caseNumber}`,
                    `Status: ${status}`,
                    `Priority: ${priority}`
                ];
                
                if (description) {
                    lines.push(`Description: ${description}`);
                }
                
                return lines.join('\n');
            })
            .join('\n\n'); // Add extra line break between incidents
    }

    async exportDetailedCSV() {
        if (!this.reportRows || !this.reportRows.length) {
            this.showToast('Error', 'No data available to export', 'error');
            return;
        }

        const shiftIds = this.reportRows.map(r => r.Id);

        const result = await getAllExportData({
            role: 'All',
            employmentType: 'All',
            startWeekDate: this.startDate,
            endWeekDate: this.endDate,
            location: 'All',
            facilityIds: [this.selectedFacilityId],
            shiftIds
        });

        if (!result || result.status === 'error') {
            this.showToast('Error', result?.message || 'Export failed', 'error');
            return;
        }

        //const selectedKeys = this.selectedDetailedFields;
        const selectedFields = this.selectedDetailedFields;
        let csv = '';
        csv += `${this.orgName || ''}\n`;
        csv += 'Detailed Shift Report\n';
        csv += `Period: ${this.startDate} to ${this.endDate}\n\n`;

        const headers = [
        'Date',
        'Shift Type',
        'Staff Name',
        'Scheduled Time',
        ...this.selectedDetailedFields.map(f => f.label)
        ];

        csv += headers.join(',') + '\n';

        result.shiftDetails.forEach(d => {
            const shift = d.shift;

            const baseRow = [
                shift.Date__c || '',
                shift.Shift_Category__c || '',
                shift.Staff__r?.Display_Nickname__c || '',
                shift.Shift_Start_End_Time__c || ''
            ];

            const detailRow = selectedFields.map(f => {
                switch (f.key) {
            case 'shiftInformation':
                return this.buildShiftInformation(shift);
            case 'incidentRegister':
            return this.buildIncidentRegister(d.incidents);
            case 'forms':
                return this.buildForms(d.forms);
            case 'participantJournal':
                return this.buildParticipantJournal(d.journals);
            case 'activityLogs':
            return this.buildActivityLogs(d.activityLogs);
            case 'servicesDelivered':
                return this.buildServicesDelivered(d.servicesDelivered);
            case 'reimbursements':
                return this.buildReimbursements(d.reimbursements);
            case 'shiftNotes':
            return this.buildNotes(d.shiftNotes);
            case 'checklist':
                return this.buildChecklist(d.checklist);;
            case 'signature':
                return shift.Client_Signature__c ? 'Signed' : 'Not Signed';
            default:
                return '';
        }

        });


            csv += [...baseRow, ...detailRow]
                .map(v => this.escapeCSV(v))
                .join(',') + '\n';
        });

        this.downloadCSV(csv, 'Detailed_Shift_Report.csv');
    }

    escapeCSV(value) {
        if (value === null || value === undefined) {
            return '';
        }

        const stringValue = String(value);

        // Escape if contains comma, quote, or newline
        if (
            stringValue.includes(',') ||
            stringValue.includes('"') ||
            stringValue.includes('\n') ||
            stringValue.includes('\r')
        ) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }

        return stringValue;
    }

    downloadCSV(csvContent, fileName) {
        if (!csvContent) {
            this.showToast('Error', 'Nothing to export', 'error');
            return;
        }

        const blob = new Blob(['\uFEFF' + csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = fileName || 'export.csv';

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    buildTemplateJson() {
        const json = {};
        this.detailedFields.forEach(f => {
            json[f.key] = f.checked;
        });
        return json;
    }

    paginationHelper() {
        const dataList = Array.isArray(this.filteredRecords)
            ? this.filteredRecords
            : [];

        this.totalRecords = dataList.length;
        this.paginationVisible = this.totalRecords > 0;

        this.totalPages =
            this.pageSize > 0
                ? Math.ceil(this.totalRecords / this.pageSize)
                : 1;

        if (this.pageNumber < 1) {
            this.pageNumber = 1;
        } else if (this.pageNumber > this.totalPages) {
            this.pageNumber = this.totalPages;
        }

        const startIdx = (this.pageNumber - 1) * this.pageSize;
        const endIdx = this.pageNumber * this.pageSize;

        this.recordsToDisplay = dataList.slice(startIdx, endIdx);
    }

    async saveTemplate() {
        if (!this.newTemplateName) {
            this.showToast('Error', 'Template name is required', 'error');
            return;
        }

        const templateJson = JSON.stringify(this.buildTemplateJson());

        const saved = await createTemplate({
            templateName: this.newTemplateName,
            facilityId: this.selectedFacilityId,
            templateJson,
            templateId: null
        });

        this.showSaveNameModal = false;
        this.hasUnsavedChanges = false;

        await this.loadTemplates();
        this.selectedTemplateId = saved.Id;
    }

    openSaveTemplate() {
        const hasFields = this.detailedFields.some(f => f.checked);
        if (!hasFields) {
            this.showToast('Error', 'Select at least one field', 'error');
            return;

            
        }

        this.newTemplateName = '';
        this.showSaveNameModal = true;
        this.showExportModal = false;
    }

    closeSaveNameModal() {
        this.showSaveNameModal = false;
    }

    handleTemplateNameChange(event) {
        this.newTemplateName = event.target.value;
    }

    get isSaveTemplateConfirmDisabled() {
        return !this.newTemplateName?.trim();
    }

    async loadTemplates() {
        if (!this.selectedFacilityId) {
            this.templates = [{ label: 'New', value: 'NEW' }];
            this.selectedTemplateId = 'NEW';
            return;
        }

        const result = await getTemplatesByFacility({
            facilityId: this.selectedFacilityId
        });

        this.templates = [
            { label: 'New', value: 'NEW' },
            ...result.map(t => ({
                label: t.Name,
                value: t.Id,
                json: t.Template_JSON__c
            }))
        ];

        this.selectedTemplateId = 'NEW';
    }

    applyTemplate(templateJson) {
        this.detailedFields = this.detailedFields.map(f => ({
            ...f,
            checked: templateJson[f.key] === true
        }));
        this.hasUnsavedChanges = false; 
    }

    //Switching between summary - Detailed
    get exportTypeOptions() {
        return [
            { label: 'Summary Report', value: 'SUMMARY' },
            { label: 'Detailed Report', value: 'DETAILED' }
        ];
    }

    handleTemplateChange(event) {
        this.selectedTemplateId = event.detail.value;
        this.hasUnsavedChanges = false;

        if (this.selectedTemplateId === 'NEW') {
            this.clearAllDetailedSelections();
            return;
        }

        const tpl = this.templates.find(
            t => t.value === this.selectedTemplateId
        );

        if (tpl && tpl.json) {
            try {
                const parsed = JSON.parse(tpl.json);
                this.applyTemplate(parsed);
            } catch (e) {
                console.error('Template JSON parse failed', e);
                this.clearAllDetailedSelections();
            }
        }
    }

    clearAllDetailedSelections() {
        this.detailedFields = this.detailedFields.map(f => ({
            ...f,
            checked: false
        }));
    }

    async updateTemplate() {
        if (this.selectedTemplateId === 'NEW') return;

        const templateJson = JSON.stringify(this.buildTemplateJson());

        const tpl = this.templates.find(t => t.value === this.selectedTemplateId);

        await createTemplate({
            templateName: tpl.label,
            facilityId: this.selectedFacilityId,
            templateJson,
            templateId: this.selectedTemplateId
        });

        this.hasUnsavedChanges = false;
        await this.loadTemplates();
    }

    async handleDeleteTemplate() {
        if (!this.selectedTemplateId || this.selectedTemplateId === 'NEW') return;

        await deleteTemplate({
            templateId: this.selectedTemplateId
        });

        this.selectedTemplateId = 'NEW';
        this.clearAllDetailedSelections();
        await this.loadTemplates();
    }

    get isSummary() {
        return this.exportType === 'SUMMARY';
    }

    get isDetailed() {
        return this.exportType === 'DETAILED';
    }

    get isDeleteDisabled() {
        return this.selectedTemplateId === 'NEW';
    }

    get isNewTemplate() {
        return this.selectedTemplateId === 'NEW';
    }

    get isUpdateDisabled() {
        if (this.selectedTemplateId === 'NEW') {
            return true;
        }

        const hasFields = this.detailedFields.some(f => f.checked);
        return !hasFields || !this.hasUnsavedChanges;
    }

    get isSaveTemplateDisabled() {
        // const hasFields = this.detailedFields.some(f => f.checked);
        // return !this.newTemplateName || !hasFields || !this.hasUnsavedChanges;
        return !this.hasUnsavedChanges;
    }

    handleCloseExportModal() {
        this.showExportModal = false;
    }

    handleDetailedFieldChange(event) {
        const key = event.target.dataset.key;
        const checked = event.target.checked;

        this.detailedFields = this.detailedFields.map(f =>
            f.key === key ? { ...f, checked } : f
        );

        this.hasUnsavedChanges = true;
    }

    async handleGenerateReport() {
        this.isMenuContainer = false;
            if (!this.selectedFacilityId) {
                this.showToast('Error', 'Select facility', 'error');
                return;
            }

            if (!this.startDate || !this.endDate) {
                this.showToast('Error', 'Select date range', 'error');
                return;
            }

            if (this.isShiftReport) {
                await this.generateShiftReport();
                return;
            }

            if (this.isRejectedShiftReport) {
                await this.generateRejectedShiftReport();
                return;
            }

            if (this.isPayslipReport) {
                await this.generatePayslipReport(); 
                return;
            }
            if (this.isTimesheetReport) {
                await this.generateTimesheetReport();
                return;
            }

            if (this.isEfficiencyReport) {
                await this.generateEfficiencyReport();
                return;
            }

    }

    @track selectedOption  = 'summary'; 

    handleExportClick() {

            // SHIFT REPORTS
        if (this.activeReportKey === 'SHIFT') {
            if (this.supportsDetailed) {
                this.showExportModal = true; // summary / detailed modal
            } 
            return;
        }

        // REJECTED SHIFTS (summary only)
        if (this.activeReportKey === 'REJECTED_SHIFT') {
            this.RejectedShiftexportFlag = true;
            this.totalRejectedshifts=this.records.length;
            this.selectedOption ='summary';
            return;
        }

        if (this.activeReportKey === 'PAYSLIPS') {
            this.showExportModal = true;
            return;
        }

        if (this.isTimesheetReport) {
        this.showExportModal = true;
            return;
        }

        if (this.activeReportKey === 'OVER_EFF') {
            console.log('active key..', this.activeReportKey);
            this.exportOverEfficiencyCSV(); // reuse existing logic
            return;
        }

        
    } 

    rejectedPaginationHelper() {
        const dataList = Array.isArray(this.rejectedFilteredRecords)
            ? this.rejectedFilteredRecords
            : [];

        this.rejectedTotalRecords = dataList.length;
        this.rejectedPaginationVisible = this.rejectedTotalRecords > 0;

        this.rejectedTotalPages =
            this.rejectedPageSize > 0
                ? Math.ceil(this.rejectedTotalRecords / this.rejectedPageSize)
                : 1;

        if (this.rejectedPageNumber < 1) {
            this.rejectedPageNumber = 1;
        } else if (this.rejectedPageNumber > this.rejectedTotalPages) {
            this.rejectedPageNumber = this.rejectedTotalPages;
        }

        const startIdx =
            (this.rejectedPageNumber - 1) * this.rejectedPageSize;
        const endIdx =
            this.rejectedPageNumber * this.rejectedPageSize;

        this.rejectedRecordsToDisplay =
            dataList.slice(startIdx, endIdx);
    }

    get rejectedDisableFirst() {
        return this.rejectedPageNumber === 1;
    }

    get rejectedDisableLast() {
        return this.rejectedPageNumber === this.rejectedTotalPages;
    }

    handleRejectedRecordsPerPage(event) {
        this.rejectedPageSize = Number(event.target.value);
        this.rejectedPageNumber = 1;
        this.rejectedPaginationHelper();
    }

    rejectedPreviousPage() {
        this.rejectedPageNumber -= 1;
        this.rejectedPaginationHelper();
    }

    rejectedNextPage() {
        this.rejectedPageNumber += 1;
        this.rejectedPaginationHelper();
    }

    rejectedFirstPage() {
        this.rejectedPageNumber = 1;
        this.rejectedPaginationHelper();
    }

    rejectedLastPage() {
        this.rejectedPageNumber = this.rejectedTotalPages;
        this.rejectedPaginationHelper();
    }


    async generateRejectedShiftReport() {
        try {
            console.log('▶▶ [Rejected][Generate] START');

            /* ---------------------------------------
            1️⃣ Resolve staffIds (VERY IMPORTANT)
            --------------------------------------- */
            let staffIds = [];

            // ✅ Staff filter ONLY for Individual Staff mode
            if (this.isIndividualStaff && this.selectedStaffId) {
                staffIds = [this.selectedStaffId];
            }

            console.log('Rejected Report:', this.isRejectedShiftReport);
            console.log('Individual Staff Mode:', this.isIndividualStaff);
            console.log('Resolved staffIds:', staffIds);
                console.log('this.startDate:', this.startDate);
                console.log('this.endDate', this.endDate);
                console.log('this.orgid', this.orgid);
                    console.log('this.selectedFacilityId', this.selectedFacilityId);
                    console.log('staffIds', staffIds);

            /* ---------------------------------------
            2️⃣ Call Apex (NO CHANGE to All Staff)
            --------------------------------------- */
            const result = await getRejectedShiftsForSmartReports({
                startDateStr: this.startDate,
                endDateStr: this.endDate,
                orgId: this.orgid,
                facilityIds: [this.selectedFacilityId],
                staffIds: staffIds
            });

            console.log('▶ Apex returned:', JSON.stringify(result));

            if (!Array.isArray(result)) {
                this.showToast('Error', 'Invalid rejected shift data', 'error');
                return;
            }

            /* ---------------------------------------
            3️⃣ Store RAW result (CRITICAL)
            --------------------------------------- */
            this.rejectedShiftsRaw = result;

            /* ---------------------------------------
            4️⃣ Build staff search list
            ONLY for Rejected Shifts
            --------------------------------------- */
            if (this.isRejectedShiftReport) {
                this.buildRejectedStaffList(this.rejectedShiftsRaw);
            }

            /* ---------------------------------------
            5️⃣ Normalize for UI rendering
            --------------------------------------- */
            // this.rejectedShifts = this.rejectedShiftsRaw.map(w =>
                this.rejectedFilteredRecords  = this.rejectedShiftsRaw.map(w =>
                this.normalizeRejectedShift(w)
            );

            /* ---------------------------------------
            6️⃣ Metrics
            --------------------------------------- */
            this.calculateRejectedMetrics();

            /* ---------------------------------------
            7️⃣ Empty state handling
            --------------------------------------- */
            if (!this.rejectedFilteredRecords.length) {
                this.showToast('Info', 'No rejected shifts found', 'info');
                return;
            }
            this.rejectedPageNumber = 1;
            this.rejectedPageSize = this.rejectedPageSize || 10;
            this.rejectedPaginationHelper();
            /* ---------------------------------------
            8️⃣ Switch to result view
            --------------------------------------- */
            this.isBuilderView = false;
            this.isResultView = true;

            console.log('▶▶ [Rejected][Generate] END');

        } catch (e) {
            console.error('[Rejected][Generate] ERROR', e);
            this.showToast('Error', 'Failed to load rejected shifts', 'error');
        }
    }

    buildRejectedStaffList(result) {
        const staffMap = new Map();

        result.forEach(w => {
            const staff = w.shift?.Staff__r;
            if (staff?.Id) {
                staffMap.set(staff.Id, {
                    Id: staff.Id,
                    Name: staff.Display_Nickname__c || staff.Name
                });
            }
        });

        this.staffList = Array.from(staffMap.values());
        this.filteredStaffList = [...this.staffList];

        console.log(
            '[Rejected] Staff list built from rejected shifts:',
            this.staffList.length
        );
    }

    getFacilityNameById(facilityId) {
        const match = this.facilityOptions.find(f => f.value === facilityId);
        return match ? match.label : facilityId;
    }

    normalizeRejectedShift(wrapper) {
        const s = wrapper.shift;

        return {
            Id: s.Id,
            date: s.Date__c,
            formattedDate: s.Date__c
                ? new Date(s.Date__c).toLocaleDateString('en-GB')
                : '',
            staffName: s.Staff__r?.Display_Nickname__c || s.Staff__r?.Name || '—',
            staffEmail: s.Staff__r?.Email_Address__c || '',
        // facility: s.Add_Shift__r?.Facility__c,
        facility: this.getFacilityNameById(
                s.Shift_Facility__c ?s.Shift_Facility__c: s.Add_Shift__r?.Facility__c
            ),
            role: s.Role_formula__c,
            shiftType: s.Shift_Category__c,
            timings: s.Shift_Start_End_Time__c,
            duration: s.Duration__c,
            comments: s.RejectedComments__c,
            reassignedStaffName: wrapper.reassignedStaffName || 'No',
            /* reassignedDate: wrapper.reassignedDate
                ? new Date(wrapper.reassignedDate).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                    }) :'', */
                rejecteddate:s.LastModifiedDate ? new Date(s.LastModifiedDate).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                    }) :'',
                        reassignedDate: wrapper.reassignedDate ? new Date(wrapper.reassignedDate).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                    }) :'',
            participant:
                s.Services_and_Support_Plans__r?.[0]?.Participant_Name__c || '',
            serviceType:
                s.Services_and_Support_Plans__r?.[0]?.Service_Type_Name__c || '',
            checklist:
                s.Add_Shift_Checklists__r
                    ?.map(c => c.Description__c)
                    .join(' | ') || ''
        };
    }

    calculateRejectedMetrics() {
        const data = Array.isArray(this.rejectedFilteredRecords)
            ? this.rejectedFilteredRecords
            : [];

        /* -----------------------------
        TOTAL REJECTED
        ----------------------------- */
        this.totalRejected = data.length;

        /* -----------------------------
        AVG PER WEEK
        ----------------------------- */
        const start = new Date(this.startDate);
        const end = new Date(this.endDate);
        const days = Math.max(1, (end - start) / 86400000 + 1);
        this.avgPerWeek = (this.totalRejected / (days / 7)).toFixed(1);

        /* -----------------------------
        STAFF + ROLE MAPS
        ----------------------------- */
        const staffMap = {};
        const roleMap = {};

        data.forEach(r => {
            if (r.staffName) {
                staffMap[r.staffName] = (staffMap[r.staffName] || 0) + 1;
            }
            if (r.role) {
                roleMap[r.role] = (roleMap[r.role] || 0) + 1;
            }
        });

        /* -----------------------------
        UNIQUE STAFF
        (staff with ≥1 rejection)
        ----------------------------- */
        // this.uniqueStaff = Object.keys(staffMap).length;

            const staffCountMap = {};
                    console.log('this.shifts',JSON.stringify(this.shifts));
                data.forEach(shift => {
                    const staffId = shift.Staff__c;
                    if (staffId) {
                        staffCountMap[staffId] = (staffCountMap[staffId] || 0) + 1;
                    }
                });
                console.log('staffCountMap',JSON.stringify(staffCountMap));
                this.uniqueStaff = Object.values(staffCountMap)
                    .filter(count => count === 1).length;

        /* -----------------------------
        MOST REJECTED ROLE
        ----------------------------- */
        let max = 0;
        let role = 'N/A';

        Object.entries(roleMap).forEach(([k, v]) => {
            if (v > max) {
                max = v;
                role = k;
            }
        });

        this.mostRejectedRole = role;
        this.mostRejectedRoleCount = max;
    }

    handleOptionChange(event) {
        this.selectedOption = event.target.value;
    }

    handleCancel(){
        this.exportFlag = false;
    }

    handleExport() {
        console.log('Selected Option: ' + this.selectedOption);
        if (this.selectedOption === undefined ) {
            
            this.dispatchEvent(
                new ShowToastEvent({
                title: "Selection Required",
                message:
                    "Please select Summary or Detailed version before exporting.",
                variant: "error"
                })
            );
            return;
        }
        if (this.selectedOption === 'summary') {
            this.exportSummaryCSV();
        } else {
            this.exportDetailedCSV();
        }
    }
      

    exportSummaryCSV() {

        if (!this.rejectedShiftsRaw || !this.rejectedShiftsRaw.length) {
            this.showToast('Error', 'No data to export', 'error');
            return;
        }
    
        console.log('Exporting Shift Table to CSV');
        var formattedSDate = formatDate(this.startDate);
        var formattedEDate = formatDate(this.endDate);  
        function formatDate(dateStr) {
                var parts = dateStr.split('-');
                return parts[2] + '-' + parts[1] + '-' + parts[0];
            } 

        let csvContent = '';
        csvContent += `"Rejected Shifts Summary Report"\n\n`;
        // Optional: Add organization header if needed
        csvContent += `"${this.orgName || ''}"\n`;
        csvContent += `"Address: ${this.orgStreet || ''}, ${this.orgCity || ''}, ${this.stateCode || ''}, ${this.postalCode || ''}, ${this.countryCode || ''}"\n`;
        csvContent += `"Contact No: ${this.contactNo || ''}"\n`;
        csvContent += `"ABN: ${this.abn || ''}"\n\n\n`;

        csvContent += '"Rejected Shifts Report"\n';
        csvContent += `"Start Date: ${formattedSDate || ''} and End Date: ${formattedEDate || ''}"\n\n`;

        // CSV Header matching the table
        csvContent += '"Date","Staff","Facility","Role","Shift Time","Participant","Comments","Rejected At","Reassigned To","Reassigned Time"\n';

        // Loop through shifts and build rows
        this.rejectedShiftsRaw.forEach(row => {
            const participant =
                row.Services_and_Support_Plans__r?.[0]?.Participant_Name__c || '';

            csvContent += `"${row.Date__c || ''}",` +
                        `"${row.Staff__r?.NameToDisplay__c || ''}",` +
                        `"${row.Facility__c || ''}",` +
                        `"${row.Role_formula__c|| ''}",` +
                        
                        `"${row.Shift_Start_End_Time__c || ''}",` +
                        `"${participant}",` +
                        `"${row.RejectedComments__c || ''}",`+
                        `"${row.rejecteddate || ''}",`+
                        `"${row.reassignedStaffName || 'No'}",` +
                        `"${row.reassignedDate || 'No'}"\n`;
        });
        this.downloadCSV(csvContent, 'Rejected_Shifts_Summary.csv');
    
    }

    formatDate(dateStr) {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        return `${day}-${month}-${year}`;
    }

    downloadCSV(csvContent, fileName) {
        const element = document.createElement('a');
        element.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
        element.target = '_self';
        element.download = fileName;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }


    exportDetailedCSV() {
        if (!this.rejectedShiftsRaw || !this.rejectedShiftsRaw.length) {
                    this.showToast('Error', 'No data to export', 'error');
                    return;
                }
        var formattedSDate = formatDate(this.startDate);
        var formattedEDate = formatDate(this.endDate);  
        function formatDate(dateStr) {
                var parts = dateStr.split('-');
                return parts[2] + '-' + parts[1] + '-' + parts[0];
            } 
        let csvContent = '';

        // Header
        csvContent += `"Rejected Shifts Detailed Report"\n\n`;
        csvContent += `"${this.orgName || ''}"\n`;
        csvContent += `"Address: ${this.orgStreet || ''}, ${this.orgCity || ''}, ${this.stateCode || ''}, ${this.postalCode || ''}, ${this.countryCode || ''}"\n`;
        csvContent += `"Contact No: ${this.contactNo || ''}"\n`;
        csvContent += `"ABN: ${this.abn || ''}"\n\n\n`;

        csvContent += '"Rejected Shifts Report"\n';
        csvContent += `"Start Date: ${formattedSDate || ''} and End Date: ${formattedEDate || ''}"\n\n`;


        csvContent += `"Date","Staff Name","Staff Email","Facility","Role","Shift Type","Shift Timings","Duration","Rejected Comments","Participant","Service Type","Checklist Items","Rejected At","Reassigned To","Reassigned Date"\n`;

        this.rejectedShiftsRaw.forEach(row => {

            const participant =
                row.Services_and_Support_Plans__r?.[0]?.Participant_Name__c || '';

            const serviceType =
                row.Services_and_Support_Plans__r?.[0]?.Service_Type_Name__c || '';

            const checklist =
                row.Add_Shift_Checklists__r
                    ?.map(c => `${c.Description__c} (${c.Mandatory__c ? 'Mandatory' : 'Optional'})`)
                    .join(' | ') || '';

            csvContent += `"${row.Date__c || ''}",` +
                        `"${row.Staff__r?.NameToDisplay__c || ''}",` +
                        `"${row.Staff__r?.Email_Address__c || ''}",` +
                        `"${row.Facility__c || ''}",` +
                        `"${row.Add_Shift__r?.Role__c || ''}",` +
                        `"${row.Add_Shift__r?.Shift_Type__c || ''}",` +
                        `"${row.Add_Shift__r?.Shift_Start_End_Time__c || ''}",` +
                        `"${row.Duration__c || ''}",` +
                        `"${row.RejectedComments__c || ''}",` +
                        `"${participant}",` +
                        `"${serviceType}",` +
                        `"${checklist}",` +
                        `"${row.rejecteddate || ''}",`+
                        `"${row.reassignedStaffName || ''}",` +
                        `"${row.reassignedDate || ''}"\n`;
        });

        this.downloadCSV(csvContent, 'Rejected_Shifts_Detailed.csv');
    }


    @track wagesHeader = ['Start Date', 'End Date', 'Approved by', 'Hours'];



    payslipPaginationHelper() {
        const dataList = Array.isArray(this.payslipFilteredRecords)
            ? this.payslipFilteredRecords
            : [];

        this.payslipTotalRecords = dataList.length;
        this.payslipPaginationVisible = this.payslipTotalRecords > 0;

        this.payslipTotalPages =
            this.payslipPageSize > 0
                ? Math.ceil(this.payslipTotalRecords / this.payslipPageSize)
                : 1;

        if (this.payslipPageNumber < 1) {
            this.payslipPageNumber = 1;
        } else if (this.payslipPageNumber > this.payslipTotalPages) {
            this.payslipPageNumber = this.payslipTotalPages;
        }

        const startIdx =
            (this.payslipPageNumber - 1) * this.payslipPageSize;
        const endIdx =
            this.payslipPageNumber * this.payslipPageSize;

        this.payslipRecordsToDisplay =
            dataList.slice(startIdx, endIdx);
    }

    get payslipDisableFirst() {
        return this.payslipPageNumber === 1;
    }

    get payslipDisableLast() {
        return this.payslipPageNumber === this.payslipTotalPages;
    }

    handlePayslipRecordsPerPage(event) {
        this.payslipPageSize = Number(event.target.value);
        this.payslipPageNumber = 1;
        this.payslipPaginationHelper();
    }

    payslipPreviousPage() {
        this.payslipPageNumber -= 1;
        this.payslipPaginationHelper();
    }

    payslipNextPage() {
        this.payslipPageNumber += 1;
        this.payslipPaginationHelper();
    }

    payslipFirstPage() {
        this.payslipPageNumber = 1;
        this.payslipPaginationHelper();
    }

    payslipLastPage() {
        this.payslipPageNumber = this.payslipTotalPages;
        this.payslipPaginationHelper();
    }

    async generatePayslipReport() {
        try {
            const result = await getPayslipsForSmartReports({
                orgName: this.orgName,
                startDate: this.startDate,
                endDate: this.endDate,
                facilityIds: this.selectedFacilityId ? [this.selectedFacilityId] : [],
                roleNames: this.selectedRoles || [],
                staffIds:
                    this.isIndividualStaff && this.selectedStaffId
                        ? [this.selectedStaffId]
                        : []
            });

            if (!Array.isArray(result)) {
                this.showToast('Error', 'Invalid payslip data', 'error');
                return;
            }

            /* ---------------------------------------
                Normalize data (SOURCE OF TRUTH)
            --------------------------------------- */
            this.payslipFilteredRecords = result.map(r => {
                const ps = r.Payroll_Setting__r || {};

                return {
                    id: r.Id,
                    sName: `${r.Staff__r?.Name || ''} ${r.Staff__r?.Last_Name__c || ''}`.trim(),

                    sDate: ps.Period_Start_Date__c
                        ? new Date(ps.Period_Start_Date__c).toLocaleDateString('en-GB')
                        : '',

                    eDate: ps.Period_End_Date__c
                        ? new Date(ps.Period_End_Date__c).toLocaleDateString('en-GB')
                        : '',

                    npdate: ps.Next_Pay_Date__c
                        ? new Date(ps.Next_Pay_Date__c).toLocaleDateString('en-GB')
                        : '',

                    totalHours:
                        r.Total_Hours__c != null
                            ? Number(r.Total_Hours__c).toFixed(2)
                            : '0.00',

                    preTax: r.Pre_Tax_Formula__c ?? 0,
                    postTax: r.Post_Tax_Formula__c ?? 0,
                    grossSalary: r.Gross_Salary_Display__c ?? 0,
                    tax: r.Tax__c ?? 0,
                    reimbursement: r.Reimbursements__c ?? 0,
                    superAnnuation: r.Super_Annuation_Final__c ?? 0,
                    voluntarySuper: r.Super_And_Voluntary_Supper_Annuation__c ?? 0,
                    netPay: r.Net_Pay__c ?? 0,

                    amazonUrl: r.Amazon_URL__c || ''
                };
            });

            
            if (!this.payslipFilteredRecords.length) {
                this.showToast('Info', 'No payslips found', 'info');
                return;
            }

        
            this.payslipPageNumber = 1;
            this.payslipPageSize = this.payslipPageSize || 10;
            this.payslipPaginationHelper();

            
            this.reportSummary = {
                staffType: this.isIndividualStaff ? 'Individual Staff' : 'All Staff',
                period: `${this.startDate} → ${this.endDate}`
            };

        
            this.isBuilderView = false;
            this.isResultView = true;
            this.isPayslipReport = true;

        } catch (error) {
            console.error('Payslip generation failed', error);
            this.showToast('Error', 'Failed to generate payslips', 'error');
        }
    }

    @track wagesHeader = [
        'Staff Name',
        'Start Date',
        'End Date',
        'Processed Date',
        'Hours',
        'Pre Tax',
        'Post Tax',
        'Gross',
        'Tax',
        'Reimbursement',
        'Guaranteed Super',
        'Voluntary Super',
        'Net Payable'
    ];

    exportPayslipsDetailedCSV() {
        let csvContent = '';

        // ===== Organisation Details =====
        csvContent += `"${this.orgName}"\n`;
        csvContent += `"Address: ${this.orgStreet}, ${this.orgCity}, ${this.stateCode}, ${this.postalCode}, ${this.countryCode}"\n`;
        csvContent += `"Contact No: ${this.contactNo}"\n`;
        csvContent += `"ABN: ${this.abn}"\n\n`;

        csvContent += `"Detailed Wages (Payslip) Report"\n`;

        // ===== Date Range =====
        const formatDate = (dateStr) => {
            if (!dateStr) return '';
            const [y, m, d] = dateStr.split('-');
            return `${d}-${m}-${y}`;
        };

        csvContent += `"Start Date: ${formatDate(this.startDate)} and End Date: ${formatDate(this.endDate)}"\n\n`;

        // ===== Header =====
        csvContent += this.wagesHeader.join(',') + '\n';

        // ===== Rows =====
    //  this.payslipRows.forEach(row => {
        this.payslipFilteredRecords.forEach(row => {
            csvContent +=
                `"${row.sName}",` +
                `"${row.sDate}",` +
                `"${row.eDate}",` +
                `"${row.npdate}",` +
                `${row.totalHours},` +
                `"$${row.preTax}",` +
                `"$${row.postTax}",` +
                `"$${row.grossSalary}",` +
                `"$${row.tax}",` +
                `"$${row.reimbursement}",` +
                `"$${row.superAnnuation}",` +
                `"$${row.voluntarySuper}",` +
                `"$${row.netPay}"\n`;
        });

        // ===== Download =====
        const encodedUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
        const link = document.createElement('a');
        link.href = encodedUri;
        link.download = 'DetailedWagesReport.csv';
        document.body.appendChild(link);
        link.click();
    // document.body.removeChild(link);
    }

    handlePayslipExport() {
        if (!this.isPayslipReport) {
            return;
        }

        if (!this.payslipRecordsToDisplay || !this.payslipRecordsToDisplay.length) {
            this.showToast('Error', 'No payslip data to export', 'error');
            return;
        }

        this.exportPayslipsDetailedCSV();
        this.showExportModal = false;
    }
            
    getWeekDates(startDate) {
        const start = new Date(startDate);
        const day = start.getDay(); // 0=Sun, 1=Mon
        const diff = start.getDate() - day + (day === 0 ? -6 : 1);

        const monday = new Date(start.setDate(diff));
        const dates = [];

        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }

        return dates;
    }

    buildWeekHeaders() {
        const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

        return this.weekDates.map((dateStr, index) => {
            const d = new Date(dateStr);
            return {
                key: dateStr,          // ISO date (stable key)
                dayLabel: days[index], // MON, TUE, ...
                dateLabel: d.getDate() // 29, 30, ...
            };
        });
    }

    buildTimesheetGrid() {
        const weekDates = this.getWeekDates(this.startDate);
        const staffMap = new Map();

        // Prepare staff rows
        this.staffShiftData.forEach(staff => {
            staffMap.set(staff.staffId, {
                staffId: staff.staffId,
                staffName: staff.nameToDisplay,
                days: {},
                totalHours: 0,
                mileage: 0,
                expense: 0,
                sleepover: 0,
                variance: 0
            });
        });

        // Fill day-wise hours
        weekDates.forEach(date => {
            const shifts = this.dailyShiftMap[date] || [];

            shifts.forEach(shift => {
                const row = staffMap.get(shift.staffId);
                if (!row) return;

                const hours = shift.Duration__c || 0;

                row.days[date] = (row.days[date] || 0) + hours;
                row.totalHours += hours;
                row.sleepover += shift.Sleepover_Shift_Hours__c || 0;
                row.variance += shift.Variance_Wage__c || 0;
            });
        });

        this.timesheetDates = weekDates;
        this.timesheetGrid = Array.from(staffMap.values());
    }

    @track weekHeaders = [];

    async generateTimesheetReport() {

        if (!this.startDate || !this.endDate) {
            this.showToast('Error', 'Start and End date required', 'error');
            return;
        }
        

        let staffIdsToSend = [];

        if (this.isAllStaff) {
            if (!this.staffList.length) {
                this.showToast('Error', 'No staff found for selected roles', 'error');
                return;
            }
            staffIdsToSend = this.staffList.map(s => s.Id); // ✅ ALL staff
        } else {
            if (!this.selectedStaffId) {
                this.showToast('Error', 'Select a staff member', 'error');
                return;
            }
            staffIdsToSend = [this.selectedStaffId]; // ✅ SINGLE staff
        }
        this.ExportStartDate = this.startDate;
        this.ExportEndDate   = this.endDate;
            
        const result = await getTimesheetsReportsForSmartReports({
            weekStartDate: this.startDate,
            weekEndDate: this.endDate,
            facilityIds: this.selectedFacilityId ? [this.selectedFacilityId] : [],
            roleNames: this.selectedRoles || [],
            staffIds: staffIdsToSend
        });
            
        if (!result || !result.length) {
            this.showToast('Info', 'No timesheets found', 'info');
            return;
        }

        // STEP 1: cache raw data
        this.staffShiftData = result;
        this.weekDates = this.getWeekDates(this.startDate);
        this.weekHeaders = this.buildWeekHeaders();
        // STEP 2: build maps (same as reference LWC)
        this.buildDailyShiftMap();
        this.createMockShifts(); // builds memberSummaries
        
        // STEP 3: switch UI
        this.isBuilderView = false;
        this.isResultView = true;
    }

    loadTimesheetData() {
        if (!this.trackedStaffIds.length || !this.ExportStartDate || !this.ExportEndDate) {
            console.warn('Missing required inputs');
            return;
        }

        getStaffShiftData({
            staffIds: this.trackedStaffIds,
            weekStartDate: this.ExportStartDate,
            weekEndDate: this.ExportEndDate
        })
        .then(result => {
            this.staffShiftData = result;
            this.buildDailyShiftMap(); // next step
        })
        .catch(error => {
            console.error('Error fetching timesheet data', error);
        });
    }

    buildDailyShiftMap() {
        this.dailyShiftMap = {};

        (this.staffShiftData || []).forEach(staff => {
            (staff.shifts || []).forEach(shift => {
                const date = shift.Date__c;

                if (!this.dailyShiftMap[date]) {
                    this.dailyShiftMap[date] = [];
                }

                this.dailyShiftMap[date].push({
                    staffId: staff.staffId,
                    staffName: staff.nameToDisplay,
                    hours: shift.Duration__c || 0,
                    mileage: shift.Mileage__c || 0,
                    expense: shift.Expense__c || 0,
                    sleepover: shift.Sleepover_Shift_Hours__c || 0,
                    variance: shift.Variance_Wage__c || 0
                });
            });
        });
    }

    createMockShifts() {
        this.memberSummaries = [];
        const staffMap = new Map();

        // 1️⃣ Init staff rows
        this.staffShiftData.forEach(staff => {
            staffMap.set(staff.staffId, {
                staffId: staff.staffId,
                nameToDisplay: staff.nameToDisplay,
                days: {},
                dayValues: [], // ✅ NEW (HTML SAFE)
                totalHours: 0,
                totalMileage: 0,
                totalExpense: 0,
                totalSleepover: 0,
                totalVariance: 0
            });

            this.weekDates.forEach(d => {
                staffMap.get(staff.staffId).days[d] = '-';
            });
        });

        // 2️⃣ Fill shifts
        Object.keys(this.dailyShiftMap).forEach(date => {
            this.dailyShiftMap[date].forEach(shift => {
                //const staff = staffMap.get(shift.Staff__c);
                const staff = staffMap.get(shift.staffId);
                if (!staff) return;

                const hours = shift.hours || 0;

                staff.days[date] =
                    staff.days[date] === '-' ? hours : staff.days[date] + hours;

                staff.totalHours     += hours;
                // staff.totalMileage   += shift.Mileage__c || 0;
                // staff.totalExpense   += shift.Expense__c || 0;
                // staff.totalSleepover += shift.Sleepover_Shift_Hours__c || 0;
                // staff.totalVariance  += shift.Variance_Wage__c || 0;
                staff.totalMileage   += shift.mileage || 0;
                staff.totalExpense   += shift.expense || 0;
                staff.totalSleepover += shift.sleepover  || 0;
                staff.totalVariance  += shift.variance || 0;
                
            });
        });

        // 3️⃣ Convert map → array (THIS IS THE KEY FIX)
        staffMap.forEach(staff => {
            this.weekDates.forEach(d => {
                staff.dayValues.push({
                    date: d,
                    value: staff.days[d]
                });
            });

            this.memberSummaries.push(staff);
        });
    }
        

    formatDate(date) {
        const d = new Date(date);
        return `${String(d.getDate()).padStart(2,'0')}/${
            String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
    }       

    buildDateHeaders() {

        console.log('===== buildDateHeaders START =====');
        console.log('weekDates:', this.weekDates);

        const headers = ['Staff'];

        // ✅ Safety guard
        if (!Array.isArray(this.weekDates)) {
            console.error('weekDates is undefined or not an array');
            console.log('===== buildDateHeaders END (empty headers) =====');
            return headers; // return at least Staff
        }

        this.weekDates.forEach((d, index) => {

            console.log(`weekDates[${index}] raw value:`, d);

            const date = new Date(d);

            console.log(`Parsed date[${index}]:`, date);

            const formattedDate =
                `${String(date.getDate()).padStart(2, '0')}/` +
                `${String(date.getMonth() + 1).padStart(2, '0')}/` +
                `${date.getFullYear()}`;

            console.log(`Formatted header[${index}]:`, formattedDate);

            headers.push(formattedDate);
        });

        headers.push(
            'Total (hr)',
            'Mileage (km)',
            'Expense',
            'Sleepover',
            'Variance (hr)'
        );

        console.log('Final headers:', headers);
        console.log('===== buildDateHeaders END =====');

        return headers;
    }

    handleDownloadClickfortimesheet() {

        console.log('===== handleDownloadClickfortimesheet START =====');

        let csv = '';

        // ===== FACILITY HEADER =====
        console.log('Selected Facility Name:', this.selectedFacilityName);

        csv += `Facility: ${this.selectedFacilityName}\n\n`;

        // ===== COLUMN HEADER =====
        const headers = this.buildDateHeaders();
        console.log('CSV Headers:', headers);

        csv += headers.join(',') + '\n';

        console.log('Total staff rows:', this.memberSummaries?.length);

        this.memberSummaries.forEach((staff, staffIndex) => {

            console.log(`---- Processing staff [${staffIndex}] ----`);
            console.log('Staff Name:', staff.nameToDisplay);
            console.log('Day values:', staff.dayValues);

            const row = [`"${staff.nameToDisplay}"`];

            staff.dayValues.forEach((d, dayIndex) => {

                const valueToPush =
                    d.value === '-' ? '-' : Number(d.value).toFixed(2);

                console.log(
                    `Day[${dayIndex}] raw:`,
                    d.value,
                    'formatted:',
                    valueToPush
                );

                row.push(valueToPush);
            });

            console.log('Totals:', {
                totalHours: staff.totalHours,
                totalMileage: staff.totalMileage,
                totalExpense: staff.totalExpense,
                totalSleepover: staff.totalSleepover,
                totalVariance: staff.totalVariance
            });

            row.push(
                staff.totalHours.toFixed(2),
                staff.totalMileage.toFixed(2),
                `$${staff.totalExpense.toFixed(2)}`,
                staff.totalSleepover.toFixed(2),
                staff.totalVariance.toFixed(2)
            );

            console.log('Final CSV row:', row);

            csv += row.join(',') + '\n';
        });

        console.log('===== FINAL CSV STRING =====');
        console.log(csv);

        this.downloadCSV(csv);

        console.log('===== handleDownloadClickfortimesheet END =====');
    }


    downloadCSV(csvContent) {
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'TimesheetData.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
        
    handleDownloadFromModal() {
        if (!this.exportFormat) {
            this.showToast('Error', 'Select export format', 'error');
            return;
        }

        if (this.isTimesheetReport) {
            this.exportTimesheet();
            return;
        }
    }

    exportTimesheet() {
        if (!this.memberSummaries || !this.memberSummaries.length) {
            this.showToast('Error', 'Generate report before exporting', 'error');
            return;
        }

        if (this.exportFormat === 'CSV') {
            this.handleDownloadClickfortimesheet();
            return;
        }

        if (this.exportFormat === 'PDF') {
            this.handleDownloadPDFFortimesheet();
            return;
        }
    }

    get exportFormatOptions() {
        return [
            { label: 'CSV', value: 'CSV' },
            { label: 'PDF', value: 'PDF' }
        ];
    }

    handleConfirmExport() {
        if (this.isTimesheetReport) {
            this.exportTimesheet();
            this.showExportModal = false;
        }
    }

    handleExportFormatChange(event) {
        this.exportFormat = event.detail.value; // 'CSV' or 'PDF'
    }
        
    async generateEfficiencyReport() {
        try {
            console.log('🔥 generateEfficiencyReport CALLED');

            // ─────────────────────────────
            // Roles (OR logic)
            // ─────────────────────────────
            const rolesToSend = Array.isArray(this.selectedRoles) && this.selectedRoles.length
                ? this.selectedRoles
                : [];

            // ─────────────────────────────
            // Date fallback (CRITICAL FIX)
            // ─────────────────────────────
            const startDate =
                this.startDate ||
                this.selectedStartDate ||
                this.startWeekDate;

            const endDate =
                this.endDate ||
                this.selectedEndDate ||
                this.endWeekDate;

            if (!startDate || !endDate) {
                console.error('❌ Dates not available');
                return;
            }

            // ─────────────────────────────
            // Log filters
            // ─────────────────────────────
            console.log('EFF Filters →', {
                facility: this.selectedFacilityId,
                roles: rolesToSend,
                employmentType: this.selectedEmploymentType || 'All',
                start: startDate,
                end: endDate
            });

            // ─────────────────────────────
            // Apex call
            // ─────────────────────────────
            const roleParam =
        rolesToSend.length ? rolesToSend.join(';') : 'All';

            const result = await getStaffUtilizationData({
                facility: this.selectedFacilityId || 'All',
                role: roleParam,
                employmentType: this.selectedEmploymentType || 'All',
                pageNumber: 1,
                pageSize: 1000,
                startWeekDate: startDate,
                endWeekDate: endDate,
                statusforApex: 'All'
            });

            console.log('✅ Efficiency result:', result);

            // ─────────────────────────────
            // State updates
            // ─────────────────────────────
        // this.staffData = result?.staffData ?? [];
        this.staffData = result?.rows ?? [];

            this.metrics = result?.metrics ?? {
                underRostered: 0,
                overRostered: 0,
                totalUnallocatedHours: 0,
                totalOvertimeHours: 0
            };

            // ─────────────────────────────
            // Switch views (filters stay in builder)
            // ─────────────────────────────
            this.isBuilderView = false;
            this.isResultView = true;

        } catch (error) {
            console.error('❌ Efficiency report error', error);
        }
    }

    exportOverEfficiencyCSV() {
        console.log('exportOverEfficiencyCSV CALLED');
        if (!this.staffData || !this.staffData.length) {
            this.showToast('Error', 'No data to export', 'error');
            return;
        }

        let csv = '';

        // ===== REPORT HEADER =====
        csv += 'Staff Utilization Report\n';
        csv += `Period: ${this.selectedStartDate} to ${this.selectedEndDate}\n\n`;

        // ===== COLUMN HEADERS (REFERENCE EXACT) =====
        const headers = [
            'Staff Name',
            'Set Hrs (SH)',
            'Rostered Hrs (RH)',
            'Completed Hrs (CH)',
            'RH Variance (RH-SH)',
            'CH Variance (CH-SH)',
            'Status'
        ];

        csv += headers.join(',') + '\n';

        // ===== DATA ROWS =====
        this.staffData.forEach(staff => {
            const row = [
                staff.name || '',
                staff.setHours ?? 0,
                staff.rosteredHours ?? 0,
                staff.completedHours ?? 0,
                staff.rhVariance ?? 0,
                staff.chVariance ?? 0,
                staff.status || ''
            ];

            csv += row.map(v => this.escapeCSV(v)).join(',') + '\n';
        });

        // ===== DOWNLOAD =====
        this.downloadCSV(
            csv,
            `Over_Efficiency_Report_${this.selectedStartDate}_to_${this.selectedEndDate}.csv`
        );
    }

    handleReportCardClick(event) {
        const reportId = event.currentTarget.dataset.id;

        const report =
            this.favouriteReports.find(r => r.id === reportId) ||
            this.recentReports.find(r => r.id === reportId);

        if (!report) return;

        console.log('📌 Re-running report:', report);

        // Apply filters
        this.activeReportKey = report.reportKey;
        this.selectedFacilityId = report.filters.facilityId;
        this.selectedRoles = report.filters.roles || [];
        this.selectedEmploymentType = report.filters.employmentType || 'All';
        this.startWeekDate = report.filters.startDate;
        this.endWeekDate = report.filters.endDate;

        // Same generate logic you already fixed
        this.generateEfficiencyReport();
    }

    get allStaffTabClass() {
        return this.isAllStaff ? 'active' : '';
    }

    get individualStaffTabClass() {
        return this.isIndividualStaff ? 'active' : '';
    }

}
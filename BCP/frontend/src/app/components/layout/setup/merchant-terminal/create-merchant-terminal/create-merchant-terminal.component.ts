import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MerchantTerminalService } from 'src/app/services/merchant-terminal/merchant-terminal.service';
import { MerchantTerminal } from 'src/app/models/MerchantTerminal';
import Swal from 'sweetalert2';

import { DeviceTypeService } from 'src/app/services/device-type/device-type.service';
import { DeviceType } from 'src/app/models/DeviceType';
import { MerchantChainService } from 'src/app/services/merchant-chain/merchant-chain.service';
import { Merchant } from 'src/app/models/Merchant';
import { MerchantStoreService } from 'src/app/services/merchant-store/merchant-store';
import { MerchantStore } from 'src/app/models/MerchantStore';
import { TerminalModelService } from 'src/app/services/terminal-model/terminal-model.service';
import { TerminalModel } from 'src/app/models/TerminalModel';
import { MerchantGroupService } from 'src/app/services/merchant-group/merchant-group.service';
import { MerchantInstitution } from 'src/app/models/MerchantInstitution';
import { AdditionalAttribute } from 'src/app/models/MerchantTerminal';
import { Terminal } from 'src/app/models/Terminal';
import { TerminalAddressDetail } from 'src/app/models/TerminalAddressDetail';
import { CurrencyService } from 'src/app/services/currency/currency.service';
import { CountryService } from 'src/app/services/country/country.service';
import { DeviceBaseDto } from 'src/app/models/DeviceBaseDto';
import { Device } from 'src/app/models/Device';
import { GenericWrapper } from 'src/app/models/GenericWrapper';
import { TerminalTag } from 'src/app/models/TerminalTag';
import { TerminalOption } from 'src/app/models/TerminalOption';

@Component({
  selector: 'app-create-merchant-terminal',
  templateUrl: './create-merchant-terminal.component.html',
  styleUrls: ['./create-merchant-terminal.component.sass']
})
export class CreateMerchantTerminalComponent implements OnInit {
  isEditMode = false;
  pageTitle = 'Create';
  merchantTerminal: MerchantTerminal = {
    name: '',
    deviceType: '' as any,
    atmTerminalId: '',
    branchSortCode: '',
    deviceModelType: '',
    merchantGroup: '',
    merchantChain: '',
    merchantStore: '',
    macAddress: '',
    eppSerialNumber: '',
    description: '',
    additionalAttributes: [],
    activateOn: '',
    posSafety: false,
    status: false
  };

  // Modal properties
  showAdditionalAttributesModal = false;
  additionalAttributes: AdditionalAttribute[] = [];
  newAttribute: AdditionalAttribute = { name: '', value: '' };
  showAddAttributeForm = false;
  deviceTypes: DeviceType[] = [];
  deviceModels: TerminalModel[] = [];
  merchantGroups: MerchantInstitution[] = [];
  merchantChains: Merchant[] = [];
  merchantStores: MerchantStore[] = [];
  isLoadingDeviceTypes = false;
  isLoadingDeviceModels = false;
  isLoadingMerchantGroups = false;
  isLoadingMerchantChains = false;
  isLoadingMerchantStores = false;

  // Display names for auto-populated fields
  selectedMerchantChainName: string = '';
  selectedMerchantGroupName: string = '';

  // New properties for address and location (TerminalAddressDetail)
  addressLine1: string = '';
  addressLine2: string = '';
  city: string = '';
  country: any = ''; // Changed from county to country
  zipCode: string = '';
  latitude: string = ''; // Changed to string to match model
  longitude: string = ''; // Changed to string to match model
  email: string = '';
  phoneNumber: string = '';

  // Terminal specific fields
  code: string = ''; // Terminal code field
  inheritAddress: boolean = false; // Proper inheritAddress flag

  // Flags and settings
  rklFlag: boolean = false;
  currencyInherit: boolean = false;
  currency: any = '';
  dccInherits: boolean = false;
  dcc: boolean = false;

  // Terminal Tags
  terminalTags: Array<{ name: string, value: string }> = [];

  // Dropdown data
  countries: { id: number; countryName: string }[] = [];
  currencies: any[] = [];
  isLoadingCountries = false; // Changed from isLoadingCounties
  isLoadingCurrencies = false;

  // Date Validation
  minDate: string = '';
  minActiveToDate: string = '';

  // Additional attribute name examples for dropdown
  attributeNameExamples: string[] = [
    'Location',
    'IP Address',
    'Port',
    'Protocol'
  ];

  constructor(
    private readonly merchantTerminalService: MerchantTerminalService,
    private readonly deviceTypeService: DeviceTypeService,
    private readonly merchantChainService: MerchantChainService,
    private readonly merchantStoreService: MerchantStoreService,
    private readonly terminalModelService: TerminalModelService,
    private readonly merchantGroupService: MerchantGroupService,
    private readonly currencyService: CurrencyService,
    private readonly countryService: CountryService,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    this.isEditMode = !!id;
    this.pageTitle = this.isEditMode ? 'Edit' : 'Create';

    // Initialize date validation
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    this.minActiveToDate = this.minDate;

    this.loadInitialData(id ? Number(id) : null);
  }

  loadInitialData(terminalId: number | null): void {
    this.isLoadingMerchantGroups = true;
    this.isLoadingMerchantChains = true;
    this.isLoadingMerchantStores = true;

    forkJoin({
      groups: this.merchantGroupService.getAllMerchantInstitutions(),
      chains: this.merchantChainService.getAllMerchants(),
      stores: this.merchantStoreService.getAllMerchantStores()
    }).subscribe({
      next: (res: any) => {
        // Process Groups
        if (res.groups && res.groups.data) {
          this.merchantGroups = res.groups.data.filter((g: any) => g.locked === '0');
        }
        this.isLoadingMerchantGroups = false;

        // Process Chains
        if (res.chains && res.chains.data) {
          this.merchantChains = res.chains.data.filter((c: any) => c.locked === '0');
        }
        this.isLoadingMerchantChains = false;

        // Process Stores
        if (res.stores && res.stores.data) {
          this.merchantStores = res.stores.data.filter((s: any) => s.locked === '0');
        }
        this.isLoadingMerchantStores = false;

        // Load other independent dropdowns
        this.loadDeviceTypes();
        this.loadDeviceModels();
        this.loadCountries();
        this.loadCurrencies();

        // Finally, if in edit mode, load the terminal data
        if (this.isEditMode && terminalId) {
          this.getMerchantTerminal(terminalId);
        }
      },
      error: (err) => {
        console.error('Error loading initial data', err);
        this.isLoadingMerchantGroups = false;
        this.isLoadingMerchantChains = false;
        this.isLoadingMerchantStores = false;

        // Still try to load non-dependent data
        this.loadDeviceTypes();
        this.loadDeviceModels();
        this.loadCountries();
        this.loadCurrencies();
      }
    });
  }

  loadDeviceTypes(): void {
    this.isLoadingDeviceTypes = true;
    this.deviceTypeService.getAllDeviceTypes().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.deviceTypes = res.data.filter((type: DeviceType) => type.deleted !== '1');
          if (!this.isEditMode) {
            const atmType = this.deviceTypes.find(
              (type: DeviceType) => type.code?.toUpperCase() === 'ATM'
            );
            if (atmType) {
              this.merchantTerminal.deviceType = atmType.id ?? 0;
            }
          }
        }
        this.isLoadingDeviceTypes = false;
      },
      error: (err) => {
        console.error('Error loading device types:', err);
        this.isLoadingDeviceTypes = false;
      }
    });
  }

  loadMerchantGroups(): void {
    this.isLoadingMerchantGroups = true;
    this.merchantGroupService.getAllMerchantInstitutions().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.merchantGroups = res.data.filter(
            (group: any) => group.locked === '0'
          );
        }
        this.isLoadingMerchantGroups = false;
      },
      error: (err) => {
        console.error('Error loading merchant groups:', err);
        this.isLoadingMerchantGroups = false;
      }
    });
  }

  loadMerchantChains(): void {
    this.isLoadingMerchantChains = true;
    this.merchantChainService.getAllMerchants().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.merchantChains = res.data.filter(
            (group: any) => group.locked === '0'
          );
        }
        this.isLoadingMerchantChains = false;
      },
      error: (err) => {
        console.error('Error loading merchant chains:', err);
        this.isLoadingMerchantChains = false;
      }
    });
  }

  loadAllMerchantStores(): void {
    this.isLoadingMerchantStores = true;
    this.merchantStoreService.getAllMerchantStores().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.merchantStores = res.data.filter(
            (group: any) => group.locked === '0'
          );
        }
        this.isLoadingMerchantStores = false;
      },
      error: (err) => {
        console.error('Error loading merchant stores:', err);
        this.isLoadingMerchantStores = false;
      }
    });
  }

  // Handler for when merchant store selection changes
  onMerchantStoreChange(storeId: any): void {
    if (!storeId) {
      this.selectedMerchantChainName = '';
      this.selectedMerchantGroupName = '';
      this.merchantTerminal.merchantChain = '';
      this.merchantTerminal.merchantGroup = '';
      return;
    }

    // Find the selected store
    // Ensure loose equality or string comparison to handle ID type mismatches
    const selectedStore: any = this.merchantStores.find(s => s.id == storeId);

    // Debug: Log the selected store to see its structure
    console.log('Selected Store:', selectedStore);

    if (selectedStore) {
      // 1. Auto-populate Merchant Chain (Institution)
      // Check merchant (preferred) or institutionGroup
      let merchantChainObj = selectedStore.merchant || selectedStore.institutionGroup;

      // UPDATE: Try to find the FULL chain object from the loaded list using the ID
      // This is crucial because selectedStore.merchant might just be a summary wrapper without nested merchantInstitution
      if (merchantChainObj && merchantChainObj.id && this.merchantChains.length > 0) {
        const fullChain = this.merchantChains.find(c => c.id == merchantChainObj.id);
        if (fullChain) {
          merchantChainObj = fullChain;
          console.log('Found full merchant chain object:', fullChain);
        }
      }

      if (merchantChainObj && merchantChainObj.id) {
        this.merchantTerminal.merchantChain = String(merchantChainObj.id);
        this.selectedMerchantChainName = merchantChainObj.name || '';

        // If name is missing, try to find in loaded chains list (if we haven't already switched to fullChain)
        if (!this.selectedMerchantChainName && this.merchantChains.length > 0) {
          const foundChain = this.merchantChains.find(c => c.id == merchantChainObj.id);
          if (foundChain) {
            this.selectedMerchantChainName = foundChain.name || '';
          }
        }
        console.log('Merchant Chain set:', this.selectedMerchantChainName);

      } else if (selectedStore.id) {
        // Fallback: use the store's own ID/Name
        this.merchantTerminal.merchantChain = String(selectedStore.id);
        this.selectedMerchantChainName = selectedStore.name || '';
        console.log('Merchant Chain set (fallback):', this.selectedMerchantChainName);
      } else {
        this.merchantTerminal.merchantChain = '';
        this.selectedMerchantChainName = '';
      }

      // 2. Auto-populate Merchant Group (Merchant Institution)
      // Check merchantInstitution or institution on the Store directly
      let merchantGroupObj = selectedStore.merchantInstitution || selectedStore.institution;

      // If NOT found on Store, check on the Chain object (which is now hopefully the full object)
      if (!merchantGroupObj && merchantChainObj) {
        merchantGroupObj = merchantChainObj.merchantInstitution || merchantChainObj.institution;
      }

      if (merchantGroupObj && merchantGroupObj.id) {
        const groupId = merchantGroupObj.id;
        this.merchantTerminal.merchantGroup = String(groupId);

        // Strategy: First try the name from the object itself
        let groupName = merchantGroupObj.name;

        // If name missing/empty, look up in the master list of groups
        if (!groupName && this.merchantGroups.length > 0) {
          const foundGroup = this.merchantGroups.find(g => g.id == groupId);
          if (foundGroup) {
            groupName = foundGroup.name;
            console.log('Found Group Name in Master List:', groupName);
          }
        }

        this.selectedMerchantGroupName = groupName || '';
        console.log('Merchant Group set to:', this.selectedMerchantGroupName);
      } else {
        this.merchantTerminal.merchantGroup = '';
        this.selectedMerchantGroupName = '';
        console.warn('Merchant Group object not found in store or chain data.');
      }
    }
  }

  loadDeviceModels(): void {
    this.isLoadingDeviceModels = true;
    this.terminalModelService.getAllTerminalModels().subscribe({
      next: (response: any) => {
        if (response && response.data) {
          this.deviceModels = response.data;
        } else if (Array.isArray(response)) {
          this.deviceModels = response;
        }
        this.isLoadingDeviceModels = false;
      },
      error: (err) => {
        console.error('Error loading terminal models:', err);
        this.isLoadingDeviceModels = false;
      }
    });
  }

  loadCountries(): void {
    this.isLoadingCountries = true;
    this.countryService.getAllCountriesIdAndName().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.countries = Object.entries(res.data).map(([id, countryName]) => ({
            id: Number(id),
            countryName: String(countryName)
          }));
        }
        this.isLoadingCountries = false;
      },
      error: (err) => {
        console.error('Error loading countries:', err);
        this.isLoadingCountries = false;
      }
    });
  }

  loadCurrencies(): void {
    this.isLoadingCurrencies = true;
    this.currencyService.getAllCurrencies().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.currencies = res.data;
        }
        this.isLoadingCurrencies = false;
      },
      error: (err) => {
        console.error('Error loading currencies:', err);
        this.isLoadingCurrencies = false;
      }
    });
  }

  private parseAdditionalAttributes(additionalAttribute: any): AdditionalAttribute[] {
    if (!additionalAttribute) {
      return [];
    }

    // If it's already an array, return it
    if (Array.isArray(additionalAttribute)) {
      return additionalAttribute;
    }

    // If it's a string, try to parse it as JSON
    if (typeof additionalAttribute === 'string') {
      try {
        const parsed = JSON.parse(additionalAttribute);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (e) {
        // If parsing fails, treat it as a single value
        return [];
      }
    }

    return [];
  }

  getMerchantTerminal(id: number): void {
    if (id) {
      this.merchantTerminalService.getMerchantTerminalById(id).subscribe({
        next: (response: any) => {
          if (response && response.data) {
            let deviceData = response.data.deviceDto || response.data.device || {};
            let terminalData = response.data.terminalDto || response.data.terminal || {};

            // Fallback: if response.data seems to be flattened or just Terminal
            if (!terminalData.terminalId && response.data.terminalId) {
              terminalData = response.data;
            }
            // Fallback: if deviceData is empty but response.data has device fields
            if (!deviceData.id && response.data.id) {
              deviceData = response.data;
            }

            // Transform backend data to frontend MerchantTerminal format
            this.merchantTerminal = {
              id: terminalData.id || deviceData.id,
              name: terminalData.name || deviceData.name || '',
              macAddress: terminalData.macaddress || '',
              eppSerialNumber: terminalData.eppSerialNumber || deviceData.pedSerialNo || '',
              description: terminalData.description || '',
              // ActivateOn is usually on the Device - Ensure YYYY-MM-DD format
              activateOn: (deviceData.activateOn) ? String(deviceData.activateOn).split('T')[0] : '',
              // POS Safety (posSafetyFlag) is on Device
              posSafety: (deviceData.posSafetyFlag !== undefined) ? (deviceData.posSafetyFlag === '1' || deviceData.posSafetyFlag === true) : (terminalData.posSafetyFlag === '1'),
              // Status derived from locked. 0 -> Enabled, 1 -> Disabled.
              status: (deviceData.locked !== undefined) ? (deviceData.locked === '0') : (terminalData.locked === '0'),

              // Extract IDs from GenericWrapper objects
              // Prioritize Terminal properties, fallback to Device properties
              deviceType: (terminalData.deviceType?.id || response.data.type?.id || deviceData.type?.id) ? String(terminalData.deviceType?.id || response.data.type?.id || deviceData.type?.id) : '',

              deviceModelType: (terminalData.terminalModel?.id || deviceData.deviceModelId?.id) ? String(terminalData.terminalModel?.id || deviceData.deviceModelId?.id) : '',

              merchantGroup: (terminalData.institutionGroup?.id || terminalData.institution?.id || deviceData.merchantInstitution?.id) ? String(terminalData.institutionGroup?.id || terminalData.institution?.id || deviceData.merchantInstitution?.id) : '',

              merchantChain: (terminalData.institution?.id || deviceData.merchant?.id) ? String(terminalData.institution?.id || deviceData.merchant?.id) : '',

              merchantStore: (terminalData.location?.id || deviceData.location?.id) ? String(terminalData.location?.id || deviceData.location?.id) : '',

              // Map branchSortCode
              branchSortCode: terminalData.branchSortCode ? String(terminalData.branchSortCode) : '',

              // Map atmTerminalId - This corresponds to terminalId
              atmTerminalId: terminalData.terminalId || '',

              // Initialize additional attributes - Check both Terminal (rare) and Device (common)
              additionalAttributes: this.parseAdditionalAttributes(terminalData.additionalAttribute || deviceData.additionalAttribute) || []
            };

            // Populate Address Details from Terminal
            const addressData = terminalData.addressDetail || terminalData.detail;
            if (addressData) {
              this.addressLine1 = addressData.address1 || '';
              this.addressLine2 = addressData.address2 || '';
              this.city = addressData.city || '';
              this.zipCode = addressData.postalCode || '';

              const countryValue = addressData.country;
              if (countryValue && typeof countryValue === 'object') {
                this.country = (countryValue as any).id ?? '';
              } else {
                this.country = countryValue ?? '';
              }

              this.latitude = addressData.latitude || '';
              this.longitude = addressData.longitude || '';
              this.email = addressData.email || '';
              this.phoneNumber = addressData.phone || '';
            }

            // Populate Flags
            // inheritAddress maps to locationInherit
            this.inheritAddress = terminalData.locationInherit || terminalData.inheritAddress || false;
            // rklFlag
            this.rklFlag = terminalData.rklFlag || false;

            // Populate Tags if available
            if (Array.isArray(terminalData.terminalTag) && terminalData.terminalTag.length) {
              this.terminalTags = terminalData.terminalTag.map((tag: any) => ({
                name: tag.tagName || '',
                value: tag.tagValue || ''
              }));
            } else {
              this.terminalTags = [];
            }

            // Initialize modal data
            this.additionalAttributes = this.merchantTerminal.additionalAttributes || [];

            // Manually populate display names based on loaded IDs for Chain and Group
            if (this.merchantTerminal.merchantChain) {
              const chainId = Number(this.merchantTerminal.merchantChain);
              const foundChain = this.merchantChains.find(c => c.id == chainId);
              this.selectedMerchantChainName = foundChain && foundChain.name ? foundChain.name : '';

              // Auto-populate Merchant Group from Chain if missing
              if (!this.merchantTerminal.merchantGroup && foundChain) {
                const groupObj = foundChain.merchantInstitution || (foundChain as any).institution;
                if (groupObj && groupObj.id) {
                  this.merchantTerminal.merchantGroup = String(groupObj.id);
                  if (groupObj.name) {
                    this.selectedMerchantGroupName = groupObj.name;
                  }
                  console.log('Auto-populated Merchant Group from Chain:', this.merchantTerminal.merchantGroup);
                }
              }
            }

            if (this.merchantTerminal.merchantGroup) {
              const groupId = Number(this.merchantTerminal.merchantGroup);
              const foundGroup = this.merchantGroups.find(g => g.id == groupId);
              this.selectedMerchantGroupName = (foundGroup && foundGroup.name) ? foundGroup.name : (this.selectedMerchantGroupName || '');
            }

            // Convert dropdown values to correct types (number or string based on component expectation)
            // The merchantTerminal interface defines these as strings, but ngValue often needs number if models are numbers.
            // However, the interface says 'deviceType: any', 'merchantGroup: any'.
            // We cast to ANY to handle the implicit type looseness of the component.

            if (this.merchantTerminal.deviceType) {
              this.merchantTerminal.deviceType = Number(this.merchantTerminal.deviceType) as any;
            }

            if (this.merchantTerminal.deviceModelType) {
              this.merchantTerminal.deviceModelType = Number(this.merchantTerminal.deviceModelType) as any;
            }

            if (this.merchantTerminal.merchantGroup) {
              this.merchantTerminal.merchantGroup = Number(this.merchantTerminal.merchantGroup) as any;
            }

            if (this.merchantTerminal.merchantChain) {
              this.merchantTerminal.merchantChain = Number(this.merchantTerminal.merchantChain) as any;
            }

            if (this.merchantTerminal.merchantStore) {
              this.merchantTerminal.merchantStore = Number(this.merchantTerminal.merchantStore) as any;
            }

            // Map TerminalOption/AtmOption fields
            const options = terminalData.terminalOption || terminalData.option || terminalData.atmOption;
            if (options) {
              this.dcc = options.dccflag === 1;
              this.dccInherits = options.dccInherit === 1;
              this.currencyInherit = options.currencyInherit === 1;

              // If currency is stored as ID
              if (options.currency) {
                const currencyId = Number(options.currency);
                this.currency = !isNaN(currencyId) ? currencyId : options.currency;
              }
            }
          } else {
            this.showError('Failed to load merchant terminal data');
          }
        },
        error: (error) => {
          console.error('Error loading merchant terminal:', error);
          this.showError('Error loading merchant terminal data');
        }
      });
    }
  }



  isValidMacAddress(macAddress: string): boolean {
    if (!macAddress) {
      return false;
    }
    // Valid MAC address formats:
    // A1:B2:C3:D4:E5:F6 (colon separated, 2 hex digits each)
    // A1-B2-C3-D4-E5-F6 (dash separated, 2 hex digits each)
    // A1B2.C3D4.E5F6 (dot separated, 4 hex digits each)
    const colonDashPattern = /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$/;
    const dotPattern = /^([0-9A-Fa-f]{4}\.){2}[0-9A-Fa-f]{4}$/;
    return colonDashPattern.test(macAddress) || dotPattern.test(macAddress);
  }

  onMacAddressInput(event: any): void {
    let value = event.target.value.toUpperCase();
    // Remove any characters that aren't hex digits, colons, dashes, or dots
    value = value.replace(/[^0-9A-F:.\-]/g, '');
    this.merchantTerminal.macAddress = value;
  }

  onMacAddressBlur(event: any): void {
    let value = this.merchantTerminal.macAddress?.toUpperCase().replace(/[^0-9A-F:.\-]/g, '') || '';
    const hexOnly = value.replace(/[:.\-]/g, '');

    if (hexOnly.length === 12) {
      // Check current format and maintain it, or default to colon
      if (value.includes('.')) {
        // Keep dot format: A1B2.C3D4.E5F6
        const formatted = hexOnly.substring(0, 4) + '.' + hexOnly.substring(4, 8) + '.' + hexOnly.substring(8, 12);
        this.merchantTerminal.macAddress = formatted;
      } else if (value.includes('-')) {
        // Keep dash format: A1-B2-C3-D4-E5-F6
        const formatted = hexOnly.match(/.{1,2}/g)?.join('-') || hexOnly;
        this.merchantTerminal.macAddress = formatted;
      } else {
        // Default to colon format: A1:B2:C3:D4:E5:F6
        const formatted = hexOnly.match(/.{1,2}/g)?.join(':') || hexOnly;
        this.merchantTerminal.macAddress = formatted;
      }
    }
  }

  isFormValid(): boolean {
    const isValueValid = (val: any) => val !== null && val !== undefined && val !== '';

    return !!(this.merchantTerminal.name &&
      isValueValid(this.merchantTerminal.deviceType) &&
      this.merchantTerminal.atmTerminalId &&
      this.merchantTerminal.branchSortCode &&
      isValueValid(this.merchantTerminal.deviceModelType) &&
      isValueValid(this.merchantTerminal.merchantGroup) &&
      isValueValid(this.merchantTerminal.merchantChain) &&
      isValueValid(this.merchantTerminal.merchantStore) &&
      this.merchantTerminal.macAddress &&
      this.isValidMacAddress(this.merchantTerminal.macAddress) &&
      this.merchantTerminal.eppSerialNumber &&
      this.addressLine1 &&
      this.city &&
      isValueValid(this.country) &&
      this.zipCode &&
      isValueValid(this.latitude) &&
      isValueValid(this.longitude) &&
      this.email &&
      this.phoneNumber &&
      isValueValid(this.currency));
  }

  setStore(val: any): void {
    this.merchantTerminal.merchantStore = String(val);
  }

  onActivateOnChange(dateValue: any): void {
    if (dateValue) {
      this.minActiveToDate = dateValue;
      if (this.merchantTerminal.activeTo && this.merchantTerminal.activeTo < dateValue) {
        this.merchantTerminal.activeTo = '';
      }
    } else {
      this.minActiveToDate = this.minDate;
    }
  }

  onSubmit(): void {
    if (!this.isFormValid()) {
      Swal.fire('Warning', 'Please fill all mandatory fields.', 'warning');
      return;
    }

    const selectedStore = this.merchantStores.find(s => s.id == (this.merchantTerminal.merchantStore as any));
    const selectedChain = this.merchantChains.find(c => c.id == (this.merchantTerminal.merchantChain as any));
    const selectedGroup = this.merchantGroups.find(g => g.id == (this.merchantTerminal.merchantGroup as any));
    const selectedDeviceType = this.deviceTypes.find(d => d.id == (this.merchantTerminal.deviceType as any));
    const selectedDeviceModel = this.deviceModels.find(m => m.id == (this.merchantTerminal.deviceModelType as any));
    const selectedCountry = this.countries.find(c => c.id == (typeof this.country === 'object' ? this.country.id : Number(this.country)));

    const createWrapper = (id: any, name: string = '', code: string = ''): GenericWrapper => ({
      id: (id !== null && id !== undefined && id !== '') ? Number(id) : null,
      name: name || '',
      code: code || '',
      active: '1'
    });

    const createDeviceModelDto = (modelId: any): GenericWrapper | null => {
      const model = this.deviceModels.find(m => m.id == modelId);
      if (!model) return null;

      return {
        id: model.id || null,
        name: model.modelname || '', // Use modelname as the 'name' field
        code: '', //  Terminal models don't have a code field, so use empty string
        active: model.deleted === 0 ? '1' : '0' //  Set active based on deleted flag
      };
    };

    // Populate common fields
    const commonName = this.merchantTerminal.name;
    const commonCode = this.merchantTerminal.atmTerminalId || ''; // Using ATM ID as code

    // Helper to resolve ID strictly (preserving 0 if valid, but checking for fallback if 0 appears invalid)
    // Updated to handle backend bug where Location ID comes as 0 but LocationDetail ID is valid
    const resolveId = (entity: any, formVal: any): number | null => {
      // 1. Try to find a valid ID in the entity itself (checking > 0 to avoid the bug)
      if (entity && entity.id) {
        return Number(entity.id);
      }

      // 2. Fallback: If entity ID is 0 or missing, check locationDetailDto (Specific workaround for MerchantStore)
      if (entity && entity.id === 0 && entity.locationDetailDto && entity.locationDetailDto.id) {
        return Number(entity.locationDetailDto.id);
      }

      // 3. If entity.id is explicitly 0 and no fallback, it might be valid 0?
      // But given the context, 0 is likely the bug. We will still return 0 if nothing else matches to be safe with strict mode logic,
      // UNLESS we want to force null. For now let's stick to the form value check.
      if (entity && entity.id === 0) {
        // Proceed to check formVal just in case, but usually entity.id takes precedence.
        // If we return 0 here, it sends 0 to backend.
      }

      // 4. Check the form value (ngValue binding usually puts the ID here)
      if (formVal !== null && formVal !== undefined && formVal !== '') {
        const val = Number(formVal);
        return !isNaN(val) ? val : null;
      }

      // 5. Last resort: if we have an entity with id=0, return 0.
      if (entity && entity.id !== undefined && entity.id !== null) {
        return Number(entity.id);
      }

      return null;
    };

    // Resolve IDs robustly
    const storeId = resolveId(selectedStore, this.merchantTerminal.merchantStore);
    const chainId = resolveId(selectedChain, this.merchantTerminal.merchantChain);
    const groupId = resolveId(selectedGroup, this.merchantTerminal.merchantGroup);
    const deviceTypeId = resolveId(selectedDeviceType, this.merchantTerminal.deviceType);

    // Construct Device Object
    const device: Device = {
      name: commonName,
      code: commonCode,
      location: createWrapper(storeId, selectedStore?.name || '', selectedStore?.code || ''),
      merchant: createWrapper(chainId, selectedChain?.name || '', selectedChain?.code || ''),
      merchantInstitution: createWrapper(groupId, selectedGroup?.name || '', selectedGroup?.code || ''),
      type: createWrapper(deviceTypeId, selectedDeviceType?.code || '', selectedDeviceType?.code || ''),
      deviceModelId: createDeviceModelDto(this.merchantTerminal.deviceModelType),

      // Explicitly pass IDs to satisfy backend constraints if wrappers are not enough
      locationId: (storeId !== null) ? Number(storeId) : null,
      merchantId: (chainId !== null) ? Number(chainId) : null,
      merchantInstitutionId: (groupId !== null) ? Number(groupId) : null,
      deviceTypeId: (deviceTypeId !== null) ? Number(deviceTypeId) : null,

      macAddress: this.merchantTerminal.macAddress,

      // Defaults
      reversalTimeout: '30', // Default
      posSafetyFlag: this.merchantTerminal.posSafety ? '1' : '0',
      pedSerialNo: this.merchantTerminal.eppSerialNumber,
      activateOn: new Date().toISOString(),
      locked: this.merchantTerminal.status ? '0' : '1', // Status ON -> locked '0' (not locked), Status OFF -> locked '1' (locked)
      deleted: '0',

      pedId: '',
      additionalAttribute: JSON.stringify(this.merchantTerminal.additionalAttributes || [])
    } as any; // Cast to avoid strict issues if extra fields are missing

    // Construct Terminal Tag List
    const tags: TerminalTag[] = this.terminalTags
      .filter(t => t.name || t.value)
      .map(t => ({
        tagName: t.name,
        tagValue: t.value,
        atmTerminalId: this.merchantTerminal.atmTerminalId || '',
        deleted: 0
      }));

    // Construct Address Detail
    // FIX: Send minimal country object (just ID) to avoid "Unknown Property" errors if backend uses CountryWrapper (no 'active' field) vs GenericWrapper
    // Also ensure Lat/Long/Phone/Email are null if empty
    const addressDetail: any = {
      address1: this.addressLine1,
      address2: this.addressLine2,
      city: this.city,
      postalCode: this.zipCode,
      country: this.country ? { id: (typeof this.country === 'object' ? this.country.id : Number(this.country)) } : null,
      phone: this.phoneNumber || undefined,
      email: this.email || undefined,
      latitude: this.latitude || null,
      longitude: this.longitude || null
    };

    const terminalOptionData = {
      currencyInherit: this.currencyInherit ? 1 : 0,
      currency: this.currency ? Number(this.currency) : null,
      dccflag: this.dcc ? 1 : 0,
      dccInherit: this.dccInherits ? 1 : 0
    };

    // Construct Terminal Object with ONLY backend-expected keys
    const terminal: any = {
      terminalId: this.merchantTerminal.atmTerminalId || '',
      name: commonName,
      description: this.merchantTerminal.description || commonName,

      // CORRECT KEYS - Backend expects these exact names
      terminalCode: commonCode,
      macaddress: this.merchantTerminal.macAddress,
      eppserialnumber: this.merchantTerminal.eppSerialNumber,

      // Wrapper objects - FULL GenericWrapper with all fields
      institution: createWrapper(chainId, selectedChain?.name || '', selectedChain?.code || ''),
      institutionGroup: createWrapper(groupId, selectedGroup?.name || '', selectedGroup?.code || ''),
      location: createWrapper(storeId, selectedStore?.name || '', selectedStore?.code || ''),
      type: createWrapper(deviceTypeId, selectedDeviceType?.code || '', selectedDeviceType?.code || ''),
      terminalModel: createDeviceModelDto(this.merchantTerminal.deviceModelType),

      // Address MUST be under 'detail' (not 'addressDetail')
      detail: {
        address1: this.addressLine1,
        address2: this.addressLine2,
        city: this.city,
        postalCode: this.zipCode,
        // Country MUST be full GenericWrapper (not just {id})
        country: this.country ? createWrapper(
          typeof this.country === 'object' ? this.country.id : Number(this.country),
          selectedCountry?.countryName || '',
          '' // Country code not available in current data
        ) : null,
        phone: this.phoneNumber || null,
        email: this.email || null,
        latitude: this.latitude ? Number(this.latitude) : null,
        longitude: this.longitude ? Number(this.longitude) : null
      },

      //Terminal/ATM option MUST be under 'option' (not 'terminalOption' or 'atmOption')
      option: {
        currencyInherit: this.currencyInherit ? 1 : 0,
        currency: this.currency ? Number(this.currency) : null,
        dccflag: this.dcc ? 1 : 0,
        dccInherit: this.dccInherits ? 1 : 0
      },

      rklFlag: this.rklFlag,
      locked: this.merchantTerminal.status ? '0' : '1',
      terminalTag: tags,
      locationInherit: this.inheritAddress,
      branchSortCode: Number(this.merchantTerminal.branchSortCode) || 0,
      additionalAttribute: JSON.stringify(this.merchantTerminal.additionalAttributes || [])
    };

    if (this.isEditMode && this.merchantTerminal.id) {
      terminal.id = this.merchantTerminal.id;
    }

    // Construct DeviceBaseDto
    const deviceBaseDto: DeviceBaseDto = {
      deviceDto: device,
      terminalDto: terminal
    };

    const request = this.isEditMode
      ? this.merchantTerminalService.updateMerchantTerminal(deviceBaseDto)
      : this.merchantTerminalService.createMerchantTerminal(deviceBaseDto);

    request.subscribe({
      next: (res: any) => {
        if (res.success === false) {
          this.showError(res.message);
        } else {
          this.showSuccess(`Merchant Terminal ${this.isEditMode ? 'updated' : 'created'} successfully!`)
            .then(() => this.router.navigate(['/layout/merchant-terminals']));
        }
      },
      error: (error) => {
        console.error('Submit error:', error);
        this.showError('An unexpected error occurred.');
      }
    });
  }

  onCancel(): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will clear all entered data.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, clear it',
      cancelButtonText: 'Stay here',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d'
    }).then((result) => {
      if (result.isConfirmed) {
        this.router.navigate(['/layout/merchant-terminals']);
      }
    });
  }

  onPosSafetyToggle(event: any): void {
    this.merchantTerminal.posSafety = event.target.checked;
  }

  onStatusToggle(event: any): void {
    this.merchantTerminal.status = event.target.checked;
  }

  private showError(message: string): void {
    Swal.fire({
      title: 'Error!',
      text: message,
      icon: 'error',
      confirmButtonColor: '#dc3545'
    });
  }

  private showSuccess(message: string): Promise<any> {
    return Swal.fire({
      title: 'Success!',
      text: message,
      icon: 'success',
      confirmButtonColor: '#007bff'
    });
  }

  // Additional Attributes Modal Methods
  openAdditionalAttributesModal(): void {
    this.additionalAttributes = [...(this.merchantTerminal.additionalAttributes || [])];
    this.showAdditionalAttributesModal = true;
  }

  closeAdditionalAttributesModal(): void {
    this.showAdditionalAttributesModal = false;
    this.showAddAttributeForm = false;
    this.newAttribute = { name: '', value: '' };
  }

  showAddAttributeFields(): void {
    this.showAddAttributeForm = true;
  }

  addAttribute(): void {
    if (this.newAttribute.name && this.newAttribute.value) {
      this.additionalAttributes.push({ ...this.newAttribute });
      this.newAttribute = { name: '', value: '' };
      this.showAddAttributeForm = false;
    }
  }

  removeAttribute(index: number): void {
    this.additionalAttributes.splice(index, 1);
  }

  saveAdditionalAttributes(): void {
    this.merchantTerminal.additionalAttributes = [...this.additionalAttributes];
    this.closeAdditionalAttributesModal();
  }

  // New event handlers for checkboxes
  onRklFlagToggle(event: any): void {
    this.rklFlag = event.target.checked;
  }

  onCurrencyInheritToggle(event: any): void {
    this.currencyInherit = event.target.checked;
  }

  onDccInheritsToggle(event: any): void {
    this.dccInherits = event.target.checked;
  }

  onDccToggle(event: any): void {
    this.dcc = event.target.checked;
  }

  // Terminal Tags Management
  addTag(): void {
    this.terminalTags.push({ name: '', value: '' });
  }

  removeTag(index: number): void {
    this.terminalTags.splice(index, 1);
  }

}

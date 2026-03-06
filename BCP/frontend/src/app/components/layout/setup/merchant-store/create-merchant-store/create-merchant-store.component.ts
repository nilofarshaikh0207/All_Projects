import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { MerchantStoreService } from 'src/app/services/merchant-store/merchant-store';
import { MerchantChainService } from 'src/app/services/merchant-chain/merchant-chain.service';
import { CountryService } from 'src/app/services/country/country.service';
import { CountryStateService } from 'src/app/services/country-state/country-state.service';
import { RegionService } from 'src/app/services/region/region.service';
import { MerchantStore } from 'src/app/models/MerchantStore';
import { Country } from 'src/app/models/Country';
import { CountryState } from 'src/app/models/CountryState';
import { ResponseEntityData } from 'src/app/models/ResponseEntityData';

@Component({
  selector: 'app-create-merchant-store',
  templateUrl: './create-merchant-store.component.html',
  styleUrls: ['./create-merchant-store.component.sass']
})
export class CreateMerchantStoreComponent implements OnInit {

  pageTitle = 'Create Merchant Store';
  currentPage = 1;
  isEditMode = false;
  isSubmitting = false;

  merchantChains: { id: number; name: string }[] = [];
  countries: Country[] = [];
  allStates: CountryState[] = [];
  filteredStates: CountryState[] = [];
  regions: any[] = [];

  // Date Validation
  minDate: string = '';
  minActiveToDate: string = '';

  merchantStore: MerchantStore = {
    code: '',
    name: '',
    description: '',
    activateOn: '',
    expiryOn: '',
    deleted: '0',
    locked: '0',
    posSafetyFlag: '0',
    sublocation: false,
    storeId: '',
    merchant: {
      id: null,
      name: '',
      code: '',
      active: '1'
    },
    merchantInstitution: {
      id: null,
      name: '',
      code: '',
      active: '0'
    },
    region: {
      id: null,
      name: ''
    },
    locationDetailDto: {
      address1: '',
      address2: '',
      city: '',
      zip: '',
      phone: '',
      fax: '',
      email: '',
      country: {
        id: null,
        countryName: ''
      },
      countryState: {
        id: undefined,
        code: '',
        stateName: '',
        active: '1'
      }
    },
    coordinates: {
      lat: 0.0,
      lng: 0.0
    }
  };

  constructor(
    private readonly merchantStoreService: MerchantStoreService,
    private readonly merchantChainService: MerchantChainService,
    private readonly countryService: CountryService,
    private readonly countryStateService: CountryStateService,
    private readonly regionService: RegionService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.loadMerchantChains();
    this.loadCountries();
    this.loadStates();
    this.loadRegions();

    const id = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!id;
    this.pageTitle = this.isEditMode ? 'Edit Merchant Store' : 'Create Merchant Store';

    if (this.isEditMode && id) {
      this.getMerchantStore(Number(id));
    }

    // Initialize date validation (YYYY-MM-DD)
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    this.minActiveToDate = this.minDate;
  }

  loadMerchantChains(): void {
    this.merchantChainService.getAllMerchants().subscribe({
      next: (res: ResponseEntityData<any>) => {
        if (res.status === 'success') {
          this.merchantChains = res.data.map((m: any) => ({
            id: m.id,
            name: m.name
          }));
        }
      }
    });
  }

  loadCountries(): void {
    this.countryService.getAllCountries().subscribe({
      next: (res: ResponseEntityData<Country[]>) => {
        if (res.status === 'success') {
          this.countries = res.data || [];
        }
      }
    });
  }

  loadStates(): void {
    this.countryStateService.getAllCountryStates().subscribe({
      next: (res: ResponseEntityData<CountryState[]>) => {
        if (res.status === 'success') {
          // Handle both boolean and string 'Y'/'1' for active flag
          this.allStates = (res.data || []).filter(s => (s.active as any) === true || (s.active as any) === 'Y' || (s.active as any) === '1');
        }
      }
    });
  }

  loadRegions() {
    this.regionService.getAllRegions().subscribe({
      next: (res) => {
        this.regions = res.data;
      }
    });
  }

  onCountryChange(resetState: boolean = true): void {
    const selectedCountry = Number(this.merchantStore.locationDetailDto.country?.id);
    if (selectedCountry) {
      this.filteredStates = this.allStates.filter(
        s => Number(s.country?.id) === selectedCountry
      );
    } else {
      this.filteredStates = [];
    }
    // Only reset state when user manually changes country, not when loading data
    if (resetState && this.merchantStore.locationDetailDto.countryState) {
      this.merchantStore.locationDetailDto.countryState.id = undefined;
    }
  }

  getMerchantStore(id: number): void {
    this.merchantStoreService.getMerchantStoreById(id).subscribe({
      next: (res: any) => {
        const data = res.data || res;

        // Map the data properly, handling nested objects
        this.merchantStore = {
          id: data.id,
          code: data.code || '',
          storeId: data.storeId || '',
          name: data.name || '',
          description: data.description || '',
          deleted: data.deleted || '0',
          locked: data.locked || '0',
          posSafetyFlag: data.posSafetyFlag || '0',
          sublocation: data.sublocation || false,

          // Handle date fields - API returns 'activatedOn' but we use 'activateOn'
          activateOn: data.activateOn || data.activatedOn
            ? new Date(data.activateOn || data.activatedOn).toISOString().split('T')[0]
            : '',
          expiryOn: data.expiryOn
            ? new Date(data.expiryOn).toISOString().split('T')[0]
            : '',


          // Map merchant (chain) - ensure proper structure
          merchant: {
            id: data.merchant?.id || null,
            name: data.merchant?.name || '',
            code: data.merchant?.code || '',
            active: data.merchant?.active || '1'
          },

          // Map merchantInstitution - ensure proper structure
          // Note: API doesn't return merchantInstitution, so we keep the default structure
          merchantInstitution: {
            id: data.merchantInstitution?.id || null,
            name: data.merchantInstitution?.name || '',
            code: data.merchantInstitution?.code || '',
            active: data.merchantInstitution?.active || '0'
          },

          // Map region - IMPORTANT: API returns id as STRING, convert to number for dropdown binding
          region: {
            id: data.region?.id ? Number(data.region.id) : null,
            name: data.region?.name || ''
          },

          // Map locationDetailDto with nested country and state
          locationDetailDto: {
            id: data.locationDetailDto?.id,
            address1: data.locationDetailDto?.address1 || '',
            address2: data.locationDetailDto?.address2 || '',
            city: data.locationDetailDto?.city || '',
            zip: data.locationDetailDto?.zip || '',
            phone: data.locationDetailDto?.phone || '',
            fax: data.locationDetailDto?.fax || '',
            email: data.locationDetailDto?.email || '',

            // Map country
            country: {
              id: data.locationDetailDto?.country?.id || null,
              countryName: data.locationDetailDto?.country?.countryName || ''
            },

            // Map countryState - handle boolean active field
            countryState: {
              id: data.locationDetailDto?.countryState?.id || undefined,
              code: data.locationDetailDto?.countryState?.code || '',
              stateName: data.locationDetailDto?.countryState?.stateName || '',
              // Convert boolean true/false to string '1'/'0' for consistency
              active: data.locationDetailDto?.countryState?.active === true ? '1' :
                data.locationDetailDto?.countryState?.active === false ? '0' :
                  (data.locationDetailDto?.countryState?.active || '1')
            }
          },

          // Map coordinates
          coordinates: {
            lat: data.coordinates?.lat || 0.0,
            lng: data.coordinates?.lng || 0.0
          }
        };

        if (this.merchantStore.activateOn) {
          this.minActiveToDate = this.merchantStore.activateOn;
        }

        // Trigger country change to populate states dropdown (don't reset state in edit mode)
        this.onCountryChange(false);
      }
    });
  }

  nextPage(): void {
    if (this.isPage1Valid()) {
      this.currentPage = 2;
    } else {
      Swal.fire('Warning', 'Please fill all mandatory fields', 'warning');
    }
  }

  previousPage(): void {
    this.currentPage = 1;
  }

  isPage1Valid(): boolean {
    return !!(
      this.merchantStore.name &&
      this.merchantStore.code &&
      this.merchantStore.merchant.id &&
      this.merchantStore.storeId &&
      this.merchantStore.region?.id &&
      this.merchantStore.activateOn &&
      this.merchantStore.expiryOn
    );
  }

  isFormValid(): boolean {
    return !!(
      this.isPage1Valid() &&
      this.merchantStore.locationDetailDto.address1 &&
      this.merchantStore.locationDetailDto.city &&
      this.merchantStore.locationDetailDto.zip &&
      this.merchantStore.locationDetailDto.email &&
      this.merchantStore.locationDetailDto.phone &&
      this.merchantStore.locationDetailDto.country?.id &&
      this.merchantStore.locationDetailDto.countryState?.id &&
      this.merchantStore.coordinates?.lat &&
      this.merchantStore.coordinates?.lng
    );
  }

  onSubmit(): void {
    if (!this.isFormValid()) {
      Swal.fire('Warning', 'Please fill all mandatory fields.', 'warning');
      return;
    }

    this.isSubmitting = true;

    const payload = JSON.parse(JSON.stringify(this.merchantStore));

    if (payload.activateOn && !payload.activateOn.includes('T')) {
      payload.activateOn = new Date(payload.activateOn).toISOString();
    }
    if (payload.expiryOn && !payload.expiryOn.includes('T')) {
      payload.expiryOn = new Date(payload.expiryOn).toISOString();
    }

    payload.coordinates.lat = payload.coordinates.lat ? Number(payload.coordinates.lat) : 0.0;
    payload.coordinates.lng = payload.coordinates.lng ? Number(payload.coordinates.lng) : 0.0;

    if (payload.id === null || payload.id === undefined) {
      delete payload.id;
    }

    if (payload.locationDetailDto) {
      if (payload.locationDetailDto.id === null || payload.locationDetailDto.id === undefined) {
        delete payload.locationDetailDto.id;
      }

      if (!payload.locationDetailDto.country?.id) {
        payload.locationDetailDto.country = null;
      }

      if (!payload.locationDetailDto.countryState?.id) {
        payload.locationDetailDto.countryState = null;
      } else {

        if (payload.locationDetailDto.countryState.id === null) {
          delete payload.locationDetailDto.countryState.id;
        }

        payload.locationDetailDto.countryState.active = true;
      }
    }

    if (!payload.merchant?.id) payload.merchant = null;
    if (!payload.merchantInstitution?.id) payload.merchantInstitution = null;
    if (!payload.region?.id) payload.region = null;

    const request = this.isEditMode
      ? this.merchantStoreService.updateMerchantStore(this.merchantStore.id!, payload)
      : this.merchantStoreService.createMerchantStore(payload);

    request.subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        if (res.status === 'failure') {
          Swal.fire('Error!', res.message, 'error');
        } else {
          Swal.fire(
            'Success!',
            `Merchant Store ${this.isEditMode ? 'updated' : 'created'} successfully!`,
            'success'
          ).then(() => this.router.navigate(['/layout/merchant-stores']));
        }
      },
      error: (err) => {
        console.error('Submit error:', err);
        this.isSubmitting = false;
        Swal.fire('Error!', 'Unexpected error occurred. ' + (err.error?.message || ''), 'error');
      }
    });
  }

  onCancel(): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will clear all entered data.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, discard',
      cancelButtonText: 'Stay here',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d'
    }).then(result => {
      if (result.isConfirmed) {
        this.router.navigate(['/layout/merchant-stores']);
      }
    });
  }

  onPosSafetyToggle(event: any): void {
    this.merchantStore.posSafetyFlag = event.target.checked ? '1' : '0';
  }

  onStatusToggle(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      this.merchantStore.locked = '0';
    } else {
      this.merchantStore.locked = '1';
    }
  }

  allowOnlyNumbers(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9.-]/g, '');

    // Prevent multiple decimals
    const parts = input.value.split('.');
    if (parts.length > 2) {
      input.value = parts[0] + '.' + parts.slice(1).join('');
    }

    // Prevent multiple minus signs
    if (input.value.lastIndexOf('-') > 0) {
      input.value = input.value.replace(/-/g, '');
    }
  }

  onActivateOnChange(dateValue: any): void {
    if (dateValue) {
      this.minActiveToDate = dateValue;
      if (this.merchantStore.expiryOn && this.merchantStore.expiryOn < dateValue) {
        this.merchantStore.expiryOn = ''; // Reset if invalid
      }
    } else {
      this.minActiveToDate = this.minDate;
    }
  }
}

import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AtmOption } from 'src/app/models/AtmOption';
import { CountryState } from 'src/app/models/CountryState';
import { GenericWrapper } from 'src/app/models/GenericWrapper';
import { Merchant } from 'src/app/models/Merchant';
import { MerchantDetail } from 'src/app/models/MerchantDetail';
import { MerchantProfile } from 'src/app/models/MerchantProfile';
import { CountryStateService } from 'src/app/services/country-state/country-state.service';
import { CountryService } from 'src/app/services/country/country.service';
import { CurrencyService } from 'src/app/services/currency/currency.service';
import { MerchantChainService } from 'src/app/services/merchant-chain/merchant-chain.service';
import { MerchantGroupService } from 'src/app/services/merchant-group/merchant-group.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-merchant-chain',
  templateUrl: './create-merchant-chain.component.html',
  styleUrls: ['./create-merchant-chain.component.sass']
})
export class CreateMerchantChainComponent {

  currentPage = 1;
  isEditMode = false;
  pageTitle = 'Create';

  merchant: Merchant = {
    id: 0,
    merchantInstitution: {} as GenericWrapper,
    code: '',
    name: '',
    description: '',
    activateOn: '',
    expiryOn: '',
    totalLocation: 0,
    totalDevice: 0,
    locked: '0',
    posSafetyFlag: '0',
    expired: false,
    message: '',
    reversalTimeout: '',
    deleted: '0',
    merchantProfile: {
      partialAuth: '0'
    } as MerchantProfile,
    atmOption: {} as AtmOption,
    acquirerId: 0,
    merchantDetail: {} as MerchantDetail,
    currency: {} as GenericWrapper,
    bankName: '',
    accountNumber: ''
  };

  selectedServices: string[] = [];
  activeMerchantInstitutions: { id: number; name: string }[] = [];
  merchantCategoryCodes: { id: number; code: string }[] = [];
  activeCurrencies: { id: number; code: string }[] = [];
  activeCountries: { id: number; name: string }[] = [];
  activeCountryStates: { id: number; name: string }[] = [];
  allCountryStates: CountryState[] = [];

  // Date Validation
  minDate: string = '';
  minActiveToDate: string = '';

  constructor(
    private readonly merchantChainService: MerchantChainService,
    private readonly merchantGroupService: MerchantGroupService,
    private readonly currencyService: CurrencyService,
    private readonly countryService: CountryService,
    private readonly countryStateService: CountryStateService,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.loadAllActiveMerchantInstitutions();
    this.loadAllMerchantCategoryCodes();
    this.loadActiveCurrencies();
    this.loadActiveCountries();
    this.loadActiveCountryStates();

    const id = this.activatedRoute.snapshot.paramMap.get('id');
    this.isEditMode = !!id;
    this.pageTitle = this.isEditMode ? 'Edit' : 'Create';

    if (this.isEditMode) {
      this.getMerchant(Number(id));
    }

    // Initialize date validation
    const now = new Date();
    this.minDate = now.toISOString().slice(0, 16);
    this.minActiveToDate = this.minDate;
  }

  loadAllActiveMerchantInstitutions(): void {
    this.merchantGroupService.getAllMerchantInstitutionsIdAndName().subscribe({
      next: (res) => {
        this.activeMerchantInstitutions = Object.entries(res.data).map(([id, name]) => ({
          id: Number(id),
          name: String(name)
        }));
      },
    });
  }

  loadAllMerchantCategoryCodes(): void {
    this.merchantChainService.getAllMerchantCategoryCodes().subscribe({
      next: (res) => {
        this.merchantCategoryCodes = Object.entries(res.data).map(([id, code]) => ({
          id: Number(id),
          code: String(code)
        }));
      },
    });
  }

  loadActiveCurrencies(): void {
    this.currencyService.getAllCurrenciesIdAndCode().subscribe({
      next: (res) => {
        this.activeCurrencies = Object.entries(res.data).map(([id, code]) => ({
          id: Number(id),
          code: String(code)
        }));
      }
    });
  }

  loadActiveCountries(): void {
    this.countryService.getAllCountriesIdAndName().subscribe({
      next: (res) => {
        this.activeCountries = Object.entries(res.data).map(([id, name]) => ({
          id: Number(id),
          name: String(name)
        }));
      }
    });
  }

  loadActiveCountryStates(): void {
    this.countryStateService.getAllCountryStatesIdAndName().subscribe({
      next: (res) => {
        this.allCountryStates = res.data;
      }
    });
  }

  getMerchant(id: number): void {
    this.merchantChainService.getMerchantById(id).subscribe({
      next: (res) => {
        const apiMerchant: Merchant = res.data;

        this.merchant = {
          ...apiMerchant,
          merchantInstitution: apiMerchant.merchantInstitution || {} as GenericWrapper,
          currency: apiMerchant.currency || {} as GenericWrapper,
          merchantDetail: apiMerchant.merchantDetail || {} as MerchantDetail,
          atmOption: {
            ...apiMerchant.atmOption,
            dccflag: apiMerchant.atmOption?.dccflag === true
          } as AtmOption,
          merchantProfile: {
            partialAuth: apiMerchant.merchantProfile?.partialAuth || '0',
            services: apiMerchant.merchantProfile?.services || '',
            categoryCode: apiMerchant.merchantProfile?.categoryCode || ''
          } as MerchantProfile
        };

        // --- Date Conversion (safe formatting) ---
        this.merchant.activateOn = this.formatDateTimeLocal(apiMerchant.activateOn);
        this.merchant.expiryOn = this.formatDateTimeLocal(apiMerchant.expiryOn);

        // Set minActiveToDate based on loaded activateOn
        if (this.merchant.activateOn) {
          this.minActiveToDate = this.merchant.activateOn;
        }

        // --- Merchant Institution (map to active list) ---
        if (apiMerchant.merchantInstitution?.id) {
          const foundInst = this.activeMerchantInstitutions.find(
            i => i.id === apiMerchant.merchantInstitution!.id
          );
          if (foundInst) {
            this.merchant.merchantInstitution = foundInst as GenericWrapper;
          }
        }

        // --- Currency (map to active list) ---
        if (apiMerchant.currency?.id) {
          const foundCur = this.activeCurrencies.find(
            c => c.id === apiMerchant.currency!.id
          );
          if (foundCur) {
            this.merchant.currency = foundCur as GenericWrapper;
          }
        }

        // --- Merchant Detail: Country ---
        if (apiMerchant.merchantDetail?.country?.id) {
          const foundCountry = this.activeCountries.find(
            c => c.id === apiMerchant.merchantDetail!.country!.id
          );
          if (foundCountry) {
            this.merchant.merchantDetail!.country = foundCountry as any;
          }
        }

        // Refresh states list after country change
        this.onCountryChange();

        // --- Merchant Detail: Country State ---
        if (apiMerchant.merchantDetail?.countryState?.id) {
          const foundState = this.activeCountryStates.find(
            s => s.id === apiMerchant.merchantDetail!.countryState!.id
          );
          if (foundState) {
            this.merchant.merchantDetail!.countryState = foundState as any;
          }
        }

        // --- Merchant Category Code ---
        if (this.merchant.merchantProfile?.categoryCode) {
          const foundCode = this.merchantCategoryCodes.find(
            mcc => mcc.code === this.merchant.merchantProfile!.categoryCode);
          this.merchant.merchantProfile.categoryCode = foundCode
            ? foundCode.code
            : this.merchant.merchantProfile.categoryCode;
        }

        // --- Selected Services ---
        this.selectedServices = this.merchant.merchantProfile?.services
          ? this.merchant.merchantProfile.services.split(',')
          : [];
      }
    });
  }

  formatDateTimeLocal(dateString?: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';

    const pad = (n: number) => n.toString().padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }


  onServiceChange(event: any): void {
    const value = event.target.value;
    const checked = event.target.checked;

    if (checked) {
      if (!this.selectedServices.includes(value)) this.selectedServices.push(value);
    } else {
      this.selectedServices = this.selectedServices.filter(v => v !== value);
    }

    if (!this.merchant.merchantProfile) this.merchant.merchantProfile = { partialAuth: '0' } as MerchantProfile;
    this.merchant.merchantProfile.services = this.selectedServices.join(',');
  }

  onPosSafetyToggle(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.merchant.posSafetyFlag = checked ? '1' : '0';
  }

  onStatusToggle(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.merchant.locked = checked ? '0' : '1';
  }

  onPartialAuthChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!this.merchant.merchantProfile) this.merchant.merchantProfile = { partialAuth: '0' } as MerchantProfile;
    this.merchant.merchantProfile.partialAuth = input.checked ? '1' : '0';
  }

  nextPage() {
    if (this.currentPage === 1) {
      if (!this.isPage1Valid()) {
        Swal.fire('Warning', 'Please fill all mandatory fields.', 'warning');
        return;
      }
    } else if (this.currentPage === 2) {
      if (!this.isPage2Valid()) {
        Swal.fire('Warning', 'Please fill all mandatory fields.', 'warning');
        return;
      }
    } else if (this.currentPage === 3) {
      if (!this.isPage3Valid()) {
        Swal.fire('Warning', 'Please fill all mandatory fields.', 'warning');
        return;
      }
    }
    this.currentPage++;
  }

  isPage1Valid(): boolean {
    return !!(
      this.merchant.name &&
      this.merchant.merchantInstitution?.id &&
      this.merchant.activateOn &&
      this.merchant.expiryOn
    );
  }

  isPage2Valid(): boolean {
    return !!(
      this.merchant.merchantProfile?.categoryCode &&
      this.selectedServices.length > 0
    );
  }

  isPage3Valid(): boolean {
    return !!(
      this.merchant.atmOption?.masterkeyexpirytimeunit &&
      this.merchant.atmOption?.masterkeyexpiryvalue &&
      this.merchant.atmOption?.pinkeyexpirytimeunit &&
      this.merchant.atmOption?.pinkeyexpiryperiod &&
      this.merchant.atmOption?.currency
    );
  }

  isPage4Valid(): boolean {
    return !!(
      this.merchant.merchantDetail?.email &&
      this.merchant.merchantDetail?.phone &&
      this.merchant.merchantDetail?.address1 &&
      this.merchant.merchantDetail?.country?.id &&
      this.merchant.merchantDetail?.countryState?.id &&
      this.merchant.merchantDetail?.city &&
      this.merchant.merchantDetail?.zip
    );
  }

  previousPage() {
    this.currentPage--;
  }

  onCountryChange(): void {
    const selectedCountryId = this.merchant.merchantDetail?.country?.id;
    if (!selectedCountryId) {
      this.activeCountryStates = [];
      if (this.merchant.merchantDetail) this.merchant.merchantDetail.countryState = undefined;
      return;
    }

    this.activeCountryStates = this.allCountryStates
      .filter(s => s.country?.id === selectedCountryId)
      .map(s => ({ id: s.id as number, name: s.stateName }));

    // Reset state if not matching
    if (!this.activeCountryStates.find(s => s.id === this.merchant.merchantDetail?.countryState?.id)) {
      if (this.merchant.merchantDetail) this.merchant.merchantDetail.countryState = undefined;
    }
  }

  onSubmit(): void {
    if (!this.isPage4Valid()) {
      Swal.fire('Warning', 'Please fill all mandatory fields.', 'warning');
      return;
    }

    if (!this.merchant.merchantProfile || !this.merchant.merchantProfile.partialAuth) {
      this.merchant.merchantProfile = {
        ...this.merchant.merchantProfile,
        partialAuth: '0'
      };
    }

    const request = this.isEditMode
      ? this.merchantChainService.updateMerchant(this.merchant.id!, this.merchant)
      : this.merchantChainService.createMerchant(this.merchant);

    request.subscribe({
      next: (res) => {
        if (res.status === 'failure') {
          Swal.fire({
            title: 'Error!',
            text: res.message,
            icon: 'error'
          });
        } else {
          Swal.fire({
            title: 'Success!',
            text: this.isEditMode ? 'Updated successfully' : 'Created successfully',
            icon: 'success'
          }).then(() => this.router.navigate(['/layout/merchant-chain']));
        }
      }
    });
  }

  onActivateOnChange(dateValue: any): void {
    if (dateValue) {
      this.minActiveToDate = dateValue;
      if (this.merchant.expiryOn && this.merchant.expiryOn < dateValue) {
        this.merchant.expiryOn = '';
      }
    } else {
      this.minActiveToDate = this.minDate;
    }
  }
}

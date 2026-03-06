import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MerchantStoreService } from 'src/app/services/merchant-store/merchant-store';
import { MerchantStore } from 'src/app/models/MerchantStore';

@Component({
  selector: 'app-merchant-store',
  templateUrl: './merchant-store.component.html',
  styleUrls: ['./merchant-store.component.sass']
})
export class MerchantStoresComponent implements OnInit {
  merchantStores: MerchantStore[] = [];
  filteredMerchantStores: MerchantStore[] = [];
  filterValue: string = '';
  selectedChain: string = '';
  selectedStatus: string = '';
  selectedAddress: string = '';
  merchantChains: string[] = [];
  addresses: string[] = [];
  loading: boolean = false;
  selectedStatusLabel: string = 'All Status'

  constructor(
    private readonly router: Router,
    private readonly merchantStoreService: MerchantStoreService
  ) { }

  ngOnInit(): void {
    this.loadMerchantStores();
  }

  loadMerchantStores(): void {
    this.loading = true;
    this.merchantStoreService.getAllMerchantStores().subscribe({
      next: (response: any) => {
        if (response.data && Array.isArray(response.data)) {
          this.merchantStores = response.data;
          this.filteredMerchantStores = [...this.merchantStores];
          this.updateFilterOptions();
        } else if (response.success && response.data) {
          this.merchantStores = response.data;
          this.filteredMerchantStores = [...this.merchantStores];
          this.updateFilterOptions();
        }
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading merchant stores:', error);
        this.loading = false;
      }
    });
  }

  updateFilterOptions(): void {
    this.addresses = [...new Set(this.merchantStores.map(store => store.locationDetailDto?.address1))].filter(Boolean) as string[];
    this.merchantChains = [...new Set(this.merchantStores.map(store => store.region?.name || `Region ${store.region?.id}`))];
  }

  onEnterKey(event: any): void {
    this.filterMerchantStores();
  }

  onReset(): void {
    this.filterValue = '';
    this.selectedChain = '';
    this.selectedStatus = '';
    this.selectedAddress = '';
    this.filteredMerchantStores = [...this.merchantStores];
  }

  filterMerchantStores(): void {
    const filter = this.filterValue.toLowerCase();
    this.filteredMerchantStores = this.merchantStores.filter(store => {
      const matchesChain = !this.selectedChain || (store.region?.name || `Region ${store.region?.id}`) === this.selectedChain;
      const matchesStatus = !this.selectedStatus || this.getStatusFromFlags(store) === this.selectedStatus;
      const matchesAddress = !this.selectedAddress || store.locationDetailDto?.address1 === this.selectedAddress;
      const matchesSearch = store.name.toLowerCase().includes(filter) ||
        store.code.toLowerCase().includes(filter) ||
        store.storeId?.toString().includes(filter);

      return matchesChain && matchesStatus && matchesAddress && matchesSearch;
    });
  }

  filterByStatus(event: Event, status: string): void {
    event.preventDefault();

    if (status === 'all') {
      this.selectedStatusLabel = 'All Status';
      this.filteredMerchantStores = [...this.merchantStores];
    } else if (status === 'ENABLED') {
      this.selectedStatusLabel = 'Enabled';
      this.filteredMerchantStores = this.merchantStores.filter(
        store => store.locked === '0'
      );
    } else if (status === 'DISABLED') {
      this.selectedStatusLabel = 'Disabled';
      this.filteredMerchantStores = this.merchantStores.filter(
        store => !(store.locked === '0')
      );
    }
  }

  getStatusFromFlags(store: MerchantStore): string {
    if (store.locked === '1') {
      return 'DISABLED';
    }
    return 'ENABLED';
  }

  getDisplayStatus(store: MerchantStore): string {
    return this.getStatusFromFlags(store);
  }

  getPosStatus(store: MerchantStore): string {
    return store.posSafetyFlag === '1' ? 'ENABLED' : 'DISABLED';
  }

  onFilterChange(): void {
    this.filterMerchantStores();
  }

  navigateToCreateMerchantStore(): void {
    this.router.navigate(['/layout/merchant-stores/create']);
  }

  onEdit(id: number): void {
    this.router.navigate([`/layout/merchant-stores/edit/${id}`]);
  }

  onDelete(id: number, name: string): void {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      this.loading = true;
      this.merchantStoreService.deleteMerchantStore(id).subscribe({
        next: (response: any) => {
          if (response.status === 'success') {
            this.merchantStores = this.merchantStores.filter(store => store.id !== id);
            this.filteredMerchantStores = this.filteredMerchantStores.filter(store => store.id !== id);
            alert('Merchant store deleted successfully');
          } else {
            alert('Failed to delete merchant store: ' + response.message);
          }
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error deleting merchant store:', error);
          alert('Error deleting merchant store. Please try again.');
          this.loading = false;
        }
      });
    }
  }

  onView(id: number): void {
    this.router.navigate([`/layout/merchant-stores/view/${id}`]);
  }

  updateStatus(event: any, store: MerchantStore, field: string): void {
    const isChecked = event.target.checked;
    const updatedStore = { ...store };

    if (field === 'status') {
      updatedStore.locked = isChecked ? '0' : '1';
    } else if (field === 'posSafety') {
      updatedStore.posSafetyFlag = isChecked ? '1' : '0';
    }

    this.merchantStoreService.updateMerchantStore(store.id!, updatedStore).subscribe({
      next: (response: any) => {
        if (response.status === 'success') {
          if (field === 'status') {
            store.locked = updatedStore.locked;
          } else if (field === 'posSafety') {
            store.posSafetyFlag = updatedStore.posSafetyFlag;
          }
          console.log(`Updated ${field} for store ${store.name}`);
        } else {
          event.target.checked = !event.target.checked;
          alert('Failed to update status: ' + response.message);
        }
      },
      error: (error: any) => {
        console.error('Error updating status:', error);
        event.target.checked = !event.target.checked;
        alert('Error updating status. Please try again.');
      }
    });
  }
}

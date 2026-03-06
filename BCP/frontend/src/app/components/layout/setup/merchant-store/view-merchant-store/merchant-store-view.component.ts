import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { MerchantStoreService } from 'src/app/services/merchant-store/merchant-store';
import { MerchantStore } from 'src/app/models/MerchantStore';
import { ResponseEntityData } from 'src/app/models/ResponseEntityData';
import { Merchant } from 'src/app/models/Merchant';
import { MerchantChainService } from 'src/app/services/merchant-chain/merchant-chain.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-merchant-store-view',
  templateUrl: './merchant-store-view.component.html',
  styleUrls: ['./merchant-store-view.component.sass']
})
export class MerchantStoreViewComponent implements OnInit {
  merchantStore: MerchantStore | null = null;
  merchantChains: Merchant[] = [];
  loading: boolean = false;
  error: string | null = null;
  storeId!: number;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly location: Location,
    private readonly merchantStoreService: MerchantStoreService,
    private readonly merchantChainService: MerchantChainService
  ) { }

  ngOnInit(): void {
    this.loadMerchantChains().then(() => {
      this.route.params.subscribe(params => {
        this.storeId = +params['id'];
        if (this.storeId && !isNaN(this.storeId)) {
          this.loadMerchantStore();
        } else {
          this.error = 'Invalid store ID';
        }
      });
    });
  }
  // load merchant chains....
  loadMerchantChains(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.merchantChainService.getAllMerchants().subscribe({
        next: (response: any) => {
        console.log("Store List:", response.data);
          if (response.status === 'success' && response.data) {
            this.merchantChains = response.data;
          } else {
            console.error('Failed to load merchant chains');
            this.merchantChains = [];
          }
          resolve();
        },
        error: (error) => {
          console.error('Error loading merchant chains:', error);
          this.merchantChains = [];
          resolve();
        }
      });
    });
  }


  loadMerchantStore(): void {
    this.loading = true;
    this.error = null;

    this.merchantStoreService.getMerchantStoreById(this.storeId).subscribe({
      next: (response: any) => {
        this.loading = false;

        // Case 1: Direct MerchantStore object
        if (this.isDirectMerchantStore(response)) {
          this.merchantStore = response;
          return;
        }

        // Case 2: Array response
        if (Array.isArray(response)) {
          const foundStore = response.find(store => store.id === this.storeId);
          if (foundStore) {
            this.merchantStore = foundStore;
            return;
          } else {
            this.error = 'Merchant store not found in response';
            return;
          }
        }

        // Case 3: ResponseEntityData with "status": "success" (your API format)
        if (this.hasStatusProperty(response)) {
          if (response.status === 'success' && response.data) {
            this.merchantStore = response.data;
            return;
          } else {
            this.error = response.message || 'Failed to load merchant store details';
            return;
          }
        }

        // Case 4: ResponseEntityData with "success": true (legacy format)
        if (this.hasSuccessProperty(response)) {
          if (response.success && response.data) {
            this.merchantStore = response.data;
            return;
          } else {
            this.error = response.message || 'Failed to load merchant store details';
            return;
          }
        }

        // If none of the above cases match, show error
        this.error = 'Invalid response format';
      },
      error: (error) => {
        console.error('Error loading merchant store:', error);
        this.loading = false;
        this.error = 'Failed to load merchant store details';
      }
    });
  }

  // Type guard to check if response is a direct MerchantStore object
  private isDirectMerchantStore(response: any): response is MerchantStore {
    return (
      response &&
      typeof response === 'object' &&
      !Array.isArray(response) &&
      typeof response.id === 'number' &&
      typeof response.code === 'string' &&
      typeof response.name === 'string' &&
      !('success' in response) &&
      !('status' in response) &&
      !('data' in response)
    );
  }

  // Type guard to check if response has "status" property (your current API format)
  private hasStatusProperty(response: any): boolean {
    return response && typeof response === 'object' && 'status' in response;
  }
  // get merchant name
  getMerchantChainName(chainId: number): string {
    const chain = this.merchantChains.find(c => c.id === chainId);
    return chain?.name || `Chain ${chainId}`;
  }

  // Type guard to check if response has "success" property (legacy format)
  private hasSuccessProperty(response: any): response is ResponseEntityData<MerchantStore> {
    return response && typeof response === 'object' && 'success' in response;
  }

  retry(): void {
    this.loadMerchantStore();
  }

  goBack(): void {
    this.location.back();
  }

  onEdit(): void {
    if (this.merchantStore?.id) {
      this.router.navigate([`/layout/merchant-stores/edit/${this.merchantStore.id}`]);
    }
  }

  onDelete(): void {
    if (!this.merchantStore) return;

    Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${this.merchantStore.name}"? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d'
    }).then((result) => {
      if (result.isConfirmed && this.merchantStore) {
        this.performDelete();
      }
    });
  }

  private performDelete(): void {
    if (!this.merchantStore) return;

    this.loading = true;
    this.merchantStoreService.deleteMerchantStore(this.merchantStore.id!).subscribe({
      next: (response) => {
        this.loading = false;
        // Check for both response formats
        const isSuccess = response?.success || response?.status === 'success';

        if (isSuccess) {
          Swal.fire({
            title: 'Deleted!',
            text: 'Merchant store has been deleted successfully.',
            icon: 'success',
            confirmButtonColor: '#28a745'
          }).then(() => {
            this.router.navigate(['/layout/merchant-stores']);
          });
        } else {
          Swal.fire({
            title: 'Error!',
            text: response?.message || 'Failed to delete merchant store.',
            icon: 'error',
            confirmButtonColor: '#dc3545'
          });
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error deleting merchant store:', error);
        Swal.fire({
          title: 'Error!',
          text: 'An error occurred while deleting the merchant store.',
          icon: 'error',
          confirmButtonColor: '#dc3545'
        });
      }
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return dateString;
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  }

  getStatus(): string {
    if (!this.merchantStore) return 'N/A';
    return (this.merchantStore.deleted === '1' || this.merchantStore.locked === '1') ? 'Disabled' : 'Enabled';
  }

  getPosStatus(): string {
    if (!this.merchantStore) return 'N/A';
    return this.merchantStore.posSafetyFlag === '1' ? 'Enabled' : 'Disabled';
  }
}

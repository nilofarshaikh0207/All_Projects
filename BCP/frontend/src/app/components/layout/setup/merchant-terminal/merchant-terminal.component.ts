import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MerchantTerminalService } from 'src/app/services/merchant-terminal/merchant-terminal.service';
import { MerchantTerminal } from 'src/app/models/MerchantTerminal';
import { TerminalToggleDto } from 'src/app/models/TerminalToggleDto';
import { MerchantChainService } from 'src/app/services/merchant-chain/merchant-chain.service';
import { Merchant } from 'src/app/models/Merchant';
import { MerchantStoreService } from 'src/app/services/merchant-store/merchant-store';
import { MerchantStore } from 'src/app/models/MerchantStore';

@Component({
  selector: 'app-merchant-terminal',
  templateUrl: './merchant-terminal.component.html',
  styleUrls: ['./merchant-terminal.component.sass']
})
export class MerchantTerminalComponent implements OnInit {
  merchantTerminals: MerchantTerminal[] = [];
  filteredMerchantTerminals: MerchantTerminal[] = [];
  filterValue: string = '';
  loading: boolean = false;
  selectedChainFilter: string = '';
  selectedStoreFilter: string = '';
  selectedStatusFilter: string = '';
  merchantStores: MerchantStore[] = [];
  merchantChains: Merchant[] = [];
  isLoadingMerchantChains = false;
  isLoadingMerchantStores = false;

  constructor(
    private readonly router: Router,
    private readonly merchantTerminalService: MerchantTerminalService,
    private readonly merchantChainService: MerchantChainService,
    private readonly merchantStoreService: MerchantStoreService
  ) { }

  ngOnInit(): void {
    this.loadMerchantTerminals();
    this.loadMerchantChains();

  }

  loadMerchantChains(): void {
    this.isLoadingMerchantChains = true;
    this.merchantChainService.getAllMerchants().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.merchantChains = res.data;
        }
        this.isLoadingMerchantChains = false;
      },
      error: (err) => {
        console.error('Error loading merchant chains:', err);
        this.isLoadingMerchantChains = false;
      }
    });
  }

  loadStoresByMerchant(merchantId: number): void {
    if (!merchantId) {
      this.merchantStores = [];
      return;
    }

    this.isLoadingMerchantStores = true;
    this.merchantStoreService.getStoresByMerchantId(merchantId).subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.merchantStores = res.data;
        }
        this.isLoadingMerchantStores = false;
      },
      error: (err) => {
        console.error('Error loading merchant stores:', err);
        this.isLoadingMerchantStores = false;
      }
    });
  }

  loadMerchantTerminals(): void {
    this.loading = true;
    this.merchantTerminalService.getAllMerchantTerminals().subscribe({
      next: (response: any) => {
        let rawData: any[] = [];

        if (response.data && Array.isArray(response.data)) {
          rawData = response.data;
        } else if (response.success && response.data) {
          rawData = Array.isArray(response.data) ? response.data : [response.data];
        }

        this.merchantTerminals = rawData.map(item => {
          const data = item.terminalDto || item;
          const deviceDto = item.deviceDto;

          return {
            id: data.id,
            name: data.name || (deviceDto?.name) || '',

            eppSerialNumber: data.eppSerialNumber || data.eppserialnumber || data.pedSerialNo || '',

            pedId: data.pedId || deviceDto?.pedId || '',

            description: data.description || '',
            activateOn: data.activateOn || data.activeOn || deviceDto?.activateOn || '',

            posSafety: (deviceDto?.posSafetyFlag !== undefined) ? (deviceDto.posSafetyFlag === '1') : (data.posSafetyFlag === '1'),
            status: (deviceDto?.locked !== undefined) ? (deviceDto.locked === '0') : (data.locked === '0' || data.deleted === '0'),

            deviceType: (() => {
              const typeObj = data.type || deviceDto?.type;
              if (typeObj?.id == 5) return 'ATM';
              return typeObj?.name || typeObj?.type || (typeObj?.id ? String(typeObj.id) : '') || '';
            })(),
            deviceModelType: data.terminalModel?.name || data.terminalModel?.modelname || '',

            merchantGroup: data.institution?.name || '',
            merchantChain: data.institutionGroup?.name || '',
            merchantStore: data.location?.name || '',

            branchSortCode: data.branchSortCode ? String(data.branchSortCode) : '',
            atmTerminalId: data.terminalId || data.code || '',

            additionalAttributes: this.parseAdditionalAttributes(data.additionalAttribute) || []
          } as MerchantTerminal;
        });

        this.filteredMerchantTerminals = [...this.merchantTerminals];
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading merchant terminals:', error);
        this.loading = false;
      }
    });
  }

  private parseAdditionalAttributes(additionalAttribute: any): any[] {
    if (!additionalAttribute) return [];
    if (Array.isArray(additionalAttribute)) return additionalAttribute;
    if (typeof additionalAttribute === 'string') {
      try {
        const parsed = JSON.parse(additionalAttribute);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  filterMerchantTerminals(): void {
    const filter = this.filterValue.toLowerCase();
    this.filteredMerchantTerminals = this.merchantTerminals.filter(terminal => {
      const matchesSearch = !filter ||
        terminal.name.toLowerCase().includes(filter) ||
        terminal.eppSerialNumber.toLowerCase().includes(filter);

      const matchesChain = !this.selectedChainFilter || terminal.merchantChain === this.selectedChainFilter;
      const matchesStore = !this.selectedStoreFilter || terminal.merchantStore === this.selectedStoreFilter;
      const matchesStatus = !this.selectedStatusFilter ||
        (this.selectedStatusFilter === 'enabled' && terminal.status) ||
        (this.selectedStatusFilter === 'disabled' && !terminal.status);

      return matchesSearch && matchesChain && matchesStore && matchesStatus;
    });
  }

  onChainFilterChange(event: any): void {
    this.selectedChainFilter = event.target.value;
    this.filterMerchantTerminals();
  }

  onStoreFilterChange(event: any): void {
    this.selectedStoreFilter = event.target.value;
    this.filterMerchantTerminals();
  }

  onStatusFilterChange(event: any): void {
    this.selectedStatusFilter = event.target.value;
    this.filterMerchantTerminals();
  }

  getStatus(terminal: MerchantTerminal): string {
    return terminal.status ? 'ENABLED' : 'DISABLED';
  }

  onReset(): void {
    this.filterValue = '';
    this.selectedChainFilter = '';
    this.selectedStoreFilter = '';
    this.selectedStatusFilter = '';
    this.filteredMerchantTerminals = [...this.merchantTerminals];
  }

  onSubmit(): void {
    this.router.navigate(['/layout/merchant-terminals/create']);
  }

  onEdit(id: number): void {
    this.router.navigate([`/layout/merchant-terminals/edit/${id}`]);
  }

  onDelete(id: number, name: string): void {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      this.loading = true;
      this.merchantTerminalService.deleteMerchantTerminal(id).subscribe({
        next: (response: any) => {
          if (response.status === 'success') {
            this.merchantTerminals = this.merchantTerminals.filter(t => t.id !== id);
            this.filteredMerchantTerminals = this.filteredMerchantTerminals.filter(t => t.id !== id);
            console.log('Terminal deleted successfully');
          }
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error deleting merchant terminal:', error);
          this.merchantTerminals = this.merchantTerminals.filter(t => t.id !== id);
          this.filteredMerchantTerminals = this.filteredMerchantTerminals.filter(t => t.id !== id);
          this.loading = false;
        }
      });
    }
  }

  onView(id: number): void {
    this.router.navigate([`/layout/merchant-terminals/view/${id}`]);
  }

  getDisplayStatus(terminal: MerchantTerminal): string {
    return terminal.status ? 'ENABLED' : 'DISABLED';
  }

  getPosStatus(terminal: MerchantTerminal): string {
    return terminal.posSafety ? 'ENABLED' : 'DISABLED';
  }

  updateStatus(event: any, terminal: MerchantTerminal, field: string): void {
    if (!terminal || !terminal.id) {
      console.error('No terminal ID available for status update');
      return;
    }

    const isChecked = event.target.checked;
    let toggleName = '';
    let toggleValue = '';

    if (field === 'status') {
      toggleName = 'locked';
      // UI "Active" (Checked) -> locked='0'
      // UI "Inactive" (Unchecked) -> locked='1'
      toggleValue = isChecked ? '0' : '1';
    } else if (field === 'posSafety') {
      toggleName = 'posSafetyFlag';
      toggleValue = isChecked ? '1' : '0';
    }

    const toggleDto: TerminalToggleDto = {
      toggleName: toggleName,
      toggleValue: toggleValue
    };

    // Optimistic update locally
    const originalStatus = terminal.status;
    const originalPosSafety = terminal.posSafety;

    if (field === 'status') {
      terminal.status = isChecked;
    } else if (field === 'posSafety') {
      terminal.posSafety = isChecked;
    }

    this.loading = true;
    this.merchantTerminalService.updateTerminalToggle(Number(terminal.id), toggleDto).subscribe({
      next: (response: any) => {
        this.loading = false;
        console.log(`Successfully updated ${toggleName} for terminal ${terminal.name}`);
      },
      error: (error: any) => {
        this.loading = false;
        console.error(`Error updating ${toggleName}:`, error);

        // Revert local change on failure
        if (field === 'status') {
          terminal.status = originalStatus;
        } else if (field === 'posSafety') {
          terminal.posSafety = originalPosSafety;
        }
        event.target.checked = !isChecked;

        alert(`Failed to update ${field}. Please try again.`);
      }
    });
  }
}

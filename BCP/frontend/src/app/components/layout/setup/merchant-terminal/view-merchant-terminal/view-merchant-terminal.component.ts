import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MerchantTerminalService } from 'src/app/services/merchant-terminal/merchant-terminal.service';
import { MerchantTerminal } from 'src/app/models/MerchantTerminal';
import { TerminalToggleDto } from 'src/app/models/TerminalToggleDto';
import { MerchantGroupService } from 'src/app/services/merchant-group/merchant-group.service';
import { MerchantChainService } from 'src/app/services/merchant-chain/merchant-chain.service';
import { MerchantStoreService } from 'src/app/services/merchant-store/merchant-store';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-view-merchant-terminal',
  templateUrl: './view-merchant-terminal.component.html',
  styleUrls: ['./view-merchant-terminal.component.sass']
})
export class ViewMerchantTerminalComponent implements OnInit {
  merchantTerminal: MerchantTerminal | null = null;
  loading: boolean = false;
  terminalId: number;

  constructor(
    private readonly activatedRoute: ActivatedRoute,
    private readonly router: Router,
    private readonly merchantTerminalService: MerchantTerminalService,
    private readonly merchantGroupService: MerchantGroupService,
    private readonly merchantChainService: MerchantChainService,
    private readonly merchantStoreService: MerchantStoreService
  ) {
    this.terminalId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
  }

  ngOnInit(): void {
    if (this.terminalId) {
      this.loadMerchantTerminal();
    }
  }

  loadMerchantTerminal(): void {
    this.loading = true;

    forkJoin({
      terminals: this.merchantTerminalService.getAllMerchantTerminals(),
      groups: this.merchantGroupService.getAllMerchantInstitutions(),
      chains: this.merchantChainService.getAllMerchants(),
      stores: this.merchantStoreService.getAllMerchantStores()
    }).subscribe({
      next: (response: any) => {
        const terminalsRes = response.terminals;
        const groupsRes = response.groups;
        const chainsRes = response.chains;
        const storesRes = response.stores;

        if (terminalsRes && terminalsRes.data && Array.isArray(terminalsRes.data)) {
          // Find the specific terminal from the list
          const foundItem = terminalsRes.data.find((item: any) => {
            const outerId = item.id;
            const terminalId = item.terminalDto?.id;
            const deviceId = item.deviceDto?.id;
            return outerId == this.terminalId || terminalId == this.terminalId || deviceId == this.terminalId;
          });

          if (foundItem) {

            const data = foundItem.terminalDto || foundItem;
            const deviceData = foundItem.deviceDto || foundItem.device || {};

            // Helper to extract ID
            const getId = (obj: any): any => {
              if (obj === null || obj === undefined) return null;
              if (typeof obj === 'object') return obj.id;
              return obj;
            };

            // --- Merchant Chain (Institution) ---
            // Priority: terminal.institution -> terminal.merchant -> device.merchant -> device.institution
            let chainId = getId(data.institution) || getId(data.merchant) || getId(deviceData.merchant) || getId(deviceData.institution);
            let chainName = (data.institution?.name) || (data.merchant?.name) || (deviceData.merchant?.name); // Try direct names

            let foundChain: any = null;
            if (chainId && chainsRes && chainsRes.data) {
              foundChain = chainsRes.data.find((c: any) => c.id == chainId);
              if (foundChain && !chainName) chainName = foundChain.name;
            }

            // --- Merchant Group (Institution Group) ---
            // Priority: terminal.institutionGroup -> terminal.merchantInstitution -> device.merchantInstitution -> device.institutionGroup
            let groupId = getId(data.institutionGroup) || getId(data.merchantInstitution) || getId(deviceData.merchantInstitution) || getId(deviceData.institutionGroup);
            let groupName = (data.institutionGroup?.name) || (data.merchantInstitution?.name) || (deviceData.merchantInstitution?.name);

            // Fallback: If group missing, try to get from Chain
            if (!groupId && foundChain) {
              const groupObj = foundChain.merchantInstitution || foundChain.institution;
              if (groupObj) {
                groupId = getId(groupObj);
                if (groupObj.name && !groupName) groupName = groupObj.name;
              }
            }

            if (!groupName && groupId && groupsRes && groupsRes.data) {
              const found = groupsRes.data.find((g: any) => g.id == groupId);
              if (found) groupName = found.name;
            }

            // --- Merchant Store (Location) ---
            // Priority: terminal.location -> terminal.merchantStore -> device.location
            let storeId = getId(data.location) || getId(data.merchantStore) || getId(deviceData.location);
            let storeName = (data.location?.name) || (data.merchantStore?.name) || (deviceData.location?.name);

            if (!storeName && storeId && storesRes && storesRes.data) {
              const found = storesRes.data.find((s: any) => s.id == storeId);
              if (found) storeName = found.name;
            }

            // Transform to MerchantTerminal format
            this.merchantTerminal = {
              id: data.id,
              name: data.name || (deviceData.name) || '',

              macAddress: data.macAddress || data.macaddress || '',
              eppSerialNumber: data.eppSerialNumber || data.eppserialnumber || deviceData.pedSerialNo || '',

              description: data.description || '',
              activateOn: (() => {
                const dateVal = data.activateOn || data.activeOn || deviceData.activateOn;
                return dateVal ? String(dateVal).split('T')[0] : '';
              })(),
              posSafety: (deviceData.posSafetyFlag !== undefined) ? (deviceData.posSafetyFlag === '1' || deviceData.posSafetyFlag === true) : (data.posSafetyFlag === '1' || data.rhJFlag === '1' || data.rhJFlag === true),
              status: (deviceData.locked !== undefined) ? (deviceData.locked === '0') : (data.locked === '0'),

              deviceType: (() => {
                const typeObj = data.deviceType || data.type || deviceData.type;
                if (!typeObj) return 'ATM';
                if (typeObj.id == 5) return 'ATM';
                return typeObj.name || typeObj.type || typeObj.code || (typeObj.id ? String(typeObj.id) : 'ATM');
              })(),
              deviceModelType: data.terminalModel?.name || data.terminalModel?.modelname || (data.terminalModel?.id ? String(data.terminalModel?.id) : '') || '',

              merchantGroup: groupName || '',
              merchantChain: chainName || '',
              merchantStore: storeName || '',

              branchSortCode: data.branchSortCode ? String(data.branchSortCode) : '',
              atmTerminalId: data.terminalId || data.code || '',

              additionalAttributes: this.parseAdditionalAttributes(data.additionalAttribute) || []
            };
          } else {
            this.merchantTerminal = null;
          }
        } else {
          this.merchantTerminal = null;
        }
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading data:', error);
        this.loading = false;
        this.merchantTerminal = null;
      }
    });
  }

  private parseAdditionalAttributes(additionalAttribute: any): any[] {
    if (!additionalAttribute) {
      return [];
    }
    if (Array.isArray(additionalAttribute)) {
      return additionalAttribute;
    }
    if (typeof additionalAttribute === 'string') {
      try {
        const parsed = JSON.parse(additionalAttribute);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  onBack(): void {
    this.router.navigate(['/layout/merchant-terminals']);
  }

  onEdit(): void {
    if (this.merchantTerminal && this.merchantTerminal.id) {
      this.router.navigate([`/layout/merchant-terminals/edit/${this.merchantTerminal.id}`]);
    }
  }

  onToggleChange(field: 'posSafety' | 'status', event: any): void {
    if (!this.merchantTerminal || !this.merchantTerminal.id) {
      console.error('No terminal ID available for toggle update');
      return;
    }

    const isChecked = event.target.checked;

    let toggleName = '';
    let toggleValue = '';

    if (field === 'status') {
      toggleName = 'locked';
      // Status Active (true) implies locked = '0'
      // Status Inactive (false) implies locked = '1'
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
    const originalStatus = this.merchantTerminal.status;
    const originalPosSafety = this.merchantTerminal.posSafety;

    if (field === 'status') {
      this.merchantTerminal.status = isChecked;
    } else if (field === 'posSafety') {
      this.merchantTerminal.posSafety = isChecked;
    }

    this.loading = true;
    const updateId = this.terminalId || this.merchantTerminal?.id;
    if (!updateId) {
      this.loading = false;
      console.error('Terminal ID not found for toggle update');
      return;
    }

    this.merchantTerminalService.updateTerminalToggle(updateId, toggleDto).subscribe({
      next: (res: any) => {
        this.loading = false;
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Terminal updated successfully',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (err: any) => {
        this.loading = false;
        console.error('Update failed', err);

        // Revert local change
        if (this.merchantTerminal) {
          if (field === 'status') {
            this.merchantTerminal.status = originalStatus;
          } else if (field === 'posSafety') {
            this.merchantTerminal.posSafety = originalPosSafety;
          }
        }
        event.target.checked = !isChecked;

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to update terminal settings'
        });
      }
    });
  }
}

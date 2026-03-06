
​import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';

interface DataElement {
  de: string;
  value: string;
  description?: string;
}

interface MtiApiForm {
  apiName: string;
  requestMti: string;
  requestJson: string;
  responseMti: string;
  responseJson: string;
}

interface MtiApiRecord {
  id?: number;
  apiName?: string;
  requestMti?: string;
  requestJson?: string;
  responseMti?: string;
  responseJson?: string;
}

@Component({
  selector: 'app-tango-customize',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid p-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="page-title mb-0">Customize API - Tango Simulator</h2>
        <span *ngIf="isEditMode" class="badge bg-warning text-dark fs-6">
          <i class="bi bi-pencil-square me-1"></i>Edit Mode
        </span>
      </div>

      <div class="card mb-4">
        <div class="card-header card-header-custom">
          Configuration
        </div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-3">
              <label class="form-label fw-bold">Select MTI</label>
              <select class="form-select" [(ngModel)]="selectedMti" (change)="onMtiChange()">
                <option value="">-- Select MTI --</option>
                <option *ngFor="let mti of mtiOptions" [value]="mti">{{ mti }}</option>
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label fw-bold">Select API</label>
              <select class="form-select" [(ngModel)]="selectedApi" (change)="onApiChange()" [disabled]="!selectedMti || apiOptions.length === 0">
                <option value="">-- Select API --</option>
                <option *ngFor="let api of apiOptions" [value]="api">{{ api }}</option>
              </select>
            </div>
            <div class="col-md-2 d-flex align-items-end">
              <button class="btn btn-primary" style="min-width: 200px;"  (click)="saveToIsoMessageResponse()" [disabled]="!selectedMti || !selectedApi">
                <i class="bi bi-save "></i> Save Response
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-md-6">
          <div class="card mb-3">
            <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
              <span><i class="bi bi-arrow-down-circle me-2"></i>Request</span>
            </div>
            <div class="card-body">
              <div class="table-responsive" style="min-height: 210px; max-height: 445px; overflow: auto;">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th style="width: 70px;">DE</th>
                      <th>Description</th>
                      <th style="width: 10px;">fieldValue</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let item of requestData; let i = index">
                      <td>{{ item.de }}</td>
                      <td>{{ item.description }}</td>
                      <td>{{ item.value }}</td>
                    </tr>
                    <tr *ngIf="requestData.length === 0">
                      <td colspan="3" class="text-center text-muted py-4">
                        <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                        No data elements added
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-6">
          <div class="card mb-3">
            <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
              <span><i class="bi bi-arrow-up-circle me-2"></i>Response</span>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-light" (click)="openAddDialog('response')">
                  <i class="bi bi-plus-circle me-1"></i>Add
                </button>
                <button class="btn btn-sm btn-success" (click)="updateMtiApiCatalog()" [disabled]="!selectedMti || !selectedApi || responseData.length === 0">
                  <i class="bi bi-save me-1"></i>Update Catalog
                </button>
              </div>
            </div>
            <div class="card-body">
              <div class="table-responsive response-table-container" style="min-height: 200px; max-height: 440px; overflow: auto;">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th style="width: 70px;">DE</th>
                      <th>Description</th>
                      <th>fieldValue</th>
                      <th style="width: 100px;" class="response-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let item of responseData; let i = index">
                      <td>{{ item.de }}</td>
                      <td>{{ item.description }}</td>
                      <td>{{ item.value }}</td>
                      <td class="response-actions">
                        <button class="btn btn-sm btn-warning me-1" (click)="editItem('response', i)" title="Edit">
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" (click)="deleteItem('response', i)" title="Delete">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                    <tr *ngIf="responseData.length === 0">
                      <td colspan="4" class="text-center text-muted py-4">
                        <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                        No data elements added
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Edit Mode Note -->
      <div class="alert alert-warning mt-3" *ngIf="isEditMode">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>
        <strong>Note:</strong> Do not modify DE 11 (System Trace Audit Number) as it is automatically generated and should not be changed manually.
      </div>

      <div class="d-flex justify-content-end gap-2 mt-3" *ngIf="isEditMode">
        <button class="btn btn-primary" (click)="saveConfiguration()" [disabled]="!selectedMti || requestData.length === 0">
          <i class="bi bi-save me-2"></i>Update Configuration
        </button>
      </div>

      <!-- MTI APIs Catalog Table -->
      <div class="row mt-5">
        <div class="col-12">
          <div class="card">
            <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
              <span><i class="bi bi-table me-2"></i>APIs Catalog</span>
              <button class="btn btn-sm btn-primary" (click)="openAddMtiApiModal()">
                <i class="bi bi-plus-circle me-1"></i>Add API
              </button>
            </div>
            <div class="card-body">
              <div class="table-responsive apis-catalog-table-container" style="max-height: 400px; overflow: auto;">
                <table class="table table-hover table-striped">
                  <thead>
                    <tr>
                      <th>API</th>
                      <th>Request MTI</th>
                      <th>Request</th>
                      <th>Response MTI</th>
                      <th>Response</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let item of mtiApisData">
                      <td>{{ item.apiName || 'N/A' }}</td>
                      <td><span class="badge bg-info">{{ item.requestMti || 'N/A' }}</span></td>
                      <td>
                        <button class="btn btn-sm btn-outline-primary me-1" (click)="viewJson(item.requestJson || '[]', 'Request')">
                          <i class="bi bi-file-code me-1"></i>JSON
                        </button>
                        <button class="btn btn-sm btn-outline-secondary" (click)="viewDetailTable(item.requestJson || '[]', 'Request')">
                          <i class="bi bi-table me-1"></i>Details
                        </button>
                      </td>
                      <td><span class="badge bg-success">{{ item.responseMti || getResponseMTI(item.requestMti || '') || 'N/A' }}</span></td>
                      <td>
                        <button class="btn btn-sm btn-outline-success me-1" (click)="viewHistoryResponse(item)">
                          <i class="bi bi-file-code me-1"></i>JSON
                        </button>
                        <button class="btn btn-sm btn-outline-secondary" (click)="viewDetailTable(item.responseJson || '[]', 'Response')">
                          <i class="bi bi-table me-1"></i>Details
                        </button>
                      </td>
                    </tr>
                    <tr *ngIf="mtiApisData.length === 0">
                      <td colspan="5" class="text-center text-muted py-4">
                        <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                        No MTI API data available
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MTI API Detail Modal -->
      <div class="modal fade show d-block modal-edit-offset" tabindex="-1" *ngIf="isMtiApiModalOpen">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">MTI API Details</h5>
              <button type="button" class="btn-close" aria-label="Close" (click)="closeMtiApiModal()"></button>
            </div>
            <div class="modal-body" *ngIf="selectedMtiApi">
              <div class="mb-3">
                <strong>API:</strong> {{ selectedMtiApi.apiName || 'N/A' }}
              </div>
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="border rounded p-3 h-100">
                    <h6 class="fw-semibold">Request ({{ selectedMtiApi.requestMti || 'N/A' }})</h6>
                    <pre class="json-pre" [innerHTML]="modalRequestJson"></pre>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="border rounded p-3 h-100">
                    <h6 class="fw-semibold">Response ({{ selectedMtiApi.responseMti || getResponseMTI(selectedMtiApi.requestMti || '') || 'N/A' }})</h6>
                    <pre class="json-pre" [innerHTML]="modalResponseJson"></pre>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeMtiApiModal()">Close</button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop fade show" *ngIf="isMtiApiModalOpen"></div>

      <!-- Add/Edit MTI API Modal -->
      <div class="modal fade show d-block modal-edit-offset" tabindex="-1" *ngIf="isAddMtiApiModalOpen">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Add MTI API</h5>
              <button type="button" class="btn-close" aria-label="Close" (click)="closeAddMtiApiModal()" [disabled]="isSavingMtiApi"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label fw-semibold">API Name</label>
                <input type="text" class="form-control" placeholder="Enter API name" [(ngModel)]="mtiApiForm.apiName" name="apiName">
                <div class="mt-2" *ngIf="apiSuggestionsByMti[mtiApiForm.requestMti]?.length">
                  <small class="text-muted">Suggestions:</small>
                  <div class="mt-1 d-flex flex-wrap gap-2">
                    <span class="badge rounded-pill bg-light text-primary border" *ngFor="let suggestion of apiSuggestionsByMti[mtiApiForm.requestMti]" (click)="applyApiSuggestion(suggestion)" style="cursor: pointer;">
                      {{ suggestion }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-semibold">Request MTI</label>
                  <select class="form-select" [(ngModel)]="mtiApiForm.requestMti" name="requestMti" (change)="onMtiApiRequestMtiChange()">
                    <option value="">-- Select MTI --</option>
                    <option *ngFor="let mti of mtiOptions" [value]="mti">{{ mti }}</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold">Response MTI</label>
                  <input type="text" class="form-control" [(ngModel)]="mtiApiForm.responseMti" name="responseMti" readonly>
                </div>
              </div>

              <div class="mb-3 mt-3">
                <label class="form-label fw-semibold">Request JSON</label>
                <textarea class="form-control" rows="6" [(ngModel)]="mtiApiForm.requestJson" name="requestJson" placeholder="Paste or auto-populated request JSON"></textarea>
              </div>

              <div class="mb-1">
                <label class="form-label fw-semibold">Response JSON</label>
                <textarea class="form-control" rows="6" [(ngModel)]="mtiApiForm.responseJson" name="responseJson" placeholder="Paste or auto-populated response JSON"></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" (click)="closeAddMtiApiModal()" [disabled]="isSavingMtiApi">Cancel</button>
              <button type="button" class="btn btn-primary" (click)="saveMtiApi()" [disabled]="isSavingMtiApi || !mtiApiForm.apiName || !mtiApiForm.requestMti">
                <span *ngIf="isSavingMtiApi" class="spinner-border spinner-border-sm me-2"></span>
                Save API
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop fade show" *ngIf="isAddMtiApiModalOpen"></div>
    </div>
  `,
  styles: [
    `
    /* Keep the actions column visible when the table scrolls horizontally */
    .response-table-container { position: relative; }
    .response-table-container table { border-collapse: separate; }
    .response-table-container .response-actions {
      position: sticky;
      right: 0;
      background: #fff;
      z-index: 5;
      box-shadow: -6px 0 8px -6px rgba(0,0,0,0.15);
      vertical-align: middle;
    }
    .response-table-container .response-actions th {
      background: #f8f9fa; /* match table header */
    }
    .response-table-container .response-actions td {
      background: #fff; /* row background */
    }
    /* Ensure buttons don't wrap inside sticky cell */
    .response-table-container .response-actions .btn { white-space: nowrap; }
    /* Sticky header for APIs Catalog table */
    .apis-catalog-table-container thead th {
      position: sticky;
      top: 0;
      background: #f8f9fa;
      z-index: 2;
      box-shadow: 0 2px 4px -2px rgba(0,0,0,0.1);
    }
    .json-pre {
      max-height: 280px;
      overflow: auto;
      background: #f8f9fa;
      padding: 12px;
      border-radius: 4px;
      font-size: 0.85rem;
      white-space: pre-wrap;
    }
    .modal-edit-offset .modal-dialog {
      margin-top: 70px;
    }
    `
  ]
})
export class TangoCustomizeComponent implements OnInit {
  selectedMti = '';
  selectedApi = '';
  mtiOptions = ['0100', '0200', '0420', '0421', '0800'];
  apiOptions: string[] = [];
  filteredMtiApisData: MtiApiRecord[] = [];
  requestData: DataElement[] = [];
  responseData: DataElement[] = [];
  requestByteArray = '';
  responseByteArray = '';
  mtiApisData: MtiApiRecord[] = [];
  isMtiApiModalOpen = false;
  isAddMtiApiModalOpen = false;
  mtiApiForm: MtiApiForm = {
    apiName: '',
    requestMti: '',
    requestJson: '',
    responseMti: '',
    responseJson: ''
  };
  isSavingMtiApi = false;
  selectedMtiApi: MtiApiRecord | null = null;
  modalRequestJson = '';
  modalResponseJson = '';
  editingTransactionId: number | null = null;
  isEditMode = false;
  private readonly byteArrayCacheKey = 'tangoByteArrayCache';
  private byteArrayCache: Record<string, { request: string; response: string }> = {};
  readonly apiSuggestionsByMti: Record<string, string[]> = {
    '0100': [
      'Balance Enquiry',
      'PIN Change',
      'PIN Unlock',
      'Mini-Statement Print',
      'Account List (Credit Card Bill Payment #1)',
      'Account Summary (Credit Card Bill Payment #2)',
      'Card Verification (PIN Validation)'
    ],
    '0200': [
      'Cash Withdrawal',
      'Cash Deposit',
      'Account Payment (Credit Card Bill Payment #3)',
      'Cheque Deposit (currently out of scope)'
    ],
    '0420': [
      'Cash Withdrawal',
      'Cash Deposit',
      'PIN Change',
      'PIN Unlock',
      'Account Payment (Credit Card Bill Payment #3)',
      'Cheque Deposit (currently out of scope)'
    ],
    '0421': [
      'Cash Withdrawal',
      'Cash Deposit',
      'PIN Change',
      'PIN Unlock',
      'Account Payment (Credit Card Bill Payment #3)',
      'Cheque Deposit (currently out of scope)'
    ],
    '0800': [
      'Sign on/off',
      'Echo Test',
      'Key Exchange'
    ]
  };
  // Only two columns are shown; we keep just normalized pairs

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.loadMtiApis();
    this.loadByteArrayCache();
    this.checkForEditMode();
  }

  openAddMtiApiModal(): void {
    this.resetMtiApiForm();
    this.isAddMtiApiModalOpen = true;
  }

  closeAddMtiApiModal(): void {
    if (this.isSavingMtiApi) {
      return;
    }
    this.isAddMtiApiModalOpen = false;
  }

  applyApiSuggestion(suggestion: string): void {
    this.mtiApiForm.apiName = suggestion;
  }

  onMtiApiRequestMtiChange(): void {
    if (!this.mtiApiForm.requestMti) {
      this.mtiApiForm.responseMti = '';
      this.prefillMtiApiPayloads(true);
      return;
    }
    this.mtiApiForm.responseMti = this.getResponseMTI(this.mtiApiForm.requestMti);
    this.prefillMtiApiPayloads(true);
  }

  saveMtiApi(): void {
    if (!this.mtiApiForm.apiName || !this.mtiApiForm.requestMti) {
      Swal.fire({ icon: 'warning', title: 'Missing data', text: 'API name and Request MTI are required.', confirmButtonColor: '#3b82f6' });
      return;
    }

    this.isSavingMtiApi = true;
    const payload = {
      apiName: this.mtiApiForm.apiName.trim(),
      requestMti: this.mtiApiForm.requestMti,
      responseMti: this.mtiApiForm.responseMti || this.getResponseMTI(this.mtiApiForm.requestMti),
      requestJson: this.sanitizeJsonForSave(this.mtiApiForm.requestJson, '[]'),
      responseJson: this.sanitizeJsonForSave(this.mtiApiForm.responseJson, '[]')
    };

    this.apiService.saveMtiApiCatalog(payload).subscribe({
      next: () => {
        Swal.fire({ icon: 'success', title: 'Saved', text: 'API saved successfully', confirmButtonColor: '#3b82f6', timer: 1500 });
        this.isSavingMtiApi = false;
        this.isAddMtiApiModalOpen = false;
        this.resetMtiApiForm();
        this.loadMtiApis();
      },
      error: (error) => {
        console.error('Failed to save MTI API', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save MTI API. Try again.', confirmButtonColor: '#d33' });
        this.isSavingMtiApi = false;
      }
    });
  }

  private resetMtiApiForm(): void {
    this.mtiApiForm = {
      apiName: '',
      requestMti: this.selectedMti || '',
      requestJson: '',
      responseMti: this.selectedMti ? this.getResponseMTI(this.selectedMti) : '',
      responseJson: ''
    };
    this.prefillMtiApiPayloads(true);
  }

  private prefillMtiApiPayloads(force = false): void {
    const requestMti = this.mtiApiForm.requestMti;
    const responseMti = this.mtiApiForm.responseMti || (requestMti ? this.getResponseMTI(requestMti) : '');

    if (!requestMti) {
      if (force) {
        this.mtiApiForm.requestJson = '';
        this.mtiApiForm.responseJson = '';
      }
      return;
    }

    if (force || !this.mtiApiForm.requestJson) {
      if (this.selectedMti === requestMti && this.requestData.length > 0) {
        this.mtiApiForm.requestJson = this.buildJsonPayloadFromDataElements(this.requestData, requestMti);
      } else if (force) {
        this.mtiApiForm.requestJson = '[]';
      }
    }

    if (force || !this.mtiApiForm.responseJson) {
      if (this.selectedMti === requestMti && this.responseData.length > 0) {
        this.mtiApiForm.responseJson = this.buildJsonPayloadFromDataElements(this.responseData, responseMti);
      } else if (force) {
        this.mtiApiForm.responseJson = '[]';
      }
    }
  }

  private buildJsonPayloadFromDataElements(data: DataElement[], mti?: string): string {
    if (!data || data.length === 0) {
      return '[]';
    }

    const payload = data.map(item => ({
      mti: mti || this.selectedMti || '',
      dataElements: item.de,
      description: item.description || this.getDescription(item.de),
      fieldValue: item.value
    }));

    return JSON.stringify(payload, null, 2);
  }

  private sanitizeJsonForSave(raw: string, fallback: string): string {
    const trimmed = (raw || '').trim();
    if (!trimmed) {
      return fallback;
    }

    try {
      const parsed = JSON.parse(trimmed);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return trimmed;
    }
  }

  checkForEditMode(): void {
    const editData = sessionStorage.getItem('editTransaction');
    if (editData) {
      try {
        const transaction = JSON.parse(editData);
        this.isEditMode = true;
        this.editingTransactionId = transaction.id;
        this.selectedMti = transaction.mti;
        this.applyCachedByteArrays();

        // Parse and load request data - preserve all fields including description
        if (transaction.requestJson) {
          const requestParsed = JSON.parse(transaction.requestJson);
          this.requestData = this.normalizeToDataElementsWithDescription(requestParsed);
        }

        // Parse and load response data - preserve all fields including description
        if (transaction.responseJson) {
          const responseParsed = JSON.parse(transaction.responseJson);
          this.responseData = this.normalizeToDataElementsWithDescription(responseParsed);
        }

        // Clear session storage
        sessionStorage.removeItem('editTransaction');

        Swal.fire({
          icon: 'info',
          title: 'Edit Mode',
          text: 'You are editing an existing transaction. Click Save to update.',
          confirmButtonColor: '#3b82f6',
          timer: 3000
        });
      } catch (e) {
        console.error('Failed to parse edit data:', e);
        sessionStorage.removeItem('editTransaction');
      }
    }
  }

  onMtiChange(): void {
    // Reset API selection and data
    this.selectedApi = '';
    this.apiOptions = [];
    this.requestData = [];
    this.responseData = [];

    if (!this.selectedMti) {
      this.requestByteArray = '';
      this.responseByteArray = '';
      this.filteredMtiApisData = [];
      return;
    }

    // Filter APIs for selected MTI
    this.filteredMtiApisData = this.mtiApisData.filter(
      api => api.requestMti === this.selectedMti
    );

    // Populate API options
    this.apiOptions = this.filteredMtiApisData
      .map(api => api.apiName || '')
      .filter(name => name.trim() !== '');

    this.applyCachedByteArrays();

    // Don't load any data until API is selected
  }

  onApiChange(): void {
    if (!this.selectedApi || !this.selectedMti) {
      this.requestData = [];
      this.responseData = [];
      return;
    }

    // Find the selected API record from mti_api_catalog
    const selectedApiRecord = this.filteredMtiApisData.find(
      api => api.apiName === this.selectedApi
    );

    if (!selectedApiRecord) {
      console.warn('No API record found for:', this.selectedApi);
      this.requestData = [];
      this.responseData = [];
      return;
    }

    console.log('Selected API Record from mti_api_catalog:', selectedApiRecord);

    // Parse and display request JSON from mti_api_catalog
    try {
      const requestJson = selectedApiRecord.requestJson || '[]';
      const requestParsed = JSON.parse(requestJson);
      this.requestData = this.normalizeToDataElementsWithDescription(requestParsed);
      console.log('Request data loaded from mti_api_catalog:', this.requestData);
    } catch (e) {
      console.error('Failed to parse request JSON:', e);
      this.requestData = [];
    }

    // Parse and display response JSON from mti_api_catalog
    try {
      const responseJson = selectedApiRecord.responseJson || '[]';
      console.log('Response JSON from mti_api_catalog:', responseJson);
      const responseParsed = JSON.parse(responseJson);
      this.responseData = this.normalizeToDataElementsWithDescription(responseParsed);
      console.log('Response data loaded from mti_api_catalog:', this.responseData);
    } catch (e) {
      console.error('Failed to parse response JSON:', e);
      this.responseData = [];
    }
  }

  private normalizeToDataElements(source: any): DataElement[] {
    // Object map: { "3": "000000" }
    if (source && typeof source === 'object' && !Array.isArray(source)) {
      return Object.entries(source as Record<string, any>).map(([k, v]) => ({
        de: String(k),
        value: String(v ?? ''),
        description: this.getDescription(String(k))
      }));
    }

    const items: any[] = Array.isArray(source) ? source : [];
    if (items.length === 0) return [];

    const out: DataElement[] = [];
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const de = item.dataElements ?? item.de ?? null;
      const value = item.fieldValue ?? item.value ?? null;
      const description = item.description ?? this.getDescription(String(de));
      if (typeof de === 'string' || typeof de === 'number') {
        out.push({ de: String(de), value: String(value ?? ''), description });
      }
    }
    return out;
  }

  private normalizeToDataElementsWithDescription(source: any): DataElement[] {
    // This method preserves description field from JSON
    const items: any[] = Array.isArray(source) ? source : [];
    if (items.length === 0) return [];

    const out: DataElement[] = [];
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const de = item.dataElements ?? item.de ?? null;
      const value = item.fieldValue ?? item.value ?? null;
      const description = item.description ?? this.getDescription(String(de));
      if (typeof de === 'string' || typeof de === 'number') {
        out.push({
          de: String(de),
          value: String(value ?? ''),
          description: description
        });
      }
    }
    return out;
  }

  private getDescription(dataElement: string): string {
    // Map of data element descriptions (matching SharedConstants.FIELD_DESCRIPTIONS)
    const descriptions: { [key: string]: string } = {
      'DE1': 'Bitmap',
      'DE2': 'Primary Account Number (PAN)',
      'DE3': 'Processing Code',
      'DE4': 'Amount, Transaction',
      'DE7': 'Transmission Date & Time',
      'DE11': 'Systems Trace Audit Number (STAN)',
      'DE12': 'Time, Local Transaction',
      'DE13': 'Date, Local Transaction',
      'DE22': 'Point of Service Entry Mode',
      'DE25': 'Point of Service Condition Code',
      'DE32': 'Acquiring Institution Identification Code',
      'DE37': 'Retrieval Reference Number',
      'DE38': 'Authorization Identification Response',
      'DE39': 'Response Code',
      'DE41': 'Card Acceptor Terminal ID',
      'DE42': 'Card Acceptor ID Code',
      'DE43': 'Card Acceptor Name/Location',
      'DE49': 'Currency Code, Transaction',
      'DE52': 'PIN Data',
      'DE102': 'Account Identification 1',
      'DE103': 'Account Identification 2'
    };

    // Normalize DE format
    const normalizedDE = dataElement.startsWith('DE') ? dataElement : 'DE' + dataElement;
    return descriptions[normalizedDE] || 'Unknown Field';
  }

  private computeExtraKeys(items: any[], exclude: string[]): string[] {
    const set = new Set<string>();
    for (const it of items) {
      if (!it || typeof it !== 'object') continue;
      for (const k of Object.keys(it)) {
        if (!exclude.includes(k)) set.add(k);
      }
    }
    return Array.from(set);
  }

  displayCell(v: any): string {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v);
    try { return JSON.stringify(v); } catch { return String(v); }
  }

  private mapByteArray(bytes: any, key: string): string {
    if (bytes && typeof bytes === 'object' && key in bytes) {
      try {
        const v = bytes[key];
        if (typeof v === 'string') return v;
        if (Array.isArray(v)) return v.join(', ');
        return JSON.stringify(v);
      } catch { return String(bytes[key] ?? ''); }
    }
    return '';
  }

  async saveToIsoMessageResponse(): Promise<void> {
    if (!this.selectedMti) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Please select an MTI before saving', confirmButtonColor: '#3b82f6' });
      return;
    }

    const responseMti = this.getResponseMTI(this.selectedMti);
    if (!responseMti) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Invalid response MTI', confirmButtonColor: '#3b82f6' });
      return;
    }

    // Build map of DE -> value
    const requestBody: Record<string, string> = {};
    this.responseData.forEach(item => {
      if (item && item.de) {
        requestBody[item.de] = item.value ?? '';
      }
    });

    try {
      Swal.fire({ title: 'Saving to iso_message_response...', allowOutsideClick: false, didOpen: () => { Swal.showLoading(); } });
      await this.apiService.addResponseISO(requestBody, responseMti).toPromise();
      Swal.fire({ icon: 'success', title: 'Saved', text: 'Response saved to iso_message_response table successfully', confirmButtonColor: '#3b82f6' });

      // Refresh response data from backend
      try {
        const res = await this.apiService.getAllResponseByMti(responseMti).toPromise();
        const responseSource = Array.isArray(res) ? res as any[] : (res ? [res] : []);
        this.responseData = this.normalizeToDataElementsWithDescription(responseSource);
      } catch (e) {
        // ignore refresh failure
      }
    } catch (e) {
      console.error('Failed to save response configuration', e);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save response configuration', confirmButtonColor: '#3b82f6' });
    }
  }

  async updateMtiApiCatalog(): Promise<void> {
    if (!this.selectedMti || !this.selectedApi) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Please select both MTI and API before updating', confirmButtonColor: '#3b82f6' });
      return;
    }

    // Find the selected API record to get its ID
    const selectedApiRecord = this.filteredMtiApisData.find(
      api => api.apiName === this.selectedApi
    );

    if (!selectedApiRecord || !selectedApiRecord.id) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Could not find API record to update', confirmButtonColor: '#3b82f6' });
      return;
    }

    // Build updated response JSON from current responseData
    const responseJson = JSON.stringify(this.responseData.map(item => ({
      mti: this.getResponseMTI(this.selectedMti),
      dataElements: item.de,
      description: item.description || this.getDescription(item.de),
      fieldValue: item.value
    })));

    const payload = {
      responseJson: responseJson
    };

    try {
      Swal.fire({ title: 'Updating mti_api_catalog...', allowOutsideClick: false, didOpen: () => { Swal.showLoading(); } });
      await this.apiService.updateMtiApiCatalog(selectedApiRecord.id, payload).toPromise();

      // Reload MTI APIs to refresh the data
      await this.loadMtiApis();

      // Refresh the UI with new data
      if (this.selectedMti) {
        this.filteredMtiApisData = this.mtiApisData.filter(
          api => api.requestMti === this.selectedMti
        );

        if (this.selectedApi) {
          this.onApiChange();
        }
      }

      Swal.fire({ icon: 'success', title: 'Updated', text: 'API catalog updated successfully', confirmButtonColor: '#3b82f6' });
    } catch (e) {
      console.error('Failed to update MTI API catalog', e);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to update API catalog', confirmButtonColor: '#3b82f6' });
    }
  }

  async openAddDialog(type: 'request' | 'response'): Promise<void> {
    const { value: formValues } = await Swal.fire({
      title: `Add ${type === 'request' ? 'Request' : 'Response'} Row`,
      html: `
        <div class="text-start">
          <label class="form-label fw-bold">dataElements</label>
          <input id="de" class="swal2-input" placeholder="e.g., DE2, DE3, DE4">
          <label class="form-label fw-bold mt-2">fieldValue</label>
          <input id="value" class="swal2-input" placeholder="Enter value">
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Add',
      confirmButtonColor: '#3b82f6',
      preConfirm: () => {
        const de = (document.getElementById('de') as HTMLInputElement).value;
        const value = (document.getElementById('value') as HTMLInputElement).value;
        if (!de || !value) {
          Swal.showValidationMessage('Please enter both fields');
          return null;
        }
        return { de, value };
      }
    });

    if (formValues) {
      if (type === 'request') {
        const withDesc = { ...formValues, description: this.getDescription(formValues.de) };
        this.requestData.push(withDesc);
        this.responseData = [...this.requestData.map(r => ({ ...r }))];
      } else {
        const withDesc = { ...formValues, description: this.getDescription(formValues.de) };
        this.responseData.push(withDesc);
      }
    }
  }

  async editItem(type: 'request' | 'response', index: number): Promise<void> {
    const data = type === 'request' ? this.requestData : this.responseData;
    const item = data[index];

    const { value: formValues } = await Swal.fire({
      title: `Edit ${type === 'request' ? 'Request' : 'Response'} Row`,
      html: `
        <div class="text-start">
          <label class="form-label fw-bold">dataElements</label>
          <input id="de" class="swal2-input" placeholder="Data Element" value="${item.de}">
          <label class="form-label fw-bold mt-2">fieldValue</label>
          <input id="value" class="swal2-input" placeholder="Value" value="${item.value}">
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Update',
      confirmButtonColor: '#3b82f6',
      preConfirm: () => {
        const de = (document.getElementById('de') as HTMLInputElement).value;
        const value = (document.getElementById('value') as HTMLInputElement).value;
        if (!de || !value) {
          Swal.showValidationMessage('Please enter both fields');
          return null;
        }
        return { de, value };
      }
    });

    if (formValues) {
      const withDesc = { ...formValues, description: this.getDescription(formValues.de) };
      data[index] = withDesc;
      // Don't show popup here - changes will be saved when Update button is clicked
    }
  }

  async deleteItem(type: 'request' | 'response', index: number): Promise<void> {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this data element?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonColor: '#6c757d'
    });

    if (result.isConfirmed) {
      try {
        if (type === 'request') {
          this.requestData.splice(index, 1);
        } else {
          this.responseData.splice(index, 1);
        }

        if (this.isEditMode && this.editingTransactionId) {
          // Persist full transaction update after deletion when editing existing transaction
          const requestJson = JSON.stringify(this.requestData.map(item => ({
            mti: this.selectedMti,
            dataElements: item.de,
            description: item.description || this.getDescription(item.de),
            fieldValue: item.value
          })));

          const responseJson = JSON.stringify(this.responseData.map(item => ({
            mti: this.selectedMti,
            dataElements: item.de,
            description: item.description || this.getDescription(item.de),
            fieldValue: item.value
          })));

          const updateData = {
            mti: this.selectedMti,
            requestJson: requestJson,
            responseJson: responseJson,
            status: 'success'
          };

          await this.apiService.updateMtiHistory(this.editingTransactionId, updateData).toPromise();
          Swal.fire({ icon: 'success', title: 'Deleted', text: 'Data element removed and transaction updated', confirmButtonColor: '#3b82f6', timer: 1500 });
        } else {
          // Try to clear the response element value via addResponseISO (backend may treat as upsert/clear)
          if (type === 'response') {
            const body = {
              mti: this.selectedMti,
              dataElements: (this.responseData[index] && this.responseData[index].de) || '',
              description: (this.responseData[index] && this.responseData[index].description) || '',
              fieldValue: ''
            };
            try {
              await this.apiService.addResponseISO(body, this.selectedMti).toPromise();
              Swal.fire({ icon: 'success', title: 'Deleted', text: 'Response element cleared on backend', confirmButtonColor: '#3b82f6', timer: 1500 });
            } catch (e) {
              console.error('Failed to clear response element:', e);
              Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete element on backend', confirmButtonColor: '#3b82f6' });
            }
          } else {
            Swal.fire({ icon: 'info', title: 'Not Supported', text: 'Deleting request elements outside edit mode is not supported.', confirmButtonColor: '#3b82f6' });
          }
        }
      } catch (e) {
        console.error('Failed to persist deletion:', e);
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete element on backend', confirmButtonColor: '#3b82f6' });
      }
    }
  }

  async saveConfiguration(): Promise<void> {
    if (!this.selectedMti) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Please select an MTI',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    if (this.requestData.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Please add at least one request data element',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    try {
      Swal.fire({
        title: this.isEditMode ? 'Updating Transaction...' : 'Saving Configuration...',
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      if (this.isEditMode && this.editingTransactionId) {
        // Update existing transaction
        const requestJson = JSON.stringify(this.requestData.map(item => ({
          mti: this.selectedMti,
          dataElements: item.de,
          description: item.description || this.getDescription(item.de),
          fieldValue: item.value
        })));

        const responseJson = JSON.stringify(this.responseData.map(item => ({
          mti: this.selectedMti,
          dataElements: item.de,
          description: item.description || this.getDescription(item.de),
          fieldValue: item.value
        })));

        const updateData = {
          mti: this.selectedMti,
          requestJson: requestJson,
          responseJson: responseJson,
          status: 'success'
        };

        await this.apiService.updateMtiHistory(this.editingTransactionId, updateData).toPromise();

        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Transaction updated successfully',
          confirmButtonColor: '#3b82f6'
        });

        // Reset edit mode
        this.isEditMode = false;
        this.editingTransactionId = null;
      } else {
        // Create new configuration
        const requestBody: any = {};
        this.requestData.forEach(item => {
          requestBody[item.de] = item.value;
        });

        const responseBody: any = {};
        this.responseData.forEach(item => {
          responseBody[item.de] = item.value;
        });
        await Swal.fire({
          icon: 'info',
          title: 'Create Disabled',
          text: 'Creating new configurations from UI is disabled. Load an existing transaction to update.',
          confirmButtonColor: '#3b82f6'
        });
        return;
        // Persist first; these determine success


        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Configuration saved successfully',
          confirmButtonColor: '#3b82f6'
        });

        // Fetch byte arrays right after saving to display latest values
        try {
          const bytes = await this.apiService.getByteArrays(this.selectedMti).toPromise();
          this.requestByteArray = this.mapByteArray(bytes, 'Request Byte []');
          this.responseByteArray = this.mapByteArray(bytes, 'Response Byte []');
          this.cacheByteArrays();
        } catch { }
      }

    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: this.isEditMode ? 'Failed to update transaction.' : 'Failed to save configuration. Please check the backend connection.',
        confirmButtonColor: '#3b82f6'
      });
    }
  }

  async loadMtiApis(): Promise<void> {
    try {
      const data = await this.apiService.getMtiApis().toPromise();
      const dataArray = Array.isArray(data) ? data : [];
      // Sort by MTI in ascending order
      this.mtiApisData = dataArray.sort((a, b) => {
        const mtiA = (a.requestMti || '').toString();
        const mtiB = (b.requestMti || '').toString();
        if (mtiA === mtiB) {
          return (a.apiName || '').localeCompare(b.apiName || '');
        }
        return mtiA.localeCompare(mtiB);
      });
    } catch (error) {
      console.error('Failed to load MTI APIs:', error);
      this.mtiApisData = [];
    }
  }

  viewJson(jsonString: string, type: string): void {
    let jsonContent = jsonString || 'No data available';

    // Parse and filter out 'id' field, show all other fields
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        // Remove 'id' from each object in array
        const filtered = parsed.map(item => {
          if (item && typeof item === 'object') {
            const { id, ...rest } = item;
            return rest;
          }
          return item;
        });
        jsonContent = JSON.stringify(filtered, null, 2);
      } else if (parsed && typeof parsed === 'object') {
        // Remove 'id' from single object
        const { id, ...rest } = parsed;
        jsonContent = JSON.stringify(rest, null, 2);
      } else {
        // Primitive value, show as is
        jsonContent = JSON.stringify(parsed, null, 2);
      }
    } catch (e) {
      // If parsing fails, show original content as is
      console.error('JSON parse error:', e);
    }

    Swal.fire({
      title: `${type} JSON`,
      html: `<pre style="text-align: left; max-height: 400px; overflow-y: auto; background-color: #f8f9fa; padding: 15px; border-radius: 4px; font-size: 13px;">${this.escapeHtml(jsonContent)}</pre>`,
      width: '800px',
      confirmButtonColor: '#3b82f6',
      confirmButtonText: 'Close'
    });
  }

  viewDetailTable(jsonString: string, type: string): void {
    try {
      const parsed = JSON.parse(jsonString || '[]');
      const dataArray = Array.isArray(parsed) ? parsed : [];

      if (dataArray.length === 0) {
        Swal.fire({
          title: `${type} Details`,
          html: '<p class="text-muted">No data available</p>',
          confirmButtonColor: '#3b82f6',
          confirmButtonText: 'Close'
        });
        return;
      }

      // Build HTML table
      let tableHtml = `
        <div style="max-height: 400px; overflow-y: auto;">
          <table class="table table-bordered table-sm" style="font-size: 12px;">
            <thead>
              <tr>
                <th>Data Elements</th>
                <th>Description</th>
                <th>Field Value</th>
              </tr>
            </thead>
            <tbody>
      `;

      dataArray.forEach((item: any) => {
        const de = item.dataElements || item.de || 'N/A';
        const description = item.description || 'N/A';
        const fieldValue = item.fieldValue || item.value || 'N/A';

        tableHtml += `
          <tr>
            <td>${this.escapeHtml(String(de))}</td>
            <td>${this.escapeHtml(String(description))}</td>
            <td>${this.escapeHtml(String(fieldValue))}</td>
          </tr>
        `;
      });

      tableHtml += `
            </tbody>
          </table>
        </div>
      `;

      Swal.fire({
        title: `${type} Details`,
        html: tableHtml,
        width: '900px',
        confirmButtonColor: '#3b82f6',
        confirmButtonText: 'Close'
      });
    } catch (e) {
      console.error('Failed to parse JSON for table view:', e);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to parse data for table view',
        confirmButtonColor: '#3b82f6'
      });
    }
  }

  openMtiApiModal(item: MtiApiRecord): void {
    this.selectedMtiApi = item;
    this.modalRequestJson = this.escapeHtml(this.formatJsonForModal(item?.requestJson || 'No request payload'));
    this.modalResponseJson = this.escapeHtml(this.formatJsonForModal(item?.responseJson || 'No response payload'));
    this.isMtiApiModalOpen = true;
  }

  closeMtiApiModal(): void {
    this.isMtiApiModalOpen = false;
    this.selectedMtiApi = null;
    this.modalRequestJson = '';
    this.modalResponseJson = '';
  }

  viewHistoryResponse(item: MtiApiRecord): void {
    const responseMti = item?.responseMti || this.getResponseMTI(item?.requestMti || '');
    if (!responseMti) {
      this.viewJson(item?.responseJson || '[]', 'Response');
      return;
    }
    this.apiService.getAllResponseByMti(responseMti).subscribe({
      next: (res) => {
        const content = JSON.stringify(res ?? [], null, 2);
        this.viewJson(content, 'Response');
      },
      error: () => {
        this.viewJson(item?.responseJson || '[]', 'Response');
      }
    });
  }

  private escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  private formatJsonForModal(jsonString: string): string {
    if (!jsonString) {
      return 'No data available';
    }
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return jsonString;
    }
  }

  getResponseMTI(requestMTI: string): string {
    if (!requestMTI || requestMTI.length !== 4) return requestMTI || 'N/A';
    const chars = requestMTI.split('');
    const thirdDigit = Number(chars[2]);
    if (!Number.isNaN(thirdDigit)) {
      chars[2] = String(thirdDigit + 1);
    }
    chars[3] = '0';
    return chars.join('');
  }

  private loadByteArrayCache(): void {
    try {
      const cacheRaw = sessionStorage.getItem(this.byteArrayCacheKey);
      if (cacheRaw) {
        this.byteArrayCache = JSON.parse(cacheRaw);
      }
    } catch (error) {
      console.warn('Failed to load byte array cache:', error);
      this.byteArrayCache = {};
    }
  }

  private cacheByteArrays(): void {
    if (!this.selectedMti) return;
    this.byteArrayCache[this.selectedMti] = {
      request: this.requestByteArray || '',
      response: this.responseByteArray || ''
    };
    sessionStorage.setItem(this.byteArrayCacheKey, JSON.stringify(this.byteArrayCache));
  }

  private applyCachedByteArrays(): void {
    if (!this.selectedMti) return;
    const cached = this.byteArrayCache[this.selectedMti];
    if (cached) {
      this.requestByteArray = cached.request || '';
      this.responseByteArray = cached.response || '';
    } else {
      this.requestByteArray = '';
      this.responseByteArray = '';
    }
  }
}

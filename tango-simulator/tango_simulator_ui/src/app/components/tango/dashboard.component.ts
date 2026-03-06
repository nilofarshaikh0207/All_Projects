import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { DashboardStateService, DashboardRow } from '../../services/dashboard-state.service';
import { environment } from '../../../environments/environment';
import Swal from 'sweetalert2';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-tango-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid p-4">
      <h2 class="mb-4 page-title">Tango Simulator Dashboard</h2>


      <div class="row mb-4">
        <div class="col-md-3 mb-3">
          <div class="info-card">
            <div class="info-label">Tango Port</div>
            <div class="info-value">{{ configs['Tango Port'] || 'N/A' }}</div>
          </div>
        </div>
        <div class="col-md-3 mb-3">
          <div class="info-card">
            <div class="info-label">L3 IP Address</div>
            <div class="info-value">{{ configs['Ip'] || 'N/A' }}</div>
          </div>
        </div>
        <div class="col-md-6 mb-3">
          <div class="info-card info-card-timeout">
            <div class="info-label">RTimeout (seconds)</div>
            <div class="info-value-input d-flex align-items-center gap-2">
              <input
                type="number"
                class="form-control form-control-sm timeout-input"
                [(ngModel)]="timeoutShared"
                min="0"
                step="1"
              />
              <button
                type="button"
                class="btn btn-primary btn-sm timeout-btn"
                (click)="onTimeoutSet(false)"
                [disabled]="isTimeoutSaving"
              >
                {{ isTimeoutSaving ? 'Saving…' : 'Set One Delay' }}
              </button>
              <button
                type="button"
                class="btn btn-success btn-sm timeout-btn"
                (click)="onTimeoutSet(true)"
                [disabled]="isTimeoutAllSaving"
              >
                {{ isTimeoutAllSaving ? 'Saving…' : 'Set All Delays' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-md-6">
          <div class="card">
            <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
              <span><i class="bi bi-code-slash me-2"></i>Request Byte Array</span>
            </div>
            <div class="card-body">
              <textarea
                class="form-control font-monospace"
                rows="4"
                [value]="requestByteArray"
                readonly
                placeholder="Byte array will appear here..."
              ></textarea>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card">
            <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
              <span><i class="bi bi-code-slash me-2"></i>Response Byte Array</span>
              <button class="btn btn-clear btn-sm" (click)="onClear()">
                <i class="bi bi-x-circle me-1"></i>Clear
              </button>
            </div>
            <div class="card-body">
              <textarea
                class="form-control font-monospace"
                rows="4"
                [value]="responseByteArray"
                readonly
                placeholder="Byte array will appear here..."
              ></textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <div class="card">
            <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
              <span><i class="bi bi-arrow-down-circle me-2"></i>Request</span>
              <span class="badge bg-primary" *ngIf="requestMti">MTI: {{ requestMti }}</span>
            </div>
            <div class="card-body">
              <div class="table-responsive" style="max-height: 300px; overflow: auto;">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>DE</th>
                      <th>Description</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let r of requestRows">
                      <td>{{ r.de }}</td>
                      <td>{{ r.description }}</td>
                      <td>{{ r.value }}</td>
                    </tr>
                    <tr *ngIf="requestRows.length === 0">
                      <td colspan="2" class="text-center text-muted py-4">
                        <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                        No data
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-6 mb-3">
          <div class="card">
            <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
              <span><i class="bi bi-arrow-up-circle me-2"></i>Response</span>
              <span class="badge bg-success" *ngIf="responseMti">MTI: {{ responseMti }}</span>
            </div>
            <div class="card-body">
              <div class="table-responsive" style="max-height: 300px; overflow: auto;">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>DE</th>
                      <th>Description</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let r of responseRows">
                      <td>{{ r.de }}</td>
                      <td>{{ r.description }}</td>
                      <td>{{ r.value }}</td>
                    </tr>
                    <tr *ngIf="isResponseWaiting && responseRows.length === 0">
                      <td colspan="3" class="text-center text-info py-4">
                        <div class="spinner-border spinner-border-sm me-2" role="status">
                          <span class="visually-hidden">Loading...</span>
                        </div>
                        <span>Waiting for response timeout...</span>
                      </td>
                    </tr>
                    <tr *ngIf="!isResponseWaiting && responseRows.length === 0">
                      <td colspan="3" class="text-center text-muted py-4">
                        <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                        No data
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TangoDashboardComponent implements OnInit, OnDestroy {
  configs: any = {};
  requestRows: { de: string; description: string; value: string }[] = [];
  responseRows: { de: string; description: string; value: string }[] = [];
  requestMti: string = '';
  responseMti: string = '';
  requestByteArray: string = '';
  responseByteArray: string = '';
  pendingResponseByteArray: string = '';
  timeout: number = 0;
  timeoutAll: number = 0;
  timeoutShared: number = 0; // Shared input for both buttons
  isLastSetAll: boolean = false;
  isTimeoutSaving: boolean = false;
  isTimeoutAllSaving: boolean = false;
  isResponseWaiting: boolean = false;
  private pollHandle: any;
  private lastDisplayedAt: Date | null = null;
  private responseTimeoutHandle: any = null;
  private pendingResponseData: any = null;
  private pendingRejected: boolean = false;
  private pendingRejectionReason: string = '';

  constructor(private apiService: ApiService, private state: DashboardStateService) { }

  ngOnInit(): void {
    this.loadConfigs();
    this.syncBackendTimeout();
    // Load timeout from localStorage
    const savedTimeout = localStorage.getItem('dashboard_timeout');
    if (savedTimeout !== null) {
      this.timeout = parseInt(savedTimeout, 10) || 0;
      if (!this.isLastSetAll) this.timeoutShared = this.timeout;
    }
    const savedTimeoutAll = localStorage.getItem('dashboard_timeout_all');
    if (savedTimeoutAll !== null) {
      this.timeoutAll = parseInt(savedTimeoutAll, 10) || 0;
      if (this.isLastSetAll) this.timeoutShared = this.timeoutAll;
    }
    // hydrate from state so navigation doesn't wipe display
    this.requestRows = this.state.requestRows;
    this.responseRows = this.state.responseRows;
    this.requestMti = this.state.requestMti || '';
    this.responseMti = this.state.responseMti || '';
    this.requestByteArray = this.state.requestByteArray || '';
    this.responseByteArray = this.state.responseByteArray || '';
    this.lastDisplayedAt = this.state.lastCreatedAt ? new Date(this.state.lastCreatedAt) : null;
    // If we have no persisted data (fresh load/refresh), set cutoff to now so old histories won't show
    if ((!this.requestRows || this.requestRows.length === 0) && (!this.responseRows || this.responseRows.length === 0) && !this.lastDisplayedAt) {
      const now = new Date();
      this.lastDisplayedAt = now;
      this.state.lastCreatedAt = now.toISOString();
    }
    if (!this.requestByteArray && !this.responseByteArray && this.requestMti) {
      this.loadByteArrays(this.requestMti);
    }
    this.startPollingLatest();
  }

  onTimeoutSet(check: boolean): void {
    const secs = Math.max(0, Number(this.timeoutShared) || 0);

    if (check) {
      this.timeoutAll = secs;
      this.timeout = 0;
      localStorage.setItem('dashboard_timeout_all', String(secs));
      localStorage.setItem('dashboard_timeout', '0');
      this.isTimeoutAllSaving = true;
    } else {
      this.timeout = secs;
      this.timeoutAll = 0;
      localStorage.setItem('dashboard_timeout', String(secs));
      localStorage.setItem('dashboard_timeout_all', '0');
      this.isTimeoutSaving = true;
    }

    this.apiService.setBackendTimeout(secs, check).subscribe({
      next: () => {
        this.isLastSetAll = check;
        if (check) this.isTimeoutAllSaving = false;
        else this.isTimeoutSaving = false;

        Swal.fire({
          icon: 'success',
          title: 'Timer updated',
          text: `Response delay set to ${secs} second${secs === 1 ? '' : 's'}.`,
          confirmButtonColor: '#3b82f6',
          timer: 900,
          showConfirmButton: false
        });
      },
      error: () => {
        if (check) this.isTimeoutAllSaving = false;
        else this.isTimeoutSaving = false;
      }
    });
  }

  loadConfigs(): void {
    this.apiService.getConfigs().subscribe({
      next: (data) => {
        this.configs = data;
      },
      error: (error) => {
        Swal.fire({
          icon: 'error',
          title: 'Connection Error',
          text: `Failed to load configurations. Please ensure backend is reachable at ${environment.isoTangoBaseUrl}.`,
          confirmButtonColor: '#3b82f6'
        });
      }
    });
  }

  ngOnDestroy(): void {
    if (this.pollHandle) {
      clearInterval(this.pollHandle);
    }
    if (this.responseTimeoutHandle) {
      clearTimeout(this.responseTimeoutHandle);
    }
  }

  private startPollingLatest(): void {
    const fetchLatest = () => {
      this.apiService.getLatestMtiHistory(1).subscribe({
        next: (list) => {
          if (!Array.isArray(list) || list.length === 0) {
            // keep current state if nothing new
            return;
          }
          const latest = list[0];
          if (!latest || !latest.createdAt) {
            return;
          }

          // Check if this is a newer transaction than what we've displayed
          let isNewerTransaction = false;
          try {
            const createdAt = new Date(latest.createdAt);
            if (!this.lastDisplayedAt || createdAt > this.lastDisplayedAt) {
              isNewerTransaction = true;
              this.lastDisplayedAt = createdAt;
              this.state.lastCreatedAt = createdAt.toISOString();
            }
          } catch {
            // If date parsing fails, treat as new transaction
            isNewerTransaction = true;
          }

          // Only process if it's a newer transaction
          if (!isNewerTransaction) {
            return;
          }

          try {
            const reqArr = JSON.parse(latest.requestJson || '[]');
            const resArr = JSON.parse(latest.responseJson || '[]');

            // This is a new transaction - show request immediately, delay response based on timeout
            const newRequestRows = this.normalizeToRows(Array.isArray(reqArr) ? reqArr : []);
            // Detect rejection due to PAN not starting with '4' (or via status/RC)
            let rejected = false;
            let rejectionReason = '';
            try {
              const pan = (() => {
                const found = (Array.isArray(reqArr) ? reqArr : []).find((it: any) => {
                  const de = it?.dataElements ?? it?.de;
                  return de === '2' || de === 'DE2';
                });
                return String(found?.fieldValue ?? found?.value ?? '');
              })();
              const responseCode = (() => {
                const found = (Array.isArray(resArr) ? resArr : []).find((it: any) => {
                  const de = it?.dataElements ?? it?.de;
                  return de === '39' || de === 'DE39';
                });
                return String(found?.fieldValue ?? found?.value ?? '');
              })();
              const status = String(latest.status || '').toLowerCase();

              // if (!!pan && !pan.startsWith('4')) {
              //   rejected = true;
              //   rejectionReason = 'Rejected because PAN does not start from 4.';
              // } else if (status === 'reject') {
              //   rejected = true;
              //   rejectionReason = 'Transaction status is Rejected.';
              // } else if (!!responseCode && responseCode !== '000') {
              //   rejected = true;
              //   rejectionReason = `Rejected with Response Code: ${responseCode}`;
              // }

              this.pendingRejected = rejected;
              this.pendingRejectionReason = rejectionReason;
            } catch {
              this.pendingRejected = false;
              this.pendingRejectionReason = '';
            }

            // Always show request immediately when new transaction arrives
            this.requestRows = newRequestRows;

            // Extract and calculate MTI values
            if (latest.mti) {
              this.requestMti = latest.mti;
              this.responseMti = this.getResponseMTI(latest.mti);
              this.state.requestMti = this.requestMti;
              this.state.responseMti = this.responseMti;
            }
            this.requestByteArray = '';
            this.responseByteArray = '';
            this.pendingResponseByteArray = '';
            this.state.requestByteArray = '';
            this.state.responseByteArray = '';

            // Clear any existing timeout to avoid race conditions
            if (this.responseTimeoutHandle) {
              clearTimeout(this.responseTimeoutHandle);
              this.responseTimeoutHandle = null;
            }

            // Store response data for delayed display
            this.pendingResponseData = resArr;

            // Get timeout value from dashboard field based on last set mode
            const timeoutSeconds = this.isLastSetAll ? (this.timeoutAll || 0) : (this.timeout || 0);

            if (timeoutSeconds > 0) {
              // Clear existing response rows and show loading state
              this.responseRows = [];
              this.state.responseRows = [];
              this.isResponseWaiting = true;
              this.loadByteArrays(this.requestMti, true);

              // Delay showing response by timeout seconds
              this.responseTimeoutHandle = setTimeout(() => {
                if (this.pendingResponseData) {
                  this.responseRows = this.normalizeToRows(Array.isArray(this.pendingResponseData) ? this.pendingResponseData : []);
                  this.state.responseRows = this.responseRows as DashboardRow[];
                }
                this.responseByteArray = this.pendingResponseByteArray;
                this.state.responseByteArray = this.responseByteArray;
                this.pendingResponseByteArray = '';
                this.isResponseWaiting = false;
                this.pendingResponseData = null;
                this.responseTimeoutHandle = null;
                if (this.pendingRejected) {
                  Swal.fire({
                    icon: 'error',
                    title: 'Status: Rejected',
                    text: this.pendingRejectionReason,
                    confirmButtonColor: '#3b82f6',
                    timer: 4000
                  });
                  this.pendingRejected = false;
                }
              }, timeoutSeconds * 1000);
            } else {
              // Show response immediately if timeout is 0
              this.isResponseWaiting = false;
              this.responseRows = this.normalizeToRows(Array.isArray(resArr) ? resArr : []);
              this.state.responseRows = this.responseRows as DashboardRow[];
              this.pendingResponseData = null;
              this.loadByteArrays(this.requestMti, false);
              if (rejected) {
                Swal.fire({
                  icon: 'error',
                  title: 'Status: Rejected',
                  text: rejectionReason,
                  confirmButtonColor: '#3b82f6',
                  timer: 4000
                });
              }
            }

            // persist request in memory so it survives navigation within app
            this.state.requestRows = this.requestRows as DashboardRow[];
          } catch {
            // do not clear existing display if parsing fails
          }
        },
        error: () => {
          // keep previous data, no popup during polling
        }
      });
    };
    fetchLatest();
    this.pollHandle = setInterval(fetchLatest, 2000);
  }

  private normalizeToRows(source: any[]): { de: string; description: string; value: string }[] {
    const out: { de: string; description: string; value: string }[] = [];
    for (const item of source) {
      if (!item || typeof item !== 'object') continue;
      // Preferred keys for dashboard view
      const de = item.dataElements ?? item.de ?? null;
      const description = item.description ?? '';
      const value = item.fieldValue ?? item.value ?? null;
      if (typeof de === 'string' || typeof de === 'number') {
        out.push({ de: String(de), description: String(description ?? ''), value: String(value ?? '') });
        continue;
      }
      // Object map fallback if a single kv pair
      const kv = Object.entries(item);
      if (kv.length === 1) {
        const [k, v] = kv[0];
        out.push({ de: String(k), description: '', value: String(v ?? '') });
      }
    }
    return out;
  }

  onClear(): void {
    // Clear any pending timeout
    if (this.responseTimeoutHandle) {
      clearTimeout(this.responseTimeoutHandle);
      this.responseTimeoutHandle = null;
    }
    this.requestRows = [];
    this.responseRows = [];
    this.requestMti = '';
    this.responseMti = '';
    this.requestByteArray = '';
    this.responseByteArray = '';
    this.pendingResponseByteArray = '';
    this.isResponseWaiting = false;
    this.pendingResponseData = null;
    // set cutoff to now so previous histories don't reappear
    const now = new Date();
    this.lastDisplayedAt = now;
    this.state.clear();
    this.state.requestByteArray = '';
    this.state.responseByteArray = '';
    this.state.lastCreatedAt = now.toISOString();
  }

  private getResponseMTI(requestMTI: string): string {
    if (!requestMTI || requestMTI.length !== 4) return '';
    const mtiChars = requestMTI.split('');
    const thirdChar = parseInt(mtiChars[2]);
    mtiChars[2] = String(thirdChar + 1);
    return mtiChars.join('');
  }

  private syncBackendTimeout(): void {
    this.apiService.getBackendTimeout().subscribe({
      next: (res) => {
        const backendSecs = (res && typeof res.seconds === 'number') ? res.seconds : 0;
        const isCheck = (res && typeof res.check === 'boolean') ? res.check : false;
        this.isLastSetAll = isCheck;

        if (isCheck) {
          this.timeoutAll = backendSecs;
          this.timeout = 0;
          this.timeoutShared = backendSecs;
          localStorage.setItem('dashboard_timeout_all', String(this.timeoutAll));
          localStorage.setItem('dashboard_timeout', '0');
        } else {
          this.timeout = backendSecs;
          this.timeoutAll = 0;
          this.timeoutShared = backendSecs;
          localStorage.setItem('dashboard_timeout', String(this.timeout));
          localStorage.setItem('dashboard_timeout_all', '0');
        }
      },
      error: () => {
        // fall back to localStorage
      }
    });
  }
  private loadByteArrays(mti?: string, delayResponse: boolean = false): void {
    if (!mti) {
      return;
    }
    if (!delayResponse) {
      this.responseByteArray = '';
      this.state.responseByteArray = '';
      this.pendingResponseByteArray = '';
    }
    this.apiService.getByteArrays(mti).subscribe({
      next: (bytes) => {
        if (mti !== this.requestMti) {
          return;
        }
        this.requestByteArray = this.mapByteArray(bytes, 'Request Byte []');
        this.state.requestByteArray = this.requestByteArray;
        const responseHex = this.mapByteArray(bytes, 'Response Byte []');
        if (delayResponse) {
          if (this.isResponseWaiting) {
            this.pendingResponseByteArray = responseHex;
            this.responseByteArray = '';
            this.state.responseByteArray = '';
          } else {
            this.responseByteArray = responseHex;
            this.state.responseByteArray = this.responseByteArray;
            this.pendingResponseByteArray = '';
          }
        } else {
          this.responseByteArray = responseHex;
          this.state.responseByteArray = this.responseByteArray;
          this.pendingResponseByteArray = '';
        }
      },
      error: () => {
        // keep empty on error
      }
    });
  }

  private mapByteArray(bytes: any, key: string): string {
    if (bytes && typeof bytes === 'object' && key in bytes) {
      try {
        const value = bytes[key];
        if (typeof value === 'string') {
          return value;
        }
        if (Array.isArray(value)) {
          return value.join(', ');
        }
        return JSON.stringify(value);
      } catch {
        return String(bytes[key] ?? '');
      }
    }
    return '';
  }
}

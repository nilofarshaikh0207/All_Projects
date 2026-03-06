import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-tango-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid p-4">
      <h2 class="mb-4 page-title">Transaction History</h2>

      <!-- Filters -->
      <div class="card mb-4">
        <div class="card-header card-header-custom">
          <i class="bi bi-funnel me-2"></i>Filters
        </div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-3">
              <label class="form-label fw-bold">MTI</label>
              <select class="form-select" [(ngModel)]="filterMti" (change)="applyFilters()">
                <option value="">All MTIs</option>
                <option value="0100">0100</option>
                <option value="0200">0200</option>
                <option value="0420">0420</option>
                <option value="0421">0421</option>
                <option value="0800">0800</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label fw-bold">Status</label>
              <select class="form-select" [(ngModel)]="filterStatus" (change)="applyFilters()">
                <option value="">All Status</option>
                <option value="success">Success</option>
                <option value="reject">Reject</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label fw-bold">Start Date & Time</label>
              <input type="datetime-local" class="form-control" [(ngModel)]="filterStartDate" (change)="applyFilters()">
            </div>
            <div class="col-md-3">
              <label class="form-label fw-bold">End Date & Time</label>
              <input type="datetime-local" class="form-control" [(ngModel)]="filterEndDate" (change)="applyFilters()">
            </div>
          </div>
          <div class="row mt-3">
            <div class="col-12">
              <button class="btn btn-secondary btn-sm" (click)="clearFilters()">
                <i class="bi bi-x-circle me-1"></i>Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- History Table -->
      <div class="card">
        <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
          <span><i class="bi bi-clock-history me-2"></i>All Transactions</span>
          <span class="badge bg-primary">Total: {{ filteredHistory.length }}</span>
        </div>
        <div class="card-body">
          <div class="table-responsive" style="max-height: 450px; overflow: auto;">
            <table class="table table-hover table-striped">
              <thead class="sticky-top bg-light">
                <tr>
                  <th>Date & Time</th>
                  <th>Request MTI</th>
                  <th>Request</th>
                  <th>Response MTI</th>
                  <th>Response</th>
                  <th>Status</th>
                  <th>DE-39</th>
                  <th style="width: 180px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of filteredHistory">
                  <td>{{ formatDateTime(item.createdAt) }}</td>
                  <td><span class="badge bg-info">{{ item.mti || 'N/A' }}</span></td>
                  <td>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="showJson(item.requestJson, 'Request')">
                      <i class="bi bi-file-code me-1"></i>JSON
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" (click)="showDetails(item.requestJson, 'Request')">
                      <i class="bi bi-table me-1"></i>Details
                    </button>
                  </td>
                  <td><span class="badge bg-success">{{ getResponseMTI(item.mti) || 'N/A' }}</span></td>
                  <td>
                    <button class="btn btn-sm btn-outline-success me-1" (click)="showJson(item.responseJson, 'Response')">
                      <i class="bi bi-file-code me-1"></i>JSON
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" (click)="showDetails(item.responseJson, 'Response')">
                      <i class="bi bi-table me-1"></i>Details
                    </button>
                  </td>
                  <td class="align-middle">
                    <ng-container [ngSwitch]="item.status?.toLowerCase()">
                      <span *ngSwitchCase="'success'" class="badge bg-success">
                        <i class="bi bi-check-circle me-1"></i>Success
                      </span>
                      <span *ngSwitchCase="'reject'" class="badge bg-danger">
                        <i class="bi bi-x-circle me-1"></i>Reject
                      </span>
                      <span *ngSwitchDefault class="badge bg-secondary">
                        {{ item.status || 'N/A' }}
                      </span>
                    </ng-container>
                  </td>
                  <td class="align-middle">{{ extractDE39(item.responseJson) || 'N/A' }}</td>
                  <td class="align-middle">
                    <button class="btn btn-sm btn-danger" (click)="deleteTransaction(item.id)">
                      <i class="bi bi-trash me-1"></i>Delete
                    </button>
                  </td>
                </tr>
                <tr *ngIf="filteredHistory.length === 0">
                  <td colspan="8" class="text-center text-muted py-4">
                    <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                    No transaction history available
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sticky-top {
      position: sticky;
      top: 0;
      z-index: 10;
    }
  `]
})
export class TangoHistoryComponent implements OnInit {
  allHistory: any[] = [];
  filteredHistory: any[] = [];
  filterMti: string = '';
  filterStatus: string = '';
  filterStartDate: string = '';
  filterEndDate: string = '';

  constructor(private apiService: ApiService, private router: Router) { }

  ngOnInit(): void {
    this.loadAllHistory();
  }

  loadAllHistory(): void {
    // Fetch all history using the latest endpoint with a high limit
    this.apiService.getLatestMtiHistory(1000).subscribe({
      next: (data) => {
        this.allHistory = Array.isArray(data) ? data : [];
        this.filteredHistory = [...this.allHistory];
      },
      error: (error) => {
        console.error('Failed to load history:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load transaction history',
          confirmButtonColor: '#3b82f6'
        });
      }
    });
  }

  applyFilters(): void {
    this.filteredHistory = this.allHistory.filter(item => {
      let matches = true;

      // Filter by MTI
      if (this.filterMti && item.mti !== this.filterMti) {
        matches = false;
      }

      // Filter by Status
      if (this.filterStatus && item.status?.toLowerCase() !== this.filterStatus.toLowerCase()) {
        matches = false;
      }

      // Filter by Date Range
      if (this.filterStartDate || this.filterEndDate) {
        const itemDate = new Date(item.createdAt);
        if (this.filterStartDate) {
          const startDate = new Date(this.filterStartDate);
          if (itemDate < startDate) matches = false;
        }
        if (this.filterEndDate) {
          const endDate = new Date(this.filterEndDate);
          if (itemDate > endDate) matches = false;
        }
      }

      return matches;
    });
  }

  clearFilters(): void {
    this.filterMti = '';
    this.filterStatus = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.filteredHistory = [...this.allHistory];
  }

  formatDateTime(dateTime: string): string {
    if (!dateTime) return 'N/A';
    const date = new Date(dateTime);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  showJson(jsonString: string, type: string): void {
    let jsonContent = jsonString || 'No data available';

    // Parse and filter out 'id' field
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        const filtered = parsed.map(item => {
          if (item && typeof item === 'object') {
            const { id, ...rest } = item;
            return rest;
          }
          return item;
        });
        jsonContent = JSON.stringify(filtered, null, 2);
      } else if (parsed && typeof parsed === 'object') {
        const { id, ...rest } = parsed;
        jsonContent = JSON.stringify(rest, null, 2);
      }
    } catch (e) {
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

  showDetails(jsonString: string, type: string): void {
    try {
      const parsed = JSON.parse(jsonString);
      const dataArray = Array.isArray(parsed) ? parsed : [parsed];

      const firstWithMti = dataArray.find(item => item && typeof item === 'object' && item.mti);
      const originalMti = firstWithMti?.mti || '';
      const displayMti = this.getDisplayMti(type, originalMti);

      // Build HTML table
      let tableHtml = `
        <div class="mb-2">
          <span class="badge bg-primary fs-6">MTI: ${displayMti || 'N/A'}</span>
        </div>
        <div style="max-height: 400px; overflow-y: auto;">
          <table class="table table-bordered table-sm">
            <thead>
              <tr>
                <th>Data Elements</th>
                <th>Description</th>
                <th>Field Value</th>
              </tr>
            </thead>
            <tbody>
      `;

      dataArray.forEach(item => {
        if (item && typeof item === 'object') {
          tableHtml += `
            <tr>
              <td>${item.dataElements || 'N/A'}</td>
              <td>${item.description || 'N/A'}</td>
              <td>${item.fieldValue || 'N/A'}</td>
            </tr>
          `;
        }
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
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to parse data',
        confirmButtonColor: '#3b82f6'
      });
    }
  }

  private getDisplayMti(type: string, requestMti: string): string {
    if (!requestMti) return 'N/A';
    if (type.toLowerCase() === 'response') {
      return requestMti;
    }
    return requestMti;
  }

  getResponseMTI(requestMTI: string): string {
    if (!requestMTI || requestMTI.length !== 4) return requestMTI || '';
    const chars = requestMTI.split('');
    const thirdDigit = Number(chars[2]);
    if (!Number.isNaN(thirdDigit)) {
      chars[2] = String(thirdDigit + 1);
    }
    chars[3] = '0';
    return chars.join('');
  }

  extractDE39(jsonString: string): string {
    try {
      if (!jsonString) return '';
      const parsed = JSON.parse(jsonString);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const key = String(item.dataElements ?? item.de ?? item.DE ?? '');
        if (key === '39' || key === 'DE39') {
          const v = item.fieldValue ?? item.value ?? '';
          return v != null ? String(v) : '';
        }
        if (Object.prototype.hasOwnProperty.call(item, '39')) {
          const v = (item as any)['39'];
          return v != null ? String(v) : '';
        }
      }
    } catch { }
    return '';
  }

  updateTransaction(item: any): void {
    // Navigate to customize page with the transaction data
    // Store data in session storage to pass to customize page
    sessionStorage.setItem('editTransaction', JSON.stringify(item));
    this.router.navigate(['/tango/customize']);
  }

  async deleteTransaction(id: number): Promise<void> {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this transaction?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonColor: '#6c757d'
    });

    if (result.isConfirmed) {
      this.apiService.deleteMtiHistory(id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Transaction has been deleted.',
            confirmButtonColor: '#3b82f6',
            timer: 2000
          });
          this.loadAllHistory(); // Reload data
        },
        error: (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to delete transaction',
            confirmButtonColor: '#3b82f6'
          });
        }
      });
    }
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
}

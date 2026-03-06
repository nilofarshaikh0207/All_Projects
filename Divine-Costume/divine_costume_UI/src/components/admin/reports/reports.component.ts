import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ReportService,
  CategoryReportResponseDto,
  VariantReportResponseDto,
  CostumeReportResponseDto
} from '../../../services/report.service';
import { ActivatedRoute } from '@angular/router';
import { ReportSummaryComponent } from './report-summary.component';

import { trigger, state, style, transition, animate } from '@angular/animations';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, ReportSummaryComponent],
  animations: [
    trigger('expandCollapse', [
      transition(':enter', [
        style({ height: '0', opacity: 0, overflow: 'hidden' }),
        animate('250ms ease-out', style({ height: '*', opacity: 1 }))
      ]),
      transition(':leave', [
        style({ height: '*', opacity: 1, overflow: 'hidden' }),
        animate('200ms ease-in', style({ height: '0', opacity: 0 }))
      ])
    ])
  ],
  template: `
<div class="reports-container">
 

  <!-- Tab Navigation removed and moved to AdminLayout top navbar -->

  <!-- Loading State -->
  <div *ngIf="isLoading && !errorMessage" class="state-card">
    <div class="spinner"></div>
    <p>Preparing reports...</p>
  </div>

  <!-- Error State -->
  <div *ngIf="!isLoading && errorMessage" class="state-card error">
    <i class="bi bi-exclamation-triangle"></i>
    <p>{{ errorMessage }}</p>
    <button class="btn btn-primary mt-3" (click)="refreshCurrentReport()">Try Again</button>
  </div>

  <!-- Category Reports Tab -->
  <div *ngIf="!isLoading && !errorMessage && activeTab === 'category'" class="tab-content">
    <div class="filter-bar-saas">
      <div class="primary-filters">
        <div class="filter-group-saas">
          <select [(ngModel)]="categoryStatusFilter" (change)="onCategoryStatusFilterChange()" class="saas-select min-w-120">
            <option value="all">Status (All)</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>

        <div class="saas-search-container">
          <i class="bi bi-search"></i>
          <input 
            type="text" 
            class="saas-search-input" 
            placeholder="Search categories by name or code..."
            [(ngModel)]="searchTerm"
            (input)="filterCategoryReports()">
        </div>

        <div class="saas-actions">
           <button class="saas-btn-reset" (click)="searchTerm=''; categoryStatusFilter='all'; filterCategoryReports()" title="Reset filters">
            <i class="bi bi-arrow-counterclockwise"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="table-card">
      <div class="table-header">
        <h5>Category Reports ({{ filteredCategoryReports.length }})</h5>
      </div>
      <div class="table-responsive">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Category Name</th>
              <th>Short Code</th>
              <th>Total Variants</th>
              <th>Active Variants</th>
              <th>Inactive Variants</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let report of filteredCategoryReports">
              <td><strong>{{ report.categoryName }}</strong></td>
              <td><span class="code-badge">{{ report.shortCode }}</span></td>
              <td>{{ report.totalCount }}</td>
              <td><span class="badge badge-success">{{ report.activeCount }}</span></td>
              <td><span class="badge badge-secondary">{{ report.inactiveCount }}</span></td>
              <td>
                <span class="badge" [class.badge-success]="report.isActive" [class.badge-danger]="!report.isActive">
                  {{ report.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div *ngIf="filteredCategoryReports.length === 0" class="state-card muted">
        <i class="bi bi-inbox"></i>
        <p>No category reports found</p>
      </div>
    </div>
  </div>

  <!-- Variant Reports Tab -->
  <div *ngIf="!isLoading && !errorMessage && activeTab === 'variant'" class="tab-content">
    <div class="filter-bar-saas">
      <div class="primary-filters">
        <div class="filter-group-saas">
          <select [(ngModel)]="variantCategoryFilter" (change)="onVariantFilterChange()" class="saas-select min-w-140">
            <option [ngValue]="null">Category (All)</option>
            <option *ngFor="let cat of categories" [ngValue]="cat.categoryId">{{ cat.categoryName }}</option>
          </select>
          
          <select [(ngModel)]="variantStatusFilter" (change)="onVariantFilterChange()" class="saas-select min-w-120">
            <option value="all">Status (All)</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div class="saas-search-container">
          <i class="bi bi-search"></i>
          <input 
            type="text" 
            class="saas-search-input" 
            placeholder="Search variants..."
            [(ngModel)]="searchTerm"
            (input)="filterVariantReports()">
        </div>

        <div class="saas-actions">
          <button class="saas-btn-outline" [class.active]="isVariantAdvancedFiltersOpen" (click)="isVariantAdvancedFiltersOpen = !isVariantAdvancedFiltersOpen">
            <i class="bi bi-sliders2"></i>
            <span>Filters</span>
          </button>
          
          <button class="saas-btn-reset" (click)="clearVariantFilters()" title="Reset filters">
            <i class="bi bi-arrow-counterclockwise"></i>
          </button>
        </div>
      </div>

      <!-- Advanced Variant Filters -->
      <div class="advanced-filters-panel" *ngIf="isVariantAdvancedFiltersOpen" [@expandCollapse]>
        <div class="advanced-grid">
          <div class="price-control">
            <label>Physical Attributes</label>
            <div class="pair-inputs">
              <input type="number" [(ngModel)]="variantPartsFilter" (input)="onVariantFilterChange()" placeholder="Parts" class="saas-input-sm w-80">
              <input type="text" [(ngModel)]="variantColorFilter" (input)="onVariantFilterChange()" placeholder="Color" class="saas-input-sm flex-1">
              <input type="text" [(ngModel)]="variantStyleFilter" (input)="onVariantFilterChange()" placeholder="Style" class="saas-input-sm flex-1">
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="table-card">
      <div class="table-header">
        <h5>Variant Reports ({{ filteredVariantReports.length }})</h5>
      </div>
      <div class="table-responsive">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Variant Description</th>
              <th>Category</th>
              <th>Costume Count</th>
              <th>No. of Pieces</th>
              <th>Colors</th>
              <th>Style</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let report of filteredVariantReports">
              <td><strong>{{ report.variantDescription }}</strong></td>
              <td><span class="category-badge">{{ report.categoryName }}</span></td>
              <td>{{ report.costumeCount }}</td>
              <td>{{ report.noOfPieces }}</td>
              <td>
                <div class="color-tags">
                  <span *ngIf="report.primaryColor" class="color-tag">{{ report.primaryColor }}</span>
                  <span *ngIf="report.secondaryColor" class="color-tag">{{ report.secondaryColor }}</span>
                  <span *ngIf="report.tertiaryColor" class="color-tag">{{ report.tertiaryColor }}</span>
                </div>
              </td>
              <td>{{ report.style || 'N/A' }}</td>
              <td>
                <span class="badge" [class.badge-success]="report.isActive" [class.badge-danger]="!report.isActive">
                  {{ report.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div *ngIf="filteredVariantReports.length === 0" class="state-card muted">
        <i class="bi bi-inbox"></i>
        <p>No variant reports found</p>
      </div>
    </div>
  </div>

  <!-- Costume & Summary Tab Content -->
  <div *ngIf="!isLoading && !errorMessage && (activeTab === 'costume' || activeTab === 'summary')" class="tab-content">
    
    <!-- Shared Modern SaaS Filter Bar (Only for Costume Tab) -->
    <div class="filter-bar-saas" *ngIf="activeTab === 'costume'">
      <div class="primary-filters">
        <!-- Main Selects Group -->
        <div class="filter-group-saas">
          <select [(ngModel)]="costumeCategoryFilter" (change)="onCostumeCategoryChange()" class="saas-select min-w-120">
            <option [ngValue]="null">Category (All)</option>
            <option *ngFor="let cat of categories" [ngValue]="cat.categoryId">{{ cat.categoryName }}</option>
          </select>
          
          <select [(ngModel)]="costumeVariantFilter" (change)="onCostumeVariantChange()" class="saas-select min-w-140">
            <option [ngValue]="null">Variant (All)</option>
            <option *ngFor="let variant of filteredVariantsForDropdown" [ngValue]="variant.variantId">{{ variant.variantDescription }}</option>
          </select>
        </div>

        <!-- Size & Status Group -->
        <div class="filter-group-saas">
          <select [(ngModel)]="costumeSizeFilter" (change)="onCostumeFilterChange()" class="saas-select min-w-80">
            <option value="">Size</option>
            <option *ngFor="let size of filteredSizesForDropdown" [value]="size">{{ size }}</option>
          </select>

          <select [(ngModel)]="costumePiecesFilter" (change)="onCostumeFilterChange()" class="saas-select min-w-100">
            <option [ngValue]="null">Pieces (All)</option>
            <option *ngFor="let count of filteredPiecesForDropdown" [ngValue]="count">{{ count }} Pieces</option>
          </select>
          
          <select [(ngModel)]="costumeStatusFilter" (change)="onCostumeFilterChange()" class="saas-select min-w-100">
            <option value="all">Status</option>
            <option *ngFor="let status of statuses" [value]="status">{{ status }}</option>
          </select>
        </div>

        <!-- Actions & Search -->
        <div class="saas-actions">
          <div class="saas-search-container">
            <i class="bi bi-search"></i>
            <input type="text" class="saas-search-input" placeholder="Search costumes..." [(ngModel)]="searchTerm" (input)="onSearchChange()">
          </div>

          <select [(ngModel)]="costumeDeletedFilter" (change)="onCostumeFilterChange()" class="saas-select-stock">
            <option value="all">Stock (All)</option>
            <option value="notDeleted">Active Stock</option>
            <option value="deleted">Deleted Stock</option>
          </select>

          <button class="saas-btn-outline" [class.active]="isCostumeAdvancedFiltersOpen" (click)="isCostumeAdvancedFiltersOpen = !isCostumeAdvancedFiltersOpen">
            <i class="bi bi-sliders2"></i>
            <span>Advanced</span>
            <i class="bi dropdown-caret" [class.bi-chevron-down]="!isCostumeAdvancedFiltersOpen" [class.bi-chevron-up]="isCostumeAdvancedFiltersOpen"></i>
          </button>
          
          <button class="saas-btn-reset" (click)="clearCostumeFilters()" title="Reset all filters">
            <i class="bi bi-arrow-counterclockwise"></i>
          </button>
        </div>
      </div>

      <!-- Advanced Price Filters Panel -->
      <div class="advanced-filters-panel" *ngIf="isCostumeAdvancedFiltersOpen" [@expandCollapse]>
        <div class="advanced-grid">
          <div class="price-control">
            <label>Cost Price</label>
            <div class="pair-inputs">
              <input type="number" [(ngModel)]="costumeMinCostPrice" (input)="onCostumeFilterChange()" placeholder="Min" class="saas-input-sm">
              <span class="dash">-</span>
              <input type="number" [(ngModel)]="costumeMaxCostPrice" (input)="onCostumeFilterChange()" placeholder="Max" class="saas-input-sm">
            </div>
          </div>
          <div class="price-control">
            <label>Rental Price</label>
            <div class="pair-inputs">
              <input type="number" [(ngModel)]="costumeMinRentalPrice" (input)="onCostumeFilterChange()" placeholder="Min" class="saas-input-sm">
              <span class="dash">-</span>
              <input type="number" [(ngModel)]="costumeMaxRentalPrice" (input)="onCostumeFilterChange()" placeholder="Max" class="saas-input-sm">
            </div>
          </div>
          <div class="price-control">
            <label>Deposit</label>
            <div class="pair-inputs">
              <input type="number" [(ngModel)]="costumeMinDeposit" (input)="onCostumeFilterChange()" placeholder="Min" class="saas-input-sm">
              <span class="dash">-</span>
              <input type="number" [(ngModel)]="costumeMaxDeposit" (input)="onCostumeFilterChange()" placeholder="Max" class="saas-input-sm">
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Summary View Logic -->
    <div *ngIf="activeTab === 'summary'" class="tab-content no-padding">
      <app-report-summary></app-report-summary>
    </div>

    <!-- Costume Data Table -->
    <div *ngIf="activeTab === 'costume'" [class.is-fetching]="isFetching">
      <!-- Fetching Indicator -->
      <div class="fetching-progress" *ngIf="isFetching">
        <div class="fetching-bar"></div>
      </div>
      <!-- Quick Filter Summary -->
      <div class="summary-pods-saas" *ngIf="summaryData?.costume">
        <div class="pod">
          <span class="p-label">Results</span>
          <span class="p-val">{{ filteredCostumeReports.length }}</span>
        </div>
        <div class="pod" *ngFor="let entry of (summaryData?.costume?.statuses | keyvalue)">
          <span class="p-label">{{ entry.key }}</span>
          <span class="p-val">{{ entry.value }}</span>
        </div>
      </div>

      <div class="table-card mt-3">
      <div class="table-responsive">
        <table class="modern-table">
          <thead>
            <tr>
              <th>#Serial</th>
              <th>Variant</th>
              <th>Category</th>
              <th>Size</th>
              <th>Cost Price</th>
              <th>Rental Price</th>
              <th>Deposit</th>
              <th>Status</th>
              <th>Deleted</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let report of filteredCostumeReports">
              <td>{{ report.serialNumber }}</td>
              <td><strong>{{ report.variantDescription }}</strong></td>
              <td><span class="category-badge">{{ report.categoryName }}</span></td>
              <td><span class="size-badge">{{ report.size }}</span></td>
              <td>₹{{ formatCurrency(report.costPrice) }}</td>
              <td>₹{{ formatCurrency(report.rentalPrice) }}</td>
              <td>₹{{ formatCurrency(report.deposit) }}</td>
              <td>
                <span class="badge" [ngClass]="getStatusBadgeClass(report.status)">
                  {{ report.status }}
                </span>
              </td>
              <td>
                <span class="badge" [class.badge-danger]="report.isDeleted" [class.badge-success]="!report.isDeleted">
                  {{ report.isDeleted ? 'Yes' : 'No' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div *ngIf="filteredCostumeReports.length === 0" class="state-card muted">
        <i class="bi bi-inbox"></i>
        <p>No costume reports found</p>
      </div>

      <!-- Pagination Footer -->
      <div class="pagination-footer" *ngIf="filteredCostumeReports.length > 0">
        <div class="pagination-info">
          Showing <span>{{ costumePage * costumePageSize + 1 }}</span> to 
          <span>{{ Math.min((costumePage + 1) * costumePageSize, costumeTotalElements) }}</span> of 
          <span>{{ costumeTotalElements }}</span> costumes
        </div>
        
        <div class="pagination-controls">
          <div class="page-size-selector">
            <select [(ngModel)]="costumePageSize" (change)="onCostumePageSizeChange()" class="saas-select-sm">
              <option *ngFor="let size of pageSizeOptions" [ngValue]="size">{{ size }} per page</option>
            </select>
          </div>
          
          <div class="page-buttons">
            <button class="page-btn" [disabled]="costumePage === 0" (click)="onCostumePageChange(costumePage - 1)">
              <i class="bi bi-chevron-left"></i>
            </button>
            
            <ng-container *ngFor="let p of [].constructor(costumeTotalPages); let i = index">
              <button 
                *ngIf="i === 0 || i === costumeTotalPages - 1 || (i >= costumePage - 1 && i <= costumePage + 1)"
                class="page-btn" 
                [class.active]="i === costumePage" 
                (click)="onCostumePageChange(i)">
                {{ i + 1 }}
              </button>
              <span *ngIf="(i === 1 && costumePage > 2) || (i === costumeTotalPages - 2 && costumePage < costumeTotalPages - 3)" class="page-dots">...</span>
            </ng-container>

            <button class="page-btn" [disabled]="costumePage >= costumeTotalPages - 1" (click)="onCostumePageChange(costumePage + 1)">
              <i class="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</div>
`,
  styles: [`
.reports-container {
  padding: 0.5rem 1rem;
  animation: fadeIn 0.3s ease;
}

.summary-pods-saas {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.summary-pods-saas .pod {
  background: #fff;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: 1px solid #edf2f7;
  display: flex;
  flex-direction: column;
  min-width: 100px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}

.summary-pods-saas .p-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  margin-bottom: 0.25rem;
}

.summary-pods-saas .p-val {
  font-size: 1.125rem;
  font-weight: 700;
  color: #7A1F2A;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.state-card {
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  border: 1px solid #edf2f7;
}

.state-card.error {
  border-color: #fecaca;
  color: #b91c1c;
}

.state-card.muted {
  color: #718096;
}

.state-card i {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
  color: #cbd5e0;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(122, 31, 42, 0.1);
  border-top-color: #7A1F2A;
  border-radius: 50%;
  margin: 0 auto 1rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.table-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  overflow: hidden;
  border: 1px solid #edf2f7;
}

.table-header {
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid #edf2f7;
  background: #fcfcfc;
}

.table-header h5 {
  margin: 0;
  font-weight: 700;
  font-size: 0.95rem;
  color: #4a5568;
}

.modern-table {
  width: 100%;
  border-collapse: collapse;
}

.modern-table thead th {
  background: #f8fafc;
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 700;
  color: #718096;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #edf2f7;
}

.modern-table tbody td {
  padding: 0.85rem 1rem;
  border-bottom: 1px solid #f1f5f9;
  color: #4a5568;
  font-size: 0.85rem;
}

.modern-table tbody tr:hover {
  background: #f8fafc;
}

.badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.badge-success { background: #ecfdf5; color: #059669; }
.badge-danger { background: #fef2f2; color: #dc2626; }

.no-padding {
  padding: 0 !important;
  margin: 0 !important;
}

.badge-warning { background: #fffbeb; color: #d97706; }
.badge-info { background: #eff6ff; color: #2563eb; }
.badge-secondary { background: #f3f4f6; color: #4b5563; }

.category-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 600;
}

.code-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  background: #f1f5f9;
  color: #475569;
  font-family: 'Courier New', monospace;
  font-size: 0.75rem;
  font-weight: 600;
}

.size-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  background: #fef3c7;
  color: #92400e;
  font-size: 0.75rem;
  font-weight: 600;
}

.color-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.color-tag {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  background: #e0e7ff;
  color: #4338ca;
  font-size: 0.7rem;
  font-weight: 600;
}

.btn {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.btn-secondary {
  background: #f1f5f9;
  color: #475569;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.mt-2 {
  margin-top: 0.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

/* Pagination Styles */
.pagination-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  background: #fcfcfc;
  border-top: 1px solid #edf2f7;
  flex-wrap: wrap;
  gap: 1rem;
}

.pagination-info {
  font-size: 0.85rem;
  color: #64748b;
}

.pagination-info span {
  font-weight: 700;
  color: #1e293b;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.saas-select-sm {
  padding: 0.35rem 0.6rem;
  font-size: 0.825rem;
  font-weight: 600;
  color: #4a5568;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  outline: none;
}

.page-buttons {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.page-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e2e8f0;
  background: white;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #cbd5e0;
  color: #1e293b;
}

.page-btn.active {
  background: #7A1F2A;
  border-color: #7A1F2A;
  color: white;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-dots {
  color: #94a3b8;
  padding: 0 0.25rem;
}

@media (max-width: 640px) {
  .pagination-footer {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}

/* Responsive Design */
@media (max-width: 768px) {
  .report-header {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }

  .filter-grid {
    grid-template-columns: 1fr;
  }

  .table-responsive {
    font-size: 0.875rem;
  }

  .modern-table thead th,
  .modern-table tbody td {
    padding: 0.75rem;
  }
}

.filter-bar-saas {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.02);
  margin-bottom: 1rem;
  border: 1px solid #edf2f7;
  /* Removed overflow: hidden to prevent clipping during wrap */
}

.primary-filters {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  flex-wrap: wrap;
  width: 100%;
}

.filter-group-saas {
  display: flex;
  align-items: center;
  background: #f8fafc;
  padding: 0.25rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  gap: 0.25rem;
  flex-wrap: wrap;
}

.saas-select {
  border: none;
  background: transparent;
  padding: 0.35rem 0.6rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #4a5568;
  cursor: pointer;
  border-radius: 6px;
  outline: none;
  transition: all 0.2s;
}

.saas-select:hover {
  background: #ffffff;
  color: #2d3748;
}

.min-w-80 { min-width: 80px; }
.min-w-100 { min-width: 100px; }
.min-w-120 { min-width: 120px; }
.min-w-140 { min-width: 160px; }

.saas-search-container {
  position: relative;
  flex: 1;
  min-width: 180px;
}

.saas-search-container i {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  font-size: 0.9rem;
}

.saas-search-input {
  width: 100%;
  padding: 0.45rem 1rem 0.45rem 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.85rem;
  background: #f8fafc;
  transition: all 0.2s;
}

.saas-search-input:focus {
  background: #fff;
  border-color: #7A1F2A;
  box-shadow: 0 0 0 3px rgba(122, 31, 42, 0.05);
  outline: none;
}

.saas-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1 1 auto;
  min-width: 280px;
  flex-wrap: wrap;
}

@media (max-width: 1400px) {
  .primary-filters {
    gap: 0.75rem;
  }
}

@media (max-width: 1200px) {
  .saas-actions {
    flex: 1 1 100%;
    margin-top: 0.5rem;
  }
}

@media (max-width: 768px) {
  .filter-group-saas {
    width: 100%;
    justify-content: flex-start;
  }
  
  .saas-select {
    flex: 1;
    min-width: 100px;
  }
  
  .saas-search-container {
    min-width: 100%;
  }
  
  .saas-actions {
    min-width: 100%;
  }
}

.saas-btn-outline {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.85rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.825rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}

.saas-btn-outline:hover {
  background: #f8fafc;
  border-color: #cbd5e0;
}

.saas-btn-outline.active {
  background: #f1f5f9;
  border-color: #7A1F2A;
  color: #7A1F2A;
}

.dropdown-caret {
  font-size: 0.65rem;
  opacity: 0.7;
}

.saas-btn-reset {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff1f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #e11d48;
  cursor: pointer;
  transition: all 0.2s;
}

.saas-btn-reset:hover {
  background: #ffe4e6;
  transform: rotate(-30deg);
}

.advanced-filters-panel {
  padding: 1rem;
  background: #f8fafc;
  border-top: 1px solid #edf2f7;
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.advanced-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 2rem;
}

.price-control label {
  display: block;
  font-size: 0.725rem;
  font-weight: 800;
  color: #718096;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}

.pair-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.saas-input-sm {
  width: 100px;
  padding: 0.35rem 0.6rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.85rem;
  background: #ffffff;
  outline: none;
}

.saas-input-sm:focus {
  border-color: #7A1F2A;
}

.dash {
  color: #cbd5e0;
}

.saas-select-stock {
  padding: 0.45rem 0.85rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.825rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
  min-width: 140px;
}

.saas-select-stock:hover {
  background: #f8fafc;
  border-color: #cbd5e0;
}

.saas-select-stock:focus {
  border-color: #7A1F2A;
  box-shadow: 0 0 0 3px rgba(122, 31, 42, 0.05);
}

/* Smooth Fetching Feedback */
.is-fetching {
  position: relative;
}

.is-fetching .table-card, 
.is-fetching .summary-pods-saas {
  opacity: 0.6;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.fetching-progress {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: #f0f4f8;
  overflow: hidden;
  z-index: 100;
  margin-bottom: -3px;
  border-radius: 3px;
}

.fetching-bar {
  width: 30%;
  height: 100%;
  background: #7A1F2A;
  animation: loading-bar 1s infinite linear;
}

@keyframes loading-bar {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(400%); }
}

.summary-container-fancy {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.filter-indicator {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e40af;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.summary-section {
  background: #fff;
  border-radius: 12px;
  border: 1px solid #edf2f7;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
}

.section-header {
  padding: 0.85rem 1.25rem;
  background: #fcfcfc;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: background 0.2s;
  user-select: none;
}

.section-header:hover {
  background: #f8fafc;
}

.header-main {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.header-main i {
  font-size: 1.25rem;
  color: #7A1F2A;
}

.header-main h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #2d3748;
}

.header-main h3 span {
  font-weight: 500;
  color: #718096;
  font-size: 0.9rem;
  margin-left: 0.25rem;
}

.section-content {
  padding: 1.25rem;
  border-top: 1px solid #edf2f7;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.summary-card {
  padding: 1rem;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.card-title {
  font-weight: 700;
  font-size: 0.9rem;
  color: #1a202c;
  margin-bottom: 0.75rem;
}

.card-stats {
  display: flex;
  justify-content: space-between;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-item .val {
  font-weight: 800;
  font-size: 1.1rem;
  color: #2d3748;
}

.stat-item .val.success { color: #059669; }

.stat-item .lab {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #718096;
}

.variant-summary-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.variant-row-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border-left: 4px solid #7A1F2A;
}

.v-name {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.cat-pill {
  font-size: 0.75rem;
  color: #718096;
  font-weight: 500;
}

.v-stats {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.total-c {
  font-weight: 700;
  font-size: 0.85rem;
  color: #2d3748;
}

.v-status-tags {
  display: flex;
  gap: 0.4rem;
}

.stat-pill {
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 700;
}

.inventory-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.ins-card {
  padding: 1.25rem;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.ins-card.highlight {
  background: linear-gradient(135deg, #7A1F2A, #b91c1c);
  color: white;
  border: none;
}

.ins-val { font-size: 2rem; font-weight: 900; line-height: 1; }
.ins-lab { font-size: 0.9rem; font-weight: 600; opacity: 0.9; margin-top: 0.25rem; }

.ins-footer {
  margin-top: 1rem;
  font-size: 0.75rem;
  font-weight: 700;
  display: flex;
  gap: 0.5rem;
  opacity: 0.85;
}

.ins-title {
  font-weight: 800;
  font-size: 0.8rem;
  text-transform: uppercase;
  color: #718096;
  margin-bottom: 1rem;
}

.ins-list { display: flex; flex-direction: column; gap: 0.6rem; }

.ins-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.dot { width: 8px; height: 8px; border-radius: 50%; }

.count { margin-left: auto; color: #4a5568; }

.size-pills { display: flex; flex-wrap: wrap; gap: 0.5rem; }

.size-pill {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0.4rem 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 45px;
}

.s-lab { font-weight: 800; font-size: 0.85rem; color: #2d3748; }
.s-val { font-size: 0.7rem; color: #718096; font-weight: 700; }

.full-w { grid-column: 1 / -1; }

.price-insight-row {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
}

.p-ins label {
  display: block;
  font-size: 0.75rem;
  font-weight: 800;
  color: #718096;
  margin-bottom: 0.25rem;
}

.p-ins .range {
  font-size: 1.1rem;
  font-weight: 800;
  color: #2d3748;
}
`]
})
export class ReportsComponent implements OnInit {
  // Active tab
  activeTab: string = 'category';

  // UI State
  isCostumeAdvancedFiltersOpen: boolean = false;
  isVariantAdvancedFiltersOpen: boolean = false;
  isLoading: boolean = false;
  isFetching: boolean = false;
  errorMessage: string = '';
  protected Math = Math;

  // Category Reports
  categoryReports: CategoryReportResponseDto[] = [];
  filteredCategoryReports: CategoryReportResponseDto[] = [];
  categoryStatusFilter: string = 'all'; // all, active, inactive

  // Variant Reports
  variantReports: VariantReportResponseDto[] = [];
  filteredVariantReports: VariantReportResponseDto[] = [];
  variantCategoryFilter: number | null = null;
  variantStatusFilter: string = 'all';
  variantPartsFilter: number | null = null;
  variantColorFilter: string = '';
  variantStyleFilter: string = '';

  // Costume Reports
  costumeReports: CostumeReportResponseDto[] = [];
  filteredCostumeReports: CostumeReportResponseDto[] = [];
  costumeVariantFilter: number | null = null;
  costumeCategoryFilter: number | null = null;
  costumeSizeFilter: string = '';
  costumeStatusFilter: string = 'all';
  costumeMinCostPrice: number | null = null;
  costumeMaxCostPrice: number | null = null;
  costumeMinRentalPrice: number | null = null;
  costumeMaxRentalPrice: number | null = null;
  costumeMinDeposit: number | null = null;
  costumeMaxDeposit: number | null = null;
  costumeDeletedFilter: string = 'all'; // all, deleted, notDeleted
  costumePiecesFilter: number | null = null;

  // Costume Pagination State
  costumePage: number = 0;
  costumePageSize: number = 10;
  costumeTotalElements: number = 0;
  costumeTotalPages: number = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];

  // Summary State
  summaryData: any = {
    category: { total: 0, list: [] },
    variant: { total: 0, list: [] },
    costume: { total: 0, statuses: {}, sizes: {}, pricing: {} }
  };

  summarySections: { [key: string]: boolean } = {
    category: true,
    variant: true,
    costume: true
  };
  searchTerm: string = '';
  private searchSubject = new Subject<string>();

  // Available filter options
  categories: CategoryReportResponseDto[] = [];
  variants: VariantReportResponseDto[] = [];
  filteredVariantsForDropdown: VariantReportResponseDto[] = [];
  sizes: string[] = [];
  filteredSizesForDropdown: string[] = [];
  pieceCounts: number[] = [];
  filteredPiecesForDropdown: number[] = [];
  statuses: string[] = ['AVAILABLE', 'RENTED', 'DAMAGED', 'UNDER_REPAIR', 'LOST', 'SOLD', 'RETIRED'];

  constructor(
    private reportService: ReportService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeTab = params['tab'];
      }
    });
    this.loadCategoryReports();
    this.loadVariantReports();
    this.loadCostumeReports();

    // Setup debounced search for costumes
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => {
      this.filterCostumeReports();
    });
  }

  // ==================== Tab Management ====================

  switchTab(tab: string): void {
    this.activeTab = tab;
    this.searchTerm = '';
  }

  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  // ==================== Category Reports ====================

  loadCategoryReports(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.reportService.getAllCategoryReports().subscribe({
      next: (data) => {
        this.categoryReports = data;
        this.categories = data; // Store for filter dropdowns
        this.filterCategoryReports();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load category reports: ' + error.message;
        this.isLoading = false;
      }
    });
  }

  filterCategoryReports(): void {
    this.filteredCategoryReports = this.categoryReports.filter(report => {
      // Status filter
      if (this.categoryStatusFilter === 'active' && !report.isActive) return false;
      if (this.categoryStatusFilter === 'inactive' && report.isActive) return false;

      // Search filter
      if (this.searchTerm) {
        const searchLower = this.searchTerm.toLowerCase();
        return report.categoryName.toLowerCase().includes(searchLower) ||
          report.shortCode.toLowerCase().includes(searchLower);
      }

      return true;
    });
  }

  onCategoryStatusFilterChange(): void {
    this.filterCategoryReports();
  }

  // ==================== Variant Reports ====================

  loadVariantReports(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.reportService.getAllVariantReports().subscribe({
      next: (data) => {
        this.variantReports = data;
        this.variants = data; // Store for filter dropdowns
        this.filteredVariantsForDropdown = data; // Initialize dropdown list
        this.filterVariantReports();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load variant reports: ' + error.message;
        this.isLoading = false;
      }
    });
  }

  filterVariantReports(): void {
    this.filteredVariantReports = this.variantReports.filter(report => {
      // Category filter
      if (this.variantCategoryFilter && report.categoryId !== this.variantCategoryFilter) return false;

      // Status filter
      if (this.variantStatusFilter === 'active' && !report.isActive) return false;
      if (this.variantStatusFilter === 'inactive' && report.isActive) return false;

      // Parts filter
      if (this.variantPartsFilter && report.noOfPieces !== this.variantPartsFilter) return false;

      // Color filter
      if (this.variantColorFilter) {
        const colorLower = this.variantColorFilter.toLowerCase();
        const hasColor = (report.primaryColor && report.primaryColor.toLowerCase().includes(colorLower)) ||
          (report.secondaryColor && report.secondaryColor.toLowerCase().includes(colorLower)) ||
          (report.tertiaryColor && report.tertiaryColor.toLowerCase().includes(colorLower));
        if (!hasColor) return false;
      }

      // Style filter
      if (this.variantStyleFilter) {
        const styleLower = this.variantStyleFilter.toLowerCase();
        if (!report.style || !report.style.toLowerCase().includes(styleLower)) return false;
      }

      // Search filter
      if (this.searchTerm) {
        const searchLower = this.searchTerm.toLowerCase();
        return report.variantDescription.toLowerCase().includes(searchLower) ||
          report.categoryName.toLowerCase().includes(searchLower);
      }

      return true;
    });
  }

  onVariantFilterChange(): void {
    this.filterVariantReports();
  }

  clearVariantFilters(): void {
    this.variantCategoryFilter = null;
    this.variantStatusFilter = 'all';
    this.variantPartsFilter = null;
    this.variantColorFilter = '';
    this.variantStyleFilter = '';
    this.searchTerm = '';
    this.filterVariantReports();
  }

  // ==================== Costume Reports ====================

  loadCostumeReports(): void {
    if (!this.filteredCostumeReports.length) {
      this.isLoading = true;
    } else {
      this.isFetching = true;
    }
    this.errorMessage = '';

    const filters = {
      variantId: this.costumeVariantFilter,
      categoryId: this.costumeCategoryFilter,
      size: this.costumeSizeFilter,
      status: this.costumeStatusFilter,
      minCostPrice: this.costumeMinCostPrice,
      maxCostPrice: this.costumeMaxCostPrice,
      minRentalPrice: this.costumeMinRentalPrice,
      maxRentalPrice: this.costumeMaxRentalPrice,
      minDeposit: this.costumeMinDeposit,
      maxDeposit: this.costumeMaxDeposit,
      isDeleted: this.costumeDeletedFilter,
      noOfPieces: this.costumePiecesFilter,
      searchTerm: this.searchTerm
    };

    this.reportService.getPaginatedCostumeReports(this.costumePage, this.costumePageSize, filters).subscribe({
      next: (data) => {
        this.filteredCostumeReports = data.content;
        this.costumeTotalElements = data.totalElements;
        this.costumeTotalPages = data.totalPages;

        // Update sizes and pieces dropdowns once (maybe from all data if needed, but for now we follow same pattern)
        // If we need ALL unique sizes/pieces, we might still need a separate call or handle it differently.
        // For now, let's assume we want to keep them updated based on what's available.

        this.calculateSummaryData();
        this.isLoading = false;
        this.isFetching = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load costume reports: ' + error.message;
        this.isLoading = false;
        this.isFetching = false;
      }
    });

    // We also need piece counts and sizes for the dropdowns. 
    // Usually these are static-ish or fetched separately.
    // For now I'll check if they are already populated.
    if (this.sizes.length === 0) {
      this.reportService.getAllCostumeReports().subscribe(data => {
        this.costumeReports = data;
        this.sizes = [...new Set(data.map(c => c.size).filter(s => s))].sort();
        this.filteredSizesForDropdown = [...this.sizes];
        this.pieceCounts = [...new Set(data.map(c => c.noOfPieces).filter(p => p != null))].sort((a, b) => a! - b!) as number[];
        this.filteredPiecesForDropdown = [...this.pieceCounts];
        this.updateFilteredSizes(); // Trigger update for consistent dropdown state
      });
    }
  }

  onCostumePageChange(page: number): void {
    this.costumePage = page;
    this.loadCostumeReports();
  }

  onCostumePageSizeChange(): void {
    this.costumePage = 0;
    this.loadCostumeReports();
  }

  filterCostumeReports(): void {
    this.costumePage = 0; // Reset to first page on filter change
    this.loadCostumeReports();
  }

  calculateSummaryData(): void {
    const filtered = this.filteredCostumeReports; // Use filtered reports for responsive summary

    // --- Costume Summary ---
    const costumeStats = {
      total: filtered.length,
      statuses: {} as any,
      sizes: {} as any,
      pricing: {
        minCost: Infinity, maxCost: 0,
        minRent: Infinity, maxRent: 0,
        minDeposit: Infinity, maxDeposit: 0
      },
      stock: {
        active: filtered.filter(c => !c.isDeleted).length,
        deleted: filtered.filter(c => c.isDeleted).length
      }
    };

    filtered.forEach(c => {
      // Statuses
      costumeStats.statuses[c.status] = (costumeStats.statuses[c.status] || 0) + 1;
      // Sizes
      costumeStats.sizes[c.size] = (costumeStats.sizes[c.size] || 0) + 1;
      // Pricing
      if (c.costPrice < costumeStats.pricing.minCost) costumeStats.pricing.minCost = c.costPrice;
      if (c.costPrice > costumeStats.pricing.maxCost) costumeStats.pricing.maxCost = c.costPrice;
      if (c.rentalPrice < costumeStats.pricing.minRent) costumeStats.pricing.minRent = c.rentalPrice;
      if (c.rentalPrice > costumeStats.pricing.maxRent) costumeStats.pricing.maxRent = c.rentalPrice;
      if (c.deposit < costumeStats.pricing.minDeposit) costumeStats.pricing.minDeposit = c.deposit;
      if (c.deposit > costumeStats.pricing.maxDeposit) costumeStats.pricing.maxDeposit = c.deposit;
    });

    if (costumeStats.total === 0) {
      costumeStats.pricing = { minCost: 0, maxCost: 0, minRent: 0, maxRent: 0, minDeposit: 0, maxDeposit: 0 };
    } else {
      if (costumeStats.pricing.minCost === Infinity) costumeStats.pricing.minCost = 0;
      if (costumeStats.pricing.minRent === Infinity) costumeStats.pricing.minRent = 0;
      if (costumeStats.pricing.minDeposit === Infinity) costumeStats.pricing.minDeposit = 0;
    }

    // --- Category Summary ---
    const catMap = new Map<number, any>();
    filtered.forEach(c => {
      if (!catMap.has(c.categoryId)) {
        catMap.set(c.categoryId, {
          id: c.categoryId,
          name: c.categoryName,
          variants: new Set(),
          costumes: 0,
          active: 0,
          inactive: 0
        });
      }
      const data = catMap.get(c.categoryId);
      data.costumes++;
      data.variants.add(c.variantId);
      if (c.status === 'AVAILABLE') data.active++;
      else data.inactive++;
    });

    const categoryList = Array.from(catMap.values()).map(cat => ({
      ...cat,
      variantCount: cat.variants.size
    }));

    // --- Variant Summary ---
    const varMap = new Map<number, any>();
    filtered.forEach(c => {
      if (!varMap.has(c.variantId)) {
        varMap.set(c.variantId, {
          id: c.variantId,
          name: c.variantDescription,
          category: c.categoryName,
          costumes: 0,
          statuses: {} as any
        });
      }
      const data = varMap.get(c.variantId);
      data.costumes++;
      data.statuses[c.status] = (data.statuses[c.status] || 0) + 1;
    });

    this.summaryData = {
      category: { total: catMap.size, list: categoryList },
      variant: { total: varMap.size, list: Array.from(varMap.values()) },
      costume: costumeStats
    };
  }

  toggleSummarySection(section: string): void {
    this.summarySections[section] = !this.summarySections[section];
  }

  isFiltered(): boolean {
    return !!(this.costumeCategoryFilter || this.costumeVariantFilter || this.costumeSizeFilter || this.costumePiecesFilter !== null ||
      this.costumeStatusFilter !== 'all' || this.costumeDeletedFilter !== 'all' ||
      this.costumeMinCostPrice || this.costumeMaxCostPrice ||
      this.costumeMinRentalPrice || this.costumeMaxRentalPrice ||
      this.costumeMinDeposit || this.costumeMaxDeposit || this.searchTerm);
  }

  onCostumeFilterChange(): void {
    this.updateFilteredSizes();
    this.filterCostumeReports();
  }

  onCostumeCategoryChange(): void {
    // Filter variants based on selected category
    if (this.costumeCategoryFilter) {
      this.filteredVariantsForDropdown = this.variants.filter(v => v.categoryId === this.costumeCategoryFilter);

      // If current selected variant is not in the new list, reset it
      if (this.costumeVariantFilter && !this.filteredVariantsForDropdown.some(v => v.variantId === this.costumeVariantFilter)) {
        this.costumeVariantFilter = null;
      }
    } else {
      this.filteredVariantsForDropdown = this.variants;
    }

    this.updateFilteredSizes();
    this.filterCostumeReports();
  }

  onCostumeVariantChange(): void {
    this.updateFilteredSizes();
    this.filterCostumeReports();
  }

  updateFilteredSizes(): void {
    let relevantCostumes = this.costumeReports;

    if (this.costumeCategoryFilter) {
      relevantCostumes = relevantCostumes.filter(c => c.categoryId === this.costumeCategoryFilter);
    }

    if (this.costumeVariantFilter) {
      relevantCostumes = relevantCostumes.filter(c => c.variantId === this.costumeVariantFilter);
    }

    // Sizes
    this.filteredSizesForDropdown = [...new Set(relevantCostumes.map(c => c.size).filter(s => s))].sort();
    if (this.costumeSizeFilter && !this.filteredSizesForDropdown.includes(this.costumeSizeFilter)) {
      this.costumeSizeFilter = '';
    }

    // Pieces
    this.filteredPiecesForDropdown = [...new Set(relevantCostumes.map(c => c.noOfPieces).filter(p => p != null))].sort((a, b) => a! - b!) as number[];
    if (this.costumePiecesFilter !== null && !this.filteredPiecesForDropdown.includes(this.costumePiecesFilter)) {
      this.costumePiecesFilter = null;
    }
  }

  clearCostumeFilters(): void {
    this.costumeVariantFilter = null;
    this.costumeCategoryFilter = null;
    this.filteredVariantsForDropdown = this.variants;
    this.costumeSizeFilter = '';
    this.filteredSizesForDropdown = [...this.sizes];
    this.costumePiecesFilter = null;
    this.filteredPiecesForDropdown = [...this.pieceCounts];
    this.costumeStatusFilter = 'all';
    this.costumeMinCostPrice = null;
    this.costumeMaxCostPrice = null;
    this.costumeMinRentalPrice = null;
    this.costumeMaxRentalPrice = null;
    this.costumeMinDeposit = null;
    this.costumeMaxDeposit = null;
    this.costumeDeletedFilter = 'all';
    this.searchTerm = '';
    this.filterCostumeReports();
  }

  // ==================== Utility Methods ====================

  refreshCurrentReport(): void {
    switch (this.activeTab) {
      case 'category':
        this.loadCategoryReports();
        break;
      case 'variant':
        this.loadVariantReports();
        break;
      case 'costume':
        this.loadCostumeReports();
        break;
    }
  }

  formatCurrency(value: number): string {
    if (!value) return '0';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'AVAILABLE':
        return 'badge-success';
      case 'RENTED':
        return 'badge-warning';
      case 'MAINTENANCE':
        return 'badge-info';
      case 'DAMAGED':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }
}

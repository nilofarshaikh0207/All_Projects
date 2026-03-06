import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CostumeAdminService } from '../../../services/costume-admin.service';
import { CategoryService } from '../../../services/category.service';
import { AddProductComponent } from '../add-product/add-product.component';
import { CompleteCostumeDto, NewVariantDto } from '../../../models/costume.model';
import { VariantService } from '../../../services/variant.service';
import { EMOJI_ICONS, getEmojiHtml } from '../../../models/emoji-icons.model';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-manage-costumes',
  standalone: true,
  imports: [CommonModule, FormsModule, AddProductComponent],
  template: `
    <div class="px-0 py-3">
      <div class="surface-card">
        <div class="surface-header mb-3">
          <div class="d-flex justify-content-between align-items-center w-100">
            <div class="header-title">
              <h2 class="mb-0 fs-4">Manage Costumes</h2>
            </div>
            <!-- Mobile search bar: shows where title is on mobile -->
            <div class="mobile-search-bar">
              <div class="input-group input-group-sm search-bar-mobile">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search"></i></span>
                <input type="text" class="form-control border-start-0 ps-0" placeholder="Search costumes..." [(ngModel)]="searchTerm" (ngModelChange)="filterItems()">
              </div>
            </div>
            <div class="d-flex gap-3 align-items-center header-actions">
              <!-- Sort controls: visible on desktop only -->
              <button class="btn btn-sm btn-outline-primary d-flex align-items-center gap-2 desktop-only-ctrl" (click)="toggleSortOldNew()" title="Sort Old/New">
                <i class="bi" [class.bi-sort-numeric-down]="sortOldNew === 'NEW'" [class.bi-sort-numeric-up-alt]="sortOldNew === 'OLD'"></i>
                {{ sortOldNew === 'NEW' ? 'Descending' : 'Ascending' }}
              </button>
              
              <div class="d-flex align-items-center gap-2 desktop-only-ctrl">
                <i class="bi bi-sort-alpha-down text-primary"></i>
                <select class="form-select form-select-sm w-auto" [(ngModel)]="sortBy" (change)="onSortByChange()">
                  <option value="">Select</option>
                  <option value="description">Description</option>
                  <option value="size">Size</option>
                  <option value="costPrice">Cost Price</option>
                  <option value="rentalPrice">Rental Price</option>
                  <option value="deposit">Deposit</option>
                </select>
              </div>

              <div class="count-badge">Total: {{ totalElements }}</div>
              <button class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2" (click)="toggleDeletedView()" [class.active]="showDeleted">
                <i class="bi" [class.bi-trash]="!showDeleted" [class.bi-arrow-left-circle]="showDeleted"></i>
                {{ showDeleted ? 'Back to Active' : 'Bin' }}
              </button>
              <button class="btn btn-sm btn-primary d-flex align-items-center gap-2" (click)="navigateToAdd()" *ngIf="!showDeleted">
                <i class="bi bi-plus-lg"></i>
                Add Costume
              </button>
            </div>
          </div>
        </div>

        <div class="filter-toolbar mb-3">
          <div class="row g-2">
            <!-- Desktop: search bar -->
            <div class="col-md-4 desktop-only-ctrl">
              <div class="search-field d-flex flex-row gap-2 align-items-center">
                <i class="bi bi-search"></i>
                <input
                  class="form-control form-control-sm"
                  type="text"
                  [(ngModel)]="searchTerm"
                  (ngModelChange)="filterItems()"
                  placeholder="Search by name, style, SN..." />
              </div>
            </div>

            <!-- Mobile Row 3: Sort By + Desc/Asc + All Categories -->
            <div class="mobile-filter-col mobile-col-35 mobile-only-ctrl">
              <select class="form-select form-select-sm" [(ngModel)]="sortBy" (change)="onSortByChange()">
                <option value="">Date</option>
                <option value="description">Description</option>
                <option value="size">Size</option>
                <option value="costPrice">Cost Price</option>
                <option value="rentalPrice">Rental Price</option>
                <option value="deposit">Deposit</option>
              </select>
            </div>
            <div class="mobile-filter-col mobile-col-25 mobile-only-ctrl">
              <button class="btn btn-sm btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-1" (click)="toggleSortOldNew()">
                <i class="bi" [class.bi-sort-numeric-down]="sortOldNew === 'NEW'" [class.bi-sort-numeric-up-alt]="sortOldNew === 'OLD'"></i>
                {{ sortOldNew === 'NEW' ? 'Desc' : 'Asc' }}
              </button>
            </div>
            <div class="mobile-filter-col mobile-col-40 mobile-only-ctrl">
              <select class="form-select form-select-sm" [(ngModel)]="filterCategory" (ngModelChange)="onCategoryChange()">
                <option value="">All Categories</option>
                <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.categoryName }}</option>
              </select>
            </div>

            <!-- Mobile Row 4: All Variants + All Sizes -->
            <div class="col-6 mobile-only-ctrl">
              <select class="form-select form-select-sm" [(ngModel)]="filterVariant" (ngModelChange)="filterItems()">
                <option value="">All Variants</option>
                <option *ngFor="let v of variantOptions" [value]="v.costumeVariant.id">{{ v.costumeVariant.variantDescription }}</option>
              </select>
            </div>
            <div class="col-6 mobile-only-ctrl">
              <select class="form-select form-select-sm" [(ngModel)]="filterSize" (ngModelChange)="filterItems()">
                <option value="">All Sizes</option>
                <option *ngFor="let size of sizes" [value]="size">{{ size }}</option>
              </select>
            </div>

            <!-- Desktop: filter dropdowns -->
            <div class="col-md-2 desktop-only-ctrl">
              <select class="form-select form-select-sm" [(ngModel)]="filterCategory" (ngModelChange)="onCategoryChange()">
                <option value="">All Categories</option>
                <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.categoryName }}</option>
              </select>
            </div>
            <div class="col-md-3 desktop-only-ctrl">
              <select class="form-select form-select-sm" [(ngModel)]="filterVariant" (ngModelChange)="filterItems()">
                <option value="">All Variants</option>
                <option *ngFor="let v of variantOptions" [value]="v.costumeVariant.id">{{ v.costumeVariant.variantDescription }}</option>
              </select>
            </div>
            <div class="col-md-3 desktop-only-ctrl">
              <select class="form-select form-select-sm" [(ngModel)]="filterSize" (ngModelChange)="filterItems()">
                <option value="">All Sizes</option>
                <option *ngFor="let size of sizes" [value]="size">{{ size }}</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Desktop: Table view -->
        <div class="table-wrapper desktop-table">
          <table class="modern-table w-100">
            <thead>
              <tr>
                <th>Costume</th>
                <th>Size</th>
                <th>Cost Price</th>
                <th>Rental Price</th>
                <th>Deposit</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody *ngIf="!isLoading && filteredItems.length > 0">
              <tr *ngFor="let item of filteredItems" (click)="onView(item)" class="clickable-row">
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <img [src]="item.newVariantDto?.costumeVariantImage?.image1 || 'assets/placeholder.png'" class="preview-img" alt="Costume">
                    <div>
                      <div class="product-primary fw-bold">{{ item.newVariantDto?.costumeVariant?.variantDescription }}</div>
                      <small class="text-muted">SN: {{ item.costumeDto.serialNumber }}</small>
                    </div>
                  </div>
                </td>
                <td><span class="badge bg-light text-dark">{{ item.costumeDto.size }}</span></td>
                <td>₹{{ item.costumeDto.costPrice }}</td>
                <td><span class="fw-bold text-primary">₹{{ item.costumeDto.rentalPrice }}</span></td>
                <td>₹{{ item.costumeDto.deposit }}</td>
                <td>
                  <span class="status-pill px-2 py-1" [ngClass]="getStatusClass(item.costumeDto.status)">
                    {{ item.costumeDto.status }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons justify-content-end">
                    <button class="icon-button view" (click)="onView(item); $event.stopPropagation()" title="View Details"><i class="bi bi-eye"></i></button>
                    <button *ngIf="!showDeleted" class="icon-button edit" (click)="onEdit(item); $event.stopPropagation()" title="Edit Costume"><i class="bi bi-pencil"></i></button>
                    <button *ngIf="!showDeleted" class="icon-button delete" (click)="onDelete(item); $event.stopPropagation()" title="Delete Costume"><i class="bi bi-trash"></i></button>
                    
                    <button *ngIf="showDeleted" class="icon-button restore" (click)="onRestore(item); $event.stopPropagation()" title="Restore Costume"><i class="bi bi-arrow-counterclockwise"></i></button>
                    <button *ngIf="showDeleted" class="icon-button delete-perm" (click)="onPermanentDelete(item); $event.stopPropagation()" title="Delete Permanently"><i class="bi bi-x-circle"></i></button>
                  </div>
                </td>
              </tr>
            </tbody>
            <tbody *ngIf="isLoading">
               <tr><td colspan="7" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>
            </tbody>
            <tbody *ngIf="!isLoading && filteredItems.length === 0">
              <tr>
                <td colspan="7" class="text-center py-4 text-muted">
                  <div class="empty-state">
                    <i class="bi bi-inboxes display-6"></i>
                    <p class="mt-2 mb-0">No costumes found matching filters.</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile: Card list view -->
        <div class="mobile-card-list">
          <div *ngIf="isLoading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
          <div *ngIf="!isLoading && filteredItems.length === 0" class="text-center py-4 text-muted">
            <i class="bi bi-inboxes display-6"></i>
            <p class="mt-2 mb-0">No costumes found.</p>
          </div>
          <div *ngIf="!isLoading && filteredItems.length > 0" class="card-list-container">
            <div *ngFor="let item of filteredItems" class="costume-card" (click)="onView(item)">
              <!-- Top: Image + Name + SN -->
              <div class="costume-card-top">
                <img [src]="item.newVariantDto?.costumeVariantImage?.image1 || 'assets/placeholder.png'" class="costume-card-img" alt="Costume">
                <div class="costume-card-title">
                  <div class="costume-card-name">{{ item.newVariantDto?.costumeVariant?.variantDescription }}</div>
                  <div class="costume-card-sn">SN: {{ item.costumeDto.serialNumber }}</div>
                </div>
              </div>
              <!-- Middle: Price table -->
              <div class="costume-card-table-wrapper">
                <table class="costume-card-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Cost</th>
                      <th>Rental</th>
                      <th>Deposit</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{{ item.costumeDto.size }}</td>
                      <td>₹{{ item.costumeDto.costPrice }}</td>
                      <td class="rental-price">₹{{ item.costumeDto.rentalPrice }}</td>
                      <td>₹{{ item.costumeDto.deposit }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <!-- Bottom: Status + Actions -->
              <div class="costume-card-bottom">
                <span class="status-pill px-2 py-1" [ngClass]="getStatusClass(item.costumeDto.status)">
                  {{ item.costumeDto.status }}
                </span>
                <div class="costume-card-actions">
                  <button *ngIf="!showDeleted" class="icon-button edit" (click)="onEdit(item); $event.stopPropagation()" title="Edit"><i class="bi bi-pencil"></i></button>
                  <button *ngIf="!showDeleted" class="icon-button delete" (click)="onDelete(item); $event.stopPropagation()" title="Delete"><i class="bi bi-trash"></i></button>
                  <button *ngIf="showDeleted" class="icon-button restore" (click)="onRestore(item); $event.stopPropagation()" title="Restore"><i class="bi bi-arrow-counterclockwise"></i></button>
                  <button *ngIf="showDeleted" class="icon-button delete-perm" (click)="onPermanentDelete(item); $event.stopPropagation()" title="Delete Permanently"><i class="bi bi-x-circle"></i></button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="pagination-container d-flex justify-content-between align-items-center mt-3 p-2 bg-light rounded border">
          <div class="d-flex align-items-center gap-3">
            <div class="d-flex align-items-center gap-2">
              <span class="small text-muted">Rows per page:</span>
              <select class="form-select form-select-sm w-auto" [(ngModel)]="pageSize" (change)="onPageSizeChange()">
                <option [ngValue]="5">5</option>
                <option [ngValue]="10">10</option>
                <option [ngValue]="20">20</option>
                <option [ngValue]="50">50</option>
              </select>
            </div>
          </div>
          
          <div class="pagination-buttons d-flex gap-1">
            <button class="btn btn-sm btn-outline-secondary" [disabled]="currentPage === 0" (click)="onPageChange(0)" title="First Page">
              <i class="bi bi-chevron-double-left"></i>
            </button>
            <button class="btn btn-sm btn-outline-secondary" [disabled]="currentPage === 0" (click)="onPageChange(currentPage - 1)">
              <i class="bi bi-chevron-left"></i>
            </button>
            <div class="d-flex align-items-center px-3 small fw-bold">
              Page {{ currentPage + 1 }} of {{ totalPages || 1 }}
            </div>
            <button class="btn btn-sm btn-outline-secondary" [disabled]="currentPage >= totalPages - 1" (click)="onPageChange(currentPage + 1)">
              <i class="bi bi-chevron-right"></i>
            </button>
            <button class="btn btn-sm btn-outline-secondary" [disabled]="currentPage >= totalPages - 1" (click)="onPageChange(totalPages - 1)" title="Last Page">
              <i class="bi bi-chevron-double-right"></i>
            </button>
          </div>
        </div>

      </div>

      <!-- Modal -->
      <div class="modal fade" [class.show]="isModalOpen" [style.display]="isModalOpen ? 'block' : 'none'" *ngIf="isModalOpen" (click)="closeModal()">
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable" (click)="$event.stopPropagation()">
          <div class="modal-content border-0 shadow-lg" style="border-radius: 12px; overflow: hidden;">
            <div class="modal-body p-0">
               <app-add-product 
                 [mode]="modalMode" 
                 [initialData]="selectedItem"
                 (saved)="onSaved()"
                 (cancelled)="closeModal()">
               </app-add-product>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop fade" [class.show]="isModalOpen" *ngIf="isModalOpen"></div>
    </div>
  `,
  styles: [`
    .surface-card { background: white; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #eee; }
    .modern-table { border-collapse: separate; border-spacing: 0; }
    .modern-table th { background: #f8f9fa; padding: 0.75rem; font-weight: 600; border-bottom: 2px solid #dee2e6; color: #495057; font-size: 0.9rem; }
    .modern-table td { padding: 0.5rem 0.75rem; border-bottom: 1px solid #eee; vertical-align: middle; font-size: 0.95rem; }
    
    .clickable-row:hover { background-color: #fcfcfc; cursor: pointer; }
    
    .action-buttons { display: flex; gap: 0.25rem; }
    .icon-button { border: none; background: #f8f9fa; padding: 0.25rem; border-radius: 6px; cursor: pointer; transition: all 0.2s; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; }
    .icon-button.view { color: #0d6efd; }
    .icon-button.edit { color: #fd7e14; }
    .icon-button.delete { color: #dc3545; }
    .icon-button.restore { color: #28a745; }
    .icon-button.delete-perm { color: #c2255c; }
    .icon-button:hover { background: #e9ecef; }
    
    .preview-img { width: 36px; height: 36px; object-fit: cover; border-radius: 6px; border: 1px solid #eee; }
    .category-chip { background: #e7f5ff; color: #228be6; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
    .status-pill { border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
    .status-available { background: #e6fcf5; color: #0ca678; }
    .status-rented { background: #fff4e6; color: #fd7e14; }
    .status-maintenance { background: #f1f3f5; color: #868e96; }
    
    .count-badge { background: #7A1F2A; color: white; padding: 0.25rem 0.6rem; border-radius: 50px; font-weight: 600; font-size: 0.85rem; }
    .modal-backdrop.show { opacity: 0.5; }

    ::ng-deep .swal2-icon {
      border: none !important;
      background: transparent !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      overflow: visible !important;
      margin: 1.25em auto 0 !important;
    }
    ::ng-deep .swal2-icon .swal2-icon-content {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 100% !important;
      height: 100% !important;
    }

    /* Mobile card list & Mobile-only elements: hidden on desktop */
    .mobile-card-list { display: none; }
    .mobile-only-ctrl { display: none; }
    .mobile-search-bar { display: none; }

    /* ===== Card Styles (used on mobile) ===== */
    .card-list-container { display: flex; flex-direction: column; gap: 0.6rem; }

    .costume-card {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 1px 8px rgba(0,0,0,0.07);
      border: 1px solid #f0f0f0;
      padding: 0.75rem;
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.15s;
    }
    .costume-card:hover { box-shadow: 0 3px 14px rgba(0,0,0,0.12); transform: translateY(-1px); }

    /* Top: image + name + SN */
    .costume-card-top {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      margin-bottom: 0.6rem;
    }
    .costume-card-img {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      object-fit: cover;
      border: 1px solid #eee;
      flex-shrink: 0;
    }
    .costume-card-title { flex: 1; min-width: 0; }
    .costume-card-name {
      font-weight: 700;
      font-size: 0.88rem;
      color: #212529;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .costume-card-sn {
      font-size: 0.72rem;
      color: #888;
      margin-top: 0.1rem;
    }

    /* Middle: Price table */
    .costume-card-table-wrapper {
      background: #f9fafb;
      border-radius: 8px;
      padding: 0.5rem;
      margin-bottom: 0.6rem;
    }
    .costume-card-table {
      width: 100%;
      border-collapse: collapse;
      text-align: center;
    }
    .costume-card-table th {
      font-size: 0.72rem;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      font-weight: 500;
      padding-bottom: 0.3rem;
      border-bottom: 1px solid #eaeaea;
    }
    .costume-card-table td {
      font-size: 0.82rem;
      font-weight: 600;
      color: #333;
      padding-top: 0.3rem;
    }
    .rental-price {
      color: #0d6efd;
      font-weight: 700;
    }

    /* Bottom: status + actions */
    .costume-card-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .costume-card-actions {
      display: flex;
      gap: 0.25rem;
    }
    .costume-card-actions .icon-button {
      width: 32px;
      height: 32px;
      border-radius: 8px;
    }

    /* ===== RESPONSIVE: Tablet (max-width: 768px) ===== */
    @media (max-width: 768px) {
      .px-0.py-3 { padding: 0.25rem 0 !important; }
      .surface-card { padding: 1rem 0.5rem; border-radius: 0; box-shadow: none; border-left: none; border-right: none; }

      /* Hide title and desktop controls on mobile */
      .header-title { display: none !important; }
      .desktop-only-ctrl { display: none !important; }
      /* Higher specificity for buttons inside header-actions */
      .header-actions .desktop-only-ctrl { display: none !important; }
      .header-actions > .btn.desktop-only-ctrl { display: none !important; }

      /* Show mobile-only elements */
      .mobile-only-ctrl { display: block !important; }
      .mobile-search-bar { display: block !important; width: 100%; }

      /* Header layout: search row 1, actions row 2 */
      .surface-header .d-flex {
        flex-direction: column;
        align-items: stretch !important;
        gap: 0.75rem;
      }

      /* Action buttons row: Total, Bin, Add Costume - same height */
      .header-actions {
        flex-direction: row !important;
        flex-wrap: nowrap;
        width: 100%;
        justify-content: space-between;
        gap: 0.4rem !important;
      }
      .header-actions .count-badge,
      .header-actions > .btn {
        white-space: nowrap;
        font-size: 0.78rem;
        flex: 1 1 0;
        text-align: center;
        justify-content: center;
        height: 32px;
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        gap: 0.25rem;
        padding: 0.25rem 0.4rem;
        border-radius: 6px;
      }
      .header-actions .count-badge {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        height: 32px;
        font-size: 0.78rem;
        padding: 0.2rem 0.5rem;
      }

      /* Search bar: pill style */
      .search-bar-mobile { border-radius: 50px; overflow: hidden; }
      .search-bar-mobile .input-group-text { border-radius: 50px 0 0 50px; border-color: #dee2e6; }
      .search-bar-mobile .form-control { border-radius: 0 50px 50px 0; border-color: #dee2e6; }
      .search-bar-mobile .form-control:focus { box-shadow: 0 0 0 2px rgba(13,110,253,0.15); border-color: #86b7fe; }

      /* Mobile filter row 3: 35% / 25% / 40% */
      .mobile-filter-col { padding: 0 0.25rem; }
      .mobile-col-35 { flex: 0 0 35%; max-width: 35%; }
      .mobile-col-25 { flex: 0 0 25%; max-width: 25%; }
      .mobile-col-40 { flex: 0 0 40%; max-width: 40%; }

      .filter-toolbar .form-select { height: 32px; font-size: 0.8rem; }

      /* Hide table on mobile, show card list */
      .desktop-table { display: none !important; }
      .mobile-card-list { display: block !important; }

      .modern-table th, .modern-table td { padding: 0.5rem; font-size: 0.85rem; }
      .modern-table th { white-space: nowrap; }
      h2.fs-4 { font-size: 1.1rem !important; }
      .preview-img { width: 32px; height: 32px; }
      .pagination-container { flex-direction: column; gap: 0.75rem; align-items: stretch !important; }
      .pagination-container > div:first-child { justify-content: center; }
      .pagination-buttons { justify-content: center; }
      .modal-dialog { margin: 0.5rem; max-width: calc(100% - 1rem); }
      .icon-button { min-width: 32px; min-height: 32px; }
    }

    /* ===== RESPONSIVE: Mobile (max-width: 480px) ===== */
    @media (max-width: 480px) {
      .px-0.py-3 { padding: 0.25rem 0 !important; }
      .surface-card { padding: 0.75rem 0.5rem; border-radius: 0; box-shadow: none; border-left: none; border-right: none; }
      h2.fs-4 { font-size: 1rem !important; }
      .count-badge { font-size: 0.75rem; padding: 0.2rem 0.5rem; }
      .btn-sm { font-size: 0.75rem; padding: 0.25rem 0.5rem; }
      .modern-table th, .modern-table td { padding: 0.4rem 0.5rem; font-size: 0.8rem; }
      .preview-img { width: 28px; height: 28px; }
      .icon-button { width: 32px; height: 32px; }
      .status-pill { font-size: 0.7rem; }
      .product-primary { font-size: 0.8rem; }
      .modal-dialog { margin: 0.25rem; max-width: calc(100% - 0.5rem); }
    }
  `]
})
export class ManageCostumesComponent implements OnInit {
  items: CompleteCostumeDto[] = [];
  filteredItems: CompleteCostumeDto[] = [];
  isLoading = true;
  isModalOpen = false;
  modalMode: 'ADD' | 'EDIT' | 'VIEW' = 'ADD';
  selectedItem: CompleteCostumeDto | null = null;
  Math = Math;

  searchTerm = '';
  filterCategory = '';
  filterVariant = '';
  filterSize = '';
  categories: any[] = [];
  allVariants: NewVariantDto[] = [];
  variantOptions: NewVariantDto[] = [];
  sizes: string[] = [];
  categoryMap: Map<number, string> = new Map();

  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  showDeleted = false;
  // Sorting state
  sortOldNew: 'NEW' | 'OLD' = 'NEW';
  sortBy: string = '';

  toggleSortOldNew(): void {
    this.sortOldNew = this.sortOldNew === 'NEW' ? 'OLD' : 'NEW';
    this.filterItems();
  }

  onSortByChange(): void {
    this.filterItems();
  }

  // Internal collection for all items matching filters
  private allFilteredItems: CompleteCostumeDto[] = [];

  constructor(
    private costumeAdminService: CostumeAdminService,
    private categoryService: CategoryService,
    private variantService: VariantService,
    private router: Router
  ) { }

  navigateToAdd(): void {
    this.router.navigate(['/admin/add-product/costume'], { queryParams: { mode: 'costume' } });
  }

  ngOnInit(): void {
    this.loadItems();
    this.loadCategories();
    this.loadAllVariants();
  }

  loadAllVariants(): void {
    this.variantService.getAllVariants().subscribe(res => {
      this.allVariants = res.data || [];
      this.variantOptions = [...this.allVariants];
    });
  }

  onCategoryChange(): void {
    const catId = Number(this.filterCategory);
    if (!this.filterCategory) {
      this.variantOptions = [...this.allVariants];
    } else {
      this.variantOptions = this.allVariants.filter(v => v.costumeVariant.categoryId === catId);
    }

    // Reset variant filter if it's not in the new options
    if (this.filterVariant && !this.variantOptions.find(v => v.costumeVariant.id === Number(this.filterVariant))) {
      this.filterVariant = '';
    }

    this.filterItems();
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe(res => {
      this.categories = res.data || [];
      // Build map for efficient name lookup
      this.categoryMap.clear();
      this.categories.forEach(cat => {
        this.categoryMap.set(cat.id, cat.categoryName);
      });
      // Re-apply filter/sort now that we have names
      this.filterItems();
    });
  }

  loadItems(): void {
    this.isLoading = true;
    const apiCall = this.showDeleted
      ? this.costumeAdminService.findAllDeletedCostumes()
      : this.costumeAdminService.findAllCostumes();

    apiCall.subscribe({
      next: (res) => {
        if (res.data) {
          this.items = res.data || [];

          // Convert image filenames to full URLs for display
          this.items.forEach(item => this.convertImageFilenamesToUrls(item));
          this.extractSizes();
          this.filterItems();
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        console.error('Error loading items:', err);
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePagedItems();
  }

  onPageSizeChange(): void {
    this.currentPage = 0;
    this.filterItems();
  }

  toggleDeletedView(): void {
    this.showDeleted = !this.showDeleted;
    this.currentPage = 0;
    this.loadItems();
  }

  extractSizes(): void {
    const sizeSet = new Set<string>();
    this.items.forEach(item => {
      if (item.costumeDto.size) sizeSet.add(item.costumeDto.size);
    });
    this.sizes = Array.from(sizeSet).sort();
  }

  filterItems(): void {
    // 1. Filter
    this.allFilteredItems = this.items.filter(item => {
      const matchesSearch = !this.searchTerm ||
        item.newVariantDto?.costumeVariant?.variantDescription?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.costumeDto.serialNumber?.toString().includes(this.searchTerm) ||
        item.newVariantDto?.costumeVariant?.style?.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesCategory = !this.filterCategory ||
        item.newVariantDto?.costumeVariant?.categoryId === Number(this.filterCategory);

      const matchesVariant = !this.filterVariant ||
        item.costumeDto.costumeVariantId === Number(this.filterVariant);

      const matchesSize = !this.filterSize ||
        item.costumeDto.size === this.filterSize;

      const isDeleted = (item.costumeDto as any).isDeleted === true || (item.costumeDto as any).deleted === true;
      return matchesSearch && matchesCategory && matchesVariant && matchesSize && (this.showDeleted ? isDeleted : !isDeleted);
    });

    // 2. Sorting
    this.allFilteredItems.sort((a, b) => {
      let comparison = 0;

      switch (this.sortBy) {
        case 'description':
          const descA = a.newVariantDto?.costumeVariant?.variantDescription || '';
          const descB = b.newVariantDto?.costumeVariant?.variantDescription || '';
          comparison = descA.localeCompare(descB);
          break;
        case 'size':
          const sizeA = a.costumeDto.size || '';
          const sizeB = b.costumeDto.size || '';
          comparison = sizeA.localeCompare(sizeB, undefined, { numeric: true });
          break;
        case 'costPrice':
          comparison = (a.costumeDto.costPrice || 0) - (b.costumeDto.costPrice || 0);
          break;
        case 'rentalPrice':
          comparison = (a.costumeDto.rentalPrice || 0) - (b.costumeDto.rentalPrice || 0);
          break;
        case 'deposit':
          comparison = (a.costumeDto.deposit || 0) - (b.costumeDto.deposit || 0);
          break;
        default:
          comparison = 0;
      }

      // If sortBy values are equal, fallback to ID/Serial Number for stability
      if (comparison === 0) {
        const idA = a.costumeDto.id || 0;
        const idB = b.costumeDto.id || 0;
        comparison = idA - idB;
      }

      // Apply Old/New sorting (Direction)
      // NEW First means descending order (largest ID/Date first)
      // OLD First means ascending order (smallest ID/Date first)
      return this.sortOldNew === 'NEW' ? -comparison : comparison;
    });

    // 3. Update pagination metadata
    this.totalElements = this.allFilteredItems.length;
    this.totalPages = Math.ceil(this.totalElements / this.pageSize);

    // Ensure current page is valid after filtering
    if (this.currentPage >= this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages - 1;
    } else if (this.totalPages === 0) {
      this.currentPage = 0;
    }

    // 4. Update the actual display slice
    this.updatePagedItems();
  }

  updatePagedItems(): void {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.filteredItems = this.allFilteredItems.slice(startIndex, endIndex);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'AVAILABLE': return 'status-available';
      case 'RENTED': return 'status-rented';
      case 'DAMAGED':
      case 'UNDER_REPAIR': return 'status-maintenance';
      default: return '';
    }
  }

  onView(item: CompleteCostumeDto): void {
    this.selectedItem = item;
    this.modalMode = 'VIEW';
    this.isModalOpen = true;
  }

  onEdit(item: CompleteCostumeDto): void {
    this.selectedItem = item;
    this.modalMode = 'EDIT';
    this.isModalOpen = true;
  }

  onDelete(item: CompleteCostumeDto): void {
    const popupHtml = `<div class="mb-2">Serial Number: <b>${item.costumeDto.serialNumber}</b></div>
                       <div class="fs-5">"${item.newVariantDto?.costumeVariant?.variantDescription}"</div>`;

    Swal.fire({
      title: 'Delete this costume?',
      html: popupHtml,
      icon: 'warning',
      iconHtml: getEmojiHtml(EMOJI_ICONS.WARNING),
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!',
      didRender: () => {
        const confirmBtn = Swal.getConfirmButton();
        const cancelBtn = Swal.getCancelButton();
        const iconContent = Swal.getIconContent();

        if (confirmBtn && cancelBtn && iconContent) {
          confirmBtn.addEventListener('mouseenter', () => { iconContent.innerHTML = getEmojiHtml(EMOJI_ICONS.TRASH); });
          confirmBtn.addEventListener('mouseleave', () => { iconContent.innerHTML = getEmojiHtml(EMOJI_ICONS.WARNING); });

          cancelBtn.addEventListener('mouseenter', () => { iconContent.innerHTML = getEmojiHtml(EMOJI_ICONS.ALERT); });
          cancelBtn.addEventListener('mouseleave', () => { iconContent.innerHTML = getEmojiHtml(EMOJI_ICONS.WARNING); });
        }
      }
    }).then((result) => {
      if (result.isConfirmed) {
        if (item.costumeDto.id) {
          this.costumeAdminService.softDeleteCostume(item.costumeDto.id).subscribe({
            next: () => {
              Swal.fire('Deleted!', 'Costume has been deleted.', 'success');
              this.loadItems();
            },
            error: (err: any) => {
              Swal.fire('Error', err.error?.message || 'Failed to delete costume', 'error');
            }
          });
        }
      }
    });
  }

  onRestore(item: CompleteCostumeDto): void {
    Swal.fire({
      title: 'Restore Costume?',
      text: `Do you want to restore costume with SN ${item.costumeDto.serialNumber}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      confirmButtonText: 'Yes, restore it!'
    }).then((result) => {
      if (result.isConfirmed) {
        if (item.costumeDto.id) {
          this.costumeAdminService.undeleteCostume(item.costumeDto.id).subscribe({
            next: () => {
              Swal.fire('Restored!', 'Costume has been restored to active storage.', 'success');
              this.loadItems();
            },
            error: (err: any) => {
              Swal.fire('Error', err.error?.message || 'Failed to restore costume', 'error');
            }
          });
        }
      }
    });
  }

  onPermanentDelete(item: CompleteCostumeDto): void {
    Swal.fire({
      title: 'PERMANENT DELETE?',
      text: `This will permanently remove costume (SN: ${item.costumeDto.serialNumber}) and its parts from the database. This action CANNOT be undone!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, delete permanently!'
    }).then((result) => {
      if (result.isConfirmed) {
        if (item.costumeDto.id) {
          this.costumeAdminService.permanentlyDeleteCostume(item.costumeDto.id).subscribe({
            next: () => {
              Swal.fire('Permanently Deleted!', 'Costume has been removed from database.', 'success');
              this.loadItems();
            },
            error: (err: any) => {
              Swal.fire('Error', err.error?.message || 'Failed to permanently delete costume', 'error');
            }
          });
        }
      }
    });
  }

  onSaved(): void {
    this.closeModal();
    this.currentPage = 0;
    this.loadItems();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedItem = null;
  }

  /**
   * Convert image filenames from backend to full URLs for display
   */
  private convertImageFilenamesToUrls(item: CompleteCostumeDto): void {
    const imageEndpoint = `${environment.apiUrl}/api/variant/image?name=`;
    const isAlreadyUrl = (str: string) => str.startsWith('http') || str.startsWith('data:');

    // Convert variant images
    if (item.newVariantDto?.costumeVariantImage?.image1 && !isAlreadyUrl(item.newVariantDto.costumeVariantImage.image1)) {
      item.newVariantDto.costumeVariantImage.image1 = imageEndpoint + item.newVariantDto.costumeVariantImage.image1;
    }
    if (item.newVariantDto?.costumeVariantImage?.image2 && !isAlreadyUrl(item.newVariantDto.costumeVariantImage.image2)) {
      item.newVariantDto.costumeVariantImage.image2 = imageEndpoint + item.newVariantDto.costumeVariantImage.image2;
    }
    if (item.newVariantDto?.costumeVariantImage?.image3 && !isAlreadyUrl(item.newVariantDto.costumeVariantImage.image3)) {
      item.newVariantDto.costumeVariantImage.image3 = imageEndpoint + item.newVariantDto.costumeVariantImage.image3;
    }

    // Convert part images
    if (item.newVariantDto?.costumeVariantPartsList) {
      item.newVariantDto.costumeVariantPartsList.forEach(part => {
        if (part.partImage && !isAlreadyUrl(part.partImage)) {
          part.partImage = imageEndpoint + part.partImage;
        }
      });
    }
  }
}

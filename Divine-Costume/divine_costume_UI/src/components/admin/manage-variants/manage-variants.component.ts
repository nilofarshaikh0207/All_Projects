import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VariantService } from '../../../services/variant.service';
import { CategoryService } from '../../../services/category.service';
import { NewVariantDto } from '../../../models/variant.model';
import { AdminAddFormsComponent } from '../admin-add-forms/admin-add-forms.component';
import { PagedResponse } from '../../../models/paged-response.model';
import { EMOJI_ICONS, getEmojiHtml } from '../../../models/emoji-icons.model';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-manage-variants',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminAddFormsComponent],
  template: `
    <div class="px-0 py-3">
      <div class="surface-card">
        <div class="surface-header mb-3">
          <div class="d-flex justify-content-between align-items-center w-100">
            <div class="header-title">
              <h2 class="mb-0 fs-4">Manage Variants</h2>
            </div>
            <!-- Mobile search bar: shows where title is on mobile -->
            <div class="mobile-search-bar">
              <div class="input-group input-group-sm search-bar">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search"></i></span>
                <input type="text" class="form-control border-start-0 ps-0" placeholder="Search variants..." [(ngModel)]="searchTerm" (input)="onFilterChange()">
              </div>
            </div>
            <div class="d-flex gap-3 align-items-center header-actions">
              <div class="d-flex align-items-center gap-2 desktop-only-sort">
                 <i class="bi bi-sort-alpha-down text-primary"></i>
                <select class="form-select form-select-sm w-auto" [(ngModel)]="sortBy" (change)="onSortByChange()">
                  <option value="">Date</option>
                  <option value="description">Description</option>
                  <option value="style">Style</option>
                  <option value="pieces">Pieces</option>
                </select>
                <button class="btn btn-sm btn-outline-primary d-flex align-items-center gap-1" (click)="toggleSortOldNew()" title="Sort Direction">
                  <i class="bi" [class.bi-sort-numeric-down]="sortOldNew === 'NEW'" [class.bi-sort-numeric-up-alt]="sortOldNew === 'OLD'"></i>
                  {{ sortOldNew === 'NEW' ? 'Desc' : 'Asc' }}
                </button>
              </div>

              <div class="count-badge">Total: {{ totalElements }}</div>
              <button class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2" (click)="toggleDeletedView()" [class.active]="showDeleted" title="View deleted variants">
                <i class="bi" [class.bi-trash]="!showDeleted" [class.bi-arrow-left-circle]="showDeleted"></i>
                {{ showDeleted ? 'Back to Active' : 'Bin' }}
              </button>
              <button class="btn btn-sm btn-primary d-flex align-items-center gap-2" (click)="navigateToAdd()" *ngIf="!showDeleted">
                 <i class="bi bi-plus-lg"></i>
                 Add Variant
               </button>
            </div>
          </div>
        </div>

        <div class="filter-toolbar mb-3">
          <div class="row g-2">
            <div class="col-md-4 col-12 desktop-only-search">
              <div class="input-group input-group-sm search-bar">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search"></i></span>
                <input type="text" class="form-control border-start-0 ps-0" placeholder="Search variants..." [(ngModel)]="searchTerm" (input)="onFilterChange()">
              </div>
            </div>
            <!-- Mobile filter row: All Categories (40%), Sort By (30%), Asc/Desc (30%) -->
            <div class="mobile-filter-col mobile-filter-categories mobile-only-sort">
              <select class="form-select form-select-sm" [(ngModel)]="selectedCategoryId" (change)="onCategoryChange()">
                <option [value]="0">All Categories</option>
                <option *ngFor="let cat of categories" [value]="cat.id">{{cat.categoryName}}</option>
              </select>
            </div>
            <div class="mobile-filter-col mobile-filter-sortby mobile-only-sort">
              <select class="form-select form-select-sm" [(ngModel)]="sortBy" (change)="onSortByChange()">
                <option value="">Date</option>
                <option value="description">Description</option>
                <option value="style">Style</option>
                <option value="pieces">Pieces</option>
              </select>
            </div>
            <div class="mobile-filter-col mobile-filter-dir mobile-only-sort">
              <button class="btn btn-sm btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-1" (click)="toggleSortOldNew()">
                <i class="bi" [class.bi-sort-numeric-down]="sortOldNew === 'NEW'" [class.bi-sort-numeric-up-alt]="sortOldNew === 'OLD'"></i>
                {{ sortOldNew === 'NEW' ? 'Desc' : 'Asc' }}
              </button>
            </div>
            <div class="col-md-2 desktop-only-search">
              <select class="form-select form-select-sm" [(ngModel)]="selectedCategoryId" (change)="onCategoryChange()">
                <option [value]="0">All Categories</option>
                <option *ngFor="let cat of categories" [value]="cat.id">{{cat.categoryName}}</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Desktop: Table view -->
        <div class="table-wrapper desktop-table">
          <table class="modern-table w-100">
            <thead>
              <tr>
                <th>Preview</th>
                <th>Description</th>
                <th>Category</th>
                <th>Style</th>
                <th>Colors</th>
                <th>Pieces</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody *ngIf="!isLoading && filteredVariants.length > 0">
              <tr *ngFor="let v of filteredVariants" (click)="onView(v)" class="clickable-row">
                <td>
                  <img [src]="v.costumeVariantImage?.image1 || 'assets/placeholder.png'" class="preview-img" alt="Variant Preview">
                </td>
                <td><span class="product-primary fw-bold">{{ v.costumeVariant.variantDescription }}</span></td>
                <td><span class="category-chip">{{ getCategoryName(v.costumeVariant.categoryId) }}</span></td>
                <td>{{ v.costumeVariant.style }}</td>
                <td>
                  <div class="d-flex gap-1" *ngIf="v.costumeVariant">
                    <span *ngIf="v.costumeVariant.primaryColor" class="color-dot" [style.background]="v.costumeVariant.primaryColor" [title]="v.costumeVariant.primaryColor"></span>
                    <span *ngIf="v.costumeVariant.secondaryColor" class="color-dot" [style.background]="v.costumeVariant.secondaryColor" [title]="v.costumeVariant.secondaryColor"></span>
                    <span *ngIf="v.costumeVariant.tertiaryColor" class="color-dot" [style.background]="v.costumeVariant.tertiaryColor" [title]="v.costumeVariant.tertiaryColor"></span>
                  </div>
                </td>
                <td><span class="badge bg-light text-dark">{{ v.costumeVariant.noOfPieces }} pcs</span></td>
                <td>
                  <div class="action-buttons justify-content-end">
                    <button class="icon-button view" (click)="onView(v); $event.stopPropagation()" title="View Details"><i class="bi bi-eye"></i></button>
                    <button *ngIf="!showDeleted" class="icon-button edit" (click)="onEdit(v); $event.stopPropagation()" title="Edit Variant"><i class="bi bi-pencil"></i></button>
                    <button *ngIf="!showDeleted" class="icon-button delete" (click)="onDelete(v); $event.stopPropagation()" title="Delete Variant"><i class="bi bi-trash"></i></button>
                    <button *ngIf="showDeleted" class="icon-button restore" (click)="onRestore(v); $event.stopPropagation()" title="Restore Variant"><i class="bi bi-arrow-counterclockwise"></i></button>
                  </div>
                </td>
              </tr>
            </tbody>
            <tbody *ngIf="isLoading">
               <tr><td colspan="7" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>
            </tbody>
            <tbody *ngIf="!isLoading && filteredVariants.length === 0">
               <tr><td colspan="7" class="text-center py-4 text-muted">No variants found matching criteria.</td></tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile: Card list view -->
        <div class="mobile-card-list">
          <div *ngIf="isLoading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
          <div *ngIf="!isLoading && filteredVariants.length === 0" class="text-center py-4 text-muted">No variants found.</div>
          <div *ngIf="!isLoading && filteredVariants.length > 0" class="card-list-container">
            <div *ngFor="let v of filteredVariants" class="variant-card" (click)="onView(v)">
              <div class="variant-card-img">
                <img [src]="v.costumeVariantImage?.image1 || 'assets/placeholder.png'" alt="Preview">
              </div>
              <div class="variant-card-info">
                <div class="variant-card-name">{{ v.costumeVariant.variantDescription }}</div>
                <div class="variant-card-meta">
                  <span class="category-chip">{{ getCategoryName(v.costumeVariant.categoryId) }}</span>
                  <span *ngIf="v.costumeVariant.style" class="style-tag">{{ v.costumeVariant.style }}</span>
                  <span class="pieces-tag">{{ v.costumeVariant.noOfPieces }} pcs</span>
                </div>
              </div>
              <div class="variant-card-actions">
                <button *ngIf="!showDeleted" class="icon-button edit" (click)="onEdit(v); $event.stopPropagation()" title="Edit"><i class="bi bi-pencil"></i></button>
                <button *ngIf="!showDeleted" class="icon-button delete" (click)="onDelete(v); $event.stopPropagation()" title="Delete"><i class="bi bi-trash"></i></button>
                <button *ngIf="showDeleted" class="icon-button restore" (click)="onRestore(v); $event.stopPropagation()" title="Restore"><i class="bi bi-arrow-counterclockwise"></i></button>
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
               <app-admin-add-forms 
                 activeForm="variant" 
                 [mode]="modalMode" 
                 [initialData]="selectedVariant"
                 (saved)="onSaved()"
                 (cancelled)="closeModal()">
               </app-admin-add-forms>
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
    .icon-button { 
      border: none; 
      background: #f8f9fa; 
      padding: 0.25rem; 
      border-radius: 6px; 
      cursor: pointer; 
      transition: all 0.2s; 
      width: 30px; 
      height: 30px; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
    }
    .icon-button.view { color: #0d6efd; }
    .icon-button.edit { color: #e6a817; }
    .icon-button.delete { color: #dc3545; }
    .icon-button.restore { color: #28a745; }
    .icon-button:hover { background: #e9ecef; transform: translateY(-1px); }
    
    .preview-img { width: 36px; height: 36px; object-fit: cover; border-radius: 6px; border: 1px solid #eee; }
    .color-dot { width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.1); display: inline-block; }
    .category-chip { background: #e7f5ff; color: #228be6; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
    
    .count-badge { background: #7A1F2A; color: white; padding: 0.25rem 0.6rem; border-radius: 50px; font-weight: 600; font-size: 0.85rem; }
    .table-wrapper { overflow-x: auto; }
    .product-primary { color: #212529; }
    
    .modal-backdrop.show { opacity: 0.5; }
    .filter-item select { width: 180px; }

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

    /* Mobile card list: hidden on desktop */
    .mobile-card-list { display: none; }

    /* Card styles */
    .variant-card {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      background: #fff;
      border-radius: 10px;
      box-shadow: 0 1px 6px rgba(0,0,0,0.08);
      border: 1px solid #f0f0f0;
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.15s;
    }
    .variant-card:hover { box-shadow: 0 3px 12px rgba(0,0,0,0.12); transform: translateY(-1px); }
    .card-list-container { display: flex; flex-direction: column; gap: 0.5rem; }

    .variant-card-img img {
      width: 44px;
      height: 44px;
      border-radius: 8px;
      object-fit: cover;
      border: 1px solid #eee;
      flex-shrink: 0;
    }
    .variant-card-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .variant-card-name {
      font-weight: 600;
      font-size: 0.85rem;
      color: #212529;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .variant-card-meta {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      flex-wrap: wrap;
    }
    .style-tag {
      background: #f3e8ff;
      color: #7c3aed;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      font-size: 0.7rem;
      font-weight: 600;
    }
    .pieces-tag {
      background: #f0f0f0;
      color: #555;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      font-size: 0.7rem;
      font-weight: 500;
    }
    .variant-card-actions {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      flex-shrink: 0;
    }

    /* Mobile-only elements: hidden on desktop */
    .mobile-only-sort { display: none; }
    .mobile-search-bar { display: none; }

    /* ===== RESPONSIVE: Tablet (max-width: 768px) ===== */
    @media (max-width: 768px) {
      .px-0.py-3 { padding: 0.25rem 0 !important; }
      .surface-card { padding: 1rem 0.5rem; border-radius: 0; box-shadow: none; border-left: none; border-right: none; }

      /* Hide title and desktop search on mobile */
      .header-title { display: none !important; }
      .desktop-only-sort { display: none !important; }
      .desktop-only-search { display: none !important; }
      /* Higher specificity to ensure desktop sort buttons are hidden even inside header-actions */
      .header-actions .desktop-only-sort { display: none !important; }

      /* Show mobile-only elements */
      .mobile-only-sort { display: block !important; }
      .mobile-search-bar { display: block !important; width: 100%; }

      /* Header layout: search on row 1, actions on row 2 */
      .surface-header .d-flex {
        flex-direction: column;
        align-items: stretch !important;
        gap: 0.75rem;
      }

      /* Action buttons row: Total, Bin, Add Variant - same height, one line */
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

      /* Mobile filter row: 40% / 30% / 30% */
      .mobile-filter-col { padding: 0 0.25rem; }
      .mobile-filter-categories { flex: 0 0 45%; max-width: 45%; }
      .mobile-filter-sortby { flex: 0 0 30%; max-width: 30%; }
      .mobile-filter-dir { flex: 0 0 25%; max-width: 25%; }

      /* Search bar: pill style */
      .search-bar { border-radius: 50px; overflow: hidden; }
      .search-bar .input-group-text { border-radius: 50px 0 0 50px; border-color: #dee2e6; }
      .search-bar .form-control { border-radius: 0 50px 50px 0; border-color: #dee2e6; }
      .search-bar .form-control:focus { box-shadow: 0 0 0 2px rgba(13,110,253,0.15); border-color: #86b7fe; }

      /* Filter toolbar: 3-col for Category, Sort By, Asc/Desc */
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
      .icon-button { min-width: 32px; min-height: 32px; width: 32px; height: 32px; }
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
      .category-chip { font-size: 0.7rem; padding: 0.15rem 0.4rem; }
      .color-dot { width: 10px; height: 10px; }
      .modal-dialog { margin: 0.25rem; max-width: calc(100% - 0.5rem); }
    }
  `]
})
export class ManageVariantsComponent implements OnInit {
  variants: NewVariantDto[] = [];
  filteredVariants: NewVariantDto[] = [];
  allFilteredVariants: NewVariantDto[] = [];
  categories: any[] = [];
  selectedCategoryId = 0;
  searchTerm = '';
  isLoading = true;
  isModalOpen = false;
  modalMode: 'ADD' | 'EDIT' | 'VIEW' = 'ADD';
  selectedVariant: NewVariantDto | null = null;
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  Math = Math;
  showDeleted = false;
  // Sorting state
  sortOldNew: 'NEW' | 'OLD' = 'NEW';
  sortBy: string = '';

  toggleSortOldNew(): void {
    this.sortOldNew = this.sortOldNew === 'NEW' ? 'OLD' : 'NEW';
    this.applyFilter();
  }

  onSortByChange(): void {
    this.applyFilter();
  }

  constructor(
    private variantService: VariantService,
    private categoryService: CategoryService,
    private router: Router
  ) { }

  navigateToAdd(): void {
    this.router.navigate(['/admin/add-product/costume'], { queryParams: { mode: 'variant' } });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadVariants();
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe(res => this.categories = res.data || []);
  }

  loadVariants(): void {
    this.isLoading = true;
    const apiCall = this.showDeleted
      ? this.variantService.getAllDeletedVariants()
      : this.variantService.getAllVariants();

    apiCall.subscribe({
      next: (res) => {
        if (res.data) {
          this.variants = res.data || [];

          // Convert image filenames to full URLs for display
          this.variants.forEach(variant => this.convertImageFilenamesToUrls(variant));
          this.applyFilter();
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.variants = [];
        this.applyFilter();
        console.error('Error loading variants:', err);
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePagedItems();
  }

  onPageSizeChange(): void {
    this.currentPage = 0;
    this.applyFilter();
  }

  onCategoryChange(): void {
    // const categoryId = Number(this.selectedCategoryId); // No longer need to filter variant options here

    this.currentPage = 0;
    this.applyFilter();
  }

  onFilterChange(): void {
    this.currentPage = 0;
    this.applyFilter();
  }

  toggleDeletedView(): void {
    this.showDeleted = !this.showDeleted;
    this.currentPage = 0;
    this.loadVariants(); // Reload data from appropriate endpoint
  }

  applyFilter(): void {
    const categoryId = Number(this.selectedCategoryId);
    const searchLow = this.searchTerm.toLowerCase();

    // 1. Filter
    this.allFilteredVariants = this.variants.filter(v => {
      const matchesCategory = categoryId === 0 || v.costumeVariant.categoryId === categoryId;

      const matchesSearch = !this.searchTerm ||
        v.costumeVariant.variantDescription?.toLowerCase().includes(searchLow) ||
        v.costumeVariant.style?.toLowerCase().includes(searchLow);

      const vObj = v.costumeVariant as any;
      const isDeleted = vObj.isDeleted === true || vObj.deleted === true;
      return matchesCategory && matchesSearch && (this.showDeleted ? isDeleted : !isDeleted);
    });

    // 2. Sorting
    this.allFilteredVariants.sort((a, b) => {
      let comparison = 0;

      switch (this.sortBy) {
        case 'description':
          const descA = a.costumeVariant.variantDescription || '';
          const descB = b.costumeVariant.variantDescription || '';
          comparison = descA.localeCompare(descB);
          break;
        case 'style':
          const styleA = a.costumeVariant.style || '';
          const styleB = b.costumeVariant.style || '';
          comparison = styleA.localeCompare(styleB);
          break;
        case 'pieces':
          comparison = (a.costumeVariant.noOfPieces || 0) - (b.costumeVariant.noOfPieces || 0);
          break;
        default:
          comparison = 0;
      }

      // If sortBy values are equal, fallback to ID for stability
      if (comparison === 0) {
        const idA = a.costumeVariant.id || 0;
        const idB = b.costumeVariant.id || 0;
        comparison = idA - idB;
      }

      // Apply Ascending/Descending (Direction)
      // NEW First (Descending) means largest ID/value first
      // OLD First (Ascending) means smallest ID/value first
      return this.sortOldNew === 'NEW' ? -comparison : comparison;
    });

    // 3. Update pagination metadata
    this.totalElements = this.allFilteredVariants.length;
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
    this.filteredVariants = this.allFilteredVariants.slice(startIndex, endIndex);
  }

  getCategoryName(id: number): string {
    const cat = this.categories.find(c => c.id === id);
    return cat ? cat.categoryName : 'Unknown';
  }

  onView(v: NewVariantDto): void {
    this.selectedVariant = v;
    this.modalMode = 'VIEW';
    this.isModalOpen = true;
  }

  onEdit(v: NewVariantDto): void {
    this.selectedVariant = v;
    this.modalMode = 'EDIT';
    this.isModalOpen = true;
  }

  onDelete(v: NewVariantDto): void {
    if (!v.costumeVariant.id) return;

    this.variantService.getCostumeCount(v.costumeVariant.id).subscribe({
      next: (res) => {
        const count = res.data || 0;
        let popupHtml = `<div class="mb-2">"${v.costumeVariant.variantDescription}"</div>`;

        if (count > 0) {
          popupHtml += `<div class="small"><span class="text-danger fw-bold">⚠️ WARNING:</span> Has ${count} linked costumes will also hidden.</div>`;
        }

        Swal.fire({
          title: 'Delete this variant?',
          html: popupHtml,
          icon: 'warning',
          iconHtml: getEmojiHtml(EMOJI_ICONS.WARNING),
          showCancelButton: true,
          confirmButtonColor: '#dc3545',
          cancelButtonColor: '#6c757d',
          confirmButtonText: count > 0 ? 'Yes, delete all!' : 'Yes, delete it!',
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
            this.variantService.deleteVariant(v.costumeVariant.id!).subscribe({
              next: (res) => {
                Swal.fire('Deleted!', res.message || 'Variant and its costumes have been deleted.', 'success');
                this.loadVariants();
              },
              error: (err: any) => {
                Swal.fire('Error', err.error?.message || 'Failed to delete variant', 'error');
              }
            });
          }
        });
      },
      error: (err: any) => {
        console.error('Error fetching costume count:', err);

        // Fallback to simple delete if count fails
        Swal.fire({
          title: 'Delete this variant?',
          html: `<div class="mb-2">"${v.costumeVariant.variantDescription}"</div>`,
          icon: 'warning',
          iconHtml: getEmojiHtml(EMOJI_ICONS.WARNING),
          showCancelButton: true,
          confirmButtonColor: '#dc3545',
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
            this.variantService.deleteVariant(v.costumeVariant.id!).subscribe({
              next: (res) => {
                Swal.fire('Deleted!', res.message || 'Variant has been deleted.', 'success');
                this.loadVariants();
              },
              error: (err: any) => {
                Swal.fire('Error', err.error?.message || 'Failed to delete variant', 'error');
              }
            });
          }
        });
      }
    });
  }

  onRestore(v: NewVariantDto): void {
    Swal.fire({
      title: 'Restore Variant?',
      text: `Do you want to restore variant "${v.costumeVariant.variantDescription}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, restore it!'
    }).then((result) => {
      if (result.isConfirmed) {
        if (v.costumeVariant.id) {
          this.variantService.undeleteVariant(v.costumeVariant.id).subscribe({
            next: (res) => {
              Swal.fire('Restored!', res.message || 'Variant has been restored.', 'success');
              this.loadVariants();
            },
            error: (err: any) => {
              Swal.fire('Error', err.error?.message || 'Failed to restore variant', 'error');
            }
          });
        }
      }
    });
  }

  onSaved(): void {
    this.closeModal();
    this.currentPage = 0;
    this.loadVariants();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedVariant = null;
  }

  private convertImageFilenamesToUrls(variant: NewVariantDto): void {
    const imageEndpoint = `${environment.apiUrl}/api/variant/image?name=`;
    const isAlreadyUrl = (str: string) => str.startsWith('http') || str.startsWith('data:');

    if (variant.costumeVariantImage?.image1 && !isAlreadyUrl(variant.costumeVariantImage.image1)) {
      variant.costumeVariantImage.image1 = imageEndpoint + variant.costumeVariantImage.image1;
    }
    if (variant.costumeVariantImage?.image2 && !isAlreadyUrl(variant.costumeVariantImage.image2)) {
      variant.costumeVariantImage.image2 = imageEndpoint + variant.costumeVariantImage.image2;
    }
    if (variant.costumeVariantImage?.image3 && !isAlreadyUrl(variant.costumeVariantImage.image3)) {
      variant.costumeVariantImage.image3 = imageEndpoint + variant.costumeVariantImage.image3;
    }

    if (variant.costumeVariantPartsList) {
      variant.costumeVariantPartsList.forEach(part => {
        if (part.partImage && !isAlreadyUrl(part.partImage)) {
          part.partImage = imageEndpoint + part.partImage;
        }
      });
    }
  }
}

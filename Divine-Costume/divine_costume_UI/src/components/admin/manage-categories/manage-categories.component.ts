import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CategoryService } from '../../../services/category.service';
import { CategoryResponseDto } from '../../../models/category.model';
import { AdminAddFormsComponent } from '../admin-add-forms/admin-add-forms.component';
import { EMOJI_ICONS, getEmojiHtml } from '../../../models/emoji-icons.model';
import { VariantService } from '../../../services/variant.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-manage-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminAddFormsComponent],
  template: `
    <div class="px-0 py-3">
      <div class="surface-card">
        <div class="surface-header mb-3">
          <div class="d-flex justify-content-between align-items-center w-100">
            <div>
              <h2 class="mb-0 fs-4">Manage Categories</h2>
            </div>
            <div class="d-flex gap-3 align-items-center">
              <div class="count-badge" title="Total Categories">Total: {{ totalElements }}</div>
              <button class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2" (click)="toggleDeletedView()" [class.active]="showDeleted">
                <i class="bi" [class.bi-trash]="!showDeleted" [class.bi-arrow-left-circle]="showDeleted"></i>
                {{ showDeleted ? 'Back to Active' : 'Bin' }}
              </button>
              <button class="btn btn-sm btn-primary d-flex align-items-center gap-2" (click)="navigateToAdd()" *ngIf="!showDeleted">
                <i class="bi bi-plus-lg"></i>
                Add Category
              </button>
            </div>
          </div>
        </div>

        <div class="filter-toolbar mb-3">
          <div class="row g-2">
            <div class="col-md-4">
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search"></i></span>
                <input type="text" class="form-control border-start-0 ps-0" placeholder="Search categories..." [(ngModel)]="searchTerm" (input)="onFilterChange()">
              </div>
            </div>
          </div>
        </div>

        <div class="table-wrapper">
          <table class="modern-table w-100">
            <thead>
              <tr>
                <th style="width: 35%;">Category Name</th>
                <th style="width: 25%;">Short Code</th>
                <th style="width: 20%;">Status</th>
                <th class="text-center" style="width: 120px;">Actions</th>
              </tr>
            </thead>
            <tbody *ngIf="!isLoading && categories.length > 0">
              <tr *ngFor="let cat of categories" class="clickable-row" (click)="onView(cat)">
                <td><span class="product-primary fw-bold">{{ cat.categoryName }}</span></td>
                <td><span class="category-chip">{{ cat.shortCode }}</span></td>
                <td>
                  <span class="status-pill px-2 py-1" [ngClass]="cat.isActive ? 'status-available' : 'status-out'">
                    {{ cat.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons justify-content-center">
                    <button class="icon-button view" (click)="onView(cat); $event.stopPropagation()" title="View Details">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button *ngIf="!showDeleted" class="icon-button edit" (click)="onEdit(cat); $event.stopPropagation()" title="Edit Category">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button *ngIf="!showDeleted" class="icon-button delete" (click)="onDelete(cat); $event.stopPropagation()" title="Delete Category">
                      <i class="bi bi-trash"></i>
                    </button>
                    <button *ngIf="showDeleted" class="icon-button restore" (click)="onRestore(cat); $event.stopPropagation()" title="Restore Category">
                      <i class="bi bi-arrow-counterclockwise"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
            <tbody *ngIf="isLoading">
               <tr><td colspan="5" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>
            </tbody>
            <tbody *ngIf="!isLoading && categories.length === 0">
               <tr>
                 <td colspan="5" class="text-center py-4">
                   <div class="empty-state text-center py-4">
                     <i class="bi bi-inboxes display-6 text-muted"></i>
                     <h3 class="mt-2 fs-5">No categories found</h3>
                     <p class="text-muted mb-0 small">Start by adding a new category from the costume options.</p>
                   </div>
                 </td>
               </tr>
            </tbody>
          </table>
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

      <!-- Edit/View Modal -->
      <div class="modal fade" [class.show]="isModalOpen" [style.display]="isModalOpen ? 'block' : 'none'" *ngIf="isModalOpen" (click)="closeModal()">
        <div class="modal-dialog modal-lg modal-dialog-centered" (click)="$event.stopPropagation()">
          <div class="modal-content border-0 shadow-lg" style="border-radius: 12px; overflow: hidden;">
            <div class="modal-body p-0">
              <app-admin-add-forms 
                activeForm="category" 
                [mode]="modalMode" 
                [initialData]="selectedCategory"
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
    .surface-card { 
      background: white; 
      border-radius: 12px; 
      padding: 1.25rem; 
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
      border: 1px solid #eee;
    }
    .modern-table { border-collapse: separate; border-spacing: 0; }
    .modern-table th { 
      background: #f8f9fa; 
      padding: 0.75rem; 
      font-weight: 600; 
      border-bottom: 2px solid #dee2e6;
      color: #495057;
      color: #495057;
      font-size: 0.9rem;
    }
    .clickable-row:hover { background-color: #fcfcfc; cursor: pointer; }
    .modern-table td { padding: 0.5rem 0.75rem; border-bottom: 1px solid #eee; vertical-align: middle; font-size: 0.95rem; }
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
    .icon-button.edit { color: #fd7e14; }
    .icon-button.delete { color: #dc3545; }
    .icon-button.restore { color: #28a745; }
    .icon-button:hover { filter: brightness(0.9); transform: translateY(-1px); }
    
    .status-pill { border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
    .status-available { background: #e6fcf5; color: #0ca678; }
    .status-out { background: #fff5f5; color: #fa5252; }
    
    .count-badge { 
      background: #7A1F2A; 
      color: white; 
      padding: 0.25rem 0.6rem; 
      border-radius: 50px; 
      font-weight: 600;
      font-size: 0.85rem;
    }
    .serial-badge { background: #e9ecef; padding: 0.2rem 0.4rem; border-radius: 4px; font-family: 'Inter', sans-serif; font-weight: 600; font-size: 0.8rem; }
    .category-chip { background: #e7f5ff; color: #228be6; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
    
    .table-wrapper { overflow-x: auto; }
    .product-primary { color: #212529; }
    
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

    /* ===== RESPONSIVE: Tablet (max-width: 768px) ===== */
    @media (max-width: 768px) {
      .px-0.py-3 { padding: 0.25rem 0 !important; }
      .surface-card { padding: 1rem 0.5rem; border-radius: 0; box-shadow: none; border-left: none; border-right: none; }
      .surface-header .d-flex { flex-direction: column; align-items: flex-start !important; gap: 0.75rem; }
      .surface-header .d-flex .d-flex {
        flex-direction: row !important;
        flex-wrap: nowrap;
        gap: 0.5rem !important;
        align-items: center !important;
        width: 100%;
        justify-content: space-between;
      }
      .surface-header .d-flex .d-flex .count-badge,
      .surface-header .d-flex .d-flex .btn {
        white-space: nowrap;
        font-size: 0.8rem;
        flex: 1 1 0;
        text-align: center;
        justify-content: center;
      }
      .modern-table th, .modern-table td { padding: 0.5rem; font-size: 0.85rem; }
      .modern-table th { white-space: nowrap; }
      h2.fs-4 { font-size: 1.1rem !important; }
      .pagination-container { flex-direction: column; gap: 0.75rem; align-items: stretch !important; }
      .pagination-container > div:first-child { justify-content: center; }
      .pagination-buttons { justify-content: center; }
      .modal-dialog { margin: 0.5rem; max-width: calc(100% - 1rem); }
      .icon-button { min-width: 36px; min-height: 36px; }
      .icon-button.view { display: none !important; }
      .filter-toolbar .col-md-4 { flex: 0 0 100%; max-width: 100%; }
    }

    /* ===== RESPONSIVE: Mobile (max-width: 480px) ===== */
    @media (max-width: 480px) {
      .px-0.py-3 { padding: 0.25rem 0 !important; }
      .surface-card { padding: 0.75rem 0.5rem; border-radius: 0; box-shadow: none; border-left: none; border-right: none; }
      h2.fs-4 { font-size: 1rem !important; }
      .count-badge { font-size: 0.75rem; padding: 0.2rem 0.5rem; }
      .btn-sm { font-size: 0.75rem; padding: 0.25rem 0.5rem; }
      
      .table-wrapper { overflow-x: hidden; }
      .modern-table { table-layout: fixed; width: 100%; }
      .modern-table th { white-space: normal !important; }
      .modern-table th:nth-child(1) { width: 35% !important; }
      .modern-table th:nth-child(2) { width: 25% !important; }
      .modern-table th:nth-child(3) { width: 20% !important; }
      .modern-table th:nth-child(4) { width: 20% !important; }
      .modern-table th, .modern-table td { padding: 0.35rem 0.25rem; font-size: 0.75rem; word-break: break-word; overflow-wrap: break-word; }
      
      .icon-button { width: 28px; height: 28px; min-width: 28px; min-height: 28px; padding: 0.15rem; }
      .action-buttons { flex-wrap: wrap; gap: 0.15rem; }
      .status-pill { font-size: 0.65rem; padding: 0.15rem 0.25rem !important; }
      .category-chip { font-size: 0.65rem; padding: 0.15rem 0.25rem; }
      .modal-dialog { margin: 0.25rem; max-width: calc(100% - 0.5rem); }
    }
  `]
})
export class ManageCategoriesComponent implements OnInit {
  allCategories: CategoryResponseDto[] = [];
  categories: CategoryResponseDto[] = [];
  allFilteredCategories: CategoryResponseDto[] = [];
  searchTerm = '';
  isLoading = true;
  isModalOpen = false;
  modalMode: 'ADD' | 'EDIT' | 'VIEW' = 'ADD';
  selectedCategory: CategoryResponseDto | null = null;
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  Math = Math;
  showDeleted = false;

  constructor(
    private categoryService: CategoryService,
    private variantService: VariantService,
    private router: Router
  ) { }

  navigateToAdd(): void {
    this.router.navigate(['/admin/add-product/costume'], { queryParams: { mode: 'category' } });
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading = true;

    if (this.showDeleted) {
      // Load deleted categories
      this.categoryService.getAllDeletedCategories().subscribe({
        next: (res) => {
          this.allCategories = res.data || [];
          this.applyFilter();
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          console.error('Error loading deleted categories:', err);
        }
      });
    } else {
      // Load active categories
      this.categoryService.getAllCategories().subscribe({
        next: (res) => {
          this.allCategories = res.data || [];
          this.applyFilter();
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          console.error('Error loading categories:', err);
        }
      });
    }
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePagedCategories();
  }

  onPageSizeChange(): void {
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
    this.loadCategories();
  }

  applyFilter(): void {
    const searchLow = this.searchTerm.toLowerCase();

    // Filter by search term only
    this.allFilteredCategories = this.allCategories.filter(cat => {
      const matchesSearch = !this.searchTerm ||
        cat.categoryName?.toLowerCase().includes(searchLow) ||
        cat.shortCode?.toLowerCase().includes(searchLow);

      return matchesSearch;
    });

    // Update pagination metadata
    this.totalElements = this.allFilteredCategories.length;
    this.totalPages = Math.ceil(this.totalElements / this.pageSize);

    // Ensure current page is valid after filtering
    if (this.currentPage >= this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages - 1;
    } else if (this.totalPages === 0) {
      this.currentPage = 0;
    }

    // 4. Update the actual display slice
    this.updatePagedCategories();
  }

  updatePagedCategories(): void {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.categories = this.allFilteredCategories.slice(startIndex, endIndex);
  }

  onView(cat: CategoryResponseDto): void {
    this.selectedCategory = cat;
    this.modalMode = 'VIEW';
    this.isModalOpen = true;
  }

  onEdit(cat: CategoryResponseDto): void {
    this.selectedCategory = cat;
    this.modalMode = 'EDIT';
    this.isModalOpen = true;
  }

  onDelete(cat: CategoryResponseDto): void {
    this.variantService.getVariantsByCategory(cat.id).subscribe({
      next: (res) => {
        const variants = res.data || [];
        const totalVariants = variants.length;
        const totalCostumes = variants.reduce((sum, v) => sum + (v.costumeCount || 0), 0);

        let tableHtml = '';
        if (totalVariants > 0) {
          const tableRows = variants.map(v => `
            <tr>
              <td class="text-start small align-middle" style="padding: 8px; color: #333;">${v.costumeVariant.variantDescription}</td>
              <td class="text-center small fw-bold align-middle" style="padding: 8px; width: 80px; color: #7A1F2A;">${v.costumeCount || 0}</td>
            </tr>
          `).join('');

          tableHtml = `
            <div class="mt-3 text-start shadow-sm" style="max-height: 215px; overflow-y: auto; border: 1px solid #dee2e6; border-radius: 8px; background: #fff;">
              <table class="table table-sm table-hover mb-0" style="font-size: 0.85rem; border-collapse: separate;">
                <thead class="sticky-top" style="z-index: 10;">
                  <tr class="bg-light">
                    <th class="border-bottom" style="padding: 10px 8px; background: #f8f9fa;">Variant Description</th>
                    <th class="text-center border-bottom" style="padding: 10px 8px; width: 100px; background: #f8f9fa;">Costumes</th>
                  </tr>
                </thead>
                <tbody>
                  ${tableRows}
                </tbody>
              </table>
            </div>
            <div class="d-flex justify-content-between p-2 mt-2 bg-light border rounded small fw-bold text-dark" style="font-size: 0.8rem;">
              <span>Variants: ${totalVariants}</span>
              <span>Total Costumes: ${totalCostumes}</span>
            </div>
          `;
        } else {
          tableHtml = `<div class="mt-3 p-2 bg-light rounded small text-muted">No associated variants found.</div>`;
        }

        const popupHtml = `
          <div class="mb-1 fw-bold fs-5">"${cat.categoryName}"</div>
          <div class="small text-danger mb-2">WARNING: Deleting this category will affect all linked items shown below.</div>
          ${tableHtml}
        `;

        Swal.fire({
          title: 'Delete this category?',
          html: popupHtml,
          icon: 'warning',
          iconHtml: getEmojiHtml(EMOJI_ICONS.WARNING),
          showCancelButton: true,
          confirmButtonColor: '#dc3545',
          cancelButtonColor: '#6c757d',
          confirmButtonText: 'Yes, delete it!',
          width: '500px',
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
            this.categoryService.deleteCategory(cat.id).subscribe({
              next: () => {
                Swal.fire('Deleted!', 'Category has been deleted.', 'success');
                this.loadCategories();
              },
              error: (err: any) => {
                Swal.fire('Error', err.error?.message || 'Failed to delete category', 'error');
              }
            });
          }
        });
      },
      error: (err: any) => {
        console.error('Error fetching variants:', err);
        // Fallback for when API fails
        Swal.fire({
          title: 'Delete this category?',
          html: `<div class="mb-2">"${cat.categoryName}"</div><div class="small">This action can't be undone.</div>`,
          icon: 'warning',
          iconHtml: getEmojiHtml(EMOJI_ICONS.WARNING),
          showCancelButton: true,
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
          if (result.isConfirmed) {
            this.categoryService.deleteCategory(cat.id).subscribe({
              next: () => { this.loadCategories(); Swal.fire('Deleted!', 'Category has been deleted.', 'success'); },
              error: (e) => Swal.fire('Error', e.error?.message || 'Failed', 'error')
            });
          }
        });
      }
    });
  }

  onRestore(cat: CategoryResponseDto): void {
    Swal.fire({
      title: 'Restore Category?',
      text: `Do you want to restore category "${cat.categoryName}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, restore it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.categoryService.restoreCategory(cat.id).subscribe({
          next: (res) => {
            Swal.fire('Restored!', 'Category has been restored.', 'success');
            this.loadCategories();
          },
          error: (err: any) => {
            Swal.fire('Error', err.error?.message || 'Failed to restore category', 'error');
          }
        });
      }
    });
  }

  onSaved(): void {
    this.closeModal();
    this.currentPage = 0;
    this.loadCategories();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedCategory = null;
  }
}


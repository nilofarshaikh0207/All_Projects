import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  InventoryService,
  Category,
  VariantDescription,
  Size,
  CostumeInventory,
  ToastMessage
} from '../../../services/inventory.service';
import { CategoryService } from '../../../services/category.service';
import { VariantService } from '../../../services/variant.service';
import { CostumeAdminService } from '../../../services/costume-admin.service';
import { CostumePartsJoinDto, CompleteCostumeDto, CostumePartsDto, NewVariantDto } from '../../../models/costume.model';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-existing-costume',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="existing-costume">
      <div class="page-shell">
        <div class="toast-stack" *ngIf="currentToast">
          <div class="toast" [class]="'toast-' + currentToast.type">
            <div class="toast-content">
              <i class="bi" [class]="getToastIcon(currentToast.type)"></i>
              <span>{{ currentToast.message }}</span>
            </div>
            <button class="toast-close" (click)="inventoryService.clearToast()">
              <i class="bi bi-x"></i>
            </button>
          </div>
        </div>

        <div class="loading-state" *ngIf="isLoading">
          <div class="spinner"></div>
          <p>Loading inventory data...</p>
        </div>

        <section class="surface-card filters-card" *ngIf="!isLoading">
          <div class="filters-body p-4">
            <div class="filters-grid" [class.size-selected]="selectedSize !== null">
              <div class="field-block mob-category" style="flex: 1; min-width: 200px;">
                <label class="field-label" for="category">Category</label>
                <div class="field-control">
                  <select
                    id="category"
                    [(ngModel)]="selectedCategory"
                    (change)="onCategoryChange()"
                    class="dropdown-control"
                    [disabled]="categoriesLoading">
                    <option value="">{{ categoriesLoading ? 'Loading categories...' : 'Select Category' }}</option>
                    <option *ngFor="let category of categories" [value]="category.id">
                      {{ category.categoryName }}
                    </option>
                  </select>
                  <div class="inline-spinner" *ngIf="categoriesLoading">
                    <div class="mini-spinner"></div>
                  </div>
                </div>
              </div>

              <div class="field-block mob-variant" style="flex: 1.5; min-width: 250px;">
                <label class="field-label" for="variant">Variant Description</label>
                <div class="field-control">
                  <select
                    id="variant"
                    [(ngModel)]="selectedVariant"
                    (change)="onVariantChange()"
                    class="dropdown-control"
                    [disabled]="!selectedCategory || variantsLoading">
                    <option value="">{{ variantsLoading ? 'Loading variants...' : 'Select Variant' }}</option>
                    <option *ngFor="let variant of filteredVariants" [value]="variant.id">
                      {{ variant.variantDescription }}
                    </option>
                  </select>
                  <div class="inline-spinner" *ngIf="variantsLoading">
                    <div class="mini-spinner"></div>
                  </div>
                </div>
              </div>

              <div class="field-block mob-clear mobile-clear-block" style="flex: 0.6; min-width: 120px;">
                <label class="field-label mobile-clear-label">&nbsp;</label>
                <button
                  class="btn secondary-action clear-filters-btn"
                  (click)="clearFilters()">
                  <i class="bi bi-arrow-clockwise"></i>
                  {{ selectedSize !== null ? 'Clear' : 'Clear Filters' }}
                </button>
              </div>

              <div class="field-block mob-size" style="flex: 0.8; min-width: 150px;">
                <label class="field-label" for="size">Size</label>
                <div class="field-control">
                  <select
                    id="size"
                    [(ngModel)]="selectedSize"
                    (change)="onSizeChange()"
                    class="dropdown-control"
                    [disabled]="!selectedVariant || sizesLoading">
                    <option [ngValue]="null">{{ sizesLoading ? 'Loading sizes...' : 'Select Size' }}</option>
                    <option *ngFor="let size of filteredSizes" [ngValue]="size.id">
                      {{ size.size }} ({{ size.availableCount }} available)
                    </option>
                  </select>
                  <div class="inline-spinner" *ngIf="sizesLoading">
                    <div class="mini-spinner"></div>
                  </div>
                </div>
              </div>

              <div class="field-block mob-qty mobile-qty-block" *ngIf="selectedSize !== null" style="flex: 1; min-width: 180px;">
                <label class="field-label">Quick Stock Add</label>
                <div class="quick-add-input-group">
                  <input
                    type="number"
                    [(ngModel)]="quickAddQuantity"
                    class="text-input mini-input"
                    min="1"
                    placeholder="Qty"
                    style="flex: 1;">
                  <button
                    class="btn success-action desktop-add-btn"
                    (click)="quickAddStockFromFilter()"
                    [disabled]="quickAddQuantity < 1"
                    style="flex: 1.5;">
                    <i class="bi bi-patch-plus"></i> Add
                  </button>
                </div>
              </div>
              <div class="field-block mob-add mobile-add-block" *ngIf="selectedSize !== null">
                <label class="field-label mobile-add-label">&nbsp;</label>
                <button
                  class="btn success-action mobile-add-btn"
                  (click)="quickAddStockFromFilter()"
                  [disabled]="quickAddQuantity < 1">
                  <i class="bi bi-patch-plus"></i> Add
                </button>
              </div>
            </div>

            <div class="filter-actions desktop-clear">
              <button
                class="btn secondary-action"
                (click)="clearFilters()">
                <i class="bi bi-arrow-clockwise"></i>
                Clear Filters
              </button>
            </div>
          </div>
        </section>

        <section class="surface-card table-card">
          <div class="surface-header table-head p-3">
            <div>
              <h2>Costume Inventory</h2>
            </div>
            <div class="table-stats">
              <span class="stat-chip">
                <i class="bi bi-grid"></i>
                {{ inventoryData.length }} entries
              </span>
              <span class="stat-chip">
                <i class="bi bi-123"></i>
                {{ getTotalCount() }} items
              </span>
            </div>
          </div>

          <div class="table-wrapper desktop-table">
            <table class="modern-table inventory-table" *ngIf="inventoryData.length > 0; else noDataTemplate">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Category</th>
                  <th>Variant</th>
                  <th>Size</th>
                  <th>Current Count</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of inventoryData; let i = index" class="inventory-row" [attr.data-item-id]="item.id">
                  <td class="image-cell">
                    <img
                      [src]="getImageDisplayUrl(item.imageUrl)"
                      [alt]="item.variantDescription"
                      class="costume-image"
                      (error)="onImageError($event)">
                  </td>
                  <td class="category-cell">
                    <span class="category-chip">{{ item.categoryName }}</span>
                  </td>
                  <td class="variant-cell">
                    <div class="variant-text">
                      <span>{{ item.variantDescription }}</span>
                    </div>
                  </td>
                  <td class="size-cell">
                    <span class="size-pill">{{ item.size }}</span>
                  </td>
                  <td class="count-cell">
                    <div class="count-display">
                      <span class="count-number">{{ item.count }}</span>
                      <span class="unit-label">items</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <ng-template #noDataTemplate>
              <div class="empty-state">
                <div class="empty-icon">
                  <i class="bi bi-inbox"></i>
                </div>
                <h3>No inventory data yet</h3>
                <p>Select category, variant, and size to view inventory items.</p>
              </div>
            </ng-template>
          </div>

          <!-- Mobile Card Layout -->
          <div class="mobile-cards-wrapper">
            <div *ngIf="inventoryData.length > 0; else mobileNoDataTemplate" class="mobile-cards-list">
              <div *ngFor="let item of inventoryData; let i = index" class="mobile-inv-card" [attr.data-item-id]="item.id">
                <div class="mobile-card-top">
                  <img
                    [src]="getImageDisplayUrl(item.imageUrl)"
                    [alt]="item.variantDescription"
                    class="mobile-card-img"
                    (error)="onImageError($event)">
                  <div class="mobile-card-info">
                    <span class="mobile-category-badge">{{ item.categoryName }}</span>
                    <span class="mobile-variant-name" [title]="item.variantDescription">{{ item.variantDescription }}</span>
                  </div>
                </div>
                <div class="mobile-card-bottom">
                  <div class="mobile-size-badge">
                    <span class="mobile-size-label">Size</span>
                    <span class="mobile-size-value">{{ item.size }}</span>
                  </div>
                  <div class="mobile-count-badge">
                    <span class="mobile-count-value">{{ item.count }}</span>
                    <span class="mobile-count-label">items</span>
                  </div>
                </div>
              </div>
            </div>
            <ng-template #mobileNoDataTemplate>
              <div class="empty-state mobile-empty">
                <div class="empty-icon">
                  <i class="bi bi-inbox"></i>
                </div>
                <h3>No inventory data yet</h3>
                <p>Select category, variant, and size to view inventory items.</p>
              </div>
            </ng-template>
          </div>
        </section>

        <div class="modal" [class.show]="showAddPartModal" *ngIf="showAddPartModal">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <div>
                  <h5 class="modal-title">Add Costume Part</h5>
                  <span class="modal-subtitle" *ngIf="selectedInventoryItem">
                    {{ selectedInventoryItem.variantDescription }} • Size {{ selectedInventoryItem.size }}
                  </span>
                </div>
                <button type="button" class="btn-close" (click)="closeAddPartModal()"></button>
              </div>
              <div class="modal-body">
                <form>
                  <div class="form-group">
                    <label for="partName">Part Name</label>
                    <input
                      type="text"
                      id="partName"
                      [(ngModel)]="newPart.name"
                      name="partName"
                      class="form-control"
                      placeholder="Enter part name">
                  </div>
                  <div class="form-group">
                    <label for="partDescription">Description</label>
                    <textarea
                      id="partDescription"
                      [(ngModel)]="newPart.description"
                      name="partDescription"
                      class="form-control"
                      rows="3"
                      placeholder="Enter part description"></textarea>
                  </div>
                  <div class="form-group">
                    <label for="partQuantity">Quantity</label>
                    <input
                      type="number"
                      id="partQuantity"
                      [(ngModel)]="newPart.quantity"
                      name="partQuantity"
                      class="form-control"
                      min="1"
                      [max]="selectedInventoryItem?.count || 1">
                  </div>
                </form>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn secondary-action" (click)="closeAddPartModal()">
                  Cancel
                </button>
                <button type="button" class="btn primary-action" (click)="saveCostumePart()">
                  <i class="bi bi-save"></i>
                  Save Part
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .existing-costume {
      min-height: 100vh;
      padding: 0;
      animation: fadeIn 0.4s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-shell {
      max-width: 1280px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: clamp(1.5rem, 2.5vw, 2.5rem);
      position: relative;
    }

    .toast-stack {
      position: fixed;
      top: 24px;
      right: 24px;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      animation: slideIn 0.3s ease;
    }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    .toast {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-width: 300px;
      padding: 1rem 1.5rem;
      border-radius: 16px;
      box-shadow: 0 24px 40px rgba(15, 23, 42, 0.18);
      background: rgba(255, 255, 255, 0.96);
      border-left: 4px solid transparent;
      gap: 1rem;
    }

    .toast-content {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      color: #0f172a;
      font-weight: 600;
    }

    .toast-success { border-left-color: #16a34a; color: #166534; }
    .toast-error { border-left-color: #dc2626; color: #991b1b; }
    .toast-info { border-left-color: #2563eb; color: #1d4ed8; }
    .toast-warning { border-left-color: #f59e0b; color: #b45309; }

    .toast-close {
      border: none;
      background: rgba(241, 245, 249, 0.9);
      width: 32px;
      height: 32px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #0f172a;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .toast-close:hover {
      background: rgba(15, 23, 42, 0.1);
    }

    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: clamp(1rem, 2vw, 1.5rem);
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(148, 163, 184, 0.16);
      backdrop-filter: blur(12px);
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
    }

    .page-header h1 {
      margin: 0;
      font-size: clamp(1.6rem, 3vw, 2.2rem);
      font-weight: 600;
      color: #1f2937;
    }

    .page-header p {
      margin: 0.35rem 0 0;
      color: #64748b;
      font-size: 0.97rem;
    }

    .header-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.75rem 1.1rem;
      border-radius: 18px;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.16) 0%, rgba(59, 130, 246, 0.3) 100%);
      color: #1d4ed8;
      font-weight: 600;
      box-shadow: 0 12px 28px rgba(59, 130, 246, 0.2);
    }

    .header-pill i {
      font-size: 1.1rem;
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      gap: 1.5rem;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 24px;
      border: 1px solid rgba(148, 163, 184, 0.14);
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.1);
      color: #1f2937;
    }

    .spinner {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      border: 6px solid rgba(226, 232, 240, 0.8);
      border-top-color: #6366f1;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .mini-spinner {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 3px solid rgba(226, 232, 240, 0.8);
      border-top-color: #6366f1;
      animation: spin 1s linear infinite;
    }

    .surface-card {
      background: rgba(255, 255, 255, 0.94);
      border-radius: 24px;
      border: 1px solid rgba(148, 163, 184, 0.12);
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.12);
      display: flex;
      flex-direction: column;
      gap: clamp(1.5rem, 2vw, 2rem);
    }

    .surface-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: clamp(1.5rem, 2vw, 1.75rem);
      border-bottom: 1px solid rgba(148, 163, 184, 0.18);
    }

    .surface-header h2 {
      margin: 0;
      font-size: 1.35rem;
      font-weight: 600;
      color: #1e293b;
    }

    .surface-subtitle {
      display: block;
      margin-top: 0.15rem;
      font-size: 0.85rem;
      color: #94a3b8;
    }

    .filters-card .surface-header {
      padding: 1rem clamp(1.2rem, 2vw, 1.8rem) 0.85rem;
    }

    .filters-card h2 {
      font-size: 1.15rem;
    }

    .filters-card {
      gap: 0;
    }

    .filters-body {
      display: flex;
      align-items: flex-end;
      gap: 0.75rem;
      padding: 0 clamp(1.2rem, 2vw, 1.8rem) 1.25rem;
      flex-wrap: wrap;
    }

    .filters-grid {
      display: flex;
      flex: 1;
      gap: 0.75rem;
      align-items: flex-end;
      flex-wrap: wrap;
    }

    .field-block {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .field-label {
      font-weight: 600;
      color: #334155;
      font-size: 0.85rem;
      letter-spacing: 0.01em;
    }

    .field-control {
      position: relative;
    }

    .dropdown-control,
    .text-input,
    .form-control,
    .form-select {
      width: 100%;
      border-radius: 12px;
      border: 1px solid rgba(148, 163, 184, 0.32);
      padding: 0.65rem 0.85rem;
      background: linear-gradient(135deg, rgba(248, 250, 255, 0.95) 0%, rgba(241, 245, 249, 0.95) 100%);
      color: #0f172a;
      font-weight: 500;
      transition: border 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
      font-size: 0.9rem;
    }

    .dropdown-control:focus,
    .text-input:focus,
    .form-control:focus,
    .form-select:focus {
      border-color: rgba(99, 102, 241, 0.65);
      box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.18);
      outline: none;
      transform: translateY(-1px);
      background: #fff;
    }

    .dropdown-control:disabled,
    .text-input:disabled {
      background: rgba(241, 245, 249, 0.65);
      color: #94a3b8;
      cursor: not-allowed;
      border-color: rgba(203, 213, 225, 0.7);
    }

    .inline-spinner {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
    }

    .count-hint {
      padding: 0.6rem 0.8rem;
      border-radius: 12px;
      background: rgba(99, 102, 241, 0.08);
      border-left: 3px solid rgba(99, 102, 241, 0.4);
    }

    .hint-text {
      font-size: 0.85rem;
      color: #4f46e5;
      font-weight: 600;
    }

    .filter-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .quick-add-input-group {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .mini-input {
      max-width: 120px;
      padding: 0.7rem 0.8rem;
    }

    .btn {
      border-radius: 12px;
      font-weight: 600;
      padding: 0.65rem 1.25rem;
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
      border: none;
      cursor: pointer;
      font-size: 0.9rem;
    }

    .btn i {
      font-size: 1.05rem;
    }

    .primary-action {
      background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
      color: #fff;
      box-shadow: 0 18px 32px rgba(79, 70, 229, 0.24);
    }

    .primary-action:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 26px 48px rgba(79, 70, 229, 0.28);
    }

    .secondary-action {
      background: rgba(148, 163, 184, 0.18);
      color: #1f2937;
      border: 1px solid rgba(148, 163, 184, 0.4);
    }

    .secondary-action:hover {
      transform: translateY(-2px);
      box-shadow: 0 18px 36px rgba(148, 163, 184, 0.22);
    }

    .success-action {
      background: rgba(34, 197, 94, 0.16);
      color: #047857;
      border: 1px solid rgba(34, 197, 94, 0.4);
    }

    .success-action:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 18px 32px rgba(34, 197, 94, 0.22);
    }

    .danger-action {
      background: rgba(248, 113, 113, 0.16);
      color: #b91c1c;
      border: 1px solid rgba(248, 113, 113, 0.36);
    }

    .danger-action:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 18px 32px rgba(248, 113, 113, 0.26);
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .btn-sm {
      padding: 0.55rem 1rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .table-card {
      gap: 0;
    }

    .table-head {
      align-items: flex-start;
    }

    .table-stats {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .stat-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.55rem 0.95rem;
      border-radius: 14px;
      background: rgba(99, 102, 241, 0.12);
      color: #3730a3;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .stat-chip i {
      font-size: 1rem;
    }

    .table-wrapper {
      width: 100%;
      padding: 0 clamp(1.5rem, 2vw, 2rem) clamp(1.5rem, 2vw, 2rem);
    }

    .modern-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      min-width: 100%;
      font-size: 0.95rem;
      color: #1e293b;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 18px;
      overflow: hidden;
    }

    .modern-table thead tr {
      background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
    }

    .modern-table th {
      padding: 1rem 1.25rem;
      font-weight: 600;
      text-align: left;
      color: #312e81;
      border-bottom: 1px solid rgba(99, 102, 241, 0.2);
    }

    .modern-table tbody tr {
      transition: background-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
    }

    .modern-table tbody tr:nth-child(even) {
      background: rgba(248, 250, 255, 0.85);
    }

    .modern-table tbody tr:hover {
      background: rgba(238, 242, 255, 0.92);
      transform: translateY(-1px);
      box-shadow: 0 12px 24px rgba(79, 70, 229, 0.08);
    }

    .modern-table td {
      padding: 1rem 1.25rem;
      vertical-align: middle;
      border-bottom: 1px solid rgba(226, 232, 240, 0.7);
    }

    .modern-table tbody tr:last-child td {
      border-bottom: none;
    }

    .image-cell {
      width: 80px;
    }

    .costume-image {
      width: 64px;
      height: 64px;
      object-fit: cover;
      border-radius: 16px;
      border: 1px solid rgba(148, 163, 184, 0.3);
      box-shadow: 0 10px 20px rgba(15, 23, 42, 0.1);
    }

    .category-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.4rem 0.9rem;
      border-radius: 999px;
      background: rgba(14, 165, 233, 0.15);
      color: #0369a1;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .variant-text {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .variant-text span {
      font-weight: 600;
      color: #1f2937;
    }

    .size-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 48px;
      padding: 0.35rem 0.75rem;
      border-radius: 999px;
      background: rgba(15, 118, 110, 0.18);
      color: #0f766e;
      font-weight: 600;
      font-size: 0.85rem;
      letter-spacing: 0.02em;
    }

    .count-display {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.1rem;
    }

    .count-number {
      font-size: 1.15rem;
      font-weight: 700;
      color: #1e293b;
    }

    .unit-label {
      font-size: 0.72rem;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .quick-add-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #f1f5f9;
      padding: 0.35rem;
      border-radius: 12px;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    .stock-mini-input {
      width: 65px;
      border: none;
      background: transparent;
      padding: 0.4rem;
      font-weight: 600;
      color: #334155;
      outline: none;
      text-align: center;
    }

    .btn-add-stock-inline {
      background: #16a34a;
      color: white;
      padding: 0.4rem 0.8rem;
      border-radius: 8px;
      font-size: 0.85rem;
      white-space: nowrap;
    }

    .btn-add-stock-inline:hover:not(:disabled) {
      background: #15803d;
      transform: translateY(-1px);
    }

    .btn-add-stock-inline:disabled {
      background: #94a3b8;
      opacity: 0.5;
    }

    .serial-group {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .serial-tag {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.06);
      color: #475569;
      font-size: 0.78rem;
      font-weight: 600;
    }

    .actions-cell {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      justify-content: flex-end;
    }

    .actions-header {
      text-align: right;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 0.75rem;
      padding: 4rem 1.5rem;
      color: #94a3b8;
    }

    .empty-icon {
      width: 72px;
      height: 72px;
      border-radius: 24px;
      background: rgba(99, 102, 241, 0.14);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #4f46e5;
      font-size: 1.8rem;
      box-shadow: 0 18px 32px rgba(99, 102, 241, 0.18);
    }

    .empty-state h3 {
      margin: 0;
      font-weight: 600;
      color: #1e293b;
    }

    .modal {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1200;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
      padding: 1.5rem;
    }

    .modal.show {
      opacity: 1;
      pointer-events: auto;
    }

    .modal-dialog {
      width: 100%;
      max-width: 520px;
      border-radius: 22px;
      overflow: hidden;
      box-shadow: 0 34px 72px rgba(15, 23, 42, 0.35);
      background: transparent;
    }

    .modal-content {
      border: none;
      border-radius: 22px;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.98);
      display: flex;
      flex-direction: column;
    }

    .modal-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 1.6rem 1.75rem;
      background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
      color: #fff;
    }

    .modal-title {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 600;
    }

    .modal-subtitle {
      display: block;
      margin-top: 0.35rem;
      font-size: 0.85rem;
      opacity: 0.85;
    }

    .btn-close {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      width: 36px;
      height: 36px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .btn-close:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .modal-body {
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      background: #f8fafc;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .form-group label {
      font-weight: 600;
      color: #1f2937;
      font-size: 0.92rem;
    }

    .modal-footer {
      padding: 1.5rem 1.75rem;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 1rem;
      background: rgba(248, 250, 255, 0.82);
    }

    .success-highlight {
      background: rgba(34, 197, 94, 0.15) !important;
      animation: pulse 2s ease;
    }

    @keyframes pulse {
      0%, 100% { background: rgba(34, 197, 94, 0.15); }
      50% { background: rgba(34, 197, 94, 0.3); }
    }

    .confirm-stock-dialog p {
      margin-bottom: 0.5rem;
    }

    .item-summary-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 1rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 999px;
      margin: 0.5rem 0;
      font-weight: 600;
      color: #334155;
    }

    /* ===== Mobile Card Layout - hidden on desktop ===== */
    .mobile-cards-wrapper {
      display: none;
    }

    /* Mobile clear filters block - hidden on desktop */
    .mobile-clear-block {
      display: none;
    }

    /* Mobile add button block - hidden on desktop */
    .mobile-add-block {
      display: none;
    }

    @media (max-width: 992px) {
      .page-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .header-pill {
        align-self: flex-start;
      }

      .filter-actions {
        justify-content: center;
      }

      .table-stats {
        justify-content: flex-start;
      }

      .modal-dialog {
        max-width: 480px;
      }
    }

    @media (max-width: 768px) {
      .existing-costume {
        padding: 0;
      }

      .page-shell {
        gap: 0.75rem;
      }

      /* ===== Filters Card Mobile ===== */
      .surface-card {
        border-radius: 14px;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
        gap: 0;
      }

      .filters-body {
        padding: 0.75rem 0.85rem 0.85rem;
      }

      .filters-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.5rem;
        flex-wrap: unset;
        grid-template-areas:
          "cat var"
          "siz clr";
      }

      .field-block {
        min-width: 0 !important;
        flex: unset !important;
        gap: 0.2rem;
      }

      /* Grid area assignments */
      .field-block.mob-category { grid-area: cat; }
      .field-block.mob-variant  { grid-area: var; }
      .field-block.mob-clear    { grid-area: clr; }
      .field-block.mob-size     { grid-area: siz; }
      .field-block.mob-qty      { grid-area: qty; }
      .field-block.mob-add      { grid-area: add; }

      /* Size selected: Row 1 = cat(3fr) + var(5fr) + clr(2fr), Row 2 = siz + qty + add (equal thirds) */
      .filters-grid.size-selected {
        grid-template-columns: 3fr 5fr 2fr;
        grid-template-areas:
          "cat var clr"
          "siz qty add";
      }

      /* Clear Filters button block styling for mobile */
      .mobile-clear-block {
        display: flex;
        flex-direction: column;
      }

      .mobile-clear-label {
        visibility: hidden;
        font-size: 0.75rem;
        line-height: 1.4;
      }

      /* Show mobile add button block */
      .mobile-add-block {
        display: flex;
        flex-direction: column;
      }

      .mobile-add-label {
        visibility: hidden;
        font-size: 0.75rem;
        line-height: 1.4;
      }

      /* Hide the desktop inline Add button on mobile */
      .desktop-add-btn {
        display: none;
      }

      /* Uniform height for ALL controls on mobile */
      .dropdown-control,
      .text-input,
      .clear-filters-btn,
      .mobile-add-btn,
      .quick-add-input-group .mini-input {
        height: 38px;
        padding: 0 0.7rem;
        font-size: 0.82rem;
        border-radius: 10px;
        box-sizing: border-box;
      }

      .dropdown-control,
      .text-input {
        background: #fff;
        border: 1px solid #e2e8f0;
      }

      .clear-filters-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        background: transparent;
        border: 1px solid #cbd5e1;
        color: #475569;
      }

      .mobile-add-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        background: #7A1F2A;
        color: #fff;
        border: none;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(122, 31, 42, 0.2);
      }

      .mobile-add-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      /* Hide the desktop clear filters on mobile */
      .desktop-clear {
        display: none;
      }

      .field-label {
        font-size: 0.75rem;
        font-weight: 500;
        color: #64748b;
        letter-spacing: 0.02em;
      }

      /* ===== Quick Stock Input on Mobile (full width, no inline button) ===== */
      .quick-add-input-group {
        display: flex;
        gap: 0;
        align-items: center;
      }

      .quick-add-input-group .mini-input {
        max-width: none;
        flex: 1;
        width: 100%;
        border: 1px solid #e2e8f0;
        background: #fff;
      }

      /* ===== Filter Actions Mobile ===== */
      .filter-actions {
        display: none;
      }

      /* ===== Inventory Header Mobile ===== */
      .surface-header.table-head {
        padding: 0.65rem 0.85rem;
        border-bottom: 1px solid #edf2f7;
      }

      .surface-header h2 {
        font-size: 1rem;
        font-weight: 700;
      }

      .table-stats {
        width: auto;
        gap: 0.35rem;
      }

      .stat-chip {
        padding: 0.3rem 0.55rem;
        font-size: 0.7rem;
        border-radius: 8px;
        gap: 0.3rem;
      }

      .stat-chip i {
        font-size: 0.8rem;
      }

      /* ===== Hide Desktop Table on Mobile ===== */
      .desktop-table {
        display: none;
      }

      /* ===== Show Mobile Cards ===== */
      .mobile-cards-wrapper {
        display: block;
        padding: 0 0.6rem 0.85rem;
      }

      .mobile-cards-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .mobile-inv-card {
        background: #f8f9fb;
        border-radius: 12px;
        border: 1px solid #edf2f7;
        padding: 0.7rem;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
        transition: box-shadow 0.2s ease;
      }

      .mobile-inv-card:active {
        box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
      }

      .mobile-card-top {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        margin-bottom: 0.5rem;
      }

      .mobile-card-img {
        width: 48px;
        height: 48px;
        object-fit: cover;
        border-radius: 10px;
        border: 1px solid #e2e8f0;
        flex-shrink: 0;
      }

      .mobile-card-info {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
        min-width: 0;
        flex: 1;
      }

      .mobile-category-badge {
        display: inline-block;
        align-self: flex-start;
        padding: 0.12rem 0.45rem;
        border-radius: 6px;
        background: rgba(14, 165, 233, 0.12);
        color: #0369a1;
        font-weight: 600;
        font-size: 0.65rem;
        letter-spacing: 0.02em;
        line-height: 1.4;
      }

      .mobile-variant-name {
        font-size: 0.82rem;
        font-weight: 600;
        color: #1e293b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
        line-height: 1.3;
      }

      .mobile-card-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 0.4rem;
        border-top: 1px solid #edf2f7;
      }

      .mobile-size-badge {
        display: flex;
        align-items: center;
        gap: 0.3rem;
      }

      .mobile-size-label {
        font-size: 0.68rem;
        color: #94a3b8;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .mobile-size-value {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 32px;
        height: 28px;
        padding: 0 0.45rem;
        border-radius: 999px;
        background: rgba(15, 118, 110, 0.12);
        color: #0f766e;
        font-weight: 700;
        font-size: 0.75rem;
      }

      .mobile-count-badge {
        display: flex;
        align-items: baseline;
        gap: 0.2rem;
      }

      .mobile-count-value {
        font-size: 1.15rem;
        font-weight: 700;
        color: #1e293b;
        line-height: 1;
      }

      .mobile-count-label {
        font-size: 0.65rem;
        color: #94a3b8;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .mobile-empty {
        padding: 2.5rem 1rem;
      }

      .mobile-empty .empty-icon {
        width: 52px;
        height: 52px;
        border-radius: 14px;
        font-size: 1.4rem;
      }

      .mobile-empty h3 {
        font-size: 0.95rem;
      }

      .mobile-empty p {
        font-size: 0.8rem;
      }

      /* ===== Toast Mobile ===== */
      .toast-stack {
        right: 12px;
        left: 12px;
        top: 12px;
      }

      .toast {
        width: 100%;
        min-width: auto;
        padding: 0.65rem 0.85rem;
        border-radius: 10px;
        font-size: 0.82rem;
      }

      /* ===== Modal Mobile ===== */
      .modal {
        padding: 0.75rem;
      }

      .modal-dialog {
        max-width: 100%;
      }

      .modal-header,
      .modal-body,
      .modal-footer {
        padding-left: 1rem;
        padding-right: 1rem;
      }

      .modal-header {
        padding-top: 1rem;
        padding-bottom: 1rem;
      }

      .modal-body {
        padding-top: 1rem;
        padding-bottom: 1rem;
      }

      .modal-footer {
        padding-top: 0.75rem;
        padding-bottom: 0.75rem;
      }
    }

    /* ===== Extra Small Mobile (max-width: 480px) ===== */
    @media (max-width: 480px) {
      .filters-body {
        padding: 0.6rem 0.65rem 0.7rem;
      }

      .surface-header.table-head {
        padding: 0.5rem 0.65rem;
        flex-wrap: wrap;
        gap: 0.35rem;
      }

      .surface-header h2 {
        font-size: 0.9rem;
      }

      .stat-chip {
        padding: 0.2rem 0.4rem;
        font-size: 0.65rem;
      }

      .mobile-cards-wrapper {
        padding: 0 0.5rem 0.7rem;
      }

      .mobile-inv-card {
        padding: 0.6rem;
        border-radius: 10px;
      }

      .mobile-card-img {
        width: 42px;
        height: 42px;
        border-radius: 8px;
      }

      .mobile-variant-name {
        font-size: 0.78rem;
      }

      .mobile-category-badge {
        font-size: 0.6rem;
      }

      .mobile-size-value {
        min-width: 28px;
        height: 24px;
        font-size: 0.7rem;
      }

      .mobile-count-value {
        font-size: 1rem;
      }

      .dropdown-control,
      .text-input {
        padding: 0.45rem 0.6rem;
        font-size: 0.78rem;
      }

      .field-label {
        font-size: 0.7rem;
      }

      .quick-add-input-group .mini-input {
        padding: 0.4rem 0.5rem;
        font-size: 0.78rem;
      }

      .quick-add-input-group .btn.success-action {
        padding: 0.4rem 0.6rem;
        font-size: 0.78rem;
      }

      .filter-actions .btn {
        padding: 0.35rem 0.6rem;
        font-size: 0.72rem;
      }
    }
  `]
})
export class ExistingCostumeComponent implements OnInit, OnDestroy {
  // Data arrays
  categories: any[] = [];
  allVariants: NewVariantDto[] = [];
  allCostumes: CompleteCostumeDto[] = [];
  inventoryData: CostumeInventory[] = [];

  // Filtered arrays based on selections
  filteredVariants: VariantDescription[] = [];
  filteredSizes: Size[] = [];

  // Selected values
  selectedCategory: number | null = null;
  selectedVariant: number | null = null;
  selectedSize: number | null = null;
  selectedCount: number = 0;
  maxAvailableCount: number = 0;
  currentAvailableCount: number = 0;
  quickAddQuantity: number = 1;

  // Loading states
  isLoading: boolean = true;
  categoriesLoading: boolean = false;
  variantsLoading: boolean = false;
  sizesLoading: boolean = false;

  get matchingInventoryItem(): CostumeInventory | null {
    if (!this.selectedCategory || !this.selectedVariant || !this.selectedSize) return null;

    // Use Number() conversions for robustness
    const categoryId = typeof this.selectedCategory === 'string' ? Number(this.selectedCategory) : this.selectedCategory;
    const variantId = typeof this.selectedVariant === 'string' ? Number(this.selectedVariant) : this.selectedVariant;
    const sizeId = typeof this.selectedSize === 'string' ? Number(this.selectedSize) : this.selectedSize;

    const categoryName = this.categories.find(c => c.id === categoryId)?.categoryName || '';
    const variantDesc = this.filteredVariants.find(v => v.id === variantId)?.variantDescription || '';
    const sizeName = this.filteredSizes.find(s => s.id === sizeId)?.size || '';

    return this.inventoryService.findExistingInventoryItem(
      this.inventoryData,
      categoryId!,
      variantId!,
      sizeName,
      categoryName,
      variantDesc
    ) || null;
  }

  // Modal state
  showAddPartModal: boolean = false;
  selectedInventoryItem: CostumeInventory | null = null;
  newPart = {
    name: '',
    description: '',
    quantity: 1
  };

  // Toast and subscriptions
  currentToast: ToastMessage | null = null;
  private subscriptions: Subscription[] = [];

  constructor(
    public inventoryService: InventoryService,
    private costumeAdminService: CostumeAdminService,
    private categoryService: CategoryService,
    private variantService: VariantService
  ) { }

  ngOnInit(): void {
    this.setupToastSubscription();
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.isLoading = true;
    // Sequential load for simplicity or forksJoin for speed
    this.categoryService.getAllCategories().subscribe(catRes => {
      this.categories = catRes.data || [];
      this.variantService.getAllVariants().subscribe(varRes => {
        this.allVariants = varRes.data || [];
        this.costumeAdminService.findAllCostumes().subscribe(costRes => {
          this.allCostumes = costRes.data || [];
          this.refreshInventory();
          this.isLoading = false;
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupToastSubscription(): void {
    const toastSub = this.inventoryService.toast$.subscribe(toast => {
      this.currentToast = toast;
    });
    this.subscriptions.push(toastSub);
  }

  // API calls with proper error handling
  loadCategories(): void {
    this.categoriesLoading = true;
    const categorySub = this.inventoryService.getCategories().subscribe({
      next: (categories: Category[]) => {
        this.categories = this.inventoryService.dedupeCategoriesByName(categories);
        this.categoriesLoading = false;
        this.isLoading = false;
      },
      error: (error: any) => {
        this.categoriesLoading = false;
        this.isLoading = false;
        this.inventoryService.showError('Failed to load categories. Please refresh the page.');
        console.error('Error loading categories:', error);
      }
    });
    this.subscriptions.push(categorySub);
  }

  loadInitialInventory(): void {
    // Initialize with empty array - real data will come from API calls
    this.inventoryData = [];
  }

  // Enhanced event handlers with proper cascading logic
  onCategoryChange(): void {
    this.selectedVariant = null;
    this.selectedSize = null;
    this.selectedCount = 0;
    this.maxAvailableCount = 0;
    this.currentAvailableCount = 0;

    if (this.selectedCategory) {
      const catId = Number(this.selectedCategory);
      this.filteredVariants = this.allVariants
        .filter(v => v.costumeVariant.categoryId === catId)
        .map(v => ({
          id: v.costumeVariant.id!,
          variantDescription: v.costumeVariant.variantDescription,
          style: v.costumeVariant.style
        }));
    } else {
      this.filteredVariants = [];
    }

    this.refreshInventory();
  }

  onVariantChange(): void {
    this.selectedSize = null;
    this.selectedCount = 0;
    this.maxAvailableCount = 0;
    this.currentAvailableCount = 0;

    if (this.selectedVariant) {
      const variantId = Number(this.selectedVariant);
      // Extract sizes from all costumes that match this variant
      const matchingCostumes = this.allCostumes.filter(c => c.costumeDto.costumeVariantId === variantId);
      const sizeSet = new Set<string>();
      matchingCostumes.forEach(c => { if (c.costumeDto.size) sizeSet.add(c.costumeDto.size); });

      this.filteredSizes = Array.from(sizeSet).sort().map((size, index) => ({
        id: variantId * 1000 + index,
        variantId: variantId,
        size: size,
        availableCount: matchingCostumes.filter(c => c.costumeDto.size === size).length
      }));
    } else {
      this.filteredSizes = [];
    }

    this.refreshInventory();
  }

  onSizeChange(): void {
    this.selectedCount = 0;
    if (this.selectedSize !== null) {
      const sizeObj = this.filteredSizes.find(s => s.id === Number(this.selectedSize));
      this.maxAvailableCount = sizeObj?.availableCount || 0;
      this.currentAvailableCount = this.maxAvailableCount;
      this.selectedCount = this.maxAvailableCount > 0 ? this.maxAvailableCount : 1;
    } else {
      this.maxAvailableCount = 0;
      this.currentAvailableCount = 0;
    }
    this.refreshInventory();
  }

  onCountChange(): void {
    if (this.selectedCount < 0) {
      this.selectedCount = 0;
    }
  }

  onTableCountChange(index: number): void {
    const item = this.inventoryData[index];
    if (item.count < 0) {
      item.count = 0;
    }

    // Update backend
    const updateSub = this.inventoryService.updateInventoryCount(item.id, item.count).subscribe({
      next: () => {
        this.inventoryService.showSuccess(`Updated count for ${item.variantDescription} (${item.size})`);
      },
      error: (error: any) => {
        this.inventoryService.showError('Failed to update inventory count.');
        console.error('Error updating count:', error);
      }
    });
    this.subscriptions.push(updateSub);
  }

  // Enhanced utility methods
  canAddToTable(): boolean {
    const result = !!(this.selectedCategory && this.selectedVariant && this.selectedSize && (this.selectedCount > 0 || this.quickAddQuantity > 0));
    console.log('🔍 canAddToTable check:', {
      selectedCategory: this.selectedCategory,
      selectedVariant: this.selectedVariant,
      selectedSize: this.selectedSize,
      selectedCount: this.selectedCount,
      result: result
    });
    return result;
  }

  addToInventoryTable(): void {
    // Falls back to quickAddQuantity if selectedCount is not set (since we moved the input)
    if (this.selectedCount <= 0 && this.quickAddQuantity > 0) {
      this.selectedCount = this.quickAddQuantity;
    }

    // Force recompilation - Updated with type conversion fixes
    console.log('🔵 addToInventoryTable called');
    console.log('Selected values:', {
      category: this.selectedCategory,
      variant: this.selectedVariant,
      size: this.selectedSize,
      count: this.selectedCount
    });

    if (!this.canAddToTable()) {
      console.log('❌ canAddToTable returned false');
      return;
    }

    // Convert string IDs to numbers for comparison (HTML select returns strings)
    const categoryId = typeof this.selectedCategory === 'string' ? Number(this.selectedCategory) : this.selectedCategory;
    const variantId = typeof this.selectedVariant === 'string' ? Number(this.selectedVariant) : this.selectedVariant;

    const category = this.categories.find(c => c.id === categoryId);
    const variant = this.filteredVariants.find(v => v.id === variantId);
    const size = this.filteredSizes.find(s => s.id === this.selectedSize);

    console.log('Found objects:', { category, variant, size });

    if (category && variant && size) {
      // Check for existing item with same category+variant+size
      const existing = this.inventoryService.findExistingInventoryItem(
        this.inventoryData,
        categoryId!,
        variantId!,
        size.size,
        category.categoryName,
        variant.variantDescription
      );

      console.log('Existing item:', existing);
      console.log('Inventory data:', this.inventoryData);

      if (existing) {
        const previousCount = existing.count;
        console.log('Previous count:', previousCount, 'New count:', this.selectedCount);

        // Check if count is being increased
        if (this.selectedCount > previousCount) {
          const additional = this.selectedCount - previousCount;
          console.log('🔼 Increasing count by:', additional);

          Swal.fire({
            title: 'Cloning Costume Data...',
            text: 'Fetching details from existing item to ensure consistency.',
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading(); }
          });

          const fetchSub = this.costumeAdminService.findCostumeById(existing.id).subscribe({
            next: (res) => {
              if (!res.data) {
                Swal.fire('Error', 'Could not fetch existing costume details.', 'error');
                return;
              }
              const existingFull = res.data;
              const payload: CostumePartsJoinDto[] = [{
                costumeDto: {
                  costumeVariantId: variantId!,
                  size: size.size,
                  costPrice: existingFull.costumeDto.costPrice,
                  rentalPrice: existingFull.costumeDto.rentalPrice,
                  deposit: existingFull.costumeDto.deposit,
                  quantity: additional,
                  status: 'AVAILABLE' as any,
                  isDeleted: false
                },
                costumePartsDto: (existingFull.costumePartsDto || []).map(p => ({
                  costumeVariantPartsId: p.costumeVariantPartsId,
                  costPrice: p.costPrice,
                  rentalPrice: p.rentalPrice,
                  deposit: p.deposit,
                  status: 'AVAILABLE' as any,
                  isDeleted: false
                }))
              }];

              const addSub = this.costumeAdminService.addNewCostume(payload).subscribe({
                next: (response) => {
                  console.log('✅ API Response:', response);
                  this.inventoryService.showSuccess(`✅ Successfully added ${additional} items for ${variant.variantDescription} (Size: ${size.size})`);

                  // Refresh inventory to get actual data including new serial numbers
                  this.refreshInventory();
                  this.selectedCount = 0;
                  this.quickAddQuantity = 1;
                },
                error: (error: any) => {
                  console.error('❌ API Error:', error);
                  this.inventoryService.showError('❌ Failed to add stock. Please try again.');
                }
              });
              this.subscriptions.push(addSub);
            },
            error: (error: any) => {
              console.error('❌ Fetch Error:', error);
              this.inventoryService.showError('❌ Failed to fetch original costume data.');
            }
          });
          this.subscriptions.push(fetchSub);
        } else if (this.selectedCount < previousCount) {
          // Handle count decrease (just show info message)
          console.log('🔽 Count decrease detected');
          this.inventoryService.showInfo(`ℹ️ Count decrease is not supported. Current count: ${previousCount}. To reduce, please delete individual entries.`);
          this.clearFilters();
        } else {
          // Count is the same, no change needed
          console.log('➡️ Count is the same');
          this.inventoryService.showInfo('ℹ️ Count is already set to this value. No changes made.');
          this.clearFilters();
        }
      } else {
        console.log('🆕 Creating new entries (initialization)');

        Swal.fire({
          title: 'Initializing Costume...',
          text: 'Checking for existing variant data to use as template.',
          allowOutsideClick: false,
          didOpen: () => { Swal.showLoading(); }
        });

        // Try to find ANY existing costume of this variant to use as a "template" for prices and parts
        const templateSub = this.costumeAdminService.getCostumesByVariant(variant.variantDescription).subscribe({
          next: (res) => {
            let template: CompleteCostumeDto | null = null;
            if (res.data && res.data.length > 0) {
              template = res.data[0]; // Use the first one found as template
              console.log('📋 Found template costume for cloning:', template);
            }

            const payload: CostumePartsJoinDto[] = [{
              costumeDto: {
                costumeVariantId: variantId!,
                size: size.size,
                costPrice: template ? template.costumeDto.costPrice : 0,
                rentalPrice: template ? template.costumeDto.rentalPrice : 0,
                deposit: template ? template.costumeDto.deposit : 0,
                quantity: this.selectedCount,
                status: 'AVAILABLE' as any,
                isDeleted: false
              },
              costumePartsDto: template
                ? (template.costumePartsDto || []).map((p: CostumePartsDto) => ({
                  costumeVariantPartsId: p.costumeVariantPartsId,
                  costPrice: p.costPrice,
                  rentalPrice: p.rentalPrice,
                  deposit: p.deposit,
                  status: 'AVAILABLE' as any,
                  isDeleted: false
                }))
                : [] // If no template, we'll have to rely on backend or manual entry later (though we should ideally fetch variant parts)
            }];

            const addSub = this.costumeAdminService.addNewCostume(payload).subscribe({
              next: () => {
                Swal.fire('Success!', `Successfully initialized ${this.selectedCount} entries.`, 'success');
                this.refreshInventory();
                this.selectedCount = 0;
                this.quickAddQuantity = 1;
              },
              error: (err) => {
                console.error('Init error:', err);
                this.inventoryService.showError('❌ Failed to initialize stock.');
              }
            });
            this.subscriptions.push(addSub);
          },
          error: (err) => {
            console.error('Template fetch error:', err);
            // Fallback to empty parts if template fetch fails
            this.inventoryService.showInfo('Proceeding with default prices (Template fetch failed).');
          }
        });
        this.subscriptions.push(templateSub);
      }
    } else {
      console.log('❌ Missing category, variant, or size');
    }
  }

  highlightRow(item: CostumeInventory): void {
    // Add success animation class temporarily
    setTimeout(() => {
      const rowElement = document.querySelector(`[data-item-id="${item.id}"]`);
      if (rowElement) {
        rowElement.classList.add('success-highlight');
        setTimeout(() => {
          rowElement.classList.remove('success-highlight');
        }, 2000);
      }
    }, 100);
  }

  clearFilters(): void {
    this.selectedCategory = null;
    this.selectedVariant = null;
    this.selectedSize = null;
    this.selectedCount = 0;
    this.maxAvailableCount = 0;
    this.currentAvailableCount = 0;
    this.filteredVariants = [];
    this.filteredSizes = [];
    this.inventoryData = [];
  }

  removeFromTable(index: number): void {
    const item = this.inventoryData[index];
    this.inventoryData.splice(index, 1);
    this.inventoryService.showInfo(`Removed ${item.variantDescription} (${item.size}) from table`);
  }

  getTotalCount(): number {
    return this.inventoryData.reduce((total, item) => total + item.count, 0);
  }

  getCountHint(): string {
    if (this.selectedSize && this.selectedCount > 0) {
      // Convert string IDs to numbers for comparison
      const categoryId = typeof this.selectedCategory === 'string' ? Number(this.selectedCategory) : this.selectedCategory;
      const variantId = typeof this.selectedVariant === 'string' ? Number(this.selectedVariant) : this.selectedVariant;

      const category = this.categories.find(c => c.id === categoryId);
      const variant = this.filteredVariants.find(v => v.id === variantId);
      const sizeObj = this.filteredSizes.find(s => s.id === this.selectedSize);

      const existing = this.inventoryService.findExistingInventoryItem(
        this.inventoryData,
        categoryId!,
        variantId!,
        sizeObj?.size || '',
        category?.categoryName,
        variant?.variantDescription
      );

      if (existing) {
        return `Current: ${existing.count} → New: ${this.selectedCount}`;
      } else {
        return `New entry: ${this.selectedCount} items`;
      }
    }
    return '';
  }

  addStockToExisting(item: CostumeInventory): void {
    const additional = item.newQuantityToAdd;
    if (!additional || additional < 1) {
      this.inventoryService.showError('Please enter a valid count to add.');
      return;
    }
    this.performQuickAddStockConfirmation(item, additional);
  }

  quickAddStockFromFilter(): void {
    console.log('💎 quickAddStockFromFilter called. Qty:', this.quickAddQuantity);
    const item = this.matchingInventoryItem;
    console.log('🔍 Matching item for quick add:', item);

    if (item) {
      console.log('✅ Matches existing item. Proceeding with duplication.');
      this.performQuickAddStockConfirmation(item, this.quickAddQuantity);
    } else {
      console.log('🆕 No match in current view. Proceeding with initialization.');
      this.selectedCount = this.quickAddQuantity;
      this.addToInventoryTable();
    }
  }

  private performQuickAddStockConfirmation(item: CostumeInventory, additional: number): void {
    Swal.fire({
      title: 'Confirm Quick Add',
      html: `
         <div class="confirm-stock-dialog">
           <p>Are you sure you want to add <strong>${additional}</strong> more items?</p>
           <div class="item-summary-pill">
             <span>${item.variantDescription}</span>
             <span class="badge bg-primary">Size: ${item.size}</span>
           </div>
           <p class="text-muted mt-2"><small>Total count will become <strong>${item.count + additional}</strong>.</small></p>
         </div>
       `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Add Stock',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#94a3b8',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.performAddStockToExisting(item, additional);
      }
    });
  }

  private performAddStockToExisting(item: CostumeInventory, additional: number): void {
    Swal.fire({
      title: 'Cloning Costume Data...',
      text: 'Fetching details from existing item to ensure consistency.',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    // 1. Fetch full details of the existing costume to "take all related data"
    this.costumeAdminService.findCostumeById(item.id).subscribe({
      next: (res) => {
        if (!res.data) {
          Swal.fire('Error', 'Could not fetch existing costume details.', 'error');
          return;
        }

        const existingFull = res.data;

        // 2. Build payload using exact data from the fetched costume
        const payload: CostumePartsJoinDto[] = [{
          costumeDto: {
            costumeVariantId: item.variantId!,
            size: item.size,
            costPrice: existingFull.costumeDto.costPrice,
            rentalPrice: existingFull.costumeDto.rentalPrice,
            deposit: existingFull.costumeDto.deposit,
            quantity: additional,
            status: 'AVAILABLE' as any,
            isDeleted: false
          },
          // Map existing parts to new DTOs (Prices/Status will be preserved)
          costumePartsDto: (existingFull.costumePartsDto || []).map(p => ({
            costumeVariantPartsId: p.costumeVariantPartsId,
            costPrice: p.costPrice,
            rentalPrice: p.rentalPrice,
            deposit: p.deposit,
            status: 'AVAILABLE' as any,
            isDeleted: false
          }))
        }];

        Swal.fire({
          title: 'Updating Inventory...',
          didOpen: () => { Swal.showLoading(); },
          allowOutsideClick: false
        });

        this.costumeAdminService.addNewCostume(payload).subscribe({
          next: () => {
            Swal.fire('Success!', `Successfully added ${additional} items to the inventory.`, 'success');

            // Refresh to get new serial numbers and sync with backend
            this.refreshInventory();
            this.quickAddQuantity = 1;

            // Manual count update for immediate UI feedback
            item.count += additional;
            item.newQuantityToAdd = undefined;
            this.highlightRow(item);
          },
          error: (err) => {
            console.error('Add stock error:', err);
            Swal.fire('Error', 'Failed to update inventory. Please try again later.', 'error');
          }
        });
      },
      error: (err: any) => {
        console.error('Fetch error:', err);
        Swal.fire('Error', 'Failed to fetch original costume data.', 'error');
      }
    });
  }

  refreshInventory(): void {
    const catId = this.selectedCategory ? Number(this.selectedCategory) : null;
    const varId = this.selectedVariant ? Number(this.selectedVariant) : null;
    const sizeId = this.selectedSize !== null ? Number(this.selectedSize) : null;
    const sizeName = sizeId !== null ? this.filteredSizes.find(s => s.id === sizeId)?.size : null;

    // Original behavior: show nothing if no category is selected
    if (!catId) {
      this.inventoryData = [];
      return;
    }

    // Filter costumes based on selections
    const filtered = this.allCostumes.filter(c => {
      const matchesCat = (c.newVariantDto?.costumeVariant?.categoryId === catId);
      const matchesVar = !varId || (c.costumeDto.costumeVariantId === varId);
      const matchesSize = !sizeName || (c.costumeDto.size === sizeName);
      return matchesCat && matchesVar && matchesSize;
    });

    // Group costumes by Variant and Size
    const groups = new Map<string, CostumeInventory>();

    filtered.forEach(c => {
      const vId = c.costumeDto.costumeVariantId;
      const size = c.costumeDto.size || 'N/A';
      const key = `${vId}_${size}`;

      if (!groups.has(key)) {
        groups.set(key, {
          id: c.costumeDto.id!,
          categoryId: c.newVariantDto?.costumeVariant?.categoryId,
          variantId: vId,
          categoryName: this.categories.find(cat => cat.id === c.newVariantDto?.costumeVariant?.categoryId)?.categoryName || 'Unknown',
          variantDescription: c.newVariantDto?.costumeVariant?.variantDescription || 'N/A',
          size: size,
          count: 0,
          imageUrl: c.newVariantDto?.costumeVariantImage?.image1 || '',
          serialNumbers: []
        });
      }

      const group = groups.get(key)!;
      group.count += 1;
      if (c.costumeDto.serialNumber) group.serialNumbers.push(c.costumeDto.serialNumber.toString());
    });

    this.setInventoryData(Array.from(groups.values()));
  }

  private setInventoryData(items: CostumeInventory[]): void {
    console.log('📦 Setting inventory data with items:', items);
    // Sort and dedupe serial numbers for each item so highest appears last
    this.inventoryData = (items || []).map(item => ({
      ...item,
      serialNumbers: this.sortAndDedupeSerials(item.serialNumbers || [])
    }));
  }

  private sortAndDedupeSerials(serials: string[]): string[] {
    const unique = Array.from(new Set(serials));
    return unique.sort((a, b) => {
      const na = parseInt(a.replace(/\D/g, ''), 10);
      const nb = parseInt(b.replace(/\D/g, ''), 10);
      if (isNaN(na) && isNaN(nb)) return a.localeCompare(b);
      if (isNaN(na)) return -1;
      if (isNaN(nb)) return 1;
      return na - nb;
    });
  }

  getToastIcon(type: string): string {
    const icons = {
      success: 'bi-check-circle-fill',
      error: 'bi-exclamation-triangle-fill',
      warning: 'bi-exclamation-triangle-fill',
      info: 'bi-info-circle-fill'
    };
    return icons[type as keyof typeof icons] || 'bi-info-circle-fill';
  }

  getImageDisplayUrl(imagePath: string | null | undefined): string {
    if (!imagePath) {
      return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRjhGOUZBIiBzdHJva2U9IiNEREREREQiLz4KPHN2ZyB4PSIyMCIgeT0iMjAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM5OTk5OTkiIHN0cm9rZS13aWR0aD0iMiI+CjxwYXRoIGQ9Im0yMSAxNS02LTYtNiA2Ii8+CjxwYXRoIGQ9Im05IDlhMyAzIDAgMSAwIDYgMGEzIDMgMCAwIDAtNiAweiIvPgo8L3N2Zz4KPC9zdmc+'; // Return placeholder if null
    }

    // If it's already a URL, return as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('blob:')) {
      return imagePath;
    }

    // If it's an absolute file path (contains : for Windows or starts with / or \)
    if (imagePath.includes(':') || imagePath.startsWith('/') || imagePath.startsWith('\\')) {
      // Encode the path for URL
      const encodedPath = encodeURIComponent(imagePath);
      return `${environment.apiUrl}/api/files/display?path=${encodedPath}`;
    }

    // Fallback: treat as relative path (for backward compatibility)
    return `${environment.apiUrl}/api/files/images/${imagePath}`;
  }

  onImageError(event: any): void {
    if (event.target.src.includes('data:image')) {
      return;
    }

    event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRjhGOUZBIiBzdHJva2U9IiNEREREREQiLz4KPHN2ZyB4PSIyMCIgeT0iMjAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM5OTk5OTkiIHN0cm9rZS13aWR0aD0iMiI+CjxwYXRoIGQ9Im0yMSAxNS02LTYtNiA2Ii8+CjxwYXRoIGQ9Im05IDlhMyAzIDAgMSAwIDYgMGEzIDMgMCAwIDAtNiAweiIvPgo8L3N2Zz4KPC9zdmc+';
    event.target.alt = 'No image available';
  }

  // Enhanced Add Costume Part functionality
  addCostumePart(item: CostumeInventory): void {
    this.selectedInventoryItem = item;
    this.newPart = {
      name: '',
      description: '',
      quantity: 1
    };
    this.showAddPartModal = true;
  }

  closeAddPartModal(): void {
    this.showAddPartModal = false;
    this.selectedInventoryItem = null;
  }

  saveCostumePart(): void {
    if (this.selectedInventoryItem && this.newPart.name && this.newPart.quantity > 0) {
      const partData = {
        parentCostumeId: this.selectedInventoryItem.id,
        partName: this.newPart.name,
        partDescription: this.newPart.description,
        quantity: this.newPart.quantity,
        isEssential: false,
        partType: 'accessory',
        notes: `Added via admin panel for ${this.selectedInventoryItem.variantDescription} (${this.selectedInventoryItem.size})`
      };

      const partSub = this.inventoryService.saveCostumePart(partData).subscribe({
        next: (partId: number) => {
          this.inventoryService.showSuccess(`Costume part "${this.newPart.name}" added successfully!`);
          this.closeAddPartModal();
        },
        error: (error: any) => {
          this.inventoryService.showError('Failed to save costume part. Please try again.');
          console.error('Error saving costume part:', error);
        }
      });
      this.subscriptions.push(partSub);
    }
  }
}




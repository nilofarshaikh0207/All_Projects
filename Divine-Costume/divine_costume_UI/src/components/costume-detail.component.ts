import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FooterComponent } from './footer.component';
import { CartService } from '../services/cart.service';
import { WishlistService } from '../services/wishlist.service';
import { ToastService } from '../services/toast.service';
import { CostumeService, CostumeDetailModel, CostumeVariantDetail } from '../services/costume.service';
import { AuthService } from '../services/auth.service';

interface VariantSize {
  size: string;
  stock: number;
}

@Component({
  selector: 'app-costume-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FooterComponent],
  template: `
    <section class="pdp-container">
      <div class="breadcrumb">
        <a routerLink="/costumes" class="back-link">← Back to Costumes</a>
      </div>

      <!-- Loading State -->
      <div class="loading-state" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading costume details...</p>
      </div>
      
      <div class="product-layout" *ngIf="product && !loading">
        <!-- Gallery Section -->
        <div class="gallery-section">
          <div class="main-image-container">
            <img *ngIf="currentImages.length > 0" [src]="currentImages[activeImageIndex]" [alt]="product.name" class="main-image" />
            <div *ngIf="currentImages.length === 0" class="no-image-detail">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <path d="M21 15l-5-5L5 21"></path>
              </svg>
              <span>No Image Available</span>
            </div>
          </div>
          <div class="thumbnails-scroll" *ngIf="currentImages.length > 1">
            <button
              class="thumb-btn"
              *ngFor="let img of currentImages; let i = index"
              [class.active]="i === activeImageIndex"
              (click)="setActiveImage(i)"
              aria-label="View image">
              <img [src]="img" [alt]="product.name + ' view ' + (i+1)" />
            </button>
          </div>
        </div>

        <!-- Details Section -->
        <div class="info-section">
          <header class="product-header">
            <h1 class="product-title">{{ product.name }}</h1>

            <!-- Style Badge -->
            <span class="style-badge" *ngIf="product.style">{{ product.style }}</span>

            <!-- Price Block -->
            <div class="price-block" *ngIf="currentVariant?.rentPerDay && currentVariant?.rentPerDay! > 0">
              <span class="currency">₹</span>
              <span class="amount">{{ currentVariant?.rentPerDay }}</span>
              <span class="period">/ day</span>
            </div>
            <p class="deposit-info" *ngIf="currentVariant?.deposit && currentVariant?.deposit! > 0">
              Refundable Deposit: ₹{{ currentVariant?.deposit }}
            </p>
            <p class="no-pricing" *ngIf="!currentVariant?.rentPerDay || currentVariant?.rentPerDay === 0">
              Contact for pricing
            </p>
          </header>

          <p class="description">{{ product.shortDescription }}</p>

          <!-- Color Info -->
          <div class="options-grid">
            <div class="option-group">
              <label class="option-label">Colors</label>
              <div class="color-chips">
                <span class="color-chip primary" *ngIf="currentVariant?.displayName">
                  {{ currentVariant?.displayName }}
                </span>
                <span class="color-chip secondary" *ngIf="currentVariant?.secondaryColor">
                  {{ currentVariant?.secondaryColor }}
                </span>
                <span class="color-chip tertiary" *ngIf="currentVariant?.tertiaryColor">
                  {{ currentVariant?.tertiaryColor }}
                </span>
              </div>
            </div>

            <!-- Sizes -->
            <div class="option-group" *ngIf="currentVariant?.sizes && currentVariant?.sizes?.length! > 0">
              <div class="label-row">
                <label class="option-label">Size</label>
                <span class="stock-status" [class.out-of-stock]="currentStock === 0">
                  {{ currentStock > 0 ? 'In Stock' : 'Out of Stock' }}
                </span>
              </div>
              <div class="size-selector">
                <button
                  class="size-option"
                  *ngFor="let s of currentVariant?.sizes"
                  [class.selected]="s.size === selectedSize"
                  [disabled]="s.stock <= 0"
                  (click)="selectSize(s.size)">
                  {{ s.size }}
                  <span class="size-stock" *ngIf="s.stock > 0">({{ s.stock }})</span>
                </button>
              </div>
            </div>

            <!-- No sizes message -->
            <div class="option-group" *ngIf="!currentVariant?.sizes || currentVariant?.sizes?.length === 0">
              <label class="option-label">Size</label>
              <p class="no-sizes-msg">No sizes available currently</p>
            </div>

            <!-- Parts / Pieces -->
            <div class="option-group" *ngIf="product.parts && product.parts.length > 0">
              <label class="option-label">Includes ({{ product.noOfPieces || product.parts.length }} pieces)</label>
              <div class="parts-list">
                <span class="part-chip" *ngFor="let part of product.parts">
                  {{ part.partName }}
                </span>
              </div>
            </div>
          </div>

          <div class="actions">
            <button class="btn-cart" [class.stock-empty]="currentStock === 0" (click)="addToCart()">
              <span class="btn-icon">🛒</span>
              {{ currentStock > 0 ? 'Add to Cart' : 'Out of Stock' }}
            </button>
            <button class="btn-wishlist" [class.active]="isInWishlist" (click)="toggleWishlist()">
              <span class="btn-icon">❤️</span>
              {{ isInWishlist ? 'In Wishlist' : 'Add to Wishlist' }}
            </button>
          </div>
          
        </div>
      </div>
    </section>
    <app-footer></app-footer>
  `,
  styles: [`
    :host {
      display: block;
      background-color: #FFFDF9;
    }

    .pdp-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 1rem 1.5rem;
      height: 100vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    .breadcrumb {
      margin-bottom: 1rem;
      flex-shrink: 0;
    }

    .back-link {
      color: #7A1F2A;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.9rem;
      transition: opacity 0.2s;
    }

    .back-link:hover {
      opacity: 0.8;
    }

    .product-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      flex: 1;
      overflow: hidden;
      min-height: 0;
    }

    /* Gallery Styles */
    .gallery-section {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      height: 100%;
      overflow: hidden;
    }

    .main-image-container {
      background: #fff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(0,0,0,0.06);
      flex: 1;
      max-height: 400px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(212, 175, 55, 0.2);
      min-height: 0;
    }

    .main-image {
      width: 100%;
      height: 100%;
      object-fit: contain;
      transition: transform 0.3s ease;
    }

    .thumbnails-scroll {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.25rem;
      scrollbar-width: thin;
      flex-shrink: 0;
    }

    .thumb-btn {
      flex: 0 0 60px;
      height: 60px;
      border: 2px solid transparent;
      border-radius: 8px;
      padding: 0;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s;
      background: #fff;
    }

    .thumb-btn.active {
      border-color: #7A1F2A;
      transform: translateY(-2px);
    }

    .thumb-btn img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* Info Section Styles */
    .info-section {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
    }

    .product-title {
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      color: #1B1B1B;
      margin: 0 0 0.4rem;
      line-height: 1.2;
    }

    .price-block {
      display: flex;
      align-items: baseline;
      gap: 0.25rem;
      margin-bottom: 0.25rem;
      color: #7A1F2A;
    }

    .currency {
      font-size: 1rem;
      font-weight: 600;
    }

    .amount {
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .period {
      font-size: 0.8rem;
      color: #666;
      font-weight: 500;
    }

    .deposit-info {
      color: #666;
      font-size: 0.75rem;
      margin: 0 0 0.75rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid rgba(0,0,0,0.08);
    }

    .description {
      font-size: 0.8rem;
      line-height: 1.4;
      color: #444;
      margin-bottom: 0.75rem;
    }

    .option-group {
      margin-bottom: 0.75rem;
    }

    .label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .option-label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 700;
      color: #1B1B1B;
    }

    .color-selector {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .color-option {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.4rem 0.75rem 0.4rem 0.4rem;
      border: 1px solid #e0e0e0;
      border-radius: 50px;
      background: #fff;
      cursor: pointer;
      transition: all 0.2s;
    }

    .color-option:hover {
      border-color: #D4AF37;
    }

    .color-option.selected {
      border-color: #7A1F2A;
      background: #FFF8EE;
      box-shadow: 0 0 0 1px #7A1F2A;
    }

    .color-option img {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      object-fit: cover;
    }

    .color-name {
      font-weight: 500;
      color: #333;
      font-size: 0.8rem;
    }

    .size-selector {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .size-option {
      min-width: 2.5rem;
      height: 2.5rem;
      display: grid;
      place-items: center;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background: #fff;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 0.8rem;
    }

    .size-option:not(:disabled):hover {
      border-color: #D4AF37;
      transform: translateY(-2px);
    }

    .size-option.selected {
      background: #7A1F2A;
      color: #fff;
      border-color: #7A1F2A;
    }

    .size-option:disabled {
      background: #f5f5f5;
      color: #aaa;
      cursor: not-allowed;
      border-style: dashed;
    }

    .stock-status {
      font-size: 0.7rem;
      font-weight: 600;
      color: #2E7D32;
    }

    .stock-status.out-of-stock {
      color: #C62828;
    }

    .actions {
      margin-top: 1rem;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }

    .btn-cart,
    .btn-wishlist {
      padding: 0.7rem 1rem;
      border: none;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
    }

    .btn-cart {
      background: #7A1F2A;
      color: #fff;
      box-shadow: 0 6px 16px rgba(122, 31, 42, 0.2);
    }

    .btn-cart:hover:not(:disabled) {
      background: #962635;
      transform: translateY(-2px);
      box-shadow: 0 10px 20px rgba(122, 31, 42, 0.3);
    }

    .btn-cart:disabled {
      background: #ccc;
      cursor: not-allowed;
      box-shadow: none;
    }

    .btn-cart.stock-empty {
      background: #ccc;
      cursor: pointer;
      box-shadow: none;
    }

    .btn-wishlist {
      background: #fff;
      color: #7A1F2A;
      border: 2px solid #7A1F2A;
    }

    .btn-wishlist.active {
      background: #dc2626;
      color: #fff;
      border-color: #dc2626;
    }

    .btn-wishlist:hover {
      background: #FFF8EE;
      transform: translateY(-2px);
    }

    .btn-wishlist.active:hover {
      background: #b91c1c;
    }

    .btn-icon {
      font-size: 1rem;
    }

    /* Loading State */
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      gap: 1rem;
      color: #7A1F2A;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgba(122, 31, 42, 0.15);
      border-top-color: #7A1F2A;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .loading-state p {
      font-size: 0.9rem;
      color: #666;
    }

    /* No Image Placeholder */
    .no-image-detail {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      width: 100%;
      height: 100%;
      background: #f8f5f0;
      color: #bbb;
      font-size: 0.9rem;
    }

    .no-image-detail svg {
      color: #d4c8b8;
    }

    /* Style Badge */
    .style-badge {
      display: inline-block;
      padding: 0.3rem 0.75rem;
      background: rgba(122, 31, 42, 0.08);
      color: #7A1F2A;
      font-size: 0.75rem;
      font-weight: 600;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 0.5rem;
    }

    /* No Pricing */
    .no-pricing {
      color: #7A1F2A;
      font-size: 0.9rem;
      font-weight: 600;
      font-style: italic;
      margin: 0 0 0.75rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid rgba(0,0,0,0.08);
    }

    /* Color Chips */
    .color-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }

    .color-chip {
      display: inline-flex;
      align-items: center;
      padding: 0.4rem 0.85rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .color-chip.primary {
      background: #7A1F2A;
      color: #fff;
    }

    .color-chip.secondary {
      background: rgba(212, 175, 55, 0.15);
      color: #8B6914;
      border: 1px solid rgba(212, 175, 55, 0.3);
    }

    .color-chip.tertiary {
      background: rgba(0, 0, 0, 0.06);
      color: #555;
      border: 1px solid rgba(0, 0, 0, 0.1);
    }

    /* Size Stock Count */
    .size-stock {
      font-size: 0.65rem;
      font-weight: 400;
      opacity: 0.7;
      margin-left: 0.15rem;
    }

    /* No Sizes Message */
    .no-sizes-msg {
      font-size: 0.85rem;
      color: #999;
      font-style: italic;
      margin: 0.25rem 0 0;
    }

    /* Parts List */
    .parts-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }

    .part-chip {
      display: inline-flex;
      align-items: center;
      padding: 0.35rem 0.75rem;
      background: #FFF8F0;
      border: 1px solid rgba(212, 175, 55, 0.2);
      border-radius: 10px;
      font-size: 0.8rem;
      font-weight: 500;
      color: #444;
    }

    @media (max-width: 968px) {
      .pdp-container {
        padding: 0.75rem;
        height: auto;
        max-height: none;
      }

      .product-layout {
        grid-template-columns: 1fr;
        gap: 1.5rem;
        overflow: visible;
      }
      
      .gallery-section {
        height: auto;
      }

      .main-image-container {
        height: 50vh;
      }

      .info-section {
        overflow-y: visible;
      }
      
      .product-title {
        font-size: 1.5rem;
      }

      .amount {
        font-size: 1.75rem;
      }

      .actions {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CostumeDetailComponent implements OnInit {
  product: CostumeDetailModel | null = null;
  currentVariant: CostumeVariantDetail | null = null;
  currentImages: string[] = [];
  activeImageIndex = 0;
  selectedSize: string | null = null;
  currentStock = 0;
  isInWishlist = false;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private toastService: ToastService,
    private costumeService: CostumeService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : NaN;

    if (!isNaN(id)) {
      this.loading = true;
      this.costumeService.getCostumeDetail(id).subscribe({
        next: (product) => {
          this.product = product;
          if (this.product && this.product.variants.length > 0) {
            this.selectColor(0);
            this.updateWishlistState();
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error fetching costume detail:', error);
          this.product = null;
          this.loading = false;
        }
      });
    }
  }

  setActiveImage(i: number) {
    this.activeImageIndex = i;
  }

  selectColor(index: number) {
    const variant = this.product?.variants[index] || null;
    this.currentVariant = variant;
    this.currentImages = variant ? variant.images : [];
    this.activeImageIndex = 0;
    const firstInStock = variant?.sizes.find(s => s.stock > 0) || null;
    this.selectedSize = firstInStock?.size || (variant?.sizes[0]?.size ?? null);
    this.updateStock();
    this.updateWishlistState();
  }

  selectSize(size: string) {
    this.selectedSize = size;
    this.updateStock();
    this.updateWishlistState();
  }

  private updateStock() {
    if (!this.currentVariant || !this.selectedSize) { this.currentStock = 0; return; }
    const entry = this.currentVariant.sizes.find(s => s.size === this.selectedSize);
    this.currentStock = entry ? entry.stock : 0;
  }

  addToCart() {
    if (!this.product || !this.currentVariant || !this.selectedSize) {
      return;
    }

    if (this.currentStock === 0) {
      this.toastService.warning('This costume is currently out of stock', undefined, undefined, 3000);
      return;
    }

    // Check if adding another item would exceed available stock
    const quantityInCart = this.cartService.getQuantityInCart(
      this.product.id,
      this.currentVariant.displayName,
      this.selectedSize
    );

    if (quantityInCart + 1 > this.currentStock) {
      this.toastService.warning(
        `Cannot add more items. You already have ${quantityInCart} in your cart and only ${this.currentStock} are available.`,
        undefined,
        undefined,
        4000
      );
      return;
    }

    if (!this.authService.isAuthenticated()) {
      this.toastService.info('Please log in to add items to cart');
      this.authService.setRedirectUrl(this.router.url);
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addToCart({
      productId: this.product.id,
      name: this.product.name,
      description: this.product.shortDescription,
      color: this.currentVariant.displayName,
      size: this.selectedSize,
      image: this.currentImages[0],
      rentPerDay: this.currentVariant.rentPerDay,
      deposit: this.currentVariant.deposit
    });

    // Show success toast with View Cart action
    this.toastService.success(
      'Added to Cart',
      'View Cart',
      () => {
        this.router.navigate(['/cart']);
      }
    );
  }

  updateWishlistState() {
    if (this.product) {
      this.isInWishlist = this.wishlistService.isInWishlist(this.product.id);
    }
  }

  toggleWishlist() {
    if (!this.product || !this.currentVariant || !this.selectedSize) {
      return;
    }

    if (!this.authService.isAuthenticated()) {
      this.toastService.info('Please log in to use wishlist');
      this.authService.setRedirectUrl(this.router.url);
      this.router.navigate(['/login']);
      return;
    }

    const wishlistId = `${this.product.id}-${this.currentVariant.displayName}-${this.selectedSize}`;

    if (this.isInWishlist) {
      this.wishlistService.removeFromWishlist(wishlistId);
      this.isInWishlist = false;
    } else {
      this.wishlistService.addToWishlist({
        id: wishlistId,
        productId: this.product.id,
        name: this.product.name,
        description: this.product.shortDescription,
        image: this.currentImages[0],
        color: this.currentVariant.displayName,
        size: this.selectedSize,
        rentPerDay: this.currentVariant.rentPerDay,
        deposit: this.currentVariant.deposit
      });
      this.isInWishlist = true;
    }
  }
}

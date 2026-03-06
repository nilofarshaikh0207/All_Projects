import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { CategoryService } from '../../../services/category.service';
import { VariantService } from '../../../services/variant.service';
import { CategoryDto } from '../../../models/category.model';
import { NewVariantDto } from '../../../models/variant.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-add-forms',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-add-forms.component.html',
  styleUrls: ['./admin-add-forms.component.css']
})
export class AdminAddFormsComponent implements OnInit {
  @Input() activeForm: 'category' | 'variant' | null = null;
  @Input() mode: 'ADD' | 'EDIT' | 'VIEW' = 'ADD';
  @Input() initialData: any = null;

  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  category: CategoryDto = {
    categoryName: '',
    shortCode: '',
    isActive: true,
    isDeleted: false
  };

  variant: NewVariantDto = {
    costumeVariant: {
      categoryId: 0,
      variantDescription: '',
      style: '',
      primaryColor: '',
      secondaryColor: '',
      tertiaryColor: '',
      noOfPieces: 1,
      isActive: true,
      isDeleted: false
    },
    costumeVariantImage: {
      image1: '',
      image2: '',
      image3: '',
      isDeleted: false
    },
    costumeVariantPartsList: [
      {
        partName: '',
        partImage: ''
      }
    ]
  };

  categories: any[] = [];

  selectedCategoryShortCode: string = '';

  selectedMainImages: Map<string, File> = new Map();
  selectedPartImages: Map<number, File> = new Map();

  // API base URL for image endpoint
  private readonly apiBaseUrl = `${environment.apiUrl}/api/variant`;

  existingVariants: NewVariantDto[] = [];
  isDuplicateVariant = false;

  constructor(
    private categoryService: CategoryService,
    private variantService: VariantService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadCategories();
    // Load variants for validation check
    this.loadVariantsForValidation();

    if ((this.mode === 'EDIT' || this.mode === 'VIEW') && this.initialData) {
      if (this.activeForm === 'category') {
        this.category = { ...this.initialData };
      } else if (this.activeForm === 'variant') {
        this.variant = JSON.parse(JSON.stringify(this.initialData));

        // Convert image filenames to full URLs for display
        this.convertImageFilenamesToUrls();

        // If we have categories loaded, set the short code
        if (this.categories.length > 0) {
          this.onCategoryChange();
        }
      }
    }
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (res) => {
        this.categories = res.data || [];
        // If in edit mode for variant, we need to find the short code after categories load
        if (this.mode !== 'ADD' && this.activeForm === 'variant') {
          this.onCategoryChange();
        }
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load categories'
        });
      }
    });
  }

  partNameSuggestions: string[] = [];

  loadVariantsForValidation(): void {
    this.variantService.getAllVariants().subscribe({
      next: (res) => {
        this.existingVariants = res.data || [];
        this.checkForDuplicate();
        this.updatePartNameSuggestions();
      },
      error: (err) => {
        console.error('Error loading variants for validation:', err);
      }
    });
  }

  onCategoryChange(): void {
    const selectedCategory = this.categories.find(
      cat => cat.id === Number(this.variant.costumeVariant.categoryId)
    );
    if (selectedCategory) {
      this.selectedCategoryShortCode = selectedCategory.shortCode;
      this.generateVariantDescription();
      this.updatePartNameSuggestions();
    }
  }

  updatePartNameSuggestions(): void {
    const currentCategoryId = Number(this.variant.costumeVariant.categoryId);
    if (!currentCategoryId || !this.existingVariants) {
      this.partNameSuggestions = [];
      return;
    }

    const relevantVariants = this.existingVariants.filter(v =>
      v.costumeVariant.categoryId === currentCategoryId
    );

    const names = new Set<string>();
    relevantVariants.forEach(v => {
      v.costumeVariantPartsList?.forEach(p => {
        if (p.partName) names.add(p.partName);
      });
    });

    this.partNameSuggestions = Array.from(names).sort();
  }

  checkForDuplicate(): void {
    const description = this.variant.costumeVariant.variantDescription;
    if (!description) {
      this.isDuplicateVariant = false;
      return;
    }

    const duplicate = this.existingVariants.find(v =>
      v.costumeVariant.variantDescription?.toLowerCase() === description.toLowerCase() &&
      v.costumeVariant.id !== this.variant.costumeVariant.id
    );

    this.isDuplicateVariant = !!duplicate;
  }

  isColorDuplicate = false;
  isPrimaryDuplicate = false;
  isSecondaryDuplicate = false;
  isTertiaryDuplicate = false;

  capitalizeFirstLetter(text: string): string {
    if (!text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  generateVariantDescription(): void {
    const cv = this.variant.costumeVariant;

    // Auto-capitalize inputs
    if (cv.style) cv.style = this.capitalizeFirstLetter(cv.style);
    if (cv.primaryColor) cv.primaryColor = this.capitalizeFirstLetter(cv.primaryColor);
    if (cv.secondaryColor) cv.secondaryColor = this.capitalizeFirstLetter(cv.secondaryColor);
    if (cv.tertiaryColor) cv.tertiaryColor = this.capitalizeFirstLetter(cv.tertiaryColor);

    // Check for Duplicate Colors (Primary vs Secondary vs Tertiary)
    this.isColorDuplicate = false;
    this.isPrimaryDuplicate = false;
    this.isSecondaryDuplicate = false;
    this.isTertiaryDuplicate = false;

    const p = cv.primaryColor?.toLowerCase().trim() || '';
    const s = cv.secondaryColor?.toLowerCase().trim() || '';
    const t = cv.tertiaryColor?.toLowerCase().trim() || '';

    if (p && ((s && p === s) || (t && p === t))) {
      this.isPrimaryDuplicate = true;
      this.isColorDuplicate = true;
    }
    if (s && ((p && s === p) || (t && s === t))) {
      this.isSecondaryDuplicate = true;
      this.isColorDuplicate = true;
    }
    if (t && ((p && t === p) || (s && t === s))) {
      this.isTertiaryDuplicate = true;
      this.isColorDuplicate = true;
    }

    const { noOfPieces, primaryColor, secondaryColor, tertiaryColor, style } = cv;

    if (!this.selectedCategoryShortCode || !noOfPieces || !primaryColor || !style) {
      this.isDuplicateVariant = false;
      return;
    }

    // Format: BH_6_Yellow_Red_Pink_Saree
    let description = `${this.selectedCategoryShortCode}_${noOfPieces}_${primaryColor}`;

    if (secondaryColor) {
      description += `_${secondaryColor}`;
    }

    if (tertiaryColor) {
      description += `_${tertiaryColor}`;
    }

    description += `_${style}`;

    this.variant.costumeVariant.variantDescription = description;
    this.checkForDuplicate();
  }

  isDuplicateCategory = false;

  submitCategory(): void {
    if (this.mode === 'VIEW') return;

    if (this.isDuplicateCategory) {
      Swal.fire('Warning', 'Category with this name or short code already exists.', 'warning');
      return;
    }

    Swal.fire({
      title: this.mode === 'EDIT' ? 'Updating...' : 'Saving...',
      text: `Please wait while we ${this.mode === 'EDIT' ? 'update' : 'save'} the category`,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const obs = (this.mode === 'EDIT' && this.category.id)
      ? this.categoryService.updateCategory(this.category.id, this.category)
      : this.categoryService.addCategory(this.category);

    obs.subscribe({
      next: (response) => {
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: response.message || `Category ${this.mode === 'EDIT' ? 'updated' : 'added'} successfully`,
          timer: 2000,
          showConfirmButton: false
        });
        if (this.mode !== 'EDIT') {
          this.resetCategoryForm();
        }
        this.loadCategories();
        this.saved.emit();
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.message || `Failed to ${this.mode === 'EDIT' ? 'update' : 'add'} category`
        });
      }
    });
  }

  checkForDuplicateCategory(): void {
    // Auto-capitalize Category Name
    if (this.category.categoryName) {
      this.category.categoryName = this.capitalizeFirstLetter(this.category.categoryName);
    }

    // Auto-capitalize Short Code
    if (this.category.shortCode) {
      this.category.shortCode = this.category.shortCode.toUpperCase();
    }

    if (!this.category.categoryName && !this.category.shortCode) {
      this.isDuplicateCategory = false;
      return;
    }

    // Check against this.categories which is already loaded
    const name = this.category.categoryName?.toLowerCase().trim();
    const code = this.category.shortCode?.toLowerCase().trim();

    const duplicate = this.categories.find(cat => {
      // Skip self if editing
      if (this.mode === 'EDIT' && cat.id === this.category.id) return false;

      const catName = cat.categoryName?.toLowerCase().trim();
      const catCode = cat.shortCode?.toLowerCase().trim();

      // Check name OR code
      return (name && catName === name) || (code && catCode === code);
    });

    this.isDuplicateCategory = !!duplicate;
  }

  isSubmitting = false;

  submitVariant(): void {
    if (this.isSubmitting || this.mode === 'VIEW') return;

    // Validation: At least one variant image required
    const vi = this.variant.costumeVariantImage;
    const hasImage = vi.image1 || vi.image2 || vi.image3 || this.selectedMainImages.size > 0;
    if (!hasImage) {
      Swal.fire('Validation Error', 'At least one variant image is required.', 'warning');
      return;
    }

    this.isSubmitting = true;
    Swal.fire({
      title: this.mode === 'EDIT' ? 'Updating...' : 'Saving...',
      text: `Please wait while we ${this.mode === 'EDIT' ? 'update' : 'save'} the variant`,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const formData = new FormData();

    // Clone and clean the variant object for JSON payload
    const variantToSend = JSON.parse(JSON.stringify(this.variant));

    // Fix: Instead of wiping all images, we only wipe base64 (new uploads) 
    // and keep filenames for existing ones so the backend knows what to keep/delete.
    variantToSend.costumeVariantImage.image1 = this.extractFilenameFromUrl(this.variant.costumeVariantImage.image1);
    variantToSend.costumeVariantImage.image2 = this.extractFilenameFromUrl(this.variant.costumeVariantImage.image2);
    variantToSend.costumeVariantImage.image3 = this.extractFilenameFromUrl(this.variant.costumeVariantImage.image3);

    if (variantToSend.costumeVariantPartsList) {
      variantToSend.costumeVariantPartsList.forEach((part: any, index: number) => {
        part.partImage = this.extractFilenameFromUrl(part.partImage);
      });
    }

    const variantBlob = new Blob([JSON.stringify(variantToSend)], { type: 'application/json' });
    formData.append('variant', variantBlob);

    // Use specific keys for main images to preserve slot positions
    this.selectedMainImages.forEach((file, key) => {
      formData.append(key, file);
    });

    // For part images, we'll continue using a list but ensure backend logic matches
    // (Actually better to use named slots too for parts if possible, but let's stick to main images first as requested)
    this.selectedPartImages.forEach((file, index) => {
      formData.append('partImages', file);
    });

    // Validate part names
    if (this.variant.costumeVariantPartsList?.some(p => !p.partName || p.partName.trim() === '')) {
      Swal.fire('Validation Error', 'All costume parts must have a name.', 'warning');
      this.isSubmitting = false;
      return;
    }

    const obs = this.mode === 'EDIT'
      ? this.variantService.updateVariant(formData)
      : this.variantService.createNewVariant(formData);

    obs.subscribe({
      next: (response) => {
        this.isSubmitting = false;
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: response.message || `Variant ${this.mode === 'EDIT' ? 'updated' : 'added'} successfully`,
          timer: 2000,
          showConfirmButton: false
        });
        if (this.mode !== 'EDIT') {
          this.resetVariantForm();
        }
        this.saved.emit();
      },
      error: (err) => {
        this.isSubmitting = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.message || `Failed to ${this.mode === 'EDIT' ? 'update' : 'add'} variant`
        });
      }
    });
  }

  resetCategoryForm(): void {
    this.category = {
      categoryName: '',
      shortCode: '',
      isActive: true,
      isDeleted: false
    };
    this.isDuplicateCategory = false;
  }

  resetVariantForm(): void {
    this.variant = {
      costumeVariant: {
        categoryId: 0,
        variantDescription: '',
        style: '',
        primaryColor: '',
        secondaryColor: '',
        tertiaryColor: '',
        noOfPieces: 1,
        isActive: true,
        isDeleted: false
      },
      costumeVariantImage: {
        image1: '',
        image2: '',
        image3: '',
        isDeleted: false
      },
      costumeVariantPartsList: [
        {
          partName: '',
          partImage: ''
        }
      ]
    };
    this.selectedCategoryShortCode = '';
    this.selectedMainImages.clear();
    this.selectedPartImages.clear();
    this.isDuplicateVariant = false;
  }

  onNumberOfPiecesChange(event: any): void {
    let input = event.target;
    let value = input.value;

    if (value !== '') {
      let count = Number(value);
      if (count > 10) {
        count = 10;
        input.value = '10'; // Force DOM update
      } else if (count < 1 && value.length > 0) {
        // Allow typing (starts with 0 or empty) but will treat as 1 for parts
      }
      this.variant.costumeVariant.noOfPieces = count;
    }

    const targetCount = this.variant.costumeVariant.noOfPieces < 1 ? 1 : this.variant.costumeVariant.noOfPieces;

    // Ensure parts list is initialized
    if (!this.variant.costumeVariantPartsList) {
      this.variant.costumeVariantPartsList = [];
    }

    const currentLength = this.variant.costumeVariantPartsList.length;

    if (targetCount > currentLength) {
      // Add more parts
      for (let i = 0; i < targetCount - currentLength; i++) {
        this.variant.costumeVariantPartsList.push({
          partName: '',
          partImage: ''
        });
      }
    } else if (targetCount < currentLength) {
      // Remove excess parts
      this.variant.costumeVariantPartsList.splice(targetCount);
    }

    // Force array reference change to trigger UI refresh (Ensure cards are reflected)
    this.variant.costumeVariantPartsList = [...this.variant.costumeVariantPartsList];

    this.generateVariantDescription();
  }

  onFileSelected(event: any, field: string, index?: number): void {
    const file = event.target.files[0];
    if (file) {
      if (field.startsWith('image')) {
        this.selectedMainImages.set(field, file);
      } else if (field === 'partImage' && index !== undefined) {
        this.selectedPartImages.set(index, file);
      }

      // Preview logic
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const result = e.target.result;
        if (field.startsWith('image')) {
          // @ts-ignore
          this.variant.costumeVariantImage[field] = result;
        } else if (field === 'partImage' && index !== undefined && this.variant.costumeVariantPartsList) {
          this.variant.costumeVariantPartsList[index].partImage = result;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(field: string, index?: number, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (field.startsWith('image')) {
      // @ts-ignore
      this.variant.costumeVariantImage[field] = '';
      this.selectedMainImages.delete(field);
    } else if (field === 'partImage' && index !== undefined && this.variant.costumeVariantPartsList) {
      this.variant.costumeVariantPartsList[index].partImage = '';
      this.selectedPartImages.delete(index);
    }
  }

  private extractFilenameFromUrl(url: string | undefined): string {
    if (!url) return '';
    if (url.startsWith('data:')) return '';

    // Check if it's our API URL pattern
    if (url.includes('/api/variant/image?name=')) {
      try {
        const parts = url.split('name=');
        return parts.length > 1 ? parts[1] : '';
      } catch (e) {
        return '';
      }
    }

    // Fallback: extract last segment
    const lastSlash = url.lastIndexOf('/');
    const lastBackslash = url.lastIndexOf('\\');
    const index = Math.max(lastSlash, lastBackslash);
    return index > -1 ? url.substring(index + 1) : url;
  }

  /**
   * Convert image filenames from backend to full URLs for display
   * Backend returns just filenames (e.g., "image.jpg")
   * Frontend needs full URLs (e.g., "${environment.apiUrl}/api/variant/image?name=image.jpg")
   */
  private convertImageFilenamesToUrls(): void {
    const imageEndpoint = `${this.apiBaseUrl}/image?name=`;

    // Helper function to check if already a URL
    const isAlreadyUrl = (str: string): boolean => {
      return str.startsWith('http://') || str.startsWith('https://') || str.startsWith('data:');
    };

    // Convert variant images (only if not already a URL)
    if (this.variant.costumeVariantImage.image1 && !isAlreadyUrl(this.variant.costumeVariantImage.image1)) {
      this.variant.costumeVariantImage.image1 = imageEndpoint + this.variant.costumeVariantImage.image1;
    }
    if (this.variant.costumeVariantImage.image2 && !isAlreadyUrl(this.variant.costumeVariantImage.image2)) {
      this.variant.costumeVariantImage.image2 = imageEndpoint + this.variant.costumeVariantImage.image2;
    }
    if (this.variant.costumeVariantImage.image3 && !isAlreadyUrl(this.variant.costumeVariantImage.image3)) {
      this.variant.costumeVariantImage.image3 = imageEndpoint + this.variant.costumeVariantImage.image3;
    }

    // Convert part images (only if not already a URL)
    if (this.variant.costumeVariantPartsList) {
      this.variant.costumeVariantPartsList.forEach(part => {
        if (part.partImage && !isAlreadyUrl(part.partImage)) {
          part.partImage = imageEndpoint + part.partImage;
        }
      });
    }
  }
}





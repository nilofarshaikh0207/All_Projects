import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, forkJoin } from 'rxjs';
import { RouterLink } from '@angular/router';
import { CostumeAdminService } from '../../../services/costume-admin.service';
import { CategoryService } from '../../../services/category.service';
import { VariantService } from '../../../services/variant.service';
import { CostumeDto, StatusEnum, NewVariantDto, CompleteCostumeDto, CostumePartsJoinDto, CostumePartsDto } from '../../../models/costume.model';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment';

interface CostumeEntry {
  size: string;
  quantity: number;
  costPrice: number;
  rentalPrice: number;
  deposit: number;
  status: StatusEnum;
  parts: CostumePartEntry[];
  isExisting?: boolean;
  isCollapsed?: boolean;
  id?: number;
  serialNumber?: number;
}

interface CostumePartEntry {
  variantPartId: number;
  partName: string;
  imageUrl: string;
  costPrice: number;
  rentalPrice: number;
  deposit: number;
  status: StatusEnum;
}

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.css']
})
export class AddProductComponent implements OnInit {
  @Input() mode: 'ADD' | 'EDIT' | 'VIEW' = 'ADD';
  @Input() initialData: CompleteCostumeDto | null = null;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  allCategories: any[] = [];
  allVariants: NewVariantDto[] = [];
  filteredVariants: NewVariantDto[] = [];

  selectedCategoryId: number | null = null;
  selectedVariantId: number | null = null;
  selectedVariant: NewVariantDto | null = null;

  costumeEntries: CostumeEntry[] = [];

  // Modal tracking
  showPartsModal = false;
  editingEntryIndex: number | null = null;

  constructor(
    private costumeAdminService: CostumeAdminService,
    private categoryService: CategoryService,
    private variantService: VariantService
  ) { }

  ngOnInit(): void {
    this.loadInitialData();
    if (this.mode !== 'ADD' && this.initialData) {
      this.populateEditData();
    } else {
      this.addEntry(); // Add first empty row
    }
  }

  loadInitialData(): void {
    this.categoryService.getAllCategories().subscribe(res => {
      this.allCategories = res.data || [];
    });

    this.variantService.getAllVariants().subscribe(res => {
      this.allVariants = res.data;
      if (this.selectedCategoryId) {
        this.filterVariants();
      }
    });
  }

  onCategoryChange(): void {
    this.selectedVariantId = null;
    this.selectedVariant = null;
    this.filterVariants();
  }

  filterVariants(): void {
    if (!this.selectedCategoryId) {
      this.filteredVariants = [];
      return;
    }
    this.filteredVariants = this.allVariants
      .filter(v => v.costumeVariant.categoryId === Number(this.selectedCategoryId))
      .sort((a, b) => (b.costumeVariant.id || 0) - (a.costumeVariant.id || 0));
  }

  onVariantChange(): void {
    if (!this.selectedVariantId) {
      this.selectedVariant = null;
      return;
    }

    this.variantService.getVariantById(this.selectedVariantId).subscribe(res => {
      const variant = res.data;

      // Fix: Convert image filenames to full URLs before assignment to prevent broken links
      if (variant) {
        this.convertImageFilenamesToUrls(variant);
        this.selectedVariant = variant;
      }

      // Sync parts for all entries
      this.costumeEntries.forEach(entry => {
        this.initializePartsForEntry(entry);
      });

      // Fetch existing costumes for this variant
      if (this.mode === 'ADD') {
        this.fetchExistingCostumes(variant.costumeVariant.variantDescription);
      }
    });
  }

  fetchExistingCostumes(variantDesc: string): void {
    this.costumeAdminService.getCostumesByVariant(variantDesc).subscribe({
      next: (res) => {
        if (res.data && res.data.length > 0) {
          // Filter out existing entries from costumeEntries first (keep only fresh non-existing ones)
          this.costumeEntries = this.costumeEntries.filter(e => !e.isExisting);

          // Group by size to aggregate quantities
          const groupedMap = new Map<string, CostumeEntry>();

          res.data.forEach(item => {
            const costume = item.costumeDto;
            const sizeKey = costume.size || 'No Size';
            const variant = item.newVariantDto;

            if (variant) {
              this.convertImageFilenamesToUrls(variant);
            }

            if (groupedMap.has(sizeKey)) {
              const entry = groupedMap.get(sizeKey)!;
              entry.quantity += 1;
            } else {
              // Map parts
              let mappedParts: CostumePartEntry[] = [];
              const existingParts = item.costumePartsDto;
              const variantPartsList = variant.costumeVariantPartsList;

              if (existingParts && existingParts.length > 0 && variantPartsList) {
                mappedParts = existingParts.map(cp => {
                  const variantPart = variantPartsList.find(vp => vp.id === cp.costumeVariantPartsId);
                  return {
                    variantPartId: cp.costumeVariantPartsId,
                    partName: variantPart?.partName || 'Unknown Part',
                    imageUrl: variantPart?.partImage || '',
                    costPrice: cp.costPrice || 0,
                    rentalPrice: cp.rentalPrice || 0,
                    deposit: cp.deposit || 0,
                    status: cp.status || StatusEnum.AVAILABLE
                  };
                });
              }

              const entry: CostumeEntry = {
                id: costume.id,
                size: costume.size,
                quantity: 1,
                costPrice: costume.costPrice,
                rentalPrice: costume.rentalPrice,
                deposit: costume.deposit,
                status: costume.status,
                parts: mappedParts,
                isExisting: true,
                isCollapsed: true,
                serialNumber: (costume as any).serialNumber
              };
              groupedMap.set(sizeKey, entry);
            }
          });

          const existingEntries = Array.from(groupedMap.values());
          // Add existing entries at the beginning
          this.costumeEntries = [...existingEntries, ...this.costumeEntries];

          // Autofill prices for new entries from the first existing entry
          if (existingEntries.length > 0) {
            const template = existingEntries[0];
            this.costumeEntries.forEach(e => {
              if (!e.isExisting) {
                e.costPrice = template.costPrice;
                e.rentalPrice = template.rentalPrice;
                e.deposit = template.deposit;

                // Sync part prices
                e.parts.forEach(p => {
                  const templatePart = template.parts.find(tp => tp.variantPartId === p.variantPartId);
                  if (templatePart) {
                    p.costPrice = templatePart.costPrice;
                    p.rentalPrice = templatePart.rentalPrice;
                    p.deposit = templatePart.deposit;
                  }
                });
              }
            });
          }
        }
      },
      error: (err) => {
        console.error('Error fetching existing costumes:', err);
      }
    });
  }

  addEntry(): void {
    // Basic new entry structure
    const newEntry: CostumeEntry = {
      size: '',
      quantity: 1,
      costPrice: 0,
      rentalPrice: 0,
      deposit: 0,
      status: StatusEnum.AVAILABLE,
      parts: [],
      isExisting: false,
      isCollapsed: false // Default open for new
    };

    // Check for previous entry to implement carry-forward logic
    if (this.costumeEntries.length > 0) {
      const prevEntry = this.costumeEntries[this.costumeEntries.length - 1];

      // Copy main costume prices
      newEntry.costPrice = prevEntry.costPrice;
      newEntry.rentalPrice = prevEntry.rentalPrice;
      newEntry.deposit = prevEntry.deposit;
      newEntry.status = StatusEnum.AVAILABLE;
    }

    // Initialize parts
    if (this.selectedVariant) {
      this.initializePartsForEntry(newEntry);

      // If we have a previous entry, copy part prices too
      if (this.costumeEntries.length > 0) {
        const prevEntry = this.costumeEntries[this.costumeEntries.length - 1];

        // Map over new parts and find matching part in previous entry to copy prices
        newEntry.parts.forEach(newPart => {
          const prevPart = prevEntry.parts.find(p => p.variantPartId === newPart.variantPartId);
          if (prevPart) {
            newPart.costPrice = prevPart.costPrice;
            newPart.rentalPrice = prevPart.rentalPrice;
            newPart.deposit = prevPart.deposit;
            newPart.status = prevPart.status;
          }
        });
      }
    }

    this.costumeEntries.push(newEntry);
  }

  removeEntry(index: number): void {
    if (this.costumeEntries.length > 1) {
      this.costumeEntries.splice(index, 1);
    } else {
      Swal.fire('Tip', 'At least one costume entry is required.', 'info');
    }
  }

  // Focus/Blur handlers for inputs to clear 0
  clearIfZero(item: any, field: string): void {
    if (item[field] === 0) {
      item[field] = null;
    }
  }

  resetIfEmpty(item: any, field: string): void {
    if (item[field] === null || item[field] === '') {
      item[field] = 0;
    }
  }

  initializePartsForEntry(entry: CostumeEntry): void {
    if (!this.selectedVariant || !this.selectedVariant.costumeVariantPartsList) return;

    entry.parts = this.selectedVariant.costumeVariantPartsList.map(p => ({
      variantPartId: p.id!,
      partName: p.partName,
      imageUrl: p.partImage || '',
      costPrice: 0,
      rentalPrice: 0,
      deposit: 0,
      status: StatusEnum.AVAILABLE
    }));
  }

  openPartsModal(index: number): void {
    if (!this.selectedVariantId) {
      Swal.fire('Required', 'Please select a variant first.', 'warning');
      return;
    }
    this.editingEntryIndex = index;
    this.showPartsModal = true;
  }

  closePartsModal(): void {
    this.showPartsModal = false;
    this.editingEntryIndex = null;
  }

  populateEditData(): void {
    if (!this.initialData) return;

    const costume = this.initialData.costumeDto;
    const variant = this.initialData.newVariantDto;

    // Fix: Ensure variant images are converted to URLs
    // Even if parent converted them, checking doesn't hurt and ensures robustness
    this.convertImageFilenamesToUrls(variant);

    this.selectedCategoryId = variant.costumeVariant.categoryId;
    this.selectedVariantId = costume.costumeVariantId;
    this.selectedVariant = variant;

    // Map parts from initialData if available
    let mappedParts: CostumePartEntry[] = [];

    // Check if we have existing costume parts data
    const existingParts = this.initialData.costumePartsDto;
    const variantPartsList = variant.costumeVariantPartsList;

    if (existingParts && existingParts.length > 0 && variantPartsList) {
      mappedParts = existingParts.map(cp => {
        const variantPart = variantPartsList.find(vp => vp.id === cp.costumeVariantPartsId);
        return {
          variantPartId: cp.costumeVariantPartsId,
          partName: variantPart?.partName || 'Unknown Part',
          imageUrl: variantPart?.partImage || '',
          costPrice: cp.costPrice || 0,
          rentalPrice: cp.rentalPrice || 0,
          deposit: cp.deposit || 0,
          status: cp.status || StatusEnum.AVAILABLE
        };
      });
    } else if (variantPartsList) {
      // Fallback: Initialize with default values only if no parts data found in DB
      mappedParts = variantPartsList.map(p => ({
        variantPartId: p.id!,
        partName: p.partName,
        imageUrl: p.partImage || '',
        costPrice: 0,
        rentalPrice: 0,
        deposit: 0,
        status: StatusEnum.AVAILABLE
      }));
    }

    // For Edit/View mode, we usually edit one costume at a time in this flow
    this.costumeEntries = [{
      id: costume.id,
      size: costume.size,
      quantity: 1, // Usually 1 for specific item, or costume.quantity if aggregated
      costPrice: costume.costPrice,
      rentalPrice: costume.rentalPrice,
      deposit: costume.deposit,
      status: costume.status,
      parts: mappedParts,
      isExisting: false // Important: Set to false so it's editable in UI
    }];

    this.filterVariants();
  }

  /**
   * Convert image filenames from backend to full URLs for display
   * Backend returns just filenames (e.g., "image.jpg")
   * Frontend needs full URLs (e.g., "${environment.apiUrl}/api/variant/image?name=image.jpg")
   */
  private convertImageFilenamesToUrls(variant: NewVariantDto): void {
    const imageEndpoint = `${environment.apiUrl}/api/variant/image?name=`;

    const isAlreadyUrl = (str: string) => str.startsWith('http') || str.startsWith('data:');

    // Convert variant images
    if (variant.costumeVariantImage?.image1 && !isAlreadyUrl(variant.costumeVariantImage.image1)) {
      variant.costumeVariantImage.image1 = imageEndpoint + variant.costumeVariantImage.image1;
    }
    if (variant.costumeVariantImage?.image2 && !isAlreadyUrl(variant.costumeVariantImage.image2)) {
      variant.costumeVariantImage.image2 = imageEndpoint + variant.costumeVariantImage.image2;
    }
    if (variant.costumeVariantImage?.image3 && !isAlreadyUrl(variant.costumeVariantImage.image3)) {
      variant.costumeVariantImage.image3 = imageEndpoint + variant.costumeVariantImage.image3;
    }

    // Convert part images
    if (variant.costumeVariantPartsList) {
      variant.costumeVariantPartsList.forEach(part => {
        if (part.partImage && !isAlreadyUrl(part.partImage)) {
          part.partImage = imageEndpoint + part.partImage;
        }
      });
    }
  }

  onSubmit(): void {
    if (this.mode === 'EDIT') {
      this.submitEdit();
    } else {
      this.submitAdd();
    }
  }

  submitEdit(): void {
    if (!this.selectedVariantId) {
      Swal.fire('Error', 'Variant not identified.', 'error');
      return;
    }

    const entry = this.costumeEntries[0]; // Specific costume being edited
    if (!entry || !entry.id) {
      Swal.fire('Error', 'Costume ID missing for update.', 'error');
      return;
    }

    // Validation
    if (!entry.size || entry.quantity < 1) {
      Swal.fire('Validation', 'Please fill all required fields.', 'warning');
      return;
    }

    Swal.fire({
      title: 'Updating Costume...',
      text: 'Saving changes...',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    const costumeDto: CostumeDto = {
      id: entry.id,
      costumeVariantId: this.selectedVariantId,
      size: entry.size,
      costPrice: entry.costPrice,
      rentalPrice: entry.rentalPrice,
      deposit: entry.deposit,
      quantity: entry.quantity,
      status: entry.status
    };

    this.costumeAdminService.updateCostume(costumeDto).subscribe({
      next: (res) => {
        Swal.fire('Success', 'Costume updated successfully!', 'success');
        this.saved.emit();
      },
      error: (err) => {
        console.error(err);
        Swal.fire('Error', err.error?.message || 'Failed to update costume.', 'error');
      }
    });
  }

  submitAdd(): void {
    if (!this.selectedVariantId) {
      Swal.fire('Error', 'Please select a variant.', 'error');
      return;
    }

    // Validation
    const invalid = this.costumeEntries.some(e => (!e.isExisting && (!e.size || e.quantity < 1)));
    if (invalid) {
      Swal.fire('Validation', 'Please fill all required fields (Size and Quantity) for new entries.', 'warning');
      return;
    }

    // Filter for ONLY new entries
    const newEntries = this.costumeEntries.filter(e => !e.isExisting);

    if (newEntries.length === 0) {
      Swal.fire('Info', 'No new costumes to add.', 'info');
      return;
    }

    // Create summary
    const summary = newEntries.map(e => `Size ${e.size}: ${e.quantity} costumes`).join('<br>');

    Swal.fire({
      title: 'Are you sure?',
      html: `You are about to add the following:<br><b>${summary}</b><br><br>Do you want to proceed?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.saveCostumes(newEntries);
      }
    });
  }

  saveCostumes(entriesToSave: CostumeEntry[]): void {
    Swal.fire({
      title: 'Saving Costumes...',
      text: 'Creating costume entries in the system',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    // Construct the payload
    const payload: CostumePartsJoinDto[] = entriesToSave.map(entry => {
      const costumeDto: CostumeDto = {
        costumeVariantId: this.selectedVariantId!,
        size: entry.size,
        costPrice: entry.costPrice,
        rentalPrice: entry.rentalPrice,
        deposit: entry.deposit,
        quantity: entry.quantity,
        status: entry.status,
        isDeleted: false
      };

      const costumePartsDto: CostumePartsDto[] = entry.parts.map(p => ({
        costumeVariantPartsId: p.variantPartId,
        costPrice: p.costPrice,
        rentalPrice: p.rentalPrice,
        deposit: p.deposit,
        status: p.status,
        isDeleted: false
      }));

      return {
        costumeDto,
        costumePartsDto
      };
    });

    this.costumeAdminService.addNewCostume(payload).subscribe({
      next: () => {
        Swal.fire('Success', 'Costumes added successfully!', 'success');
        this.saved.emit();
      },
      error: (err) => {
        console.error(err);
        Swal.fire('Error', err.error?.message || 'Failed to save costumes.', 'error');
      }
    });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}

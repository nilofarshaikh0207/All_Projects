import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { TerminalModelService } from 'src/app/services/terminal-model/terminal-model.service';
import { TerminalVendorService } from 'src/app/services/terminal-vendor/terminal-vendor.service';
import { TerminalTypeService } from 'src/app/services/terminal-type/terminal-type.service';
import { TerminalSitingService } from 'src/app/services/terminal-siting/terminal-siting.service';
import { TerminalModel, TerminalVendor, TerminalType, TerminalSiting } from 'src/app/models/TerminalModel';
import Swal from 'sweetalert2';
import { forkJoin } from 'rxjs';


@Component({
  selector: 'app-create-terminal-model',
  templateUrl: './create-terminal-model.component.html',
  styleUrls: ['./create-terminal-model.component.sass']
})
export class CreateTerminalModelComponent implements OnInit {
  terminalModelForm!: FormGroup;
  isSubmitting: boolean = false;
  vendors: TerminalVendor[] = [];
  types: TerminalType[] = [];
  sitings: TerminalSiting[] = [];
  modelId?: number;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly location: Location,
    private readonly terminalModelService: TerminalModelService,
    private readonly terminalVendorService: TerminalVendorService,
    private readonly terminalTypeService: TerminalTypeService,
    private readonly terminalSitingService: TerminalSitingService,
    private readonly route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initializeForm();

    // Load all dropdowns first
    forkJoin({
      vendors: this.terminalVendorService.getAllTerminalVendors(),
      types: this.terminalTypeService.getAllTerminalTypes(),
      sitings: this.terminalSitingService.getAllTerminalSitings()
    }).subscribe({
      next: (results) => {
        // Map vendors to TerminalModel type
        this.vendors = results.vendors.map(v => ({
          id: v.id!,
          name: v.name,
          status: v.status ?? 1,
          deleted: v.deleted ?? 0
        }));

        // Map types to TerminalModel type
        this.types = results.types.map(t => ({
          id: t.id!,
          type: t.type,
          status: t.status ?? 1,
          deleted: t.deleted ?? 0
        }));

        // Map sitings to TerminalModel type
        this.sitings = results.sitings.map(s => ({
          id: s.id!,
          name: s.name,
          status: s.status ?? 1,
        //  deleted: s.deleted ?? 0
        }));

        // Check if editing
        this.route.paramMap.subscribe(params => {
          const idParam = params.get('id');
          if (idParam) {
            this.modelId = +idParam;
            this.loadTerminalModel(this.modelId);
          }
        });
      },
      error: (err) => console.error('Error loading dropdowns', err)
    });

  }

  initializeForm(): void {
    this.terminalModelForm = this.formBuilder.group({
      name: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]],
      terminalVendorId: ['', Validators.required],
      terminalTypeId: ['', Validators.required],
      terminalSitingId: ['']
    });
  }

  loadDropdownData(): void {
    // Load vendors with debugging
    this.terminalVendorService.getAllTerminalVendors().subscribe({
      next: (response) => {
        console.log('Vendor API Response:', response); // DEBUG
        this.vendors = response as unknown as TerminalVendor[];
        console.log('Parsed Vendors:', this.vendors); // DEBUG
      },
      error: (error) => {
        console.error('Error loading vendors:', error);
      }
    });

    // Load types with debugging
    this.terminalTypeService.getAllTerminalTypes().subscribe({
      next: (response) => {
        console.log('Type API Response:', response); // DEBUG
        this.types = response as unknown as TerminalType[];
        console.log('Parsed Types:', this.types); // DEBUG
      },
      error: (error) => {
        console.error('Error loading types:', error);
      }
    });

    // Load sitings with debugging
    this.terminalSitingService.getAllTerminalSitings().subscribe({
      next: (response) => {
        console.log('Siting API Response:', response); // DEBUG
        this.sitings = response as unknown as TerminalSiting[];
        console.log('Parsed Sitings:', this.sitings); // DEBUG
      },
      error: (error) => {
        console.error('Error loading sitings:', error);
      }
    });
  }

  loadTerminalModel(id: number): void {
    this.terminalModelService.getTerminalModelById(id).subscribe({
      next: (model) => {
        // Populate form with existing data
        this.terminalModelForm.patchValue({
          name: model.modelname,
          terminalVendorId: model.vendor?.id || '',
          terminalTypeId: model.type?.id || '',
          terminalSitingId: model.siting?.id || ''
        });
      },
      error: (err) => {
        console.error('Failed to load terminal model', err);
        Swal.fire('Error', 'Unable to load terminal model data.', 'error');
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.terminalModelForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.terminalModelForm.valid) {
      this.isSubmitting = true;

      const formValue = this.terminalModelForm.value;
      console.log('Form Values:', formValue);

      const vendorId = Number(formValue.terminalVendorId);
      const selectedVendor = this.vendors.find(v => v.id === vendorId);

      const typeId = Number(formValue.terminalTypeId);
      const selectedType = this.types.find(t => t.id === typeId);

      const sitingId = Number(formValue.terminalSitingId);
      const selectedSiting = this.sitings.find(s => s.id === sitingId);

      console.log('Selected Vendor:', selectedVendor);
      console.log('Selected Type:', selectedType);
      console.log('Selected Siting:', selectedSiting);

      const terminalModel: TerminalModel = {
        modelname: formValue.name.trim(),
        vendor: selectedVendor
          ? {
              id: selectedVendor.id!,
              name: selectedVendor.name,
              status: selectedVendor.status ?? 1,
              deleted: selectedVendor.deleted ?? 0
            }
          : undefined,
        type: selectedType
          ? {
              id: selectedType.id!,
              type: selectedType.type,
              status: selectedType.status ?? 1,
              deleted: selectedType.deleted ?? 0
            }
          : undefined,
        siting: selectedSiting
          ? {
              id: selectedSiting.id!,
              name: selectedSiting.name,
              status: selectedSiting.status ?? 1,
             // deleted: selectedSiting.deleted ?? 0
            }
          : undefined,
        deleted: 0
      };

      console.log('Terminal Model to be sent:', terminalModel);

      if (this.modelId) {
        // Edit mode
        this.terminalModelService.updateTerminalModel(this.modelId, terminalModel).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            Swal.fire({
              title: 'Success!',
              text: 'Terminal Model has been updated successfully.',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => this.router.navigate(['/layout/terminal-models']));
          },
          error: (error) => {
            this.isSubmitting = false;
            console.error('Error updating terminal model:', error);
            let errorMessage = error.error?.message || 'There was a problem updating the terminal model.';
            Swal.fire('Error!', errorMessage, 'error');
          }
        });
      } else {
        // Create mode
        this.terminalModelService.createTerminalModel(terminalModel).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            Swal.fire({
              title: 'Success!',
              text: 'Terminal Model has been created successfully.',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => this.router.navigate(['/layout/terminal-models']));
          },
          error: (error) => {
            this.isSubmitting = false;
            console.error('Error creating terminal model:', error);
            let errorMessage = error.error?.message || 'There was a problem creating the terminal model.';
            Swal.fire('Error!', errorMessage, 'error');
          }
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    if (this.terminalModelForm.dirty) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You have unsaved changes. Do you want to discard them?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, discard changes',
        cancelButtonText: 'Cancel'
      }).then((result) => {
        if (result.isConfirmed) {
          this.navigateBack();
        }
      });
    } else {
      this.navigateBack();
    }
  }

  goBack(): void {
    this.onCancel();
  }

  private navigateBack(): void {
    this.router.navigate(['/layout/terminal-models']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.terminalModelForm.controls).forEach(key => {
      const control = this.terminalModelForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }
}

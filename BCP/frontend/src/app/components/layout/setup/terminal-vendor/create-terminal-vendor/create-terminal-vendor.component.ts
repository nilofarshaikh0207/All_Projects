import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { TerminalVendorService } from 'src/app/services/terminal-vendor/terminal-vendor.service';
import { TerminalVendor } from 'src/app/models/TerminalVendor';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-terminal-vendor',
  templateUrl: './create-terminal-vendor.component.html',
  styleUrls: ['./create-terminal-vendor.component.sass']
})
export class CreateTerminalVendorComponent implements OnInit {
  terminalVendorForm!: FormGroup;
  isSubmitting: boolean = false;

  isEditMode: boolean = false;
  vendorId?: number;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly location: Location,
    private readonly terminalVendorService: TerminalVendorService,
    private readonly route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      console.log('Vendor ID from route:', id);
      if (id) {
        this.isEditMode = true;
        this.vendorId = +id;
        this.loadVendor(this.vendorId);
      }
    });
  }

  loadVendor(id: number): void {
    this.terminalVendorService.getTerminalVendorById(id).subscribe({
      next: (response) => {
        const data: any = (response as any).data || response;
        if (data) {
          this.terminalVendorForm.patchValue({
            name: data.name,
            active: data.status == 1
          });
          console.log('Form after patch:', this.terminalVendorForm.value);
        } else {
          console.error('No vendor data found for id:', id);
        }
      },
      error: (err) => console.error('Failed to load vendor', err)
    });
  }

  initializeForm(): void {
    this.terminalVendorForm = this.formBuilder.group({
      name: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]],
      active: [true] // Initialize as boolean
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.terminalVendorForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.terminalVendorForm.valid) {
      this.isSubmitting = true;

      const formValue = this.terminalVendorForm.value;
      const terminalVendor: TerminalVendor = {
        name: formValue.name.trim(),
        status: +formValue.active, // Convert to number for API,
        deleted: 0 // Default to not deleted
      };

      if (this.isEditMode && this.vendorId) {
        // EDIT mode
        this.terminalVendorService.updateTerminalVendor(this.vendorId, terminalVendor).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            Swal.fire({
              title: 'Success!',
              text: 'Terminal Vendor has been updated successfully.',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => {
              this.router.navigate(['/layout/terminal-vendors']);
            });
          },
          error: (error) => {
            this.isSubmitting = false;
            console.error('Error updating terminal vendor:', error);
            Swal.fire({
              title: 'Error!',
              text: error?.error?.message || 'There was a problem updating the terminal vendor.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      } else {
        // CREATE mode
        this.terminalVendorService.createTerminalVendor(terminalVendor).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            Swal.fire({
              title: 'Success!',
              text: 'Terminal Vendor has been created successfully.',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => {
              this.router.navigate(['/layout/terminal-vendors']);
            });
          },
          error: (error) => {
            this.isSubmitting = false;
            console.error('Error creating terminal vendor:', error);
            Swal.fire({
              title: 'Error!',
              text: error?.error?.message || 'There was a problem creating the terminal vendor.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }

    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    if (this.terminalVendorForm.dirty) {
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
    this.router.navigate(['/layout/terminal-vendors']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.terminalVendorForm.controls).forEach(key => {
      const control = this.terminalVendorForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }
}

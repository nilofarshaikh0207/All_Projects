import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { TerminalType } from 'src/app/models/TerminalTypes';
import { TerminalTypeService } from 'src/app/services/terminal-type/terminal-type.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-terminal-type',
  templateUrl: './create-terminal-type.component.html',
  styleUrls: ['./create-terminal-type.component.sass']
})
export class CreateTerminalTypeComponent implements OnInit {
  terminalTypeForm!: FormGroup;
  isSubmitting: boolean = false;

  isEditMode: boolean = false;
  typeId?: number;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly location: Location,
    private readonly terminalTypeService: TerminalTypeService,
    private readonly route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initializeForm();

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      console.log('Type ID from route:', id);
      if (id) {
        this.isEditMode = true;
        this.typeId = +id;
        this.loadTerminalType(this.typeId);
      }
    });
  }

  initializeForm(): void {
    this.terminalTypeForm = this.formBuilder.group({
      name: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]],
      active: [true] // Initialize as boolean
    });
  }

  loadTerminalType(id: number): void {
    this.terminalTypeService.getTerminalTypeById(id).subscribe({
      next: (response) => {
        // Fallback or direct use depending on API structure
        const data: any = (response as any).data || response;

        if (data) {
          this.terminalTypeForm.patchValue({
            name: data.type,
            active: data.status == 1 // Compare loosely to cover '1' and 1
          });
          console.log('Form after patch:', this.terminalTypeForm.value);
        } else {
          console.error('No terminal type found for id:', id);
        }
      },
      error: (err) => console.error('Failed to load terminal type', err)
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.terminalTypeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.terminalTypeForm.valid) {
      this.isSubmitting = true;

      const formValue = this.terminalTypeForm.value;
      const terminalType: TerminalType = {
        type: formValue.name.trim(),
        status: +formValue.active // make sure it's number
      };

      if (this.isEditMode && this.typeId) {
        // EDIT
        this.terminalTypeService.updateTerminalType(this.typeId, terminalType).subscribe({
          next: () => {
            this.isSubmitting = false;
            Swal.fire({
              title: 'Success!',
              text: 'Terminal Type has been updated successfully.',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => {
              this.router.navigate(['/layout/terminal-types']);
            });
          },
          error: (error) => {
            this.isSubmitting = false;
            console.error('Error updating terminal type:', error);
            Swal.fire({
              title: 'Error!',
              text: error?.error?.message || 'There was a problem updating the terminal type.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      } else {
        // CREATE
        this.terminalTypeService.createTerminalType(terminalType).subscribe({
          next: () => {
            this.isSubmitting = false;
            Swal.fire({
              title: 'Success!',
              text: 'Terminal Type has been created successfully.',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => {
              this.router.navigate(['/layout/terminal-types']);
            });
          },
          error: (error) => {
            this.isSubmitting = false;
            console.error('Error creating terminal type:', error);
            Swal.fire({
              title: 'Error!',
              text: error?.error?.message || 'There was a problem creating the terminal type.',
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
    if (this.terminalTypeForm.dirty) {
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
    this.router.navigate(['/layout/terminal-types']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.terminalTypeForm.controls).forEach(key => {
      const control = this.terminalTypeForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }
}

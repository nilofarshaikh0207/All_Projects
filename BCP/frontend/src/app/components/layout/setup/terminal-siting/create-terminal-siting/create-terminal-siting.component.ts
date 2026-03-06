import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { TerminalSitingService } from 'src/app/services/terminal-siting/terminal-siting.service';
import { TerminalSiting } from 'src/app/models/TerminalSiting';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-terminal-siting',
  templateUrl: './create-terminal-siting.component.html',
  styleUrls: ['./create-terminal-siting.component.sass']
})
export class CreateTerminalSitingComponent implements OnInit {
  terminalSitingForm!: FormGroup;
  isSubmitting: boolean = false;
  isEditMode: boolean = false;
  sitingId!: number;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly location: Location,
    private readonly terminalSitingService: TerminalSitingService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.sitingId = +params['id'];
        this.loadSitingData(this.sitingId);
      }
    });
  }

  initializeForm(): void {
    this.terminalSitingForm = this.formBuilder.group({
      name: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]],
      active: [true] // Initialize as boolean
    });
  }

  loadSitingData(id: number): void {
    this.terminalSitingService.getTerminalSitingById(id).subscribe({
      next: (response) => {
        // Fallback to response itself if data property is missing (handles inconsistent API)
        const data: any = (response as any).data || response;

        if (data) {
          this.terminalSitingForm.patchValue({
            name: data.name,
            // Handle loose typing for status (string '1' or number 1)
            active: data.status == 1
          });
        }
      },
      error: (err) => {
        console.error('Failed to load siting data', err);
        Swal.fire('Error', 'Failed to load data.', 'error');
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.terminalSitingForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.terminalSitingForm.valid) {
      this.isSubmitting = true;

      const formValue = this.terminalSitingForm.value;
      const terminalSiting: TerminalSiting = {
        name: formValue.name.trim(),
        status: formValue.active ? 1 : 0,
        deleted: 0
      };

      if (this.isEditMode) {
        this.terminalSitingService.updateTerminalSiting(this.sitingId, terminalSiting).subscribe({
          next: () => this.handleSuccess('Updated', 'Terminal Siting has been updated successfully.'),
          error: (error) => this.handleError(error, 'updating')
        });
      } else {
        this.terminalSitingService.createTerminalSiting(terminalSiting).subscribe({
          next: () => this.handleSuccess('Created', 'Terminal Siting has been created successfully.'),
          error: (error) => this.handleError(error, 'creating')
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private handleSuccess(title: string, message: string): void {
    this.isSubmitting = false;
    Swal.fire({
      title: `${title}!`,
      text: message,
      icon: 'success',
      confirmButtonText: 'OK'
    }).then(() => {
      this.router.navigate(['/layout/terminal-sitings']);
    });
  }

  private handleError(error: any, action: string): void {
    this.isSubmitting = false;
    console.error(`Error ${action} terminal siting:`, error);

    let errorMessage = `There was a problem ${action} the terminal siting.`;
    if (error.error && error.error.message) {
      errorMessage = error.error.message;
    }

    Swal.fire({
      title: 'Error!',
      text: errorMessage,
      icon: 'error',
      confirmButtonText: 'OK'
    });
  }

  onCancel(): void {
    if (this.terminalSitingForm.dirty) {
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
    this.router.navigate(['/layout/terminal-sitings']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.terminalSitingForm.controls).forEach(key => {
      const control = this.terminalSitingForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }
}

import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Region } from 'src/app/models/Region';
import { RegionService } from 'src/app/services/region/region.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-region',
  templateUrl: './create-region.component.html',
  styleUrls: ['./create-region.component.sass']
})
export class CreateRegionComponent {

  region: Region = {
    name: '',
    deleted: '0',
    locked: true
  };

  constructor(
    private readonly regionService: RegionService,
    private readonly router: Router
  ) {}

  onSubmit(): void {
    const { name } = this.region;

    if (!String(name).trim()) {
      Swal.fire({
        title: 'Missing Field',
        text: 'Please fill all mandatory fields.',
        icon: 'warning',
        timer: 1500,
        showConfirmButton: false
      });
      return;
    }

    this.regionService.createRegion(this.region).subscribe({
      next: (res) => {
        if (res.status === 'failure') {
          Swal.fire({
            title: 'Error!',
            text: res.message,
            icon: 'error',
            confirmButtonText: 'OK'
          });
        } else {
          Swal.fire({
            title: 'Success!',
            text: 'Region created successfully.',
            icon: 'success',
            confirmButtonText: 'OK'
          }).then(() => {
            this.router.navigate(['/layout/region']);
          });
        }
      },
      error: (err) => {
        console.error('Unexpected error:', err);
        Swal.fire({
          title: 'Error!',
          text: 'An unexpected error occurred. Please try again later.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  onCancel(): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will clear all entered data.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, clear it',
      cancelButtonText: 'Stay here'
    }).then((result) => {
      if (result.isConfirmed) {
        this.resetForm();
      }
    });
  }

  private resetForm(): void {
    this.region = {
      name: '',
      deleted: '0',
      locked: true
    };
  }
}

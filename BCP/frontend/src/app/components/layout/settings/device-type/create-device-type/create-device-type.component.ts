import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { DeviceType } from 'src/app/models/DeviceType';
import { DeviceTypeService } from 'src/app/services/device-type/device-type.service';

@Component({
  selector: 'app-create-device-type',
  templateUrl: './create-device-type.component.html',
  styleUrls: ['./create-device-type.component.sass']
})
export class CreateDeviceTypeComponent implements OnInit {
  isEditMode = false;
  pageTitle = 'Create';

  deviceType: DeviceType = {
    code: '',
    deleted: '0',
    locked: '0'
  };

  constructor(
    private readonly deviceTypeService: DeviceTypeService,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    this.isEditMode = !!id;
    this.pageTitle = this.isEditMode ? 'Edit' : 'Create';

    if (this.isEditMode) {
      this.getDeviceType(Number(id));
    }
  }

  getDeviceType(id: number): void {
    if (id) {
      this.deviceTypeService.getDeviceTypeById(id).subscribe({
        next: (response) => {
          this.deviceType = response.data;
        },
        error: (err) => {
          console.error('Error loading device type:', err);
          Swal.fire({
            title: 'Error!',
            text: 'Failed to load device type. Please try again.',
            icon: 'error',
            confirmButtonText: 'OK'
          }).then(() => {
            this.router.navigate(['/layout/device-type']);
          });
        }
      });
    }
  }

  onSubmit(): void {
    const { code } = this.deviceType;

    if (!String(code).trim()) {
      Swal.fire({
        title: 'Missing Field',
        text: 'Please fill all mandatory fields.',
        icon: 'warning',
        timer: 1500,
        showConfirmButton: false
      });
      return;
    }

    const request = this.isEditMode
      ? this.deviceTypeService.updateDeviceType(this.deviceType.id!, this.deviceType)
      : this.deviceTypeService.createDeviceType(this.deviceType);

    request.subscribe({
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
            text: `Device Type ${this.isEditMode ? 'updated' : 'created'} successfully.`,
            icon: 'success',
            confirmButtonText: 'OK'
          }).then(() => {
            this.router.navigate(['/layout/device-type']);
          });
        }
      },
      error: (err) => {
        console.error(`Error ${this.isEditMode ? 'updating' : 'creating'} device type:`, err);
        Swal.fire({
          title: 'Error!',
          text: 'An unexpected error occurred. Please try again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  onStatusToggle(event: any): void {
    this.deviceType.locked = event.target.checked ? '0' : '1';
  }

  onCancel(): void {
    Swal.fire({
      title: 'Cancel changes?',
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
    this.deviceType = {
      code: '',
      deleted: '0',
      locked: '0'
    };
  }
}

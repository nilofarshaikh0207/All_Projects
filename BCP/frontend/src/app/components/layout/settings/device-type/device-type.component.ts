import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DeviceType } from 'src/app/models/DeviceType';
import { DeviceTypeService } from 'src/app/services/device-type/device-type.service';

@Component({
  selector: 'app-device-type',
  templateUrl: './device-type.component.html',
  styleUrls: ['./device-type.component.sass']
})
export class DeviceTypeComponent implements OnInit {
  deviceTypes: DeviceType[] = [];
  filteredDeviceTypes: DeviceType[] = [];
  filterValue: string = '';
  selectedStatusLabel: string = 'All Status';

  constructor(
    private readonly route: Router,
    private readonly deviceTypeService: DeviceTypeService
  ) {}

  ngOnInit(): void {
    this.loadAllDeviceTypes();
  }

  loadAllDeviceTypes(): void {
    this.deviceTypeService.getAllDeviceTypes().subscribe({
      next: (res) => {
        this.deviceTypes = res.data;
        this.filteredDeviceTypes = [...this.deviceTypes];
      },
      error: (err) => {
        console.error('Error loading device types:', err);
      }
    });
  }

  onEnterKey(event: Event): void {
    if (this.filterValue.trim()) {
      this.filteredDeviceTypes = this.deviceTypes.filter((deviceType: DeviceType) =>
        deviceType.code.toLowerCase().includes(this.filterValue.toLowerCase())
      );
    } else {
      this.filteredDeviceTypes = [...this.deviceTypes];
    }
  }

  onReset(): void {
    this.filterValue = '';
    this.selectedStatusLabel = 'All Status';
    this.filteredDeviceTypes = [...this.deviceTypes];
  }

  updateDeviceTypeStatus(deviceType: DeviceType): void {
    const updatedDeviceType = {
      ...deviceType,
      locked: deviceType.locked === '1' ? '0' : '1'
    };

    if (deviceType.id != undefined) {
      this.deviceTypeService.updateDeviceType(deviceType.id, updatedDeviceType)
        .subscribe({
          next: () => {
            deviceType.deleted = updatedDeviceType.deleted;
          },
          error: (err) => {
            console.error('Error updating device type status:', err);
          }
        });
    }
  }

  filterByStatus(event: Event, status: string): void {
    event.preventDefault();

    if (status === 'all') {
      this.selectedStatusLabel = 'All Status';
      this.filteredDeviceTypes = [...this.deviceTypes];
    } else {
      this.selectedStatusLabel = status === '0' ? 'Active' : 'Inactive';
      this.filteredDeviceTypes = this.deviceTypes.filter((deviceType: DeviceType) =>
        deviceType.deleted === status
      );
    }
  }

  navigateToCreateDeviceType(): void {
    this.route.navigate(['/layout/device-type/create']);
  }

  navigateToEditDeviceType(id: number): void {
    this.route.navigate(['/layout/device-type/edit', id]);
  }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Region } from 'src/app/models/Region';
import { RegionService } from 'src/app/services/region/region.service';

@Component({
  selector: 'app-region',
  templateUrl: './region.component.html',
  styleUrls: ['./region.component.sass']
})
export class RegionComponent implements OnInit {

  regions: Region[] = [];

  constructor(
    private readonly regionService: RegionService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadRegions();
  }

  loadRegions(): void {
    this.regionService.getAllRegions().subscribe({
      next: (res) => {
        this.regions = res.data || [];
      }
    });
  }

  navigateToCreateRegion(): void {
    this.router.navigate(['/layout/region/create']);
  }

//   navigateToEditRegion(regionId: number): void {
//     this.router.navigate(['/layout/region/edit', regionId]);
//   }

  deleteRegion(regionId: number, regionName: string): void {
    Swal.fire({
      title: `Delete ${regionName}?`,
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.regionService.deleteRegion(regionId).subscribe({
          next: (res) => {
            Swal.fire({
              title: 'Deleted!',
              text: 'Region deleted successfully.',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false
            });
            this.loadRegions();
          },
          error: (err) => {
            console.error('Error deleting region:', err);
            Swal.fire({
              title: 'Error!',
              text: 'Failed to delete region.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }
}

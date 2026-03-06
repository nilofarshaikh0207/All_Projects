import { Component, OnInit } from '@angular/core';
import { Router,ActivatedRoute } from '@angular/router';
import { TerminalVendorService } from 'src/app/services/terminal-vendor/terminal-vendor.service';
import { ResponseEntityData } from 'src/app/models/ResponseEntityData';
import { TerminalVendor } from 'src/app/models/TerminalVendor';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-terminal-vendor',
  templateUrl: './terminal-vendor.component.html',
  styleUrls: ['./terminal-vendor.component.sass']
})
export class TerminalVendorComponent implements OnInit {
  vendors: TerminalVendor[] = [];
  searchQuery: string = '';
  filteredVendors: TerminalVendor[] = [];
  totalCount: number = 0;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private vendorService: TerminalVendorService) {}

  ngOnInit(): void {
    // Fetch initial vendor data
    this.loadVendors();
  }

 loadVendors(): void {
   // Simulate fetching data from a service
   this.vendorService.getAllTerminalVendors().subscribe({
     next: (vendor)=>{
       this.vendors = vendor;
     this.filteredVendors = [...this.vendors];
     this.totalCount = this.vendors.length;
   },
     error: (err) => console.error('Failed to load vendors', err)
   });
 }

  onSearch(): void {
    if (!this.searchQuery) {
      this.filteredVendors = [...this.vendors];
    } else {
      this.filteredVendors = this.vendors.filter(vendor =>
        vendor.name.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }
    this.totalCount = this.filteredVendors.length;
  }

  onReset(): void {
    this.searchQuery = '';
    this.filteredVendors = [...this.vendors];
    this.totalCount = this.vendors.length;
  }

  onCreate(): void {
    this.router.navigate(['create'], { relativeTo: this.route });
  }

  navigateToEditVendor(id: number): void {
    this.router.navigate(['edit', id], { relativeTo: this.route });
  }

  deleteVendor(id: number, name: string): void {
    Swal.fire({
      title: `Are you sure?`,
      text: `Do you want to delete "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.vendorService.deleteTerminalVendor(id).subscribe({
          next: () => {
            Swal.fire(
              'Deleted!',
              `"${name}" has been deleted.`,
              'success'
            );
            this.loadVendors(); // refresh list
          },
          error: (err) => {
            console.error('Failed to delete vendor', err);
            Swal.fire(
              'Error!',
              `Failed to delete "${name}".`,
              'error'
            );
          }
        });
      }
    });
  }

  onToggleStatus(vendor: TerminalVendor, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const newStatus = checked ? 1 : 0;

    if (vendor.status !== newStatus) {
      vendor.status = newStatus;

      this.vendorService.updateTerminalVendor(vendor.id!, vendor).subscribe({
        next: () => {
          console.log(`Vendor "${vendor.name}" status updated to ${newStatus === 1 ? 'ENABLED' : 'DISABLED'}`);
        },
        error: (err) => {
          console.error('Failed to update vendor status', err);
          vendor.status = vendor.status === 1 ? 0 : 1;
        }
      });
    }
  }
}

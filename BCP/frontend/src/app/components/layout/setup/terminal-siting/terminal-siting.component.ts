import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { TerminalSitingService } from 'src/app/services/terminal-siting/terminal-siting.service';
import { TerminalSiting } from 'src/app/models/TerminalSiting';

@Component({
  selector: 'app-terminal-siting',
  templateUrl: './terminal-siting.component.html',
  styleUrls: ['./terminal-siting.component.sass']
})
export class TerminalSitingComponent implements OnInit {
  sitings: TerminalSiting[] = [];
  filteredSitings: TerminalSiting[] = [];
  searchQuery: string = '';
  totalCount: number = 0;

  constructor(
    private router: Router,
    private sitingService: TerminalSitingService
  ) { }

  ngOnInit(): void {
    this.loadSitings();
  }

  // Load all sitings
  loadSitings(): void {
    this.sitingService.getAllTerminalSitings().subscribe({
      next: (sitings) => {
        this.sitings = sitings;
        this.filteredSitings = [...sitings];
        this.totalCount = sitings.length;
      },
      error: (err) => console.error('Failed to load sitings', err)
    });
  }

  // Search filtering
  onSearch(): void {
    const query = this.searchQuery.toLowerCase().trim();
    this.filteredSitings = query
      ? this.sitings.filter((s) => s.name.toLowerCase().includes(query))
      : [...this.sitings];
  }

  // Reset search
  onReset(): void {
    this.searchQuery = '';
    this.filteredSitings = [...this.sitings];
    this.totalCount = this.sitings.length;
  }

  // Create navigation
  onCreate(): void {
    this.router.navigate(['/layout/terminal-sitings/create']);
  }

  // Edit navigation
  openEditPage(siting: TerminalSiting): void {
    this.router.navigate(['/layout/terminal-sitings/edit', siting.id]);
  }

  deleteSiting(id: number, name: string): void {
    Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    }).then(result => {
      if (result.isConfirmed) {
        this.sitingService.deleteTerminalSiting(id).subscribe({
          next: () => {
            this.sitings = this.sitings.filter(s => s.id !== id);
            this.onReset();
            Swal.fire('Deleted!', `"${name}" has been deleted.`, 'success');
          },
          error: () => Swal.fire('Error!', 'Something went wrong.', 'error')
        });
      }
    });
  }

  onToggleStatus(siting: TerminalSiting, event: Event): void {
    const input = event.target as HTMLInputElement;
    const newStatus = input.checked ? 1 : 0;

    siting.status = newStatus;

    this.sitingService.updateTerminalSiting(siting.id!, siting).subscribe({
      next: () => {
        console.log(`Status for ${siting.name} updated to ${newStatus}`);
      },
      error: (err) => {
        console.error('Failed to update status', err);
        // Revert status on error
        siting.status = newStatus === 1 ? 0 : 1;
        input.checked = !input.checked;
        Swal.fire('Error', 'Failed to update status.', 'error');
      }
    });
  }

}

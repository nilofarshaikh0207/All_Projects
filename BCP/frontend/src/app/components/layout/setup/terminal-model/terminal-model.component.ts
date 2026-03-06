import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TerminalModelService } from 'src/app/services/terminal-model/terminal-model.service';
import { ResponseEntityData } from 'src/app/models/ResponseEntityData';
import { TerminalModel, TerminalVendor, TerminalType, TerminalSiting } from 'src/app/models/TerminalModel';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-terminal-model',
  templateUrl: './terminal-model.component.html',
  styleUrls: ['./terminal-model.component.sass']
})
export class TerminalModelComponent implements OnInit {
  models: TerminalModel[] = [];
  searchQuery: string = '';
  filteredModels: TerminalModel[] = [];
  totalCount: number = 0;

  constructor(private router: Router, private modelService: TerminalModelService) {}

  ngOnInit(): void {
    // Fetch initial model data
    this.loadModels();
  }

  loadModels(): void {
    this.modelService.getAllTerminalModels().subscribe({
      next: (res: TerminalModel[] | any) => {
        // If the API returns an array directly
        if (Array.isArray(res)) {
          this.models = res;
        }
        // If the API wraps the data in an object like { data: [...] }
        else if (res.data && Array.isArray(res.data)) {
          this.models = res.data;
        }
        else {
          console.error('Unexpected API response format', res);
          this.models = [];
        }

        this.filteredModels = [...this.models];
        this.totalCount = this.models.length;
      },
      error: (err) => console.error('Failed to load models', err)
    });
  }

  onSearch(): void {
    if (!this.searchQuery) {
      this.filteredModels = [...this.models];
    } else {
      this.filteredModels = this.models.filter(model =>
        model.modelname.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }
    this.totalCount = this.filteredModels.length;
  }

  onReset(): void {
    this.searchQuery = '';
    this.filteredModels = [...this.models];
    this.totalCount = this.models.length;
  }

  onCreate(): void {
    // Navigate to the create model page
    this.router.navigate(['/layout/terminal-models/create']);
  }

  navigateToEditModel(id: number): void {
    this.router.navigate(['/layout/terminal-models/edit', id]);
  }

  deleteModel(id: number, name: string): void {
    Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    }).then((result: any) => {
      if (result.isConfirmed) {
        this.modelService.deleteTerminalModel(id).subscribe({
          next: () => {
            this.models = this.models.filter((m: TerminalModel) => m.id !== id);
            this.filteredModels = this.filteredModels.filter((m: TerminalModel) => m.id !== id);
            Swal.fire('Deleted!', `"${name}" has been deleted.`, 'success');
          },
          error: () => Swal.fire('Error!', 'Something went wrong.', 'error')
        });
      }
    });
  }
}

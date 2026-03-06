import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface DataElement {
  number: number;
  code: string;
  description: string;
}

@Component({
  selector: 'app-tango-de',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid p-4">
      <h2 class="mb-4 page-title">ISO 8583 Data Elements</h2>

      <div class="row mb-3">
        <div class="col-md-6">
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-search"></i></span>
            <input type="text" class="form-control" placeholder="Search by code, number or description..."
                   [(ngModel)]="search" />
          </div>
        </div>
        <div class="col-md-6 text-end">
          <button class="btn btn-outline-primary btn-sm" (click)="onSeed()">
            <i class="bi bi-cloud-download me-1"></i>Seed from SharedConstants
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-header card-header-custom d-flex justify-content-between align-items-center">
          <span>All Data Elements</span>
          <span class="badge bg-primary">Total: {{ filtered.length }}</span>
        </div>
        <div class="card-body">
          <div class="table-responsive" style="max-height: 600px; overflow: auto;">
            <table class="table table-hover table-striped align-middle">
              <thead class="sticky-top bg-light">
                <tr>
                  <th style="width: 80px;">#</th>
                  <th style="width: 120px;">Code</th>
                  <th>Description</th>
                  <th style="width: 160px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let de of filtered">
                  <td>{{ de.number }}</td>
                  <td><span class="badge bg-secondary">{{ de.code }}</span></td>
                  <td>
                    <input class="form-control form-control-sm" [(ngModel)]="de.description" />
                  </td>
                  <td>
                    <button class="btn btn-sm btn-primary" (click)="save(de)">
                      <i class="bi bi-save me-1"></i>Save
                    </button>
                  </td>
                </tr>
                <tr *ngIf="filtered.length === 0">
                  <td colspan="4" class="text-center text-muted py-4">
                    <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                    No data elements found
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TangoDeComponent implements OnInit {
  list: DataElement[] = [];
  search: string = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): DataElement[] {
    const q = (this.search || '').toLowerCase();
    if (!q) return this.list;
    return this.list.filter(d =>
      String(d.number).includes(q) ||
      (d.code || '').toLowerCase().includes(q) ||
      (d.description || '').toLowerCase().includes(q)
    );
  }

  load(): void {
    this.api.deList().subscribe({
      next: (arr) => {
        this.list = Array.isArray(arr) ? arr : [];
      },
      error: () => {
        this.list = [];
      }
    });
  }

  save(de: DataElement): void {
    const desc = (de.description || '').trim();
    this.api.deUpdate(de.number, { description: desc }).subscribe({
      next: (res) => {
        // refresh current row from response
        de.description = res?.description ?? desc;
      },
      error: () => {
        // keep current edit on error
      }
    });
  }

  onSeed(): void {
    this.api.deSeed().subscribe({
      next: () => this.load(),
      error: () => {}
    });
  }
}

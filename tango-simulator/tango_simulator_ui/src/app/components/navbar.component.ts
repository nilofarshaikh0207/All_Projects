import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar navbar-custom">
      <div class="container-fluid px-4">
        <span class="navbar-brand mb-0 h4">BNT</span>
        <button class="btn btn-outline-light btn-sm">
          <i class="bi bi-gear-fill me-1"></i> Settings
        </button>
      </div>
    </nav>
  `,
  styles: []
})
export class NavbarComponent {}

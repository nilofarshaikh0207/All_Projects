import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="sidebar">
      <ul class="nav flex-column">
        <li class="nav-item">
          <div class="nav-link category-header">Tango Simulator</div>
        </li>
        <li class="nav-item">
          <a class="nav-link" routerLink="/tango/dashboard" routerLinkActive="active">
            <i class="bi bi-speedometer2 me-2"></i>Dashboard
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" routerLink="/tango/customize" routerLinkActive="active">
            <i class="bi bi-gear me-2"></i>Customize API
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" routerLink="/tango/history" routerLinkActive="active">
            <i class="bi bi-clock-history me-2"></i>History
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" routerLink="/tango/de" routerLinkActive="active">
            <i class="bi bi-list-columns me-2"></i>DE
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" routerLink="/tango/key-exchange" routerLinkActive="active">
            <i class="bi bi-key-fill me-2"></i>Key Exchange ZMK/ZPK
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" routerLink="/tango/guideline" routerLinkActive="active">
            <i class="bi bi-journal-text me-2"></i>Guideline
          </a>
        </li>
      </ul>
    </div>
  `,
  styles: []
})
export class SidebarComponent {}

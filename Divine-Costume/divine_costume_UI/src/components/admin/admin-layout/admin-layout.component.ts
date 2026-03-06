import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="admin-container">
      <!-- Mobile Overlay -->
      <div class="mobile-overlay" [class.show]="isMobileMenuOpen" (click)="toggleMobileMenu()"></div>

      <!-- Sidebar -->
      <aside class="sidebar" [class.collapsed]="isSidebarCollapsed" [class.mobile-open]="isMobileMenuOpen">
        <div class="sidebar-header">
          <div class="brand-logo">
            <img src="/assets/logo.png" alt="Divine Costume" class="logo-image">
          </div>
          <button class="toggle-btn desktop-only" (click)="toggleSidebar()" title="Toggle Sidebar">
            <i class="bi" [class.bi-chevron-left]="!isSidebarCollapsed" [class.bi-chevron-right]="isSidebarCollapsed"></i>
          </button>
          <button class="toggle-btn mobile-only" (click)="toggleMobileMenu()" title="Close Menu">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="nav-item" (click)="onNavItemClick()">
            <i class="bi bi-speedometer2"></i>
            <span>Dashboard</span>
          </a>
          

          

          
          <!-- Costume Dropdown -->
          <div class="nav-dropdown">
            <a (click)="toggleDropdown('costume')" class="nav-item dropdown-toggle" [class.active]="isDropdownOpen('costume')">
              <i class="bi bi-person-arms-up"></i>
              <span>Costume</span>
              <i class="bi bi-chevron-down dropdown-arrow" [class.rotated]="isDropdownOpen('costume')"></i>
            </a>
            <div class="dropdown-menu" [class.show]="isDropdownOpen('costume')">
              <a routerLink="/admin/add-product/costume" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-plus-circle"></i>
                <span>Add</span>
              </a>
              
              <a routerLink="/admin/manage-categories" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-list-ul"></i>
                <span>Manage Categories</span>
              </a>

              <a routerLink="/admin/manage-variants" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-list-ul"></i>
                <span>Manage Variants</span>
              </a>

              <a routerLink="/admin/manage-costumes" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-list-ul"></i>
                <span>Manage Costumes</span>
              </a>
              
              <a routerLink="/admin/existing-costume" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-archive"></i>
                <span>Existing Costume</span>
              </a>
              
              <div class="submenu-divider"></div>
              <a routerLink="/admin/add-product/costume/bulk-insert" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-file-earmark-arrow-up"></i>
                <span>Bulk Insert</span>
              </a>
              

            </div>
          </div>

          <!-- Ornaments Dropdown -->
          <div class="nav-dropdown">
            <a (click)="toggleDropdown('ornaments')" class="nav-item dropdown-toggle" [class.active]="isDropdownOpen('ornaments')">
              <i class="bi bi-gem"></i>
              <span>Ornaments</span>
              <i class="bi bi-chevron-down dropdown-arrow" [class.rotated]="isDropdownOpen('ornaments')"></i>
            </a>
            <div class="dropdown-menu" [class.show]="isDropdownOpen('ornaments')">
              <a routerLink="/admin/add-ornaments" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-plus-circle"></i>
                <span>Add Ornaments</span>
              </a>
              <a routerLink="/admin/ornaments/bulk-insert" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-file-earmark-arrow-up"></i>
                <span>Bulk Insert</span>
              </a>
              <a routerLink="/admin/view-ornaments" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-eye"></i>
                <span>View Ornaments</span>
              </a>
              <a routerLink="/admin/existing-ornaments" routerLinkActive="active" class="dropdown-item" (click)="onNavItemClick()">
                <i class="bi bi-archive"></i>
                <span>Existing Ornaments</span>
              </a>
            </div>
          </div>

          <a routerLink="/admin/bookings" routerLinkActive="active" class="nav-item" (click)="onNavItemClick()">
            <i class="bi bi-calendar-check"></i>
            <span>Bookings / Rentals</span>
          </a>
          <a routerLink="/admin/customers" routerLinkActive="active" class="nav-item" (click)="onNavItemClick()">
            <i class="bi bi-people"></i>
            <span>Customers</span>
          </a>
          <a routerLink="/admin/reports" [queryParams]="{tab: 'category'}" routerLinkActive="active" class="nav-item" (click)="onNavItemClick()">
            <i class="bi bi-bar-chart-line"></i>
            <span>Reports</span>
          </a>
          <a routerLink="/admin/settings" routerLinkActive="active" class="nav-item" (click)="onNavItemClick()">
            <i class="bi bi-gear"></i>
            <span>Settings</span>
          </a>
          <a (click)="logout()" class="nav-item logout">
            <i class="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </a>
        </nav>
      </aside>

      <!-- Main Content -->
      <div class="main-content" [class.expanded]="isSidebarCollapsed">
        <!-- Top Navbar -->
        <header class="top-navbar">
          <div class="navbar-content">
            <!-- Hamburger Menu Button (mobile only) -->
            <button class="hamburger-btn" (click)="toggleMobileMenu()" title="Open Menu">
              <i class="bi bi-list"></i>
            </button>

            <!-- Conditional Header for Costume Options or Reports -->
            <div *ngIf="isCostumeOptionsRoute() || isReportsRoute() || isManageRoute(); else defaultTitle" class="header-actions-container" [class.manage-only]="isManageRoute()">
              <div class="header-title-section">
                <h4 class="page-title">{{ getPageTitle() }}</h4>
              </div>
              
              <div class="header-actions">
                <ng-container *ngIf="isCostumeOptionsRoute()">
                  <button class="btn-header" [class.active]="isCostumeMode('category')" (click)="setCostumeMode('category')">
                    <i class="bi bi-tag"></i> <span class="btn-header-text">Add Category</span>
                  </button>
                  <button class="btn-header" [class.active]="isCostumeMode('variant')" (click)="setCostumeMode('variant')">
                    <i class="bi bi-palette"></i> <span class="btn-header-text">Add Variant</span>
                  </button>
                  <button class="btn-header" [class.active]="isCostumeMode('costume')" (click)="setCostumeMode('costume')">
                    <i class="bi bi-person-arms-up"></i> <span class="btn-header-text">Add Costume</span>
                  </button>
                </ng-container>
                

                <ng-container *ngIf="isReportsRoute()">
                  <button class="btn-header" [class.active]="isReportTabActive('category')" (click)="setReportTab('category')">
                    <i class="bi bi-grid-3x3-gap"></i> <span class="btn-header-text">Category Report</span>
                  </button>
                  <button class="btn-header" [class.active]="isReportTabActive('variant')" (click)="setReportTab('variant')">
                    <i class="bi bi-palette"></i> <span class="btn-header-text">Variant Report</span>
                  </button>
                  <button class="btn-header" [class.active]="isReportTabActive('costume')" (click)="setReportTab('costume')">
                    <i class="bi bi-bag"></i> <span class="btn-header-text">Costume Report</span>
                  </button>
                  <button class="btn-header" [class.active]="isReportTabActive('summary') || router.url.includes('report-summary')" (click)="setReportTab('summary')">
                    <i class="bi bi-graph-up"></i> <span class="btn-header-text">Summary</span>
                  </button>
                </ng-container>

                <ng-container *ngIf="isManageRoute()">
                  <button class="btn-header mobile-manage-btn" [class.active]="router.url.includes('manage-categories')" (click)="router.navigate(['/admin/manage-categories'])">
                    <i class="bi bi-tag"></i> <span class="btn-header-text">View Category</span>
                  </button>
                  <button class="btn-header mobile-manage-btn" [class.active]="router.url.includes('manage-variants')" (click)="router.navigate(['/admin/manage-variants'])">
                    <i class="bi bi-palette"></i> <span class="btn-header-text">View Variant</span>
                  </button>
                  <button class="btn-header mobile-manage-btn" [class.active]="router.url.includes('manage-costumes')" (click)="router.navigate(['/admin/manage-costumes'])">
                    <i class="bi bi-person-arms-up"></i> <span class="btn-header-text">View Costume</span>
                  </button>
                </ng-container>
              </div>
            </div>
            <ng-template #defaultTitle>
              <h4 class="page-title">{{ getPageTitle() }}</h4>
            </ng-template>
            <div class="navbar-center">
              <!-- Add buttons - shown only on dashboard when add functionality is active -->

            </div>


            <div class="navbar-right">
              <div class="profile-section">
                <i class="bi bi-person-circle"></i>
                <span class="profile-text">Admin</span>
              </div>
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="content-area">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    /* ===== BASE STYLES ===== */
    .admin-container {
      display: flex;
      min-height: 100vh;
      background: #f8f9fa;
    }

    /* ===== SIDEBAR ===== */
    .sidebar {
      width: 280px;
      background: #ffffff;
      color: #1a1a1a;
      position: fixed;
      height: 100vh;
      overflow-y: auto;
      box-shadow: 4px 0 24px rgba(0,0,0,0.02);
      border-right: 1px solid rgba(0,0,0,0.03);
      transition: width 0.3s ease, transform 0.3s ease;
      z-index: 1000;
    }

    .sidebar.collapsed {
      width: 80px;
    }

    .sidebar.collapsed .nav-item span,
    .sidebar.collapsed .dropdown-item span,
    .sidebar.collapsed .brand-logo {
      display: none;
    }

    .sidebar.collapsed .dropdown-arrow {
      position: static;
      font-size: 0.8rem;
      margin: 0 0 0 8px !important;
      display: block;
    }

    .sidebar.collapsed .nav-item {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .sidebar.collapsed .nav-item,
    .sidebar.collapsed .dropdown-item {
      padding: 0.7rem 0;
    }

    .sidebar.collapsed .nav-item i,
    .sidebar.collapsed .dropdown-item i {
      margin-right: 0;
      font-size: 1.4rem;
    }

    .sidebar.collapsed .sidebar-header {
      padding: 1.5rem 0.5rem;
      display: flex;
      justify-content: center;
    }

    .sidebar.collapsed .dropdown-menu {
      padding-left: 0;
    }

    .sidebar.collapsed .toggle-btn {
      right: 50%;
      transform: translateX(50%);
    }

    .sidebar-header {
      padding: 2.5rem 2rem;
      margin-bottom: 1rem;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .toggle-btn {
      background: #f1f3f5;
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #555;
      transition: all 0.2s ease;
      position: absolute;
      right: 15px;
      top: 20px;
    }

    .toggle-btn:hover {
      background: #e9ecef;
      color: #333;
    }

    .brand-logo {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .logo-image {
      height: 55px;
      width: auto;
      max-width: 100%;
      object-fit: contain;
      transition: transform 0.3s ease;
    }

    .brand-logo:hover .logo-image {
      transform: scale(1.02);
    }

    .sidebar-nav {
      padding: 0 1.5rem;
    }

    .nav-item {
      display: flex;
      align-items: center;
      padding: 0.7rem 1rem;
      color: #555;
      text-decoration: none;
      transition: all 0.2s ease;
      cursor: pointer;
      border-radius: 12px;
      margin-bottom: 0.15rem;
      font-weight: 500;
      font-size: 0.95rem;
      letter-spacing: 0.3px;
    }

    .nav-item:hover {
      background: #FFF8EE;
      color: #7A1F2A;
      transform: translateX(4px);
    }

    .nav-item.active {
      background: #FFF8EE;
      color: #7A1F2A;
      font-weight: 600;
    }

    .nav-item i {
      margin-right: 0.75rem;
      font-size: 1.1rem;
      min-width: 20px;
      transition: all 0.2s ease;
    }

    .nav-item:hover i {
      transform: scale(1.1);
    }

    .nav-item:hover i.dropdown-arrow {
      transform: none;
    }

    .nav-dropdown {
      margin-bottom: 0.15rem;
    }

    .nav-dropdown .nav-item {
      margin-bottom: 0;
    }

    .dropdown-toggle {
      justify-content: space-between;
    }

    .dropdown-toggle::after {
      display: none !important;
      content: none !important;
    }

    .dropdown-arrow {
      font-size: 0.75rem;
      transition: transform 0.3s ease;
      margin-left: auto;
      margin-right: 0 !important;
      color: #999;
      opacity: 0.7;
    }

    .dropdown-arrow.rotated {
      transform: rotate(180deg);
    }

    .dropdown-menu {
      border: none !important;
      position: relative !important;
      display: block !important;
      margin-top: 0;
      overflow: hidden;
      background: transparent !important;
      box-shadow: none !important;
      transition: all 0.3s ease;
      max-height: 0;
      opacity: 0;
      padding-left: 1rem;
      padding-top: 0.25rem;
    }

    .dropdown-menu.show {
      max-height: 500px;
      opacity: 1;
      margin-bottom: 0;
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      padding: 0.6rem 1rem;
      color: #666;
      text-decoration: none;
      transition: all 0.2s ease;
      font-size: 0.9rem;
      border-radius: 8px;
      margin-bottom: 0.25rem;
      margin-top: 0;
      position: relative;
    }

    .dropdown-item:last-child {
      margin-bottom: 0;
    }

    .dropdown-item:hover {
      color: #7A1F2A;
      background: rgba(255, 248, 238, 0.5);
      transform: translateX(4px);
    }

    .dropdown-item.active {
      color: #7A1F2A;
      font-weight: 500;
      background: rgba(255, 248, 238, 0.8);
    }

    .dropdown-item i {
      margin-right: 0.65rem;
      font-size: 0.95rem;
      min-width: 18px;
      transition: all 0.2s ease;
    }

    .dropdown-item:hover i {
      transform: translateX(2px);
    }

    .submenu-header {
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #7A1F2A;
      padding: 0.75rem 1rem 0.25rem;
      font-weight: 800;
      opacity: 0.6;
    }

    .submenu-divider {
      height: 1px;
      background: rgba(0,0,0,0.05);
      margin: 0.5rem 1rem;
    }

    .nav-item.logout {
      margin-top: 1.5rem;
      border-top: 1px solid rgba(0,0,0,0.05);
      padding-top: 0.75rem;
      border-radius: 0;
      color: #dc3545;
    }

    .nav-item.logout:hover {
      background: rgba(220,53,69,0.05);
      transform: none;
    }

    /* ===== MAIN CONTENT ===== */
    .main-content {
      margin-left: 280px;
      width: calc(100% - 280px);
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #fcfcfc;
      transition: margin-left 0.3s ease, width 0.3s ease;
    }

    .main-content.expanded {
      margin-left: 80px;
      width: calc(100% - 80px);
    }

    /* ===== TOP NAVBAR ===== */
    .top-navbar {
      background: #ffffff;
      padding: 0.75rem 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      position: sticky;
      top: 0;
      z-index: 100;
      border-bottom: 1px solid #edf2f7;
    }

    .navbar-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
    }

    /* Hamburger button - hidden on desktop */
    .hamburger-btn {
      display: none;
      background: #f8f9fa;
      border: 1px solid #e2e8f0;
      width: 40px;
      height: 40px;
      border-radius: 8px;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #333;
      font-size: 1.25rem;
      transition: all 0.2s ease;
      flex-shrink: 0;
    }

    .hamburger-btn:hover {
      background: #e9ecef;
      color: #7A1F2A;
    }

    /* Mobile-only & Desktop-only helpers */
    .mobile-only {
      display: none;
    }

    .desktop-only {
      display: flex;
    }

    .navbar-center {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 0 2rem;
    }

    .add-buttons {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .btn-add {
      background: #fff;
      border: 1px solid #ddd;
      color: #555;
      padding: 0.5rem 1.25rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-add:hover {
      background: #FFF8EE;
      border-color: #7A1F2A;
      color: #7A1F2A;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(122, 31, 42, 0.15);
    }

    .btn-add.active {
      background: #7A1F2A;
      border-color: #7A1F2A;
      color: #fff;
    }

    .btn-add.active:hover {
      background: #5c1a1a;
      border-color: #5c1a1a;
    }

    .btn-add i {
      font-size: 1rem;
    }

    .page-title {
      margin: 0;
      color: #2d3748;
      font-weight: 700;
      font-size: 1.1rem;
      letter-spacing: -0.3px;
      white-space: nowrap;
    }

    .navbar-right {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex-shrink: 0;
    }

    .profile-section {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #333;
      padding: 0.5rem 1rem;
      border-radius: 50px;
      background: #f8f9fa;
      border: 1px solid rgba(0,0,0,0.03);
    }

    .profile-section i {
      font-size: 1.5rem;
      color: #D4AF37;
    }

    .content-area {
      padding-top: 10px !important;
      padding-left:10px !important;
      padding-right:10px !important;
      margin: 0 !important;
      flex: 1;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
    }

    /* ===== HEADER ACTIONS ===== */
    .header-actions-container {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      min-width: 0;
      flex: 1;
    }

    .header-title-section {
      display: flex;
      align-items: center;
      padding-right: 1.5rem;
      border-right: 1px solid #edf2f7;
      flex-shrink: 0;
    }

    .header-actions {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      flex-wrap: nowrap;
    }

    .btn-header {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      color: #64748b;
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      font-size: 0.825rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      white-space: nowrap;
    }

    .btn-header:hover {
      background: #f1f5f9;
      border-color: #cbd5e0;
      color: #475569;
    }

    .btn-header.active {
      background: #7A1F2A;
      color: white;
      border-color: #7A1F2A;
      box-shadow: 0 2px 4px rgba(122, 31, 42, 0.15);
    }

    /* Mobile manage buttons - hidden on desktop */
    .mobile-manage-btn {
      display: none !important;
    }

    /* On desktop, manage-only container should look like the default title */
    .header-actions-container.manage-only .header-title-section {
      border-right: none;
      padding-right: 0;
    }

    /* ===== MOBILE OVERLAY ===== */
    .mobile-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.35);
      backdrop-filter: blur(2px);
      z-index: 999;
      display: none;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .mobile-overlay.show {
      display: block;
      opacity: 1;
    }

    /* ===== RESPONSIVE: Small Laptops (max-width: 1024px) ===== */
    @media (max-width: 1024px) {
      .sidebar {
        width: 240px;
      }

      .main-content {
        margin-left: 240px;
        width: calc(100% - 240px);
      }

      .main-content.expanded {
        margin-left: 80px;
        width: calc(100% - 80px);
      }

      .sidebar-header {
        padding: 1.75rem 1.25rem;
      }

      .logo-image {
        height: 45px;
      }

      .sidebar-nav {
        padding: 0 1rem;
      }

      .nav-item {
        padding: 0.6rem 0.875rem;
        font-size: 0.9rem;
      }

      .dropdown-item {
        padding: 0.5rem 0.875rem;
        font-size: 0.85rem;
      }

      .content-area {
        padding: 0;
      }

      .top-navbar {
        padding: 0.6rem 1rem;
      }

      .btn-header {
        padding: 0.3rem 0.6rem;
        font-size: 0.775rem;
      }

      .header-actions-container {
        gap: 1rem;
      }

      .header-title-section {
        padding-right: 1rem;
      }

      .navbar-center {
        padding: 0 1rem;
      }
    }

    /* ===== Tablet (max-width: 768px) ===== */
    @media (max-width: 768px) {
      .sidebar {
        width: 280px;
        transform: translateX(-100%);
        transition: transform 0.3s ease;
        z-index: 1000;
      }

      .sidebar.collapsed {
        width: 280px;
        transform: translateX(-100%);
      }

      .sidebar.mobile-open {
        transform: translateX(0);
      }

      .sidebar.collapsed.mobile-open {
        width: 280px;
        transform: translateX(0);
      }

      .sidebar.collapsed.mobile-open .nav-item span,
      .sidebar.collapsed.mobile-open .dropdown-item span,
      .sidebar.collapsed.mobile-open .brand-logo {
        display: initial;
      }

      .sidebar.collapsed.mobile-open .nav-item {
        justify-content: flex-start;
      }

      .sidebar.collapsed.mobile-open .nav-item i,
      .sidebar.collapsed.mobile-open .dropdown-item i {
        margin-right: 0.75rem;
        font-size: 1.1rem;
      }

      .sidebar.collapsed.mobile-open .nav-item,
      .sidebar.collapsed.mobile-open .dropdown-item {
        padding: 0.7rem 1rem;
      }

      .sidebar.collapsed.mobile-open .sidebar-header {
        padding: 2rem 1.5rem;
        justify-content: space-between;
      }

      .sidebar.collapsed.mobile-open .dropdown-menu {
        padding-left: 1rem;
      }

      .hamburger-btn {
        display: flex;
      }

      .mobile-only {
        display: flex;
      }

      .desktop-only {
        display: none;
      }

      .logo-image {
        height: 40px;
      }

      .nav-item {
        padding: 0.75rem 1rem;
        min-height: 44px;
      }

      .dropdown-item {
        min-height: 44px;
        padding: 0.65rem 1rem;
      }

      .main-content {
        margin-left: 0;
        width: 100%;
      }

      .main-content.expanded {
        margin-left: 0;
        width: 100%;
      }

      .content-area {
        padding: 0;
      }

      .top-navbar {
        padding: 0.5rem 0.75rem;
      }

      .navbar-center {
        display: none;
      }

      .page-title {
        font-size: 1rem;
      }

      .header-actions-container {
        gap: 0.5rem;
        flex: 1;
        min-width: 0;
      }

      .header-title-section {
        display: none;
      }

      .header-actions {
        gap: 0.35rem;
        flex-wrap: nowrap;
      }

      .btn-header {
        padding: 0.3rem 0.5rem;
        font-size: 0.75rem;
        white-space: nowrap;
      }

      .btn-header-text {
        display: inline;
        font-size: 0.7rem;
      }

      /* Show manage buttons on mobile */
      .mobile-manage-btn {
        display: flex !important;
      }

      .profile-section {
        padding: 0.35rem 0.75rem;
      }

      .profile-text {
        display: none;
      }

      .navbar-right {
        gap: 0.5rem;
      }
    }

    /* ===== Mobile (max-width: 480px) ===== */
    @media (max-width: 480px) {
      .sidebar {
        width: 260px;
      }

      .sidebar-header {
        padding: 1.5rem 1rem;
      }

      .logo-image {
        height: 35px;
      }

      .sidebar-nav {
        padding: 0 0.75rem;
      }

      .nav-item {
        padding: 0.7rem 0.75rem;
        font-size: 0.875rem;
      }

      .dropdown-item {
        font-size: 0.825rem;
        padding: 0.6rem 0.75rem;
      }

      .content-area {
        padding: 0;
      }

      .top-navbar {
        padding: 0.4rem 0.5rem;
      }

      .page-title {
        font-size: 0.9rem;
      }

      .hamburger-btn {
        width: 55px;
        height: 40px;
        font-size: 1.6rem;
      }

      .header-actions-container {
        gap: 0.35rem;
      }

      .btn-header {
        padding: 0.25rem 0.4rem;
        font-size: 0.65rem;
        gap: 0.15rem;
      }

      .btn-header i {
        display: none;
      }

      .btn-header-text {
        font-size: 0.65rem;
      }

      .profile-section {
        padding: 0.3rem 0.5rem;
      }

      .profile-section i {
        font-size: 1.25rem;
      }

      .navbar-right {
        gap: 0.35rem;
      }
    }
  `]
})
export class AdminLayoutComponent {
  private openDropdowns = new Set<string>();
  isSidebarCollapsed = false;
  isMobileMenuOpen = false;
  currentRoute = '';

  constructor(
    public router: Router,
    private authService: AuthService
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentRoute = event.urlAfterRedirects;
      }
    });
  }


  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
    // Close all dropdowns when collapsing sidebar
    if (this.isSidebarCollapsed) {
      this.openDropdowns.clear();
    }
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    // Prevent body scrolling when mobile menu is open
    if (this.isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  onNavItemClick(): void {
    // Close mobile menu when a nav item is clicked
    if (this.isMobileMenuOpen) {
      this.isMobileMenuOpen = false;
      document.body.style.overflow = '';
    }
  }

  toggleDropdown(dropdownName: string): void {
    if (this.openDropdowns.has(dropdownName)) {
      this.openDropdowns.delete(dropdownName);
    } else {
      // Close all other dropdowns when opening a new one
      this.openDropdowns.clear();
      this.openDropdowns.add(dropdownName);
    }
  }

  isDropdownOpen(dropdownName: string): boolean {
    return this.openDropdowns.has(dropdownName);
  }

  isDashboardRoute(): boolean {
    return this.router.url.includes('/admin/dashboard');
  }

  isCostumeOptionsRoute(): boolean {
    // Only check if we are on the base costume options page, not sub-pages like /bulk-insert
    return this.router.url.includes('/admin/add-product/costume') &&
      !this.router.url.includes('/admin/add-product/costume/bulk-insert');
  }

  isCostumeMode(mode: string): boolean {
    if (this.router.url.includes(`mode=${mode}`)) return true;
    if (mode === 'costume' && !this.router.url.includes('mode=')) return true;
    return false;
  }

  isReportsRoute(): boolean {
    return this.router.url.includes('/admin/reports');
  }

  isManageRoute(): boolean {
    return this.router.url.includes('/admin/manage-categories') ||
      this.router.url.includes('/admin/manage-variants') ||
      this.router.url.includes('/admin/manage-costumes');
  }

  isReportTabActive(tab: string): boolean {
    if (this.router.url.includes(`tab=${tab}`)) return true;
    if (tab === 'category' && !this.router.url.includes('tab=')) return true;
    return false;
  }

  setReportTab(tab: string): void {
    this.router.navigate(['/admin/reports'], { queryParams: { tab } });
  }

  setCostumeMode(mode: string): void {
    this.router.navigate(['/admin/add-product/costume'], { queryParams: { mode } });
  }


  getPageTitle(): string {
    const route = this.router.url;
    if (route.includes('dashboard')) return 'Dashboard';
    if (route.includes('manage-categories')) return 'Manage Categories';
    if (route.includes('manage-variants')) return 'Manage Variants';
    if (route.includes('manage-costumes')) return 'Manage Costumes';

    if (route.includes('add-product/costume/bulk-insert')) return 'Bulk Insert - Costume';

    if (route.includes('add-product/costume')) return 'Costume Options';
    if (route.includes('existing-costume')) return 'Existing Costume';
    if (route.includes('add-ornaments')) return 'Add Ornaments';
    if (route.includes('ornaments/bulk-insert')) return 'Bulk Insert - Ornaments';
    if (route.includes('view-ornaments')) return 'View Ornaments';
    if (route.includes('existing-ornaments')) return 'Existing Ornaments';

    if (route.includes('bookings')) return 'Bookings / Rentals';
    if (route.includes('customers')) return 'Customers';
    if (route.includes('reports')) return 'Reports';
    if (route.includes('settings')) return 'Settings';
    return 'Admin Panel';
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }
}




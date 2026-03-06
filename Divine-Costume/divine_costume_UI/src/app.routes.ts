import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: '',
    loadComponent: () => import('./components/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'costumes',
    loadComponent: () => import('./components/costumes-list.component').then(m => m.CostumesListComponent)
  },
  {
    path: 'costumes/:id',
    loadComponent: () => import('./components/costume-detail.component').then(m => m.CostumeDetailComponent)
  },
  {
    path: 'ornaments',
    loadComponent: () => import('./components/ornaments-list.component').then(m => m.OrnamentsListComponent)
  },
  {
    path: 'cart',
    loadComponent: () => import('./components/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'wishlist',
    loadComponent: () => import('./components/wishlist.component').then(m => m.WishlistComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'admin',
    loadComponent: () => import('./components/admin/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./components/admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'add-product',
        redirectTo: 'add-product/costume',
        pathMatch: 'full'
      },
      {
        path: 'add-product/costume',
        loadComponent: () => import('./components/admin/costume-options/costume-options.component').then(m => m.CostumeOptionsComponent)
      },

      {
        path: 'add-product/costume/bulk-insert',
        loadComponent: () => import('./components/admin/bulk-insert/bulk-insert.component').then(m => m.BulkInsertComponent)
      },
      {
        path: 'existing-costume',
        loadComponent: () => import('./components/admin/existing-costume/existing-costume.component').then(m => m.ExistingCostumeComponent)
      },
      {
        path: 'add-ornaments',
        loadComponent: () => import('./components/admin/add-ornaments/add-ornaments.component').then(m => m.AddOrnamentsComponent)
      },
      {
        path: 'ornaments/bulk-insert',
        loadComponent: () => import('./components/admin/ornaments-bulk-insert/ornaments-bulk-insert.component').then(m => m.OrnamentsBulkInsertComponent)
      },
      {
        path: 'view-ornaments',
        loadComponent: () => import('./components/admin/view-ornaments/view-ornaments.component').then(m => m.ViewOrnamentsComponent)
      },
      {
        path: 'existing-ornaments',
        loadComponent: () => import('./components/admin/existing-ornaments/existing-ornaments.component').then(m => m.ExistingOrnamentsComponent)
      },

      {
        path: 'bookings',
        loadComponent: () => import('./components/admin/bookings/bookings.component').then(m => m.BookingsComponent)
      },
      {
        path: 'customers',
        loadComponent: () => import('./components/admin/customers/customers.component').then(m => m.CustomersComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./components/admin/reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'manage-categories',
        loadComponent: () => import('./components/admin/manage-categories/manage-categories.component').then(m => m.ManageCategoriesComponent)
      },
      {
        path: 'manage-variants',
        loadComponent: () => import('./components/admin/manage-variants/manage-variants.component').then(m => m.ManageVariantsComponent)
      },
      {
        path: 'manage-costumes',
        loadComponent: () => import('./components/admin/manage-costumes/manage-costumes.component').then(m => m.ManageCostumesComponent)
      },

      {
        path: 'settings',
        loadComponent: () => import('./components/admin/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];


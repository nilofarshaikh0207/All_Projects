import { Routes } from '@angular/router';
import { TangoDashboardComponent } from './components/tango/dashboard.component';
import { TangoCustomizeComponent } from './components/tango/customize.component';
import { TangoHistoryComponent } from './components/tango/history.component';
import { TangoDeComponent } from './components/tango/de.component';
import { TangoGuidelineComponent } from './components/tango/guideline.component';
import { KeyExchangeComponent } from './components/tango/key-exchange.component';

export const routes: Routes = [
  { path: '', redirectTo: '/tango/dashboard', pathMatch: 'full' },
  { path: 'tango/dashboard', component: TangoDashboardComponent },
  { path: 'tango/customize', component: TangoCustomizeComponent },
  { path: 'tango/history', component: TangoHistoryComponent },
  { path: 'tango/de', component: TangoDeComponent },
  { path: 'tango/key-exchange', component: KeyExchangeComponent },
  { path: 'tango/guideline', component: TangoGuidelineComponent }
];

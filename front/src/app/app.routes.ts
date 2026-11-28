import { Routes } from '@angular/router';
import { StoreComponent } from './store.component';
import { AdminComponent } from './admin.component';

export const routes: Routes = [
  { path: 'admin/:section/:id', component: AdminComponent },
  { path: 'admin/:section', component: AdminComponent },
  { path: 'admin', component: AdminComponent },
  { path: '**', component: StoreComponent }
];

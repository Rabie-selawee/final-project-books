import { Routes } from '@angular/router';
import { StoreComponent } from './store.component';
import { AdminComponent } from './admin.component';
import { AdminLoginComponent } from './features/admin-login/admin-login.component';
import { adminAuthGuard } from './core/admin-auth.guard';

export const routes: Routes = [
  { path: 'admin/login', component: AdminLoginComponent },
  { path: 'admin/:section/:id', component: AdminComponent, canActivate: [adminAuthGuard] },
  { path: 'admin/:section', component: AdminComponent, canActivate: [adminAuthGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminAuthGuard] },
  { path: '', component: StoreComponent },
  { path: 'products', component: StoreComponent },
  { path: 'products/:id', component: StoreComponent },
  { path: 'authors/:id', component: StoreComponent },
  { path: 'favorites', component: StoreComponent },
  { path: 'cart', component: StoreComponent },
  { path: 'checkout', component: StoreComponent },
  { path: 'order-confirmation', component: StoreComponent },
  { path: '**', redirectTo: '' }
];

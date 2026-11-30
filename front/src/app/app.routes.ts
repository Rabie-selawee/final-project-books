import { Routes } from '@angular/router';
import { StoreComponent } from './store.component';
import { AdminComponent } from './admin.component';

export const routes: Routes = [
  { path: 'admin/:section/:id', component: AdminComponent },
  { path: 'admin/:section', component: AdminComponent },
  { path: 'admin', component: AdminComponent },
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

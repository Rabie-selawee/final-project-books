import { Injectable, signal } from '@angular/core';
import { CartLine, Product } from './models';

const STORAGE_KEY = 'raff-cart-v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly lines = signal<CartLine[]>(this.restore());
  readonly count = () => this.lines().reduce((sum, line) => sum + line.quantity, 0);
  readonly total = () => this.lines().reduce((sum, line) => sum + line.quantity * line.product.price, 0);

  add(product: Product): void {
    if (product.stockQuantity < 1) return;
    const current = this.lines();
    const found = current.find(line => line.product.productId === product.productId);
    const next = found
      ? current.map(line => line.product.productId === product.productId ? { ...line, quantity: Math.min(line.quantity + 1, product.stockQuantity) } : line)
      : [...current, { product, quantity: 1 }];
    this.set(next);
  }
  setQuantity(id: number, quantity: number): void {
    const next = this.lines().map(line => line.product.productId === id ? { ...line, quantity: Math.max(1, Math.min(quantity, line.product.stockQuantity)) } : line);
    this.set(next);
  }
  remove(id: number): void { this.set(this.lines().filter(line => line.product.productId !== id)); }
  clear(): void { this.set([]); }
  private set(lines: CartLine[]): void { this.lines.set(lines); localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); }
  private restore(): CartLine[] {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as CartLine[]; }
    catch { return []; }
  }
}

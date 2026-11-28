import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'raff-wishlist-v1';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  readonly ids = signal<number[]>(this.restore());
  readonly count = () => this.ids().length;

  contains(id: number): boolean { return this.ids().includes(id); }

  toggle(id: number): boolean {
    const current = this.ids();
    const saved = !current.includes(id);
    const next = saved ? [...current, id] : current.filter(item => item !== id);
    this.ids.set(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return saved;
  }

  private restore(): number[] {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;
      return Array.isArray(saved) ? saved.filter((id): id is number => Number.isFinite(id)) : [];
    } catch { return []; }
  }
}

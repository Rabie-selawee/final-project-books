import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, map, timeout } from 'rxjs';
import { StoreApiService } from '../store-api.service';

const TOKEN_KEY = 'raff-admin-token';
const ADMIN_ROLE_ID = '21';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly api = inject(StoreApiService);

  login(username: string, password: string): Observable<void> {
    return this.api.login(username, password).pipe(
      timeout({ first: 10000 }),
      map(token => {
        if (!this.isAdminToken(token)) {
          throw new AdminRoleRequiredError();
        }
        localStorage.setItem(TOKEN_KEY, token);
      })
    );
  }

  isAuthenticatedAdmin(): boolean {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || !this.isAdminToken(token)) {
      localStorage.removeItem(TOKEN_KEY);
      return false;
    }
    return true;
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  private isAdminToken(token: string): boolean {
    try {
      const segments = token.split('.');
      if (segments.length !== 3 || !segments[1]) return false;

      const base64 = segments[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))) as Record<string, unknown>;
      const expiresAt = Number(payload['exp'] ?? 0);
      if (!expiresAt || expiresAt * 1000 <= Date.now()) return false;

      const roleClaim = payload['role']
        ?? payload['roles']
        ?? payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      const roles = (Array.isArray(roleClaim) ? roleClaim : [roleClaim])
        .filter((role): role is string | number => typeof role === 'string' || typeof role === 'number')
        .map(role => String(role).trim().toLowerCase());

      return roles.some(role => role === ADMIN_ROLE_ID || role === 'admin' || role === 'administrator');
    } catch {
      return false;
    }
  }
}

export class AdminRoleRequiredError extends Error {
  constructor() {
    super('ADMIN_ROLE_REQUIRED');
    this.name = 'AdminRoleRequiredError';
  }
}

export function isLoginRejected(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === 401;
}

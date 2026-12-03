import { HttpInterceptorFn } from '@angular/common/http';

export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  if (typeof localStorage === 'undefined') return next(request);
  if (/\/api\/Login\/?$/i.test(request.url)) return next(request);

  const stored = localStorage.getItem('raff-admin-token');
  if (!stored) return next(request);

  let token = stored;
  try {
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed === 'string') token = parsed;
  } catch {
    // The login response may already be stored as a plain JWT string.
  }

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

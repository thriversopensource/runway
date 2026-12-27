import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject, Injector } from '@angular/core';
import { tap } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Resolved through the injector because AuthService itself depends on HttpClient.
  const auth = inject(Injector).get(AuthService);
  const token = auth.token;
  if (!token || !req.url.startsWith('/api/')) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    tap({
      error: (err: unknown) => {
        // Only an established session can expire; login and restore() handle their own 401s.
        if (err instanceof HttpErrorResponse && err.status === 401 && auth.user()) auth.logout();
      },
    }),
  );
};

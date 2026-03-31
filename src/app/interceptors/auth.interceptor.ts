import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { from, switchMap } from 'rxjs';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Only add the Bearer token for calls to our own API (not Auth0 endpoints)
  const isApiCall = !req.url.includes('auth0.com') && !req.url.includes('swagger.json');
  if (!isApiCall) return next(req);

  return from(
    auth.getAccessTokenSilently().toPromise().catch(() => null)
  ).pipe(
    switchMap(token => {
      if (!token) {
        auth.loginWithRedirect();
        return next(req);
      }
      return next(
        req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      );
    })
  );
};

import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthCookieService } from '../services/auth-cookie-service/auth-cookie.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = async (route, state): Promise<boolean | UrlTree> => {
  const authCookieService = inject(AuthCookieService);
  const router = inject(Router);
  const isAuthenticated = await authCookieService.checkAuthenticated();

  if (isAuthenticated) {
    return true;
  }

  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
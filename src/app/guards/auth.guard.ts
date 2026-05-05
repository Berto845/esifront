import { Injectable } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthCookieService } from '../services/auth-cookie.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = async (route, state): Promise<boolean | UrlTree> => {
  const authCookieService = inject(AuthCookieService);
  const router = inject(Router);

  await authCookieService.waitForInitialization();

  if (authCookieService.isAuthenticated()) {
    return true;
  }

  // Redirige a login si no está autenticado
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

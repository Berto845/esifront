import { Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthCookieService } from '../services/auth-cookie.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const authCookieService = inject(AuthCookieService);
  const router = inject(Router);

  if (authCookieService.isAuthenticated()) {
    return true;
  }

  // Redirige a login si no está autenticado
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

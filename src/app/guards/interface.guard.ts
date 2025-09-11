import { CanActivateFn, Router } from '@angular/router';
import { inject }                from '@angular/core';

export const interfaceGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const mode = localStorage.getItem('appBuentaxi_useMode');
  const token = localStorage.getItem('appBuentaxi_token');

  const tryingToAccessTabs = state.url.startsWith('/tabs');

  if (!mode) {
    return router.parseUrl('/use-mode');
  }

  if (mode === 'pasajero') {
    // Pasajeros solo acceden a /tabs (esto ya lo controla redirectGuard)
    return true;
  }

  if (mode === 'conductor') {
    if (tryingToAccessTabs) {
      return token ? true : router.parseUrl('/login-driver');
    }
    return true; // Puede entrar a todo lo demás sin token
  }

  return router.parseUrl('/use-mode');
};

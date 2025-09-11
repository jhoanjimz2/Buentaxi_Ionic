import { CanActivateFn, Router } from '@angular/router';
import { inject }                from '@angular/core';

export const tabsRedirectGuard: CanActivateFn = () => {
  const router = inject(Router);
  const mode = localStorage.getItem('appBuentaxi_useMode');

  if (mode === 'conductor') {
    return router.parseUrl('/tabs/available-rides');
  }

  // Default to passenger
  return router.parseUrl('/tabs/quote');
};

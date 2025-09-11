import { CanMatchFn, Route, UrlSegment, Router, UrlTree } from '@angular/router';
import { inject }                                         from '@angular/core';

export const redirectGuard: CanMatchFn = (route: Route, segments: UrlSegment[]): boolean | UrlTree => {
  const router = inject(Router);
  const interfaz = localStorage.getItem('appBuentaxi_useMode');
  const token = localStorage.getItem('appBuentaxi_token');
  const url = '/' + segments.map(s => s.path).join('/');

  const rutasPermitidasPasajero = ['/tabs', '/use-mode'];
  const rutasPermitidasConductorSinToken = [
    '/login-driver',
    '/pre-register-driver',
    '/create-user-driver',
    '/verify-user',
    '/change-password',
    '/redirect' // ← IMPORTANTE permitir redirect para que no explote
  ];

  // 1. Si no ha seleccionado interfaz
  if (!interfaz) {
    return url.startsWith('/use-mode') ? true : router.parseUrl('/use-mode');
  }

  // 2. Pasajero
  if (interfaz === 'pasajero') {
    return rutasPermitidasPasajero.some(path => url.startsWith(path))
      ? true
      : router.parseUrl('/tabs');
  }

  // 3. Conductor sin token → permitir solo ciertas rutas
  if (interfaz === 'conductor' && !token) {
    return rutasPermitidasConductorSinToken.some(path => url.startsWith(path))
      ? true
      : router.parseUrl('/login-driver');
  }

  // 4. Conductor con token → permitir solo tabs
  if (interfaz === 'conductor' && token) {
    return url.startsWith('/tabs')
      ? true
      : router.parseUrl('/tabs');
  }

  // 5. Fallback
  return true;
};

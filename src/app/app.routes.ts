import { Routes }         from '@angular/router';
import { interfaceGuard } from './guards/interface.guard';
import { redirectGuard }  from './guards/redirect.guard';

export const routes: Routes = [
  {
    path: 'redirect',
    canMatch: [redirectGuard],
    loadComponent: () => import('./components/blank/blank.component').then(m => m.BlankComponent)
  },
  {
    path: 'tabs',
    canActivate: [interfaceGuard],
    loadChildren: () => import('./tabs/tabs.routes').then(m => m.routes)
  },
  {
    path: 'use-mode',
    loadComponent: () => import('./pages/use-mode/use-mode.page').then( m => m.UseModePage)
  },
  {
    path: 'verify-user',
    loadComponent: () => import('./pages/verify-user/verify-user.page').then( m => m.VerifyUserPage)
  },
  {
    path: 'change-password',
    loadComponent: () => import('./pages/change-password/change-password.page').then( m => m.ChangePasswordPage)
  },
  {
    path: 'create-user-driver',
    loadComponent: () => import('./pages/create-user-driver/create-user-driver.page').then( m => m.CreateUserDriverPage)
  },
  {
    path: 'login-driver',
    loadComponent: () => import('./pages/login-driver/login-driver.page').then( m => m.LoginDriverPage)
  },
  {
    path: 'pre-register-driver',
    loadComponent: () => import('./pages/pre-register-driver/pre-register-driver.page').then( m => m.PreRegisterDriverPage)
  },
  {
    path: '',
    redirectTo: 'redirect',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'redirect'
  }
];

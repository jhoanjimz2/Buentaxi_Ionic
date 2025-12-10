import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ActiveService }               from './active.service';
import { StateDriver }                 from '../interfaces/state-driver';

@Injectable({
  providedIn: 'root'
})
export class ViewMenuService {
  private activeService = inject(ActiveService);

  private isDriverSubject = new BehaviorSubject<boolean>(false);
  public isDriver$: Observable<boolean> = this.isDriverSubject.asObservable();
  private initialized = false;

  constructor() {
    // Retrasar la inicialización usando setTimeout
    setTimeout(() => {
      this.initialize();
    }, 0);
  }

  private initialize(): void {
    if (this.initialized) return;
    this.initialized = true;

    this.checkAuthStatus();
    this.subscribeToDriverState();
  }

  private subscribeToDriverState(): void {
    this.activeService.getActiveDriver().subscribe((state: StateDriver) => {
      this.checkAuthStatus();
    });
  }

  checkAuthStatus(): boolean {
    const token = localStorage.getItem('appBuentaxi_token');
    const userMode = localStorage.getItem('appBuentaxi_useMode');
    const driverActive = localStorage.getItem('appBuentaxi_driverActive') as StateDriver;

    const isAuthenticated = !!token;
    const isDriver = userMode === 'conductor';
    const isActive = driverActive === StateDriver.ACTIVE;

    const shouldShowMenu = isAuthenticated && isDriver && isActive;
    this.isDriverSubject.next(shouldShowMenu);

    return shouldShowMenu;
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('appBuentaxi_token');
  }

  isDriver(): boolean {
    return localStorage.getItem('appBuentaxi_useMode') === 'conductor';
  }

  isDriverActive(): boolean {
    const driverActive = localStorage.getItem('appBuentaxi_driverActive') as StateDriver;
    return driverActive === StateDriver.ACTIVE;
  }

  shouldShowMenu(): boolean {
    return this.isAuthenticated() && this.isDriver() && this.isDriverActive();
  }

  updateMenuStatus(): void {
    this.checkAuthStatus();
  }
}

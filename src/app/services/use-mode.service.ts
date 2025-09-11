import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UseModeService {

  setDriverMode() {
    localStorage.setItem('appBuentaxi_useMode', 'conductor');
  }
  setUserMode() {
    localStorage.setItem('appBuentaxi_useMode', 'pasajero');
  }
}

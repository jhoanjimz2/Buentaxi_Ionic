import { CommonModule }              from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router }                    from '@angular/router';

@Component({
  selector: 'app-blank',
  template: '',
  imports: [
    CommonModule
  ]
})
export class BlankComponent implements OnInit {

  private router = inject(Router);

  ngOnInit(): void {
    const interfaz = localStorage.getItem('appBuentaxi_useMode');
    const token = localStorage.getItem('appBuentaxi_token');

    if (!interfaz) {
      this.router.navigateByUrl('/use-mode');
      return;
    }

    if (interfaz === 'pasajero') {
      this.router.navigateByUrl('/tabs/quote');
      return;
    }

    if (interfaz === 'conductor') {
      if (token) {
        this.router.navigateByUrl('/tabs/available-rides');
      } else {
        this.router.navigateByUrl('/login-driver');
      }
    }
  }
}

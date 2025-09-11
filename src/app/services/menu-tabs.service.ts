import { HttpClient }                          from '@angular/common/http';
import { inject, Injectable }                  from '@angular/core';
import { BehaviorSubject, Observable }         from 'rxjs';
import { MenuTab }                             from '../interfaces/menu-tabs';

@Injectable({
  providedIn: 'root'
})
export class MenuTabsService {
  private http = inject(HttpClient);
  private menu$ = new BehaviorSubject<MenuTab[]>([]);

  constructor() {
    this.setDataMenuTabs();
  }

  getMenuData(): Observable<MenuTab[]> {
    return this.menu$.asObservable();
  }

  setDataMenuTabs() {
    const data = localStorage.getItem('appBuentaxi_useMode');
    if ( data === 'pasajero' )  this.getMenuTabUser();
    if ( data === 'conductor' )  this.getMenuTabConductor();
  }

  getMenuTabUser(): void {
    this.http
      .get<MenuTab[]>('../../../assets/data-json/menu-tabs-user.json')
      .subscribe((menu: MenuTab[]) => {
        this.menu$.next(menu);
      });
  }
  getMenuTabConductor(): void {
    this.http
      .get<MenuTab[]>('../../../assets/data-json/menu-tabs-conductor.json')
      .subscribe((menu: MenuTab[]) => {
        this.menu$.next(menu);
      });
  }
}

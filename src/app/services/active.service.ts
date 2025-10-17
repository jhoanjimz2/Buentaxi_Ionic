import { inject, Injectable }                       from '@angular/core';
import { BehaviorSubject, map, Observable }         from 'rxjs';
import { StateDriver }                              from '../interfaces/state-driver';
import { HttpClient }                               from '@angular/common/http';
import { environment }                              from 'src/environments/environment';
import { Linkages, RespLinkages }                   from '../interfaces/linkages';

@Injectable({
  providedIn: 'root'
})
export class ActiveService {
  private http = inject(HttpClient);
  private activeDriver$ = new BehaviorSubject<StateDriver>(StateDriver.INACTIVE);
  private linkages$ = new BehaviorSubject<Linkages[]>([]);

  constructor() {
    const driverState = localStorage.getItem('appBuentaxi_driverActive');
    this.activeDriver$.next(
      driverState && driverState in StateDriver
        ? driverState as StateDriver
        : StateDriver.INACTIVE
    );
  }

  get linkages(): Observable<Linkages[]> {
    return this.linkages$.asObservable();
  }
  set linkages(data: Linkages[]) {
    this.linkages$.next(data);
  }
  getActiveDriver(): Observable<StateDriver> {
    return this.activeDriver$.asObservable();
  }
  setActiveDriver(data: StateDriver) {
    localStorage.setItem('appBuentaxi_driverActive', data)
    this.activeDriver$.next(data);
  }

  getVinculacionesDriver(): void {
    this.http.get<RespLinkages>(`${environment.api}/drivers/linkages`)
      .pipe(
        map((response: RespLinkages) => response.data)
      )
      .subscribe((data: Linkages[]) => {
        this.linkages = data;
      });
  }
  activate(linkage_id: string, lat: number, lng: number) {
    return this.http.post(`${environment.api}/drivers/activate`, {
      linkage_id,
      lat,
      lng
    }).pipe(
      map((data: any) => {
        return data;
      })
    );
  }
  deactivate(linkage_id?: string) {
    return this.http.post(`${environment.api}/drivers/deactivate`, {
      linkage_id
    }).pipe(
      map((data: any) => {
        return data;
      })
    );
  }



}

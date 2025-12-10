import { inject, Injectable }                             from '@angular/core';
import { ReqUpdateRide, RespAllRides, Ride }              from '../interfaces/rides/rides';
import { BehaviorSubject, Observable, tap }               from 'rxjs';
import { environment }                                    from 'src/environments/environment';
import { HttpClient, HttpHeaders }                        from '@angular/common/http';
import { Geolocation }                                    from '@capacitor/geolocation';

@Injectable({
  providedIn: 'root'
})
export class RidesService {
  private optionsPosition = {
    enableHighAccuracy: true,
    timeout: 5000,
    maximumAge: 0,
  };

  private http = inject(HttpClient);
  private rides$ = new BehaviorSubject<Ride[]>([]);
  private currentPage = 1;
  private lastPage = 1;

  get rides(): Observable<Ride[]> {
    return this.rides$.asObservable();
  }
  set rides(data: Ride[]) {
    this.rides$.next(data);
  }

  async getRides(page: number = 1, append: boolean = false, spinner: boolean = true) {
    const coords = await this.getCurrentCoordinates();

    if (!coords) return;

    const params = {
      page: page.toString(),
      lat: coords.lat.toString(),
      lng: coords.lng.toString()
    };

    let headers = new HttpHeaders();
    if (!spinner) {
      headers = headers.set('X-Show-Spinner', 'false');
    }

    this.http.get<RespAllRides>(`${environment.apiNew}/rides`, { params, headers })
      .pipe(
        tap((response: RespAllRides) => {
          this.currentPage = response.data.current_page;
          this.lastPage = response.data.last_page;

          if (append) {
            this.rides = [...this.rides$.value, ...response.data.data];
          } else {
            this.rides = response.data.data;
          }
        })
      )
      .subscribe();
  }


  // NUEVO MÉTODO: Actualiza sin borrar el listado
  async updateRidesInBackground(spinner: boolean = false) {
    const coords = await this.getCurrentCoordinates();
    if (!coords) return;

    const params = {
      page: '1',
      lat: coords.lat.toString(),
      lng: coords.lng.toString()
    };

    let headers = new HttpHeaders();
    if (!spinner) {
      headers = headers.set('X-Show-Spinner', 'false');
    }

    this.http.get<RespAllRides>(`${environment.apiNew}/rides`, { params, headers })
      .pipe(
        tap((response: RespAllRides) => {
          const newRides = response.data.data;

          // Si no hay rides nuevos, limpiamos el array
          if (newRides.length === 0) {
            this.rides = [];
            this.currentPage = response.data.current_page;
            this.lastPage = response.data.last_page;
            return;
          }

          // Si hay rides, mezclamos nuevos con los que no vinieron en la respuesta
          const currentRides = this.rides$.value;
          const newRidesMap = new Map(newRides.map(ride => [ride.id, ride]));
          const updatedRides: Ride[] = [...newRides];

          // Solo agregamos rides viejos que NO están en la nueva respuesta
          // Y que están en páginas posteriores (no en página 1)
          currentRides.forEach(oldRide => {
            if (!newRidesMap.has(oldRide.id) && this.wasLoadedFromLaterPage(oldRide)) {
              updatedRides.push(oldRide);
            }
          });

          this.rides = updatedRides;
          this.currentPage = response.data.current_page;
          this.lastPage = response.data.last_page;
        })
      )
      .subscribe();
  }

  // Método auxiliar para determinar si un ride fue cargado de una página posterior
  private wasLoadedFromLaterPage(ride: Ride): boolean {
    // Asumiendo que los rides de página 1 son los primeros 10-20 elementos
    // Puedes ajustar esta lógica según tu paginación
    const firstPageSize = 10; // Ajusta según tu API
    const currentRides = this.rides$.value;
    const rideIndex = currentRides.findIndex(r => r.id === ride.id);
    return rideIndex >= firstPageSize;
  }

  loadNextPage(): void {
    if (this.currentPage < this.lastPage) {
      this.getRides(this.currentPage + 1, true);
    }
  }

  resetRides(spinner: boolean = true): void {
    this.currentPage = 1;
    this.rides = [];
    this.getRides(1, false, spinner);
  }

  clearRides(): void {
    this.rides = [];
  }

  skipRide(id: string): Observable<any> {
    return this.http.post(`${environment.apiNew}/rides/${id}/skip`, {}).pipe(
      tap(() => this.resetRides())
    );
  }

  aceptRide(id: string, reqUpdateRide: ReqUpdateRide): Observable<any> {
    return this.http.patch(`${environment.apiNew}/rides/${id}/status`, reqUpdateRide).pipe(
      tap(() => this.resetRides())
    );
  }

  updateRide(id: string, reqUpdateRide: ReqUpdateRide): Observable<any> {
    return this.http.patch(`${environment.apiNew}/rides/${id}/status`, reqUpdateRide);
  }

  async getCurrentCoordinates(): Promise<{ lat: number; lng: number } | null> {
    try {
      const position = await Geolocation.getCurrentPosition(this.optionsPosition);
      return {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
    } catch (error) {
      return null;
    }
  }
}

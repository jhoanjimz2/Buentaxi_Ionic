import { inject, Injectable }                from '@angular/core';
import { ReqUpdateRide, RespAllRides, Ride } from '../interfaces/rides/rides';
import { BehaviorSubject, Observable, tap }  from 'rxjs';
import { environment }                       from 'src/environments/environment';
import { HttpClient }                        from '@angular/common/http';
import { Geolocation }                       from '@capacitor/geolocation';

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

  async getRides(page: number = 1, append: boolean = false) {
    const coords = await this.getCurrentCoordinates()

    if (!coords) return;

    this.http.get<RespAllRides>(`${environment.api}/rides?page=${page}?lat=${coords.lat}?lng=${coords.lng}`, {})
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

  loadNextPage(): void {
    if (this.currentPage < this.lastPage) {
      this.getRides(this.currentPage + 1, true);
    }
  }

  resetRides(): void {
    this.currentPage = 1;
    this.rides = [];
    this.getRides(1);
  }

  clearRides(): void {
    this.rides = [];
  }

  skipRide(id: string): Observable<any> {
    return this.http.post(`${environment.api}/rides/${id}/skip`, {}).pipe(
      tap(() => this.resetRides())
    );
  }

  aceptRide(id: string, reqUpdateRide: ReqUpdateRide): Observable<any> {
    return this.http.patch(`${environment.api}/rides/${id}/status`, reqUpdateRide).pipe(
      tap(() => this.resetRides())
    );
  }
  updateRide(id: string, reqUpdateRide: ReqUpdateRide): Observable<any> {
    return this.http.patch(`${environment.api}/rides/${id}/status`, reqUpdateRide);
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


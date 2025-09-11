import { HttpClient, HttpErrorResponse }                                    from '@angular/common/http';
import { inject, Injectable }                                               from '@angular/core';
import { NgxSpinnerService }                                                from 'ngx-spinner';
import { BehaviorSubject, catchError, map, Observable, throwError }         from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PoligonosService {
  private http = inject(HttpClient);
  private spinner = inject(NgxSpinnerService);

  private poligonos$ = new BehaviorSubject<google.maps.Polygon[]>([]);
  private bounds$ = new BehaviorSubject<google.maps.LatLngBounds>(new google.maps.LatLngBounds());

  constructor() {
    this.getPoligonosData().subscribe((poligonos) => {
      this.poligonos$.next(poligonos);
      const bounds = new google.maps.LatLngBounds();
      poligonos.forEach(polygon => {
        polygon.getPath().forEach((latLng) => {
          bounds.extend(latLng);
        });
      });
      this.bounds$.next(bounds);
    });
  }

  getPoligonos(): Observable<google.maps.Polygon[]> {
    return this.poligonos$.asObservable();
  }

  getBounds(): Observable<google.maps.LatLngBounds> {
    return this.bounds$.asObservable();
  }

  getPoligonosData(): Observable<google.maps.Polygon[]> {
    return this.http
      .get<any[]>('../../../assets/data-json/poligonos.json')
      .pipe(
        map((response) => {
          return response.map((poligono) => this.convertirAPoligono(poligono));
        }),
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  verificarPunto(lat: number, lng: number): {
    valid: boolean;
    uuid?: string;
  } {
    for (const poligono of this.poligonos$.value) {
      const isInside = google.maps.geometry.poly.containsLocation({ lat, lng }, poligono);
      if (isInside) {
        return { valid: true, uuid: (poligono as any).uuid };
      }
    }

    this.spinner.hide();
    return { valid: false };
  }

  convertirAPoligono(poligono: any): google.maps.Polygon {
    const coords = poligono.polygon.map((data: any) => ({
      lat: parseFloat(data.lat.toString()),
      lng: parseFloat(data.lng.toString()),
    }));

    return new google.maps.Polygon({
      paths: coords,
      uuid: poligono.uuid,
      strokeColor: '#8DD7F7',
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: '#8DD7F750',
      fillOpacity: 1,
    } as any);
  }
}

import { inject, Injectable }                            from '@angular/core';
import { BehaviorSubject, map, Observable }              from 'rxjs';
import { RequestCotizacion, ResponseCotizacion }         from '../interfaces/quote';
import { HttpClient }                                    from '@angular/common/http';
import { environment }                                   from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class QuoteService {
  private http = inject(HttpClient);
  private request$ = new BehaviorSubject<RequestCotizacion>({} as RequestCotizacion);
  private response$ = new BehaviorSubject<ResponseCotizacion | null>(null);
  private isCollapsed$ = new BehaviorSubject<boolean>(false);

  get isCollapsed(): Observable<boolean> {
    return this.isCollapsed$.asObservable();
  }
  set isCollapsed(data: boolean) {
    this.isCollapsed$.next(data)
  }

  get request(): Observable<RequestCotizacion> {
    return this.request$.asObservable();
  }
  set request(data: Partial<RequestCotizacion>) {
    const current = this.request$.getValue();
    this.request$.next({
      ...current,
      ...data
    });
  }

  get response(): Observable<ResponseCotizacion| null> {
    return this.response$.asObservable();
  }
  set response(data: Partial<ResponseCotizacion | null>) {
    this.response$.next({ ...data } as ResponseCotizacion);
  }


  cotizarRuta(){
    return this.http.post<ResponseCotizacion>(`${environment.api}/calculateTaximetro`, this.request$.value)
    .pipe(map((data: ResponseCotizacion) => {
      return data;
    }));
  }





}

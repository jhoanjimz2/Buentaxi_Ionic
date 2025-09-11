import { HttpClient, HttpErrorResponse }                 from '@angular/common/http';
import { inject, Injectable }                            from '@angular/core';
import { catchError, map, throwError }                   from 'rxjs';
import { AboutUsResponse }                               from '../interfaces/about-us';

@Injectable({
  providedIn: 'root'
})
export class AboutUsService {
  private http = inject(HttpClient);

  getDataAboutUs() {
    return this.http
      .get<AboutUsResponse>('../../../assets/data-json/about-us.json', {})
      .pipe(
        map((response) => {
          return response;
        })
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

}

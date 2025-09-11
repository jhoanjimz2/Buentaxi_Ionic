import { HttpClient, HttpErrorResponse }         from '@angular/common/http';
import { inject, Injectable }                    from '@angular/core';
import { catchError, map, throwError }           from 'rxjs';
import { FrequentQuestions }                     from '../interfaces/frequent-questions';

@Injectable({
  providedIn: 'root'
})
export class FrequentQuestionsService {
  private http = inject(HttpClient);

  getDataFrequentQuestions() {
    return this.http
      .get<FrequentQuestions>('../../../assets/data-json/frequent-questions.json', {})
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

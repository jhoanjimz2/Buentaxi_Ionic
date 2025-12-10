import { inject, Injectable }                       from '@angular/core';
import { BehaviorSubject, Observable, tap }         from 'rxjs';
import { HttpClient }                               from '@angular/common/http';
import { environment }                              from 'src/environments/environment';
import { Ride, RespAllRides }                       from '../interfaces/rides/rides';

@Injectable({
  providedIn: 'root'
})
export class RidesHistoryService {
  private http = inject(HttpClient);

  private rides$ = new BehaviorSubject<Ride[]>([]);
  private currentPage = 1;
  private lastPage = 1;

  get rides(): Observable<Ride[]> {
    return this.rides$.asObservable();
  }

  private setRides(data: Ride[]): void {
    this.rides$.next(data);
  }

  getHistory(page: number = 1, append: boolean = false): void {
    this.http.get<RespAllRides>(`${environment.apiNew}/rides/history?page=${page}`)
      .pipe(
        tap((response: RespAllRides) => {
          this.currentPage = response.data.current_page;
          this.lastPage = response.data.last_page;
          if (append) {
            this.setRides([...this.rides$.value, ...response.data.data]);
          } else {
            this.setRides(response.data.data);
          }
        })
      )
      .subscribe();
  }

  loadNextPage(): void {
    if (this.currentPage < this.lastPage) {
      this.getHistory(this.currentPage + 1, true);
    }
  }

  resetHistory(): void {
    this.currentPage = 1;
    this.setRides([]);
    this.getHistory(1);
  }
}

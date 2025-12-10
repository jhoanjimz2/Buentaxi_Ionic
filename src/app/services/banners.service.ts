import { HttpClient }                               from '@angular/common/http';
import { inject, Injectable }                       from '@angular/core';
import { BehaviorSubject, Observable }              from 'rxjs';
import { environment }                              from 'src/environments/environment';
import { Banner, RespBanners }                      from '../interfaces/banners/banners';

@Injectable({
  providedIn: 'root'
})
export class BannersService {
  private http = inject(HttpClient);

  private banners$ = new BehaviorSubject<Banner[]>([]);

  get banners(): Observable<Banner[]> {
    return this.banners$.asObservable();
  }
  set banners(data: Banner[]) {
    this.banners$.next(data);
  }

  getBanners() {
    return this.http.get<RespBanners>(`${environment.apiNew}/banners`).subscribe({
      next: (response) => {
        this.banners = response.data || []
      }
    })
  }
}

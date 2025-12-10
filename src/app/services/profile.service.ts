import { HttpClient }                                    from '@angular/common/http';
import { inject, Injectable }                            from '@angular/core';
import { BehaviorSubject, map, Observable, tap }         from 'rxjs';
import { environment }                                   from 'src/environments/environment';
import { ProfileUser, RespProfileUser }                  from '../interfaces/driver';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private http = inject(HttpClient);
  private profile$ = new BehaviorSubject<ProfileUser | null>(null);

  get profile(): Observable<ProfileUser | null> {
    return this.profile$.asObservable();
  }
  set profile(data: ProfileUser | null) {
    this.profile$.next(data);
  }
  loadAndSetProfile() {
    return this.getProfile().pipe(
      tap(profile => this.setProfileLogued(profile)),
    );
  }
  getProfile() {
    return this.http.get<RespProfileUser>(`${environment.apiNew}/profile`)
      .pipe(
        map((response: RespProfileUser) => response.data)
      )
  }
  setProfileLogued(data: ProfileUser | null) {
    localStorage.setItem('appBuentaxi_userDriver', JSON.stringify(data));
    this.profile = data;
  }
  clearProfileLogued() {
    localStorage.removeItem('appBuentaxi_userDriver');
    this.profile = null;
  }

  setTokenProfile(token: string) {
    localStorage.setItem('appBuentaxi_token', token);
  }
  clearTokenProfile() {
    localStorage.removeItem('appBuentaxi_token');
  }




}

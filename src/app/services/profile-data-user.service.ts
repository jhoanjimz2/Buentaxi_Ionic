import { Injectable }      from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileDataUserService {
  private dataKey = 'appBuentaxi_onBoardingDataProfileUser';

  private profileDataSubject = new BehaviorSubject<any>(this.getLocalData());
  profileData$ = this.profileDataSubject.asObservable();

  private getLocalData() {
    const data = localStorage.getItem(this.dataKey);
    return data ? JSON.parse(data) : null;
  }

  setProfileData(image: string | null, name: string | null) {
    const newData = { image, name };
    localStorage.setItem(this.dataKey, JSON.stringify(newData));
    this.profileDataSubject.next(newData);
  }

  clearProfileData() {
    localStorage.removeItem(this.dataKey);
    this.profileDataSubject.next(null);
  }
}

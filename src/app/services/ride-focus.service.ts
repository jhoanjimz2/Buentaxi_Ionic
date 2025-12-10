import { Injectable }                  from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RideFocusService {
  private focusRideIdSubject = new BehaviorSubject<string | number | null>(null);
  public focusRideId$: Observable<string | number | null> = this.focusRideIdSubject.asObservable();

  setFocusRide(rideId: string | number): void {
    this.focusRideIdSubject.next(rideId);
    setTimeout(() => {
      this.focusRideIdSubject.next(null);
    }, 2000);
  }

  clearFocus(): void {
    this.focusRideIdSubject.next(null);
  }
}

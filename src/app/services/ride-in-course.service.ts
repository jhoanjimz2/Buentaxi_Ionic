import { inject, Injectable }                                         from '@angular/core';
import { BehaviorSubject, map, Observable, tap }                      from 'rxjs';
import { RespGetRide, Ride }                                          from '../interfaces/rides/rides';
import { ModalController }                                            from '@ionic/angular';
import { RideAceptedComponent }                                       from '../modals/ride-acepted/ride-acepted.component';
import { HttpClient }                                                 from '@angular/common/http';
import { environment }                                                from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RideInCourseService {
  private http = inject(HttpClient);
  private modalCtrl = inject(ModalController);

  private ride$ = new BehaviorSubject<Ride>({} as Ride);

  get ride(): Observable<Ride> {
    return this.ride$.asObservable();
  }
  set ride(data: Ride) {
    this.ride$.next(data);
  }

  loadAndSetRide(idRide: string, init: boolean = true) {
    return this.getRide(idRide).pipe(
      tap(ride => this.setRideInCourse(ride!, init)),
    );
  }
  getRide(idRide: string) {
    return this.http.get<RespGetRide>(`${environment.apiNew}/rides/${idRide}`)
      .pipe(
        map((response: RespGetRide) => response.data)
      )
  }
  async setRideInCourse(ride: Ride, init: boolean = true) {
    const current = this.ride$.value;
    if (current?.status === ride?.status && current?.id === ride?.id) {
      return;
    }

    localStorage.setItem('appBuentaxi_rideInCourse', JSON.stringify(ride));
    this.ride = ride;

    if (!init) return;

    const modal = await this.modalCtrl.getTop();
    if (modal) this.modalCtrl.dismiss();
    this.openModalRideAcepted();
  }


  async openModalRideAcepted() {
    const modal = await this.modalCtrl.create({
      component: RideAceptedComponent,
      backdropDismiss: false
    });
    await modal.present();
  }


}

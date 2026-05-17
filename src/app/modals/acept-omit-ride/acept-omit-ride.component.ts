import { Component, inject, Input, ChangeDetectionStrategy, ChangeDetectorRef }            from '@angular/core';
import { ModalController }                     from '@ionic/angular';
import { RidesService }                        from 'src/app/services/rides.service';
import { Ride }                                from 'src/app/interfaces/rides/rides';
import { Observable, Subscription, switchMap } from 'rxjs';
import { ProfileService }                      from 'src/app/services/profile.service';
import { ProfileUser }                         from 'src/app/interfaces/driver';
import { StatusRide }                          from 'src/app/interfaces/alerts-ride-acept';
import { CommonModule }                        from '@angular/common';
import { RideInCourseService }                 from 'src/app/services/ride-in-course.service';

@Component({
  selector: 'app-acept-omit-ride',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './acept-omit-ride.component.html',
  styleUrls: ['./acept-omit-ride.component.scss'],
  imports: [
    CommonModule
  ]
})
export class AceptOmitRideComponent {
  @Input() aceptOmit!: boolean;
  @Input() ride: Ride = {} as Ride;

  private modalCtrl = inject(ModalController);
  private ridesService = inject(RidesService);
  private rideInCourseService = inject(RideInCourseService);
  private profileService = inject(ProfileService);
  private cd = inject(ChangeDetectorRef);

  subscriptions: Subscription[] = [];
  profile: ProfileUser | null = null;

  constructor() {
    this.autoSubscribe(this.profileService.profile, v => {
      this.profile = v;
      this.cd.markForCheck();
    });
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  aceptar()  {
    this.ridesService.aceptRide(this.ride.id!, {
      status: StatusRide.ACCEPTED,
      activation_id: this.profile?.last_active_activation?.id!
    }).pipe(
      switchMap(() => this.rideInCourseService.loadAndSetRide(this.ride.id!)),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe();
  }
  omitir()   {
    this.ridesService.skipRide(this.ride.id!).subscribe({
      next: () => {
        this.modalCtrl.dismiss();
      }
    });
  }
  cancelar() {
    this.modalCtrl.dismiss();
  }
}

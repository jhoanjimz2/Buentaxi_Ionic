import { Component, inject, ChangeDetectionStrategy, ChangeDetectorRef }                from '@angular/core';
import { Observable, Subscription }         from 'rxjs';
import { Ride }                             from 'src/app/interfaces/rides/rides';
import { RideInCourseService }              from 'src/app/services/ride-in-course.service';
import { RideDetailMapComponent }           from "src/app/components/ride-detail-map/ride-detail-map.component";

@Component({
  selector: 'app-ride-acepted-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ride-acepted-detail.component.html',
  styleUrls: ['./ride-acepted-detail.component.scss'],
  imports: [
    RideDetailMapComponent
]
})
export class RideAceptedDetailComponent {
  private rideInCourseService = inject(RideInCourseService);
  private cd = inject(ChangeDetectorRef);

  ride: Ride = {} as Ride;
  subscriptions: Subscription[] = [];

  constructor() {
    this.autoSubscribe(this.rideInCourseService.ride, v => {
      this.ride = v;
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

}

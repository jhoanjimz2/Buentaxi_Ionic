import { Component, inject, OnDestroy, ViewChildren, QueryList, AfterViewInit }                                  from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule }                                              from '@angular/forms';
import { ModalController }                                                                                       from '@ionic/angular';
import { Observable, Subscription }                                                                              from 'rxjs';
import { HeaderTabsComponent }                                                                                   from 'src/app/components/header-tabs/header-tabs.component';
import { Ride }                                                                                                  from 'src/app/interfaces/rides/rides';
import { StateDriver }                                                                                           from 'src/app/interfaces/state-driver';
import { SelectActiveDriverComponent }                                                                           from 'src/app/modals/select-active-driver/select-active-driver.component';
import { ActiveService }                                                                                         from 'src/app/services/active.service';
import { RidesService }                                                                                          from 'src/app/services/rides.service';
import { RideFocusService }                                                                                      from 'src/app/services/ride-focus.service';
import { IonContent, IonToggle, IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent } from '@ionic/angular/standalone';
import { CommonModule }                                                                                          from '@angular/common';
import { RideComponent }                                                                                         from 'src/app/components/ride/ride.component';
import { RadarComponent }                                                                                        from 'src/app/components/radar/radar.component';
import { EchoService }                                                                                           from 'src/app/services/echo.service';
import { RideNotificationService }                                                                               from 'src/app/services/ride-notification.service';

@Component({
  selector: 'app-available-rides',
  templateUrl: './available-rides.page.html',
  styleUrls: ['./available-rides.page.scss'],
  imports: [
    IonContent,
    HeaderTabsComponent,
    IonToggle,
    ReactiveFormsModule,
    CommonModule,
    RideComponent,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    RadarComponent
  ]
})
export class AvailableRidesPage implements OnDestroy, AfterViewInit {
  private activeService = inject(ActiveService);
  private fb = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private ridesService = inject(RidesService);
  private rideNotificationService = inject(RideNotificationService);
  private rideFocusService = inject(RideFocusService);

  @ViewChildren(RideComponent) rideComponents!: QueryList<RideComponent>;

  toggle: FormGroup = this.fb.group({
    toggle: new FormControl(true)
  });

  private messageSub!: Subscription;
  private lastDriverState!: StateDriver;
  subscriptions: Subscription[] = [];
  activeDriver: StateDriver = StateDriver.INACTIVE;
  rides: Ride[] = [];
  focusedRideId: string | number | null = null;

  constructor() {
    this.autoSubscribe(this.activeService.getActiveDriver(), v => {
      this.activeDriver = v;
      this.toggle.controls['toggle'].setValue(
        this.activeDriver !== StateDriver.INACTIVE && this.activeDriver !== StateDriver.NOTGEOLOCATION,
        { emitEvent: false }
      );

      if (this.lastDriverState !== this.activeDriver) {
        if (this.activeDriver !== StateDriver.INACTIVE && this.activeDriver !== StateDriver.NOTGEOLOCATION) {
          this.ridesService.resetRides();
        } else {
          this.ridesService.clearRides();
        }
      }

      this.lastDriverState = this.activeDriver;
    });

    this.autoSubscribe(this.ridesService.rides, v => {
      this.rides = v;
      if (v.length) {
        if (this.focusedRideId) {
          setTimeout(() => this.scrollToRide(this.focusedRideId!), 100);
        }
      }
    });

    this.autoSubscribe(this.rideFocusService.focusRideId$, rideId => {
      if (rideId) {
        this.focusedRideId = rideId;
        this.scrollToRide(rideId);
      }
    });
  }

  ngAfterViewInit() {
    // Observar cambios en los componentes de ride
    this.rideComponents.changes.subscribe(() => {
      if (this.focusedRideId) {
        setTimeout(() => this.scrollToRide(this.focusedRideId!), 100);
      }
    });
  }

  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.messageSub?.unsubscribe();
  }

  private scrollToRide(rideId: string | number): void {
    // Buscar el elemento en el DOM
    const rideElement = document.querySelector(`[data-ride-id="${rideId}"]`);

    if (rideElement) {
      // Hacer scroll suave
      rideElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });

      // Agregar efecto visual temporal
      rideElement.classList.add('ride-focused');
      setTimeout(() => {
        rideElement.classList.remove('ride-focused');
        this.focusedRideId = null;
      }, 2000);
    }
  }

  onToggleChange(event: any) {
    const isActive = this.activeDriver !== StateDriver.INACTIVE && this.activeDriver !== StateDriver.NOTGEOLOCATION;

    if (isActive && !event.detail.checked) {
      this.openModalSelectVehicleDesactive();
      this.toggle.controls['toggle'].setValue(true, { emitEvent: false });
    }

    if (!isActive && event.detail.checked) {
      this.openModalSelectVehicleActive();
      this.toggle.controls['toggle'].setValue(false, { emitEvent: false });
    }
  }

  refresh(event: any) {
    this.ridesService.resetRides();
    setTimeout(() => {
      event.target.complete();
    }, 600);
  }

  loadMore(event: any) {
    if (this.activeDriver === StateDriver.INACTIVE) {
      event.target.complete();
      return;
    }
    this.ridesService.loadNextPage();
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }

  async openModalSelectVehicleDesactive() {
    setTimeout(() => {
      this.toggle.controls['toggle'].setValue(true);
    }, 150);
    const modal = await this.modalCtrl.create({
      component: SelectActiveDriverComponent,
      componentProps: { activeDriver: false },
      backdropDismiss: false,
      cssClass: 'back-onboarding'
    });
    await modal.present();
  }

  async openModalSelectVehicleActive() {
    setTimeout(() => {
      this.toggle.controls['toggle'].setValue(false);
    }, 150);
    if (this.activeDriver == StateDriver.NOTGEOLOCATION) {
      return;
    }
    const modal = await this.modalCtrl.create({
      component: SelectActiveDriverComponent,
      componentProps: { activeDriver: true },
      backdropDismiss: false,
      cssClass: 'back-onboarding'
    });
    await modal.present();
  }
}

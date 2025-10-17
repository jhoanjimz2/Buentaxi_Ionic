import { Component, inject, OnDestroy }                                                                          from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule }                                              from '@angular/forms';
import { ModalController }                                                                                       from '@ionic/angular';
import { Observable, Subscription }                                                                              from 'rxjs';
import { HeaderTabsComponent }                                                                                   from 'src/app/components/header-tabs/header-tabs.component';
import { Ride }                                                                                                  from 'src/app/interfaces/rides/rides';
import { StateDriver }                                                                                           from 'src/app/interfaces/state-driver';
import { SelectActiveDriverComponent }                                                                           from 'src/app/modals/select-active-driver/select-active-driver.component';
import { ActiveService }                                                                                         from 'src/app/services/active.service';
import { RidesService }                                                                                          from 'src/app/services/rides.service';
import { IonContent, IonToggle, IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent } from '@ionic/angular/standalone';
import { CommonModule }                                                                                          from '@angular/common';
import { RideComponent }                                                                                         from 'src/app/components/ride/ride.component';
import { RadarComponent }                                                                                        from 'src/app/components/radar/radar.component';
import { EchoService }                                                                                           from 'src/app/services/echo.service';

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
export class AvailableRidesPage implements OnDestroy {
  private activeService = inject(ActiveService);
  private fb = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private ridesService = inject(RidesService);
  private echoService = inject(EchoService)

  toggle: FormGroup = this.fb.group({
    toggle: new FormControl(true)
  });

  private messageSub!: Subscription;
  private lastDriverState!: StateDriver;
  subscriptions: Subscription[] = [];
  activeDriver: StateDriver = StateDriver.INACTIVE;
  rides: Ride[] = [];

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
    this.autoSubscribe(this.ridesService.rides, v => this.rides = v);

    this.setupWebSocketListener();
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.messageSub?.unsubscribe();
    this.echoService.disconnect();
  }


  private setupWebSocketListener() {
    this.echoService.listen('rides', 'RidesStatusChanged', (data) => {
      console.log('escuchando evento RidesStatusChanged')
      this.ridesService.resetRides();
    });
  }

  onToggleChange(event: any) {
    const isActive = this.activeDriver !== StateDriver.INACTIVE && this.activeDriver !== StateDriver.NOTGEOLOCATION;

    if (isActive && !event.detail.checked) {
      // No permitir apagar si está activo → reabrir modal de desactivar
      this.openModalSelectVehicleDesactive();
      this.toggle.controls['toggle'].setValue(true, { emitEvent: false });
    }

    if (!isActive && event.detail.checked) {
      // No permitir encender si está inactivo → abrir modal de activar
      this.openModalSelectVehicleActive();
      this.toggle.controls['toggle'].setValue(false, { emitEvent: false });
    }
  }

  refresh(event: any) {
    this.ridesService.resetRides(); // recarga desde la página 1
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

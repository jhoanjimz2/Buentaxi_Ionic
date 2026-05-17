import { Component, inject, Input, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ModalController }                             from '@ionic/angular';
import { Ride }                                        from 'src/app/interfaces/rides/rides';
import { AceptOmitRideComponent }                      from 'src/app/modals/acept-omit-ride/acept-omit-ride.component';
import { CommonModule }                                from '@angular/common';
import { FormattNumberPipe }                           from 'src/app/pipes/formatt-number.pipe';
import { IonIcon }                                     from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }            from '../card/card.component';
import { RideStatusPipe }                              from 'src/app/pipes/ride-status.pipe';
import { RemoveLocationPipe }                          from 'src/app/pipes/remove-location.pipe';

@Component({
  selector: 'app-ride',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ride.component.html',
  styleUrls: ['./ride.component.scss'],
  imports: [
    CardComponent,
    CardBodyComponent,
    CommonModule,
    FormattNumberPipe,
    RideStatusPipe,
    IonIcon,
    RemoveLocationPipe
  ]
})
export class RideComponent implements OnInit, OnDestroy {
  @Input() ride?: Ride;
  @Input() historyRide: boolean = false;

  private modalCtrl = inject(ModalController);
  private cd = inject(ChangeDetectorRef);
  
  progress = 100;
  private progressInterval?: any;

  ngOnInit() {
    if (this.historyRide) return;

    // Activar barra de progreso si es necesario
    // this.startProgressBar();
  }

  ngOnDestroy() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
  }

  private startProgressBar() {
    this.progress = 1;
    const totalTime = 15000; // 15 segundos
    const intervalTime = 50;
    const totalSteps = totalTime / intervalTime;
    const increment = (100 - 1) / totalSteps;

    this.progressInterval = setInterval(() => {
      if (this.progress >= 100) {
        clearInterval(this.progressInterval);
        return;
      }
      this.progress += increment;
      this.cd.markForCheck();
    }, intervalTime);
  }

  async openModalAceptOmitRide(aceptOmit: boolean) {
    const modal = await this.modalCtrl.create({
      component: AceptOmitRideComponent,
      componentProps: {
        aceptOmit,
        ride: this.ride
      },
      backdropDismiss: false,
      cssClass: 'back-onboarding'
    });
    await modal.present();
  }
}

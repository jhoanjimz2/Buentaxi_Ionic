import { Component, inject, Input }         from '@angular/core';
import { ModalController }                  from '@ionic/angular';
import { Ride }                             from 'src/app/interfaces/rides/rides';
import { AceptOmitRideComponent }           from 'src/app/modals/acept-omit-ride/acept-omit-ride.component';
import { CommonModule }                     from '@angular/common';
import { FormattNumberPipe }                from 'src/app/pipes/formatt-number.pipe';
import { IonIcon, IonAvatar }               from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent } from '../card/card.component';
import { RideStatusPipe }                   from 'src/app/pipes/ride-status.pipe';
import { RemoveLocationPipe }               from 'src/app/pipes/remove-location.pipe';

@Component({
  selector: 'app-ride',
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
export class RideComponent {
  @Input() ride: Ride = {} as Ride;
  @Input() historyRide: boolean = false;

  private modalCtrl = inject(ModalController);
  // progress = 1;
  progress = 100;

  ngOnInit() {
    // if(this.historyRide) return;

    // const totalTime = 15000;
    // const intervalTime = 50;
    // const totalSteps = totalTime / intervalTime;
    // const increment = (100 - 1) / totalSteps;

    // const interval = setInterval(() => {
    //   if (this.progress >= 100) {
    //     clearInterval(interval);
    //     return;
    //   }
    //   this.progress += increment;
    // }, intervalTime);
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

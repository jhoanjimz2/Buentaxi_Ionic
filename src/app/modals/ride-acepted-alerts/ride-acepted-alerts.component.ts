import { CommonModule }             from '@angular/common';
import { Component, inject, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ModalController }          from '@ionic/angular';
import { NgxSpinnerService }        from 'ngx-spinner';
import { ToastrService }            from 'ngx-toastr';
import { Observable, Subscription } from 'rxjs';
import { StatusRide }               from 'src/app/interfaces/alerts-ride-acept';
import { Ride }                     from 'src/app/interfaces/rides/rides';
import { LocationService }          from 'src/app/services/location.service';
import { RideInCourseService }      from 'src/app/services/ride-in-course.service';

@Component({
  selector: 'app-ride-acepted-alerts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ride-acepted-alerts.component.html',
  styleUrls: ['./ride-acepted-alerts.component.scss'],
  imports: [
    CommonModule
  ]
})
export class RideAceptedAlertsComponent {
  @Input() type_alert!: StatusRide;

  private modalCtrl = inject(ModalController);
  private rideInCourseService = inject(RideInCourseService);
  private locationService = inject(LocationService);
  private toastr = inject(ToastrService);
  private spinner = inject(NgxSpinnerService);
  private cd = inject(ChangeDetectorRef);

  StatusRide = StatusRide;

  ride: Ride = {} as Ride;
  subscriptions: Subscription[] = [];

  modalConfig: any = {
    [StatusRide.ARRIVED]: {
      title: 'Llegada al punto',
      message: '¿Confirmas que has llegado al punto de encuentro con el pasajero?',
      primary: 'Sí, he llegado'
    },
    [StatusRide.STARTED]: {
      title: 'Iniciar viaje',
      message: '¿Deseas iniciar el viaje con el pasajero ahora?',
      primary: 'Sí, iniciar'
    },
    [StatusRide.COMPLETED]: {
      title: 'Finalizar carrera',
      message: '¿Confirmas que has llegado al destino y deseas finalizar la carrera?',
      primary: 'Sí, finalizar'
    },
    [StatusRide.ABANDONED]: {
      title: 'Finalizar por inconveniente',
      message: 'Has reportado un inconveniente. ¿Deseas finalizar la carrera bajo esta causa?',
      primary: 'Sí, finalizar'
    }
  };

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

  cancel() {
    this.modalCtrl.dismiss()
  }

  async accept() {
    this.spinner.show();
    try {
      let isValid = true;

      // if (this.type_alert === StatusRide.ARRIVED) {
      //   const origin = {
      //     lat: parseFloat(this.ride.origin_lat as any),
      //     lng: parseFloat(this.ride.origin_long as any),
      //   };
      //   isValid = await this.locationService.isNear(origin, 50);
      //   if (!isValid) {
      //     this.toastr.warning(
      //       'Debes estar más cerca del punto de recogida para marcar que llegaste al lugar'
      //     );
      //     return;
      //   }
      // }

      // if (this.type_alert === StatusRide.COMPLETED) {
      //   const destination = {
      //     lat: parseFloat(this.ride.destination_lat as any),
      //     lng: parseFloat(this.ride.destination_long as any),
      //   };
      //   isValid = await this.locationService.isNear(destination, 50);
      //   if (!isValid) {
      //     this.toastr.warning(
      //       'Debes estar más cerca del destino para finalizar el viaje'
      //     );
      //     return;
      //   }
      // }

      // if (this.type_alert === StatusRide.ABANDONED) {
      //   isValid = true;
      // }

      // CAMBIO IMPORTANTE: En lugar de actualizar el ride directamente,
      // devolvemos el tipo de alerta para que el componente padre lo maneje
      this.modalCtrl.dismiss({ confirmed: true, action: this.type_alert });
    } catch (err) {
      this.toastr.error('Ocurrió un error al validar la ubicación');
    } finally {
      this.spinner.hide();
    }
  }
}

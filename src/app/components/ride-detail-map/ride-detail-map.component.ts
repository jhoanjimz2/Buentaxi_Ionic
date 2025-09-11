import { Component, Input }                 from '@angular/core';
import { Ride }                             from 'src/app/interfaces/rides/rides';
import { CardBodyComponent, CardComponent } from '../card/card.component';
import { CommonModule }                     from '@angular/common';
import { FormattNumberPipe }                from 'src/app/pipes/formatt-number.pipe';
import { IonIcon, IonAvatar }               from '@ionic/angular/standalone';
import { RideStatusPipe }                   from 'src/app/pipes/ride-status.pipe';

@Component({
  selector: 'app-ride-detail-map',
  templateUrl: './ride-detail-map.component.html',
  styleUrls: ['./ride-detail-map.component.scss'],
  imports: [
    CardComponent,
    CardBodyComponent,
    CommonModule,
    FormattNumberPipe,
    RideStatusPipe,
    IonIcon,
    IonAvatar
  ]
})
export class RideDetailMapComponent {
  @Input() ride: Ride = {} as Ride;

}

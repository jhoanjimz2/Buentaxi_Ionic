import { Component, Input }    from '@angular/core';
import { ProfileDriver }       from 'src/app/interfaces/qualify';
import { IonContent }          from "@ionic/angular/standalone";
import { DriverCardComponent } from '../driver-card/driver-card.component';

@Component({
  selector: 'app-share-info',
  templateUrl: './share-info.component.html',
  styleUrls: ['./share-info.component.scss'],
  imports: [
    IonContent,
    DriverCardComponent
  ]
})
export class ShareInfoComponent {
  @Input() driverSelect: ProfileDriver = {} as ProfileDriver;
}

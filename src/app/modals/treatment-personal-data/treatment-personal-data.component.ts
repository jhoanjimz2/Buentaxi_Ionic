import { Component, ChangeDetectionStrategy }             from '@angular/core';
import { HeaderModalsComponent } from 'src/app/components/header-modals/header-modals.component';
import { IonContent }            from '@ionic/angular/standalone';

@Component({
  selector: 'app-treatment-personal-data',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './treatment-personal-data.component.html',
  styleUrls: ['./treatment-personal-data.component.scss'],
  imports: [
    IonContent,
    HeaderModalsComponent
  ]
})
export class TreatmentPersonalDataComponent{
}

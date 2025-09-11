import { Component }             from '@angular/core';
import { IonContent }            from '@ionic/angular/standalone';
import { HeaderModalsComponent } from 'src/app/components/header-modals/header-modals.component';

@Component({
  selector: 'app-terms-conditions',
  templateUrl: './terms-conditions.component.html',
  styleUrls: ['./terms-conditions.component.scss'],
  imports: [
    IonContent,
    HeaderModalsComponent
  ]
})
export class TermsConditionsComponent{
}

import { Component, ChangeDetectionStrategy }                                               from '@angular/core';
import { HeaderModalsComponent }                                   from 'src/app/components/header-modals/header-modals.component';
import { IonContent }                                              from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent, ItemCardMenuComponent } from 'src/app/components/card/card.component';

@Component({
  selector: 'app-select-language',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './select-language.component.html',
  styleUrls: ['./select-language.component.scss'],
  imports: [
    HeaderModalsComponent,
    IonContent,
    CardComponent,
    CardBodyComponent,
    ItemCardMenuComponent
  ]
})
export class SelectLanguageComponent {

}

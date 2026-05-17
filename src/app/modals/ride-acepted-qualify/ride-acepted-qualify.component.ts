import { CommonModule }                                   from '@angular/common';
import { Component, inject, ChangeDetectionStrategy }                              from '@angular/core';
import { ModalController }                                from '@ionic/angular';
import { IonContent, IonSelect, IonSelectOption }         from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }               from 'src/app/components/card/card.component';

@Component({
  selector: 'app-ride-acepted-qualify',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ride-acepted-qualify.component.html',
  styleUrls: ['./ride-acepted-qualify.component.scss'],
  imports: [
    IonContent,
    CardComponent,
    CardBodyComponent,
    IonSelect,
    IonSelectOption,
    CommonModule
  ]
})
export class RideAceptedQualifyComponent {

  private modalCtrl = inject(ModalController);

  calificar() {
    this.modalCtrl.dismiss()
  }

}

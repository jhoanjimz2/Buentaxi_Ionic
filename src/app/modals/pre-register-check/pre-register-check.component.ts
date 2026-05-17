import { Component, inject, ChangeDetectionStrategy }           from '@angular/core';
import { ModalController }             from '@ionic/angular';
import { IonContent, IonIcon }         from '@ionic/angular/standalone';

@Component({
  selector: 'app-pre-register-check',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pre-register-check.component.html',
  styleUrls: ['./pre-register-check.component.scss'],
  imports: [
    IonContent,
    IonIcon
  ]
})
export class PreRegisterCheckComponent {
  private modalCtrl = inject(ModalController);

  close() {
    this.modalCtrl.dismiss();
  }

}

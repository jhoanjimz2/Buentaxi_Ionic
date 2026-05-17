import { Component, inject, Input, ChangeDetectionStrategy } from '@angular/core';
import { ModalController }          from '@ionic/angular';
import { IonHeader, IonIcon }       from '@ionic/angular/standalone';

@Component({
  selector: 'app-header-modals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header-modals.component.html',
  styleUrls: ['./header-modals.component.scss'],
  imports: [
    IonHeader,
    IonIcon
  ]
})
export class HeaderModalsComponent {
  @Input() title: string = '';

  private modalCtrl = inject(ModalController);

  back() {
    this.modalCtrl.dismiss();
  }

}

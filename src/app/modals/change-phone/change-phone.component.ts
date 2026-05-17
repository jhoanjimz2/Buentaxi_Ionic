import { Component, inject, ChangeDetectionStrategy }                                                            from '@angular/core';
import { ModalController }                                                              from '@ionic/angular';
import { VerifyPhoneComponent }                                                         from '../verify-phone/verify-phone.component';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }         from '@angular/forms';
import { IonContent }                                                                   from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                                             from 'src/app/components/card/card.component';

@Component({
  selector: 'app-change-phone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './change-phone.component.html',
  styleUrls: ['./change-phone.component.scss'],
  imports: [
    IonContent,
    CardComponent,
    CardBodyComponent,
    ReactiveFormsModule
  ]
})
export class ChangePhoneComponent {
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);

  form: FormGroup = this.formBuilder.group({
    phone: new FormControl('', Validators.required),
    confirm_phone: new FormControl('', Validators.required),
  });

  async verifyPhone() {
    this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: VerifyPhoneComponent,
      componentProps: {
        changePhone: false
      },
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

}

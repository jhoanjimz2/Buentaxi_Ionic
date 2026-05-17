import { Component, inject, ChangeDetectionStrategy }                                                            from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }         from '@angular/forms';
import { ModalController }                                                              from '@ionic/angular';
import { AuthService }                                                                  from 'src/app/core/auth/auth.service';
import { TermsConditionsComponent }                                                     from 'src/app/modals/terms-conditions/terms-conditions.component';
import { TreatmentPersonalDataComponent }                                               from 'src/app/modals/treatment-personal-data/treatment-personal-data.component';
import { VerifyPhoneComponent }                                                         from 'src/app/modals/verify-phone/verify-phone.component';
import { BackButtonService }                                                            from 'src/app/services/back-button.service';
import { IonContent, IonIcon }                                                          from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                                             from 'src/app/components/card/card.component';
import { OnlyNumbersDirective }                                                         from 'src/app/directives/only-numbers.directive';

@Component({
  selector: 'app-verify-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './verify-user.page.html',
  styleUrls: ['./verify-user.page.scss'],
  imports: [
    IonContent,
    CardComponent,
    CardBodyComponent,
    IonIcon,
    ReactiveFormsModule,
    OnlyNumbersDirective
  ]
})
export class VerifyUserPage {
  private authService = inject(AuthService);
  private backButtonService = inject(BackButtonService);
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);

  form: FormGroup = this.formBuilder.group({
    cedula: new FormControl('', Validators.required)
  });

  backNavigate() {
    this.backButtonService.backNavigation();
  }

  verifyCedula() {
    this.verifyPhone()
    return;
    this.authService.setIdentityNumber(this.form.controls['cedula'].value.toString());
    this.authService.verifyUserSendCode().subscribe({
      next: () => this.verifyPhone()
    })
  }
  async verifyPhone() {
    const modal = await this.modalCtrl.create({
      component: VerifyPhoneComponent,
      componentProps: {
        typeVerify: 'phone'
      },
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  async openModalTermsConditions() {
    const modal = await this.modalCtrl.create({
      component: TermsConditionsComponent,
      cssClass: ['radius-modals', 'modal-95vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }
  async openModalTreatmentPersonalData() {
    const modal = await this.modalCtrl.create({
      component: TreatmentPersonalDataComponent,
      cssClass: ['radius-modals', 'modal-95vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }


}

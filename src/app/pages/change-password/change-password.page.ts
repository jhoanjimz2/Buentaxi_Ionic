import { Component, inject, ChangeDetectionStrategy }                                                            from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }         from '@angular/forms';
import { ModalController }                                                              from '@ionic/angular';
import { AuthService }                                                                  from 'src/app/core/auth/auth.service';
import { VerifyPhoneComponent }                                                         from 'src/app/modals/verify-phone/verify-phone.component';
import { BackButtonService }                                                            from 'src/app/services/back-button.service';
import { IonContent, IonIcon }                                                          from "@ionic/angular/standalone";
import { CardBodyComponent, CardComponent }                                             from 'src/app/components/card/card.component';
import { OnlyNumbersDirective }                                                         from 'src/app/directives/only-numbers.directive';

@Component({
  selector: 'app-change-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './change-password.page.html',
  styleUrls: ['./change-password.page.scss'],
  imports: [
    IonIcon,
    IonContent,
    CardComponent,
    CardBodyComponent,
    ReactiveFormsModule,
    OnlyNumbersDirective
  ]
})
export class ChangePasswordPage {
  private modalCtrl = inject(ModalController);
  private formBuilder = inject(FormBuilder);
  private backButtonService = inject(BackButtonService);
  private authService = inject(AuthService);

  form: FormGroup = this.formBuilder.group({
    cedula: new FormControl('', Validators.required)
  });

  backNavigate() {
    this.backButtonService.backNavigation();
  }

  verifyCedula() {
    this.authService.setIdentityNumber(this.form.controls['cedula'].value.toString());
    this.authService.verifyUserChangePasswordSendCode().subscribe({
      next: () => this.verifyPhone()
    })
  }

  async verifyPhone() {
    const modal = await this.modalCtrl.create({
      component: VerifyPhoneComponent,
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

}

import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef }                                                    from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }         from '@angular/forms';
import { Router }                                                                       from '@angular/router';
import { ModalController }                                                              from '@ionic/angular';
import { PreRegisterCheckComponent }                                                    from 'src/app/modals/pre-register-check/pre-register-check.component';
import { BackButtonService }                                                            from 'src/app/services/back-button.service';
import { UseModeService }                                                               from 'src/app/services/use-mode.service';
import { IonContent, IonIcon, IonAvatar }                                               from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                                             from 'src/app/components/card/card.component';
import { CommonModule }                                                                 from '@angular/common';

@Component({
  selector: 'app-pre-register-driver',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pre-register-driver.page.html',
  styleUrls: ['./pre-register-driver.page.scss'],
  imports: [
    IonContent,
    IonIcon,
    CardComponent,
    CardBodyComponent,
    ReactiveFormsModule,
    CommonModule,
    IonAvatar
  ]
})
export class PreRegisterDriverPage {
  private backButtonService = inject(BackButtonService);
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private router = inject(Router);
  private useModeService = inject(UseModeService);
  private cd = inject(ChangeDetectorRef);

  form: FormGroup = this.formBuilder.group({
    cedula: new FormControl('', Validators.required),
    names: new FormControl('', Validators.required),
    lastnames: new FormControl('', Validators.required),
    phone: new FormControl('', Validators.required),

    plate: new FormControl('', Validators.required),
    brand: new FormControl('', Validators.required),
    model: new FormControl('', Validators.required),

    company: new FormControl('', Validators.required),
  });
  image: string | null = null;

  backNavigate() {
    this.backButtonService.backNavigation();
  }

  preRegister() {
    this.checkPreRegister()
  }

  async checkPreRegister() {
    const modal = await this.modalCtrl.create({
      component: PreRegisterCheckComponent,
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();

    await modal.onDidDismiss();

    this.useModeService.setUserMode();
    this.router.navigateByUrl('/', { replaceUrl: true });
  }

}

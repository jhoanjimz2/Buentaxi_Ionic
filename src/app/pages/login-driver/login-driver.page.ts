import { Component, inject, ChangeDetectionStrategy, ChangeDetectorRef }                                                            from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }         from '@angular/forms';
import { Router }                                                                       from '@angular/router';
import { ModalController }                                                              from '@ionic/angular';
import { catchError, map, of, switchMap, tap }                                          from 'rxjs';
import { AuthService }                                                                  from 'src/app/core/auth/auth.service';
import { StateDriver }                                                                  from 'src/app/interfaces/state-driver';
import { VerifyPhoneComponent }                                                         from 'src/app/modals/verify-phone/verify-phone.component';
import { ActiveService }                                                                from 'src/app/services/active.service';
import { BackButtonService }                                                            from 'src/app/services/back-button.service';
import { ProfileService }                                                               from 'src/app/services/profile.service';
import { RideInCourseService }                                                          from 'src/app/services/ride-in-course.service';
import { IonContent, IonIcon }                                                          from "@ionic/angular/standalone";
import { CardBodyComponent, CardComponent }                                             from 'src/app/components/card/card.component';
import { CommonModule }                                                                 from '@angular/common';
import { OnlyNumbersDirective }                                                         from 'src/app/directives/only-numbers.directive';

@Component({
  selector: 'app-login-driver',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login-driver.page.html',
  styleUrls: ['./login-driver.page.scss'],
  imports: [
    IonIcon,
    IonContent,
    CardComponent,
    CardBodyComponent,
    CommonModule,
    ReactiveFormsModule,
    OnlyNumbersDirective
  ]
})
export class LoginDriverPage {
  private activeService = inject(ActiveService);
  private authService = inject(AuthService);
  private backButtonService = inject(BackButtonService);
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private profileService = inject(ProfileService);
  private rideInCourseService = inject(RideInCourseService);
  private router = inject(Router);
  private cd = inject(ChangeDetectorRef);


  form: FormGroup = this.formBuilder.group({
    identity_number: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required),
  });

  showPassword = false;

  backNavigate() {
    this.backButtonService.backNavigation();
  }

  sendCodeOTP() {
    this.form.controls['identity_number'].markAsTouched()
    if (!this.form.controls['identity_number'].valid) return;

    this.authService.setIdentityNumber(this.form.controls['identity_number'].value);

    this.authService.sendCodeLoginDriver().subscribe({
      next: (response) => {
        this.verifyPhone()
      }
    })
  }

  changePassword() {
    this.router.navigateByUrl('/change-password', { replaceUrl: false });
  }

  login() {
    if (this.form.invalid) return;
    const { identity_number, password } = this.form.value;
    this.authService.loginDriver({ identity_number, password }).pipe(
      tap(response => {
        this.profileService.setTokenProfile(response.data.token);
      }),
      switchMap(() => this.profileService.getProfile()),
        tap(profile => {
          this.profileService.setProfileLogued(profile);
          if (profile.last_active_activation) {
            this.activeService.setActiveDriver(StateDriver.ACTIVE);
          }
        }
      ),
      switchMap(profile => {
        if (profile?.last_active_activation?.last_ride?.id) {
          return this.rideInCourseService.loadAndSetRide(
            profile.last_active_activation.last_ride.id
          ).pipe(map(() => profile));
        }
        return of(profile);
      }),
      catchError(err => {
        this.authService.logoutDriverSimple();
        return of(null);
      })
    ).subscribe(profile => {
      if (profile) {
        this.router.navigateByUrl('/', { replaceUrl: true });
      }
    });
  }




  async verifyPhone() {
    const modal = await this.modalCtrl.create({
      component: VerifyPhoneComponent,
      componentProps: {
        loginOtp: true
      },
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

}

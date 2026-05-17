import { Component, ViewChild, ElementRef, Input, CUSTOM_ELEMENTS_SCHEMA, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router }                                                                  from '@angular/router';
import { ModalController }                                                         from '@ionic/angular';
import { CountdownTimerComponent }                                                 from 'src/app/components/countdown-timer/countdown-timer.component';
import { PinInputComponent }                                                       from 'src/app/components/pin-input/pin-input.component';
import { VerifyDocumentComponent }                                                 from '../verify-document/verify-document.component';
import { ChangePasswordComponent }                                                 from '../change-password/change-password.component';
import { AuthService }                                                             from 'src/app/core/auth/auth.service';
import { catchError, map, Observable, of, Subscription, switchMap, tap }           from 'rxjs';
import { DriverResponse }                                                          from 'src/app/interfaces/auth/verify_code';
import { ProfileService }                                                          from 'src/app/services/profile.service';
import { StateDriver }                                                             from 'src/app/interfaces/state-driver';
import { ActiveService }                                                           from 'src/app/services/active.service';
import { RideInCourseService }                                                     from 'src/app/services/ride-in-course.service';
import { IonContent }                                                              from '@ionic/angular/standalone';
import { CommonModule }                                                            from '@angular/common';

@Component({
  selector: 'app-verify-phone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './verify-phone.component.html',
  styleUrls: ['./verify-phone.component.scss'],
  imports: [
    IonContent,
    CommonModule,
    CountdownTimerComponent,
    PinInputComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class VerifyPhoneComponent {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;
  @ViewChild(CountdownTimerComponent) countdown!: CountdownTimerComponent;
  @ViewChild(PinInputComponent) pinInput!: PinInputComponent;
  @Input() changePhone: boolean = true;
  @Input() loginOtp: boolean = false;

  private modalCtrl = inject(ModalController);
  private router = inject(Router);
  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private activeService = inject(ActiveService);
  private rideInCourseService = inject(RideInCourseService);
  private cd = inject(ChangeDetectorRef);

  sendNewCode: boolean = false;
  codeValid: boolean = false;
  codeString: string = '';
  swiperInstance: any;

  driverResponse: DriverResponse = {} as DriverResponse;

  subscriptions: Subscription[] = [];

  constructor() {
    this.autoSubscribe(this.authService.getDriverResponse(), v => {
      this.driverResponse = v;
      this.cd.markForCheck();
    });
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  ngAfterViewInit(): void {
    customElements.whenDefined('swiper-container').then(() => {
      this.swiperInstance = this.swiperContainer.nativeElement.swiper;
    });
  }
  verifyCode() {
    const currentUrl = localStorage.getItem('appBuentaxi_currentUrl');
    if (currentUrl === '/login-driver') this.verifyCodeSendLogin()
    if ( currentUrl === '/verify-user' ) this.verifyCodeChange()
    if ( currentUrl === '/change-password' ) this.verifyCodeChangePassword()
  }

  verifyCodeSendLogin() {
    this.authService.verifyCodeSendLogin(this.codeString).pipe(
      tap(response => {
        this.countdown.stop();
        this.sendNewCode = true;
        this.modalCtrl.dismiss();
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
    )
    .subscribe(profile => {
      if (profile) {
        this.router.navigateByUrl('/', { replaceUrl: true });
      }
    });
  }



  verifyCodeChange() {
    this.authService.verifyCodeSend(this.codeString).subscribe({
      next: () => {
        this.countdown.stop();
        this.sendNewCode = true;
        this.swiperInstance.slideTo(1, 300);
      }
    })
  }
  verifyCodeChangePassword() {
    this.authService.verifyCodeChangePasswordSend(this.codeString).subscribe({
      next: () => {
        this.countdown.stop();
        this.sendNewCode = true;
        this.modalCtrl.dismiss();
        this.changePassword();
      }
    })
  }


  reSendCode() {
    if (this.sendNewCode) {
      if (!this.loginOtp) {
        const currentUrl = localStorage.getItem('appBuentaxi_currentUrl');
        if ( currentUrl === '/verify-user' ) this.authService.verifyUserSendCode().subscribe({next: () => this.reSendCodeFuntions()})
        if ( currentUrl === '/change-password' ) this.authService.verifyUserChangePasswordSendCode().subscribe({next: () => this.reSendCodeFuntions()})
      }
      if (this.loginOtp) this.authService.sendCodeLoginDriver().subscribe({next: () => this.reSendCodeFuntions()})
    }
  }
  reSendCodeFuntions() {
    this.countdown.restart();
    this.pinInput.reset();
    this.sendNewCode = false;
  }
  onCountdownStatus(isFinished: boolean) {
    this.sendNewCode = isFinished;
    this.cd.markForCheck();
  }

  onCodeChanged(code: string) {
    this.codeValid = false;
    if (code.length === 6) {
      this.codeValid = true;
      this.codeString = code;
    }
    this.cd.markForCheck();
  }

  goToCreate() {
    this.modalCtrl.dismiss();
    this.router.navigateByUrl('/create-user-driver', { replaceUrl: true });
  }

  async verifyDocumentNewPhone() {
    this.pinInput.reset();
    this.countdown.stop();
    this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: VerifyDocumentComponent,
      componentProps: { typeVerify: 'phone' },
      cssClass: ['radius-modals', 'modal-90vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }
  async changePassword() {
    this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: ChangePasswordComponent,
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }
  maskPhoneNumber(phone: string): string {
    if (!phone) return '';

    const visibleStart = phone.slice(0, 6);
    const visibleEnd = phone.slice(-2);
    const maskedLength = phone.length - 7;

    const masked = '*'.repeat(maskedLength);
    return `${visibleStart}${masked}${visibleEnd}`;
  }



}

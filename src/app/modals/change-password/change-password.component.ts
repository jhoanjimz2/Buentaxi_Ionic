import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef }     from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router }                                                               from '@angular/router';
import { ModalController }                                                      from '@ionic/angular';
import { Observable, Subscription }                                             from 'rxjs';
import { AuthService }                                                          from 'src/app/core/auth/auth.service';
import { DriverResponse }                                                       from 'src/app/interfaces/auth/verify_code';
import { IonContent, IonIcon }                                                  from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                                     from 'src/app/components/card/card.component';

@Component({
  selector: 'app-change-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss'],
  imports: [
    IonContent,
    CardComponent,
    CardBodyComponent,
    IonIcon,
    ReactiveFormsModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ChangePasswordComponent  {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;

  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private router = inject(Router);
  private authService = inject(AuthService);
  private cd = inject(ChangeDetectorRef);

  form: FormGroup = this.formBuilder.group({
    password: new FormControl('', Validators.required),
    confirm_password: new FormControl('', Validators.required),
  });

  swiperInstance: any;

  driverResponse: DriverResponse = {} as DriverResponse;

  subscriptions: Subscription[] = [];

  showPassword = false;
  showConfirmPassword = false;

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

  changePassword() {
    this.authService.changePassword(
      this.form.controls['password'].value,
      this.form.controls['confirm_password'].value
    ).subscribe({
      next: (response) => {
        this.swiperInstance.slideTo(1, 300);
        this.cd.markForCheck();
      }
    });
  }
  goToLogin() {
    this.modalCtrl.dismiss();
    this.router.navigateByUrl('/login-driver', { replaceUrl: true });
  }

}

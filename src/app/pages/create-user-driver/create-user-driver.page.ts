import { Component, inject }                                                            from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }         from '@angular/forms';
import { Router }                                                                       from '@angular/router';
import { CameraSource }                                                                 from '@capacitor/camera';
import { ModalController }                                                              from '@ionic/angular';
import { Observable, Subscription }                                                     from 'rxjs';
import { AuthService }                                                                  from 'src/app/core/auth/auth.service';
import { DriverResponse }                                                               from 'src/app/interfaces/auth/verify_code';
import { UserDriverCreatedComponent }                                                   from 'src/app/modals/user-driver-created/user-driver-created.component';
import { BackButtonService }                                                            from 'src/app/services/back-button.service';
import { CameraService }                                                                from 'src/app/services/camera.service';
import { ImageService }                                                                 from 'src/app/services/image.service';
import { passwordMatchValidator }                                                       from 'src/app/validators/create-user-driver';
import { IonContent, IonIcon, IonAvatar }                                               from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                                             from 'src/app/components/card/card.component';
import { CommonModule }                                                                 from '@angular/common';

@Component({
  selector: 'app-create-user-driver',
  templateUrl: './create-user-driver.page.html',
  styleUrls: ['./create-user-driver.page.scss'],
  imports: [
    IonContent,
    IonIcon,
    CardComponent,
    CardBodyComponent,
    IonAvatar,
    CommonModule,
    ReactiveFormsModule
  ]
})
export class CreateUserDriverPage {
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private backButtonService = inject(BackButtonService);
  private authService = inject(AuthService);
  private cameraService = inject(CameraService);
  private router = inject(Router);
  private imageService = inject(ImageService);

  form: FormGroup = this.formBuilder.group({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required),
    password_confirmation: new FormControl('', Validators.required),
  }, { validators: passwordMatchValidator });

  image: string | null = null;
  imageFile: File | null = null;

  driverResponse: DriverResponse = {} as DriverResponse;
  subscriptions: Subscription[] = [];

  showPassword = false;
  showConfirmPassword = false;

  constructor() {
    this.autoSubscribe(this.authService.getDriverResponse(), v => this.driverResponse = v);
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  backNavigate() {
    this.backButtonService.backNavigation();
  }

  async takePicture() {
    try {
      const result = await this.cameraService.getPhoto(CameraSource.Prompt);
      this.image = result.imageUrl;
      this.imageFile = result.file;
    } catch (err) {
    }
  }

  uploadImage() {
    this.imageService.uploadImage({path: 'profile_img', image: this.imageFile!}).subscribe({
      next: (response) => this.createUserDriver(response.url)
    })
  }

  createUserDriver(profile_picture: string) {
    this.authService.createUserDriver({
      email: this.form.controls['email'].value,
      password: this.form.controls['password'].value,
      password_confirmation: this.form.controls['password_confirmation'].value,
      name: this.driverResponse.name,
      phone: this.driverResponse.phone_number,
      identity_number: this.driverResponse.identity_number,
      role: 'DRIVER',
      profile_picture
    }).subscribe({
      next: (response: any) => this.userDriverCreated()
    })
  }


  async userDriverCreated() {
    const modal = await this.modalCtrl.create({
      component: UserDriverCreatedComponent,
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();

    const data = await modal.onWillDismiss();

    if (!data.data) this.router.navigateByUrl('/login-driver', { replaceUrl: true });
  }


}

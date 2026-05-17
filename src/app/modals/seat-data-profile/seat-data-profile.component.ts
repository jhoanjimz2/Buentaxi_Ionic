import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef }             from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }         from '@angular/forms';
import { CameraSource }                                                                 from '@capacitor/camera';
import { ModalController }                                                              from '@ionic/angular';
import { CameraService }                                                                from 'src/app/services/camera.service';
import { ProfileDataUserService }                                                       from 'src/app/services/profile-data-user.service';
import { IonAvatar }                                                                    from '@ionic/angular/standalone';
import { CommonModule }                                                                 from '@angular/common';

@Component({
  selector: 'app-seat-data-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './seat-data-profile.component.html',
  styleUrls: ['./seat-data-profile.component.scss'],
  imports: [
    IonAvatar,
    CommonModule,
    ReactiveFormsModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SeatDataProfileComponent {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;

  private modalCtrl = inject(ModalController);
  private formBuilder = inject(FormBuilder);
  private cameraService = inject(CameraService);
  private profileDataUserService = inject(ProfileDataUserService);
  private cd = inject(ChangeDetectorRef);

  swiperInstance: any;

  image: string | null = null;

  form: FormGroup = this.formBuilder.group({
    name: new FormControl('', [Validators.required]),
  });

  ngOnInit() {
    this.profileDataUserService.profileData$.subscribe(data => {
      if (data) {
        this.image = data.image;
        this.form.controls['name'].setValue(data.name);
        this.cd.markForCheck();
      }
    });
  }

  ngAfterViewInit(): void {
    customElements.whenDefined('swiper-container').then(() => {
      this.swiperInstance = this.swiperContainer.nativeElement.swiper;
    });
  }

  omitir(type: string) {
    if (type == 'image') this.swiperInstance.slideTo(1, 300);
    if (type == 'name') {
      this.profileDataUserService.setProfileData(this.image, null);
      this.modalCtrl.dismiss();
    }
  }

  save() {
    this.profileDataUserService.setProfileData(this.image, this.form.controls['name'].value);
    this.modalCtrl.dismiss();
  }

  async takePicture() {
    try {
      const result = await this.cameraService.getPhoto(CameraSource.Prompt);
      this.image = result.imageUrl;
      this.cd.markForCheck();
    } catch (err) {
    }
  }


}

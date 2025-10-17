import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild } from '@angular/core';
import { ModalController }                                                  from '@ionic/angular';
import { ChangePhoneComponent }                                             from '../change-phone/change-phone.component';
import { CameraSource }                                                     from '@capacitor/camera';
import { CameraService }                                                    from 'src/app/services/camera.service';
import { AuthService }                                                      from 'src/app/core/auth/auth.service';
import { VerifyFaceDocument }                                               from 'src/app/interfaces/auth/verify_face_document';
import { Observable, Subscription }                                         from 'rxjs';
import { IonContent, IonIcon }                                              from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                                 from 'src/app/components/card/card.component';
import { CommonModule }                                                     from '@angular/common';

@Component({
  selector: 'app-verify-document',
  templateUrl: './verify-document.component.html',
  styleUrls: ['./verify-document.component.scss'],
  imports: [
    IonContent,
    CardComponent,
    CardBodyComponent,
    CommonModule,
    IonIcon
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class VerifyDocumentComponent {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;

  private modalCtrl = inject(ModalController);
  private cameraService = inject(CameraService);
  private authService = inject(AuthService);

  swiperInstance: any;

  imageDocument: string | null = null;
  imageSelfie: string | null = null;

  data: VerifyFaceDocument = {} as VerifyFaceDocument;

  subscriptions: Subscription[] = [];

  constructor() {
    this.autoSubscribe(this.authService.getDriverResponse(), v => this.data.identity_number = v.identity_number);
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

  verifyDocument() {
    this.swiperInstance.slideTo(1, 300);
  }

  verifyFace() {
    this.authService.verifyFaceDocument(this.data).subscribe({
      next: (response) => {
        // console.log(response)
      }
    })
    // this.changePhone();
  }

  async changePhone() {
    this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: ChangePhoneComponent,
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  async takePicture(type: boolean) {
    try {
      const result = await this.cameraService.getPhoto(CameraSource.Prompt);
      if (type) {
        this.imageDocument = result.imageUrl;
        this.data.document_image = result.file;
      } else {
        this.imageSelfie = result.imageUrl;
        this.data.selfie_image = result.file;
      }
    } catch (err) {
      console.error('Error al tomar foto:', err);
    }
  }


}

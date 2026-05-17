import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { ModalController }                                   from '@ionic/angular';
import { ChangePhoneComponent }                              from '../change-phone/change-phone.component';
import { CameraSource }                                      from '@capacitor/camera';
import { CameraService }                                     from 'src/app/services/camera.service';
import { AuthService }                                       from 'src/app/core/auth/auth.service';
import { VerifyFaceDocument }                                from 'src/app/interfaces/auth/verify_face_document';
import { IonContent, IonIcon, IonSpinner }                   from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                  from 'src/app/components/card/card.component';
import { CommonModule }                                      from '@angular/common';

type VerificationStep = 'document' | 'selfie' | 'processing' | 'success' | 'error';

@Component({
  selector: 'app-verify-document',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './verify-document.component.html',
  styleUrls: ['./verify-document.component.scss'],
  imports: [
    IonContent,
    IonIcon,
    IonSpinner,
    CardComponent,
    CardBodyComponent,
    CommonModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class VerifyDocumentComponent {
  private modalCtrl = inject(ModalController);
  private cameraService = inject(CameraService);
  private authService = inject(AuthService);

  // Reactive signals for better state management
  currentStep = signal<VerificationStep>('document');
  imageDocument = signal<string | null>(null);
  imageSelfie = signal<string | null>(null);
  errorMessage = signal<string | null>(null);
  identityNumber = signal<string>('');

  data: VerifyFaceDocument = {} as VerifyFaceDocument;

  constructor() {
    // Get identity number from service
    this.authService.getDriverResponse().subscribe(response => {
      if (response?.identity_number) {
        this.data.identity_number = response.identity_number;
        this.identityNumber.set(response.identity_number);
      }
    });
  }

  async takePicture(type: 'document' | 'selfie') {
    try {
      const result = await this.cameraService.getPhoto(CameraSource.Prompt);

      if (type === 'document') {
        this.imageDocument.set(result.imageUrl);
        this.data.document_image = result.file;
      } else {
        this.imageSelfie.set(result.imageUrl);
        this.data.selfie_image = result.file;
      }

      this.errorMessage.set(null);
    } catch (err) {
      console.error('Error al tomar foto:', err);
      this.errorMessage.set('No se pudo tomar la foto. Intenta nuevamente.');
    }
  }

  retakePicture(type: 'document' | 'selfie') {
    if (type === 'document') {
      this.imageDocument.set(null);
      this.data.document_image = undefined as any;
    } else {
      this.imageSelfie.set(null);
      this.data.selfie_image = undefined as any;
    }
    this.errorMessage.set(null);
  }

  continueToSelfie() {
    if (this.imageDocument()) {
      this.currentStep.set('selfie');
      this.errorMessage.set(null);
    }
  }

  goBackToDocument() {
    this.currentStep.set('document');
    this.errorMessage.set(null);
  }

  async verifyDocuments() {
    if (!this.imageDocument() || !this.imageSelfie()) {
      this.errorMessage.set('Por favor completa ambas fotografías');
      return;
    }

    this.currentStep.set('processing');
    this.errorMessage.set(null);

    this.authService.verifyFaceDocument(this.data).subscribe({
      next: (response) => {
        console.log('Verification response:', response);

        // Validar la respuesta del servicio
        if (response.status === 'success' && response.data?.isIdentical) {
          // Verificación exitosa
          this.currentStep.set('success');

          // Auto-proceed to next step after 1.5 seconds
          setTimeout(() => {
            this.changePhone();
          }, 1500);
        } else {
          // Los rostros no coinciden
          this.currentStep.set('error');
          const confidence = response.data?.confidence ?
            `(Confianza: ${(response.data.confidence * 100).toFixed(0)}%)` : '';
          this.errorMessage.set(
            `Tu rostro no coincide con la foto del documento ${confidence}. Por favor intenta nuevamente.`
          );
        }
      },
      error: (error) => {
        console.error('Verification failed:', error);
        this.currentStep.set('error');
        this.errorMessage.set(
          error?.error?.message ||
          'No se pudo verificar tu identidad. Por favor intenta nuevamente.'
        );
      }
    });
  }

  async changePhone() {
    await this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: ChangePhoneComponent,
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  async closeModal() {
    await this.modalCtrl.dismiss();
  }

  retry() {
    this.currentStep.set('document');
    this.imageDocument.set(null);
    this.imageSelfie.set(null);
    this.data.document_image = undefined as any;
    this.data.selfie_image = undefined as any;
    this.errorMessage.set(null);
  }
}

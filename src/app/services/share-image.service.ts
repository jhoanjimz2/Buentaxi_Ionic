import { inject, Injectable }            from '@angular/core';
import * as htmlToImage                  from 'html-to-image';
import { Filesystem, Directory }         from '@capacitor/filesystem';
import { Platform }                      from '@ionic/angular';
import { SocialSharing }                 from '@awesome-cordova-plugins/social-sharing/ngx';
import { NgxSpinnerService }             from 'ngx-spinner';
import { ToastrService }                 from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class ShareImageService {
  private platform = inject(Platform);
  private socialSharing = inject(SocialSharing);
  private spinner = inject(NgxSpinnerService);
  private toastr = inject(ToastrService);

  async shareCapturedImage() {
    const container = document.getElementById('imgShared');

    if (!container) {
      this.toastr.error('No se encontró el contenido para compartir', 'Error');
      return;
    }

    this.spinner.show();

    try {
      // Espera para asegurar renderizado completo
      await new Promise(res => setTimeout(res, 200));

      // Capturar imagen en base64
      const imageDataUrl = await htmlToImage.toPng(container);
      const base64 = imageDataUrl.split(',')[1];
      const fileName = `shared-taxi-${Date.now()}.png`;

      if (this.platform.is('cordova') || this.platform.is('capacitor')) {
        // ES UN DISPOSITIVO MÓVIL

        const file = await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.Cache
        });

        let nativeUrl = file.uri;

        if (this.platform.is('android')) {
          nativeUrl = nativeUrl.replace('file://', '');
        }

        try {
          await this.socialSharing.share(
            undefined,
            'Taxi Info',
            nativeUrl,
            undefined
          );
        } catch (shareError) {
          console.error('Error al compartir en móvil:', shareError);
          this.toastr.error('No se pudo compartir la imagen. Intentando descargar...', 'Error');
          this.downloadImage(imageDataUrl);
        }

      } else {
        // ES WEB
        this.downloadImage(imageDataUrl);
      }

    } catch (error) {
      console.error('Error al generar o compartir la imagen:', error);
      this.toastr.error('No se pudo procesar la imagen', 'Error');
    } finally {
      this.spinner.hide();
    }
  }

  private downloadImage(dataUrl: string) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `taxi-info-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

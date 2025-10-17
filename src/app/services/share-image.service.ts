import { inject, Injectable }    from '@angular/core';
import * as htmlToImage          from 'html-to-image';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share }                 from '@capacitor/share';
import { Platform }              from '@ionic/angular';
import { SocialSharing }         from '@awesome-cordova-plugins/social-sharing/ngx';
import { NgxSpinnerService }     from 'ngx-spinner';
import { ToastrService }         from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class ShareImageService {
  private platform = inject(Platform);
  private socialSharing = inject(SocialSharing);
  private spinner = inject(NgxSpinnerService);
  private toastr = inject(ToastrService);

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => resolve(img);
      img.onerror = () => {
        const img2 = new Image();
        img2.crossOrigin = 'anonymous';

        img2.onload = () => resolve(img2);
        img2.onerror = () => reject(new Error(`No se pudo cargar la imagen: ${src}`));
        if (src.startsWith('http') && !src.includes(window.location.hostname)) {
          img2.src = `https://api.allorigins.win/raw?url=${encodeURIComponent(src)}`;
        } else {
          img2.src = src;
        }
      };

      img.src = src;
    });
  }

  private imageToBase64(img: HTMLImageElement): string {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('No se pudo crear contexto de canvas');
    }

    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;

    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/png', 1.0);
  }

  private async processImagesForCors(containerId: string): Promise<void> {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Contenedor ${containerId} no encontrado`);
    }

    const images = container.querySelectorAll('img');
    const imagePromises: Promise<void>[] = [];

    images.forEach((imgElement, index) => {
      if (imgElement.src && !imgElement.src.startsWith('data:')) {
        const originalSrc = imgElement.src;

        const promise = this.loadImage(originalSrc)
          .then((loadedImg) => {
            const base64 = this.imageToBase64(loadedImg);
            imgElement.src = base64;
          })
          .catch((error) => {
          });

        imagePromises.push(promise);
      }
    });

    const results = await Promise.all(
      imagePromises.map(promise =>
        promise.catch(error => {
          return null;
        })
      )
    );

    const successCount = results.filter(result => result !== null).length;
  }

  // Verificar si Capacitor Share está disponible
  private async isCapacitorShareAvailable(): Promise<boolean> {
    try {
      // Verificar si Share está disponible
      if (!Share || !Share.canShare) {
        return false;
      }
      const canShare = await Share.canShare();
      return canShare.value;
    } catch (error) {
      return false;
    }
  }

  // Compartir usando Capacitor Share (método moderno)
  private async shareWithCapacitorShare(
    base64: string,
    fileName: string,
    imageDataUrl: string
  ): Promise<void> {
    try {

      // Para plataformas móviles, usar archivos
      if (this.platform.is('capacitor') || this.platform.is('cordova')) {
        // Guardar archivo primero
        const file = await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.Documents
        });


        await Share.share({
          title: 'Información de Taxi',
          text: 'Comparto información del taxi',
          url: file.uri,
          dialogTitle: 'Compartir imagen'
        });
      } else {
        // Para web, usar la imagen directamente
        await Share.share({
          title: 'Información de Taxi',
          text: 'Comparto información del taxi',
          url: imageDataUrl,
          dialogTitle: 'Compartir imagen'
        });
      }

      this.toastr.success('Imagen compartida correctamente', 'Éxito');

    } catch (error) {
      throw error; // Re-lanzar para que se use el fallback
    }
  }

  // Compartir usando SocialSharing (fallback)
  private async shareWithSocialSharing(
    base64: string,
    fileName: string,
    imageDataUrl: string
  ): Promise<void> {
    try {

      const file = await Filesystem.writeFile({
        path: fileName,
        data: base64,
        directory: Directory.Documents
      });

      let nativeUrl = file.uri;
      if (this.platform.is('android')) {
        nativeUrl = nativeUrl.replace('file://', '');
      }


      await this.socialSharing.share(
        'Información de Taxi',
        'Taxi Info',
        nativeUrl,
        undefined
      );

      this.toastr.success('Imagen compartida y guardada correctamente', 'Éxito');

    } catch (error) {
      throw error;
    }
  }

  async shareCapturedImage() {
    const container = document.getElementById('imgShared');

    if (!container) {
      this.toastr.error('No se encontró el contenido para compartir', 'Error');
      return;
    }

    this.spinner.show();
    try {
      await new Promise(res => setTimeout(res, 500));

      await this.processImagesForCors('imgShared');

      await new Promise(res => setTimeout(res, 800));

      const imageDataUrl = await htmlToImage.toPng(container, {
        quality: 1.0,
        pixelRatio: 1,
        backgroundColor: '#ffffff',
        cacheBust: true,
        width: container.offsetWidth,
        height: container.offsetHeight,
        style: {
          transform: 'scale(0.8)',
          transformOrigin: 'center center'
        }
      });

      const base64 = imageDataUrl.split(',')[1];
      const fileName = `shared-taxi-${Date.now()}.png`;


      if (this.platform.is('cordova') || this.platform.is('capacitor')) {
        await this.handleMobileShareAndDownload(base64, fileName, imageDataUrl);
      } else {
        // Para web, intentar primero con Web Share API si está disponible
        if (navigator.share && navigator.canShare) {
          try {
            // Convertir base64 a blob
            const byteCharacters = atob(base64);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'image/png' });
            const file = new File([blob], fileName, { type: 'image/png' });

            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                title: 'Información de Taxi',
                text: 'Comparto información del taxi',
                files: [file]
              });
              this.toastr.success('Imagen compartida correctamente', 'Éxito');
            } else {
              this.downloadImage(imageDataUrl);
              this.toastr.success('Imagen descargada correctamente', 'Éxito');
            }
          } catch (shareError) {
            this.downloadImage(imageDataUrl);
            this.toastr.success('Imagen descargada correctamente', 'Éxito');
          }
        } else {
          this.downloadImage(imageDataUrl);
          this.toastr.success('Imagen descargada correctamente', 'Éxito');
        }
      }

    } catch (error) {
      try {
        await this.fallbackCapture();
      } catch (fallbackError) {
        this.toastr.error('No se pudo procesar la imagen. Verifica la conexión a internet.', 'Error');
      }
    } finally {
      this.spinner.hide();
    }
  }

  private async fallbackCapture() {
    const container = document.getElementById('imgShared');
    if (!container) return;


    try {
      const imageDataUrl = await htmlToImage.toJpeg(container, {
        quality: 0.9,
        backgroundColor: '#ffffff',
        pixelRatio: 1
      });

      const base64 = imageDataUrl.split(',')[1];
      const fileName = `taxi-info-${Date.now()}.jpg`;

      if (this.platform.is('cordova') || this.platform.is('capacitor')) {
        await this.handleMobileShareAndDownload(base64, fileName, imageDataUrl);
      } else {
        this.downloadImage(imageDataUrl);
        this.toastr.success('Imagen procesada con método alternativo', 'Éxito');
      }
    } catch (error) {
      throw error;
    }
  }

  private async handleMobileShareAndDownload(
    base64: string,
    fileName: string,
    imageDataUrl: string
  ) {

    // Estrategia de múltiples métodos con prioridad
    const shareStrategies = [
      {
        name: 'Capacitor Share',
        method: () => this.shareWithCapacitorShare(base64, fileName, imageDataUrl)
      },
      {
        name: 'SocialSharing Plugin',
        method: () => this.shareWithSocialSharing(base64, fileName, imageDataUrl)
      }
    ];

    let lastError: any = null;
    let shareSucceeded = false;

    // Intentar cada estrategia
    for (const strategy of shareStrategies) {
      try {
        await strategy.method();
        shareSucceeded = true;
        break;
      } catch (error) {
        lastError = error;
        continue;
      }
    }

    // Si ninguna estrategia funcionó, solo guardar el archivo
    if (!shareSucceeded) {

      try {
        const file = await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.Documents
        });


        this.toastr.info(
          'Imagen guardada en Documentos. ' +
          (this.platform.is('android')
            ? 'Puedes encontrarla en la carpeta Documents de tu dispositivo.'
            : 'El compartir no está disponible en este momento.'),
          'Guardado exitoso'
        );

      } catch (fileError) {

        // Último recurso: descargar como web
        this.toastr.warning('No se pudo guardar en el dispositivo, descargando...', 'Advertencia');
        this.downloadImage(imageDataUrl);
      }
    }
  }

  private downloadImage(dataUrl: string) {
    try {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `taxi-info-${Date.now()}.png`;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      this.toastr.error('No se pudo descargar la imagen', 'Error');
    }
  }
}

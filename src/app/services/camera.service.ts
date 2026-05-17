import { Injectable }                                              from '@angular/core';
import { Camera, CameraDirection, CameraResultType, CameraSource, Photo } from '@capacitor/camera';

export interface PhotoResult {
  imageUrl: string;
  file: File;
  format: string;
}

@Injectable({
  providedIn: 'root',
})
export class CameraService {

  /**
   * Get photo from camera or gallery
   * @param source - Camera source (Camera, Photos, or Prompt)
   * @param options - Additional camera options
   * @returns Promise with image URL and File object
   */
  async getPhoto(
    source: CameraSource = CameraSource.Camera,
    options?: {
      quality?: number;
      width?: number;
      height?: number;
      allowEditing?: boolean;
      direction?: CameraDirection;
    }
  ): Promise<PhotoResult> {
    try {
      const defaultOptions = {
        quality: 90,
        width: 1920,
        height: 1080,
        allowEditing: false,
        direction: CameraDirection.Rear
      };

      const finalOptions = { ...defaultOptions, ...options };

      const image: Photo = await Camera.getPhoto({
        quality: finalOptions.quality,
        width: finalOptions.width,
        height: finalOptions.height,
        allowEditing: finalOptions.allowEditing,
        resultType: CameraResultType.DataUrl,
        source: source,
        promptLabelHeader: 'Selecciona una opción',
        promptLabelPhoto: 'Galería',
        promptLabelPicture: 'Cámara',
        promptLabelCancel: 'Cancelar',
        saveToGallery: false,
        correctOrientation: true,
        direction: finalOptions.direction
      });

      if (!image.dataUrl) {
        throw new Error('No se pudo obtener la imagen');
      }

      const mime = this.getMimeType(image.format);
      const fileName = this.generateFileName(image.format);
      const file = this.dataURIToFile(image.dataUrl, fileName, mime);

      return {
        imageUrl: image.dataUrl,
        file: file,
        format: image.format
      };
    } catch (error) {
      console.error('Error capturing photo:', error);
      throw this.handleCameraError(error);
    }
  }

  /**
   * Get selfie photo with front camera
   */
  async getSelfie(options?: {
    quality?: number;
    width?: number;
    height?: number;
  }): Promise<PhotoResult> {
    return this.getPhoto(CameraSource.Camera, {
      ...options,
      direction: CameraDirection.Front,
      allowEditing: false
    });
  }

  /**
   * Get document photo with rear camera
   */
  async getDocumentPhoto(options?: {
    quality?: number;
    width?: number;
    height?: number;
  }): Promise<PhotoResult> {
    return this.getPhoto(CameraSource.Camera, {
      ...options,
      direction: CameraDirection.Rear,
      allowEditing: false
    });
  }

  /**
   * Convert base64 data URI to File object
   */
  private dataURIToFile(dataURI: string, fileName: string, mime: string): File {
    try {
      const byteString = atob(dataURI.split(',')[1]);
      const arrayBuffer = new ArrayBuffer(byteString.length);
      const uint8Array = new Uint8Array(arrayBuffer);

      for (let i = 0; i < byteString.length; i++) {
        uint8Array[i] = byteString.charCodeAt(i);
      }

      return new File([arrayBuffer], fileName, { type: mime });
    } catch (error) {
      console.error('Error converting data URI to file:', error);
      throw new Error('No se pudo procesar la imagen');
    }
  }

  /**
   * Get MIME type from image format
   */
  private getMimeType(format: string): string {
    const mimeTypes: { [key: string]: string } = {
      'png': 'image/png',
      'jpeg': 'image/jpeg',
      'jpg': 'image/jpeg',
      'gif': 'image/gif',
      'webp': 'image/webp'
    };

    return mimeTypes[format.toLowerCase()] || 'image/jpeg';
  }

  /**
   * Generate unique filename with timestamp
   */
  private generateFileName(format: string): string {
    const timestamp = Date.now();
    const extension = format.toLowerCase() === 'png' ? 'png' : 'jpg';
    return `photo_${timestamp}.${extension}`;
  }

  /**
   * Handle camera errors with user-friendly messages
   */
  private handleCameraError(error: any): Error {
    if (error?.message === 'User cancelled photos app') {
      return new Error('Operación cancelada');
    }

    if (error?.message?.includes('permission')) {
      return new Error('No tienes permisos para acceder a la cámara. Por favor habilita los permisos en la configuración de tu dispositivo.');
    }

    if (error?.message?.includes('No camera available')) {
      return new Error('No se encontró una cámara disponible en tu dispositivo.');
    }

    return new Error('No se pudo capturar la foto. Por favor intenta nuevamente.');
  }

  /**
   * Check if camera is available
   */
  async isCameraAvailable(): Promise<boolean> {
    try {
      // This will throw an error if camera is not available
      await Camera.checkPermissions();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Request camera permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const permissions = await Camera.requestPermissions();
      return permissions.camera === 'granted' || permissions.photos === 'granted';
    } catch (error) {
      console.error('Error requesting camera permissions:', error);
      return false;
    }
  }
}

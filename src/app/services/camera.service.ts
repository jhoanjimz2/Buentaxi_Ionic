import { Injectable }                                              from '@angular/core';
import { Camera, CameraDirection, CameraResultType, CameraSource } from '@capacitor/camera';

@Injectable({
  providedIn: 'root',
})
export class CameraService {

  async getPhoto(source: CameraSource = CameraSource.Camera): Promise<{ imageUrl: string; file: File }> {
    const image = await Camera.getPhoto({
      quality: 100,
      width: 1920,
      height: 1080,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: source,
      promptLabelHeader: 'Selecciona opción',
      promptLabelPhoto: 'Galería',
      promptLabelPicture: 'Cámara',
      promptLabelCancel: 'Cancelar',
      saveToGallery: false,
      correctOrientation: true,
      direction: CameraDirection.Rear
    });

    const mime = image.format === 'png' ? 'image/png' : 'image/jpeg';
    const file = this.dataURIToFile(image.dataUrl!, 'photo.jpg', mime);

    return { imageUrl: image.dataUrl!, file };
  }


  private dataURIToFile(dataURI: string, fileName: string, mime: string): File {
    const byteString = atob(dataURI.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new File([ab], fileName, { type: mime });
  }



}

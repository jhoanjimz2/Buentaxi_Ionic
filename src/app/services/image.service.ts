import { inject, Injectable }                              from '@angular/core';
import { RequestUploadImage, ResponseUploadImage }         from '../interfaces/image';
import { map }                                             from 'rxjs';
import { environment }                                     from 'src/environments/environment';
import { HttpClient }                                      from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ImageService {
  private http = inject(HttpClient);

  uploadImage(requestUploadImage: RequestUploadImage) {
    const formData = new FormData();
    formData.append('image', requestUploadImage.image);
    formData.append('path', requestUploadImage.path);
    console.log(formData)
    return this.http.post<ResponseUploadImage>(`${environment.api}/upload-image`, formData).pipe(
      map((data: ResponseUploadImage) => data)
    );
  }

}

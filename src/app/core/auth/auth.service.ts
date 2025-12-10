import { HttpClient }                       from '@angular/common/http';
import { inject, Injectable }               from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { LoginDriver }                      from 'src/app/interfaces/auth/login_driver';
import { RegisterDriver }                   from 'src/app/interfaces/auth/register_driver';
import { DriverResponse }                   from 'src/app/interfaces/auth/verify_code';
import { VerifyFaceDocument }               from 'src/app/interfaces/auth/verify_face_document';
import { environment }                      from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient)

  private identityNumber$ = new BehaviorSubject<string>('');
  private driverReponse$ = new BehaviorSubject<DriverResponse>({} as DriverResponse);

  numberIdentity(data: string) {
    this.identityNumber$.next(data)
  }
  getDriverResponse(): Observable<DriverResponse> {
    return this.driverReponse$.asObservable();
  }

  verifyUserSendCode() {
    return this.http.post(`${environment.apiNew}/users/otp/send`, {
      identity_number: this.identityNumber$.value
    }).pipe(
      map((data: any) => {
        this.driverReponse$.next({ ...data.data });
        return data;
      })
    );
  }
  verifyUserChangePasswordSendCode() {
    return this.http.post(`${environment.apiNew}/auth/reset-password/otp`, {
      identity_number: this.identityNumber$.value
    }).pipe(
      map((data: any) => {
        this.driverReponse$.next({ ...data.data });
        return data;
      })
    );
  }
  verifyCodeSend(otp_code: string) {
    return this.http.post(`${environment.apiNew}/users/otp/verify`,
      { identity_number: this.identityNumber$.value, otp_code }
    ).pipe(map((data: any) => { return data; }));
  }
  verifyCodeChangePasswordSend(otp_code: string) {
    return this.http.post(`${environment.apiNew}/auth/reset-password/verify`,
      { identity_number: this.identityNumber$.value, otp_code }
    ).pipe(map((data: any) => {
      this.driverReponse$.next({
        ...this.driverReponse$.value,
        otp_code
      })
      return data;
    }));
  }



  createUserDriver(registerDriver: RegisterDriver) {
    return this.http.post(`${environment.apiNew}/users/register`, { ...registerDriver }
    ).pipe(map((data: any) => { return data; }));
  }
  loginDriver(loginDriver: LoginDriver) {
    return this.http.post(`${environment.apiNew}/auth/login`, { ...loginDriver }
    ).pipe(map((data: any) => { return data; }));
  }


  sendCodeLoginDriver() {
    return this.http.post(`${environment.apiNew}/auth/otp/send`,
      { identity_number: this.identityNumber$.value }
    ).pipe(
      map((data: any) => {
        this.driverReponse$.next({ ...data.data });
        return data;
      })
    );
  }
  verifyCodeSendLogin(otp_code: string) {
    return this.http.post(`${environment.apiNew}/auth/otp/verify`,
      { identity_number: this.identityNumber$.value, otp_code }
    ).pipe(map((data: any) => { return data; }));
  }
  logoutDriver() {
    return this.http.post(`${environment.apiNew}/auth/logout`, {}
    ).pipe(map((data: any) => { return data; }));
  }
  logoutDriverSimple() {
    return this.http.post(`${environment.apiNew}/auth/logout`, {}
    ).pipe(map((data: any) => { return data; })).subscribe();
  }

  verifyFaceDocument(verifyFaceDocument: VerifyFaceDocument) {
    const formData = new FormData();
    formData.append('identity_number', verifyFaceDocument.identity_number);
    formData.append('document_image', verifyFaceDocument.document_image);
    formData.append('selfie_image', verifyFaceDocument.selfie_image);
    return this.http.post(`${environment.apiNew}/auth/face/verify`, formData).pipe(
      map((data: any) => data)
    );
  }

  changePassword(password: string, password_confirmation: string) {
    return this.http.post(`${environment.apiNew}/auth/reset-password`,
      {
        identity_number: this.identityNumber$.value,
        otp_code: this.driverReponse$.value.otp_code,
        password_confirmation,
        password
      }
    ).pipe(map((data: any) => { return data; }));
  }
}

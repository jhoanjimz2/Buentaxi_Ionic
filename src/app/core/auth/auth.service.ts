import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable }                                       from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, throwError } from 'rxjs';
import { LoginDriver }                                              from 'src/app/interfaces/auth/login_driver';
import { RegisterDriver }                                           from 'src/app/interfaces/auth/register_driver';
import { DriverResponse }                                           from 'src/app/interfaces/auth/verify_code';
import { VerifyFaceDocument }                                       from 'src/app/interfaces/auth/verify_face_document';
import { environment }                                              from 'src/environments/environment';

interface ApiResponse<T = any> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  error?: string;
}

interface FaceVerificationData {
  isIdentical: boolean;
  confidence: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  private identityNumber$ = new BehaviorSubject<string>('');
  private driverResponse$ = new BehaviorSubject<DriverResponse>({} as DriverResponse);

  /**
   * Store identity number for use across auth flows
   */
  setIdentityNumber(identityNumber: string): void {
    this.identityNumber$.next(identityNumber);
  }

  /**
   * Get current identity number
   */
  getIdentityNumber(): string {
    return this.identityNumber$.value;
  }

  /**
   * Get driver response as observable
   */
  getDriverResponse(): Observable<DriverResponse> {
    return this.driverResponse$.asObservable();
  }

  /**
   * Get current driver response value
   */
  getCurrentDriverResponse(): DriverResponse {
    return this.driverResponse$.value;
  }

  /**
   * Send OTP code for user verification
   */
  verifyUserSendCode(): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/users/otp/send`, {
      identity_number: this.identityNumber$.value
    }).pipe(
      map((response) => {
        if (response.data) {
          this.driverResponse$.next({ ...response.data });
        }
        return response;
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Send OTP code for password change
   */
  verifyUserChangePasswordSendCode(): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/auth/reset-password/otp`, {
      identity_number: this.identityNumber$.value
    }).pipe(
      map((response) => {
        if (response.data) {
          this.driverResponse$.next({ ...response.data });
        }
        return response;
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Verify OTP code
   */
  verifyCodeSend(otp_code: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/users/otp/verify`, {
      identity_number: this.identityNumber$.value,
      otp_code
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Verify OTP code for password change
   */
  verifyCodeChangePasswordSend(otp_code: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/auth/reset-password/verify`, {
      identity_number: this.identityNumber$.value,
      otp_code
    }).pipe(
      map((response) => {
        this.driverResponse$.next({
          ...this.driverResponse$.value,
          otp_code
        });
        return response;
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Register a new driver
   */
  createUserDriver(registerDriver: RegisterDriver): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/users/register`, {
      ...registerDriver
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Login driver
   */
  loginDriver(loginDriver: LoginDriver): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/auth/login`, {
      ...loginDriver
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Send OTP code for login
   */
  sendCodeLoginDriver(): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/auth/otp/send`, {
      identity_number: this.identityNumber$.value
    }).pipe(
      map((response) => {
        if (response.data) {
          this.driverResponse$.next({ ...response.data });
        }
        return response;
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Verify OTP code for login
   */
  verifyCodeSendLogin(otp_code: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/auth/otp/verify`, {
      identity_number: this.identityNumber$.value,
      otp_code
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Logout driver and return observable
   */
  logoutDriver(): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/auth/logout`, {}).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Logout driver with automatic subscription (fire and forget)
   */
  logoutDriverSimple(): void {
    this.logoutDriver().subscribe({
      error: (error) => console.error('Logout error:', error)
    });
  }

  /**
   * Verify face and document images
   */
  verifyFaceDocument(verifyFaceDocument: VerifyFaceDocument): Observable<ApiResponse<FaceVerificationData>> {
    const formData = new FormData();

    formData.append('identity_number', verifyFaceDocument.identity_number);

    if (verifyFaceDocument.document_image) {
      formData.append('document_image', verifyFaceDocument.document_image);
    }

    if (verifyFaceDocument.selfie_image) {
      formData.append('selfie_image', verifyFaceDocument.selfie_image);
    }

    return this.http.post<ApiResponse<FaceVerificationData>>(`${environment.apiNew}/auth/face/verify`, formData).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Change user password
   */
  changePassword(password: string, password_confirmation: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiNew}/auth/reset-password`, {
      identity_number: this.identityNumber$.value,
      otp_code: this.driverResponse$.value.otp_code,
      password_confirmation,
      password
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Clear stored authentication data
   */
  clearAuthData(): void {
    this.identityNumber$.next('');
    this.driverResponse$.next({} as DriverResponse);
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error. Por favor intenta nuevamente.';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.error?.error) {
        errorMessage = error.error.error;
      } else if (error.status === 0) {
        errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
      } else if (error.status >= 500) {
        errorMessage = 'Error del servidor. Por favor intenta más tarde.';
      } else if (error.status === 401) {
        errorMessage = 'No autorizado. Por favor inicia sesión nuevamente.';
      } else if (error.status === 404) {
        errorMessage = 'Recurso no encontrado.';
      }
    }

    console.error('API Error:', {
      status: error.status,
      message: errorMessage,
      error: error.error
    });

    return throwError(() => ({
      ...error,
      error: {
        ...error.error,
        message: errorMessage
      }
    }));
  }
}

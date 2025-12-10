import { inject, Injectable }        from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
  HttpResponse
} from '@angular/common/http';
import { Observable, throwError }    from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { NgxSpinnerService }         from 'ngx-spinner';
import { ToastrService }             from 'ngx-toastr';

@Injectable()
export class CustomHttpInterceptor implements HttpInterceptor {

  private spinner = inject(NgxSpinnerService);
  private toastr = inject(ToastrService);
  private totalRequests = 0;

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Detectar si se debe mostrar el spinner (por defecto true)
    const showSpinner = req.headers.get('X-Show-Spinner') !== 'false';

    if (showSpinner) {
      this.totalRequests++;
      this.spinner.show();
    }

    const token = localStorage.getItem('appBuentaxi_token');
    let headers = req.headers;

    // Establecer Content-Type solo si el body NO es FormData
    if (!(req.body instanceof FormData)) {
      headers = headers
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json');
    }

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    // Detectar headers personalizados para parámetros automáticos
    const autoParams = headers.get('X-Auto-Params') === 'true';
    const tipo = headers.get('X-Type');
    const negativo = headers.get('X-Negative');
    const lenguaje = localStorage.getItem('lenguaje')?.toUpperCase() || 'ES';

    // Limpiar headers temporales antes de enviar
    headers = headers
      .delete('X-Auto-Params')
      .delete('X-Type')
      .delete('X-Negative')
      .delete('X-Show-Spinner');

    // Procesar parámetros
    let params = req.params;
    if (autoParams) {
      if (!params.has('language')) {
        params = params.set('language', lenguaje);
      }
      if (tipo && !params.has('type')) {
        params = params.set('type', tipo);
      }
      if (negativo && !params.has('negative')) {
        params = params.set('negative', negativo);
      }
    }

    const clonedRequest = req.clone({ headers, params });

    return next.handle(clonedRequest).pipe(
      tap((event) => {
        if (event instanceof HttpResponse && event.body?.success === false) {
          this.toastr.error(event.body.message || 'Ocurrió un error inesperado', 'Error');
        }
      }),
      catchError((error: HttpErrorResponse) => {
        const msg = error.error?.message || 'Error del servidor';
        this.toastr.error(msg, 'Error');
        return throwError(() => error);
      }),
      finalize(() => {
        if (showSpinner) {
          this.totalRequests--;
          if (this.totalRequests === 0) {
            this.spinner.hide();
          }
        }
      })
    );
  }
}

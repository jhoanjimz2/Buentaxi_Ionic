// src/app/services/route.service.ts
import { inject, Injectable }        from '@angular/core';
import { NgxSpinnerService }         from 'ngx-spinner';
import { ToastrService }             from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class RouteService {
  private spinner = inject(NgxSpinnerService);
  private toastr = inject(ToastrService);

  private directionsService: google.maps.DirectionsService;

  constructor() {
    this.directionsService = new google.maps.DirectionsService();
  }
  async calculateRoute(
    origin: google.maps.LatLng,
    destination: google.maps.LatLng,
    travelMode: google.maps.TravelMode = google.maps.TravelMode.DRIVING
  ): Promise<{ distanciaRecorrida: number | null; tiempo: string | null }> {
    return new Promise((resolve, reject) => {
      this.directionsService.route(
        {
          origin,
          destination,
          travelMode
        },
        (result, status) => {
          if (status === 'OK' && result) {
            try {
              // Extraemos la distancia y duración del primer leg
              const leg = result.routes[0].legs[0];
              const distanciaRecorrida = leg.distance?.value ?? null;
              const tiempo = leg.duration?.text
                ? leg.duration.text.replace(/\s/g, '').replace(/\D/g, '')
                : null;

              resolve({ distanciaRecorrida, tiempo });
            } catch (error) {
              // Si algo falla en el procesamiento, devolvemos nulls
              resolve({ distanciaRecorrida: null, tiempo: null });
            }
          } else {
            this.spinner.hide();

            let errorMsg = 'No se pudo calcular la ruta.';

            switch (status) {
              case 'NOT_FOUND':
                errorMsg = 'Ubicación de origen o destino inválida.';
                break;
              case 'ZERO_RESULTS':
                errorMsg = 'No hay una ruta disponible entre el origen y el destino.';
                break;
              case 'MAX_WAYPOINTS_EXCEEDED':
                errorMsg = 'Se excedió el número máximo de puntos intermedios.';
                break;
              case 'INVALID_REQUEST':
                errorMsg = 'Solicitud inválida. Verifica los datos enviados.';
                break;
              case 'OVER_QUERY_LIMIT':
                errorMsg = 'Se ha superado el límite de peticiones. Intenta más tarde.';
                break;
              case 'REQUEST_DENIED':
                errorMsg = 'Solicitud denegada. Verifica la API key o permisos.';
                break;
              case 'UNKNOWN_ERROR':
                errorMsg = 'Error inesperado al calcular la ruta. Intenta de nuevo.';
                break;
            }

            this.toastr.error(errorMsg, 'Error');
          }
        }
      );
    });
  }

}

import { inject, Injectable }    from '@angular/core';
import { ToastrService }         from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class PlacesService {
  private toastr = inject(ToastrService);
  private geocoder = new google.maps.Geocoder();

  getPlaceFromLatLng(
    latlng: google.maps.LatLngLiteral | google.maps.LatLng
  ): Promise<google.maps.places.PlaceResult | null> {
    return new Promise((resolve, reject) => {
      const location = latlng instanceof google.maps.LatLng
        ? latlng
        : new google.maps.LatLng(latlng.lat, latlng.lng);

      this.geocoder.geocode({ location }, (results, status) => {
        if (status === google.maps.GeocoderStatus.OK && results && results.length > 0) {
          const result = results[0];
          const place: google.maps.places.PlaceResult = {
            formatted_address: result.formatted_address,
            place_id: result.place_id,
            geometry: {
              location: result.geometry.location
            },
            name: result.formatted_address
          };
          resolve(place);
        } else {
          this.toastr.error('No se pudo obtener la dirección');
          resolve(null);
        }
      });
    });
  }
}

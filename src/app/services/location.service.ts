import { Injectable }  from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private optionsPosition = {
    enableHighAccuracy: true,
    timeout: 5000,
    maximumAge: 0,
  };

  async getCurrentCoordinates(): Promise<{ lat: number; lng: number } | null> {
    try {
      const position = await Geolocation.getCurrentPosition(this.optionsPosition);
      return {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
    } catch (error) {
      return null;
    }
  }

  async isNear(target: google.maps.LatLngLiteral, thresholdMeters = 50): Promise<boolean> {
    const coords = await this.getCurrentCoordinates();
    if (!coords) return false;

    const R = 6371e3; // radio tierra en metros
    const toRad = (deg: number) => deg * Math.PI / 180;

    const φ1 = toRad(coords.lat);
    const φ2 = toRad(target.lat);
    const Δφ = toRad(target.lat - coords.lat);
    const Δλ = toRad(target.lng - coords.lng);

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;

    return d <= thresholdMeters;
  }

}

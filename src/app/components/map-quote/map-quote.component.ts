import { AfterViewInit, Component, inject, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { GoogleMap }                                   from '@angular/google-maps';
import { NgxSpinnerService }                           from 'ngx-spinner';
import { ToastrService }                               from 'ngx-toastr';
import { PlacesService }                               from 'src/app/services/places.service';
import { PoligonosService }                            from 'src/app/services/poligonos.service';
import { QuoteService }                                from 'src/app/services/quote.service';
import { RouteService }                                from 'src/app/services/route.service';
import { AlertController }                             from '@ionic/angular';
import { LocationService }                             from 'src/app/services/location.service';
import { ResponseCotizacion }                          from 'src/app/interfaces/quote';
import { Observable, Subscription }                    from 'rxjs';

@Component({
  selector: 'app-map-quote',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './map-quote.component.html',
  styleUrls: ['./map-quote.component.scss'],
  imports: [
    GoogleMap
  ]
})
export class MapQuoteComponent implements AfterViewInit {
  @ViewChild('myGoogleMap', { static: false }) map!: GoogleMap;

  private toastr = inject(ToastrService);
  private poligonosService = inject(PoligonosService);
  private placesService = inject(PlacesService);
  private spinner = inject(NgxSpinnerService);
  private quoteService = inject(QuoteService);
  private routeService = inject(RouteService);
  private alertCtrl = inject(AlertController);
  private locationService = inject(LocationService);
  private cd = inject(ChangeDetectorRef);

  center: google.maps.LatLngLiteral = { lat: 0, lng: 0 };
  zoom = 12;

  options: google.maps.MapOptions = {
    mapTypeId: 'roadmap',
    clickableIcons: false,
    zoomControl: false,
    maxZoom: 18,
    minZoom: 0,
    mapTypeControl: false,
    scaleControl: false,
    streetViewControl: false,
    rotateControl: false,
    fullscreenControl: false,
  };

  directionsService!: google.maps.DirectionsService;
  directionsRenderer!: google.maps.DirectionsRenderer;
  geocoder!: google.maps.Geocoder;

  originMarker!: google.maps.Marker;
  destinationMarker!: google.maps.Marker;

  origenPlace: google.maps.places.PlaceResult | null = null;
  destinoPlace: google.maps.places.PlaceResult | null = null;

  lastValidOriginPosition!: google.maps.LatLng;
  lastValidDestinationPosition!: google.maps.LatLng;

  quote: ResponseCotizacion | null = null;
  subscriptions: Subscription[] = [];

  constructor() {
    this.autoSubscribe(this.quoteService.response, v => {
      this.quote = v;
      if (v) this.loadRoute();
      this.cd.markForCheck();
    });
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe((v) => {
      setter(v);
      this.cd.markForCheck();
    });
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  ngAfterViewInit(): void {
    this.geocoder = new google.maps.Geocoder();
    this.centerMap();
    this.pintarPoligonos();
  }

  async centerMap() {
    const latLng = await this.locationService.getCurrentCoordinates();
    if (!latLng) {
      this.toastr.error('Error al obtener la ubicación');
      return;
    }
    this.center = latLng
  }

  private pintarPoligonos() {
    this.poligonosService.getPoligonos().subscribe((poligonos) => {
      poligonos.forEach((poligono) => {
        poligono.setMap(this.map.googleMap!);
      });
    });
  }

  private loadRoute(): void {
    if (!this.directionsService) {
      this.directionsService = new google.maps.DirectionsService();
    }
    if (!this.directionsRenderer) {
      this.directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#000000',
          strokeWeight: 5,
        },
      });
      this.directionsRenderer.setMap(this.map.googleMap!);
    }

    const origin = new google.maps.LatLng(this.quote?.origenLat!, this.quote?.origenLng!);
    const destination = new google.maps.LatLng(this.quote?.destinoLat!, this.quote?.destinoLng!);

    this.updateRoute(origin, destination);
  }


  private updateRoute(origin: google.maps.LatLng, destination: google.maps.LatLng): void {
    this.directionsService.route(
      {
        origin,
        destination,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      async (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          this.directionsRenderer.setDirections(result);
          const leg = result.routes[0].legs[0];

          if (this.originMarker) this.originMarker.setMap(null);
          if (this.destinationMarker) this.destinationMarker.setMap(null);

          this.originMarker = new google.maps.Marker({
            map: this.map.googleMap!,
            position: leg.start_location,
            draggable: true,
            icon: {
              url: 'assets/custom-icons/morigen.svg',
              scaledSize: new google.maps.Size(40, 40),
            },
          });

          this.destinationMarker = new google.maps.Marker({
            map: this.map.googleMap!,
            position: leg.end_location,
            draggable: true,
            icon: {
              url: 'assets/custom-icons/mdestino.svg',
              scaledSize: new google.maps.Size(40, 40),
            },
          });

          this.lastValidOriginPosition = leg.start_location;
          this.lastValidDestinationPosition = leg.end_location;

          const placeO = await this.placesService.getPlaceFromLatLng(leg.start_location);
          const placeD = await this.placesService.getPlaceFromLatLng(leg.end_location);
          this.origenPlace = placeO;
          this.destinoPlace = placeD;

          const bounds = new google.maps.LatLngBounds();
          bounds.extend(leg.start_location);
          bounds.extend(leg.end_location);
          this.map.googleMap!.fitBounds(bounds);

          this.originMarker.addListener('dragend', async (event: google.maps.MapMouseEvent) => {
            const confirmed = await this.confirmMarkerChange();
            if (!confirmed) {
              this.originMarker.setPosition(this.lastValidOriginPosition);
              return;
            }

            this.spinner.show();
            const newPos = event.latLng!;
            const valid = this.poligonosService.verificarPunto(newPos.lat(), newPos.lng());

            if (!valid.valid) {
              this.toastr.error('Ese punto no está dentro de las zonas permitidas');
              this.originMarker.setPosition(this.lastValidOriginPosition);
              const bounds = new google.maps.LatLngBounds();
              bounds.extend(this.lastValidOriginPosition);
              bounds.extend(this.destinationMarker.getPosition()!);
              this.map.googleMap!.fitBounds(bounds);
              this.spinner.hide();
              return;
            }

            this.lastValidOriginPosition = newPos;
            const place = await this.placesService.getPlaceFromLatLng(newPos);
            this.origenPlace = place;
            this.updateRoute(newPos, this.destinationMarker.getPosition()!);
            this.updateRequest();
            this.spinner.hide();
          });

          this.destinationMarker.addListener('dragend', async (event: google.maps.MapMouseEvent) => {
            const confirmed = await this.confirmMarkerChange();
            if (!confirmed) {
              this.destinationMarker.setPosition(this.lastValidDestinationPosition);
              return;
            }

            this.spinner.show();
            const newPos = event.latLng!;
            const valid = this.poligonosService.verificarPunto(newPos.lat(), newPos.lng());

            if (!valid.valid) {
              this.toastr.error('Ese punto no está dentro de las zonas permitidas');
              this.destinationMarker.setPosition(this.lastValidDestinationPosition);
              const bounds = new google.maps.LatLngBounds();
              bounds.extend(this.originMarker.getPosition()!);
              bounds.extend(this.lastValidDestinationPosition);
              this.map.googleMap!.fitBounds(bounds);
              this.spinner.hide();
              return;
            }

            this.lastValidDestinationPosition = newPos;
            const place = await this.placesService.getPlaceFromLatLng(newPos);
            this.destinoPlace = place;
            this.updateRoute(this.originMarker.getPosition()!, newPos);
            this.updateRequest();
            this.spinner.hide();
          });

        } else {
          this.spinner.hide()
          this.toastr.error('No se pudo mostrar la ruta');
        }
      }
    );
  }

  async updateRequest() {
    const validO = this.poligonosService.verificarPunto(this.origenPlace?.geometry?.location?.lat()!, this.origenPlace?.geometry?.location?.lng()!);
    const validD = this.poligonosService.verificarPunto(this.destinoPlace?.geometry?.location?.lat()!, this.destinoPlace?.geometry?.location?.lng()!);
    const route = await this.routeService.calculateRoute(this.origenPlace!.geometry!.location!, this.destinoPlace!.geometry!.location!);
    this.quoteService.request = {
      origen: validO.uuid,
      destino: validD.uuid,
      distanciaRecorrida: route.distanciaRecorrida!,
      tiempo: route.tiempo!
    };
    this.quoteService.cotizarRuta().subscribe({
      next: (result: any) => {
        this.quoteService.response = {
          ...result,
          origen: this.origenPlace?.name,
          destino: this.destinoPlace?.name,
          origenLat: this.origenPlace?.geometry?.location?.lat(),
          origenLng: this.origenPlace?.geometry?.location?.lng(),
          destinoLat: this.destinoPlace?.geometry?.location?.lat(),
          destinoLng: this.destinoPlace?.geometry?.location?.lng()
        };
        this.quoteService.isCollapsed = false;
      }
    });
  }
  private async confirmMarkerChange(): Promise<boolean> {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar cambio',
      mode: 'ios',
      message: '¿Deseas cambiar la posición del marcador?',
      buttons: [
        {
          text: 'No',
          role: 'cancel'
        },
        {
          text: 'Sí',
          role: 'confirm'
        }
      ]
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }


}

import { AfterViewInit, Component, ViewChild, OnDestroy, inject } from '@angular/core';
import { ModalController }                                        from '@ionic/angular';
import { ToastrService }                                          from 'ngx-toastr';
import { LocationService }                                        from 'src/app/services/location.service';
import { RideInCourseService }                                    from 'src/app/services/ride-in-course.service';
import { Ride }                                                   from 'src/app/interfaces/rides/rides';
import { Observable, Subscription, switchMap }                    from 'rxjs';
import { GoogleMap }                                              from '@angular/google-maps';
import { Geolocation }                                            from '@capacitor/geolocation';
import { NgxSpinnerService }                                      from 'ngx-spinner';
import { StatusRide }                                             from 'src/app/interfaces/alerts-ride-acept';
import { RidesService }                                           from 'src/app/services/rides.service';
import { ProfileService }                                         from 'src/app/services/profile.service';
import { ProfileUser }                                            from 'src/app/interfaces/driver';
import { IonContent, IonIcon }                                    from '@ionic/angular/standalone';
import { CommonModule }                                           from '@angular/common';
import { RideAceptedOptionsComponent }                            from '../ride-acepted-options/ride-acepted-options.component';
import { RideAceptedDetailComponent }                             from '../ride-acepted-detail/ride-acepted-detail.component';
import { RideAceptedAlertsComponent }                             from '../ride-acepted-alerts/ride-acepted-alerts.component';
import { RideAceptedQualifyComponent }                            from '../ride-acepted-qualify/ride-acepted-qualify.component';

interface RouteConfig {
  from: google.maps.LatLngLiteral;
  to: google.maps.LatLngLiteral;
  showOrigin: boolean;
  showDestination: boolean;
}

@Component({
  selector: 'app-ride-acepted',
  templateUrl: './ride-acepted.component.html',
  styleUrls: ['./ride-acepted.component.scss'],
  imports: [
    IonContent,
    IonIcon,
    GoogleMap,
    CommonModule
  ]
})
export class RideAceptedComponent implements AfterViewInit, OnDestroy {
  @ViewChild('map') mapElement!: GoogleMap;

  private toastr = inject(ToastrService);
  private locationService = inject(LocationService);
  private modalCtrl = inject(ModalController);
  private rideInCourseService = inject(RideInCourseService);
  private spinner = inject(NgxSpinnerService);
  private ridesService = inject(RidesService);
  private profileService = inject(ProfileService);

  center: google.maps.LatLngLiteral = { lat: 0, lng: 0 };
  zoom = 18;

  options: google.maps.MapOptions = {
    mapTypeId: 'roadmap',
    clickableIcons: false,
    zoomControl: false,
    maxZoom: 22,
    minZoom: 0,
    mapTypeControl: false,
    scaleControl: false,
    streetViewControl: false,
    rotateControl: false,
    fullscreenControl: false,
    disableDefaultUI: true,
    mapId: 'AIzaSyBDseJJko8ruKTBRf8gOQAiH08c39m11XE',
  };

  subscriptions: Subscription[] = [];
  profile: ProfileUser | null = null
  ride: Ride = {} as Ride;

  directionsService!: google.maps.DirectionsService;
  directionsRenderer!: google.maps.DirectionsRenderer;

  originMarker?: google.maps.marker.AdvancedMarkerElement;
  destinyMarker?: google.maps.marker.AdvancedMarkerElement;
  taxistaMarker?: google.maps.marker.AdvancedMarkerElement;

  watchId: string | null = null;

  // sincronización de readiness
  private readyResolve!: () => void;
  private readyPromise = new Promise<void>(res => (this.readyResolve = res));
  private lastSubStatus: StatusRide | null = null;

  constructor() {
    this.autoSubscribe(this.profileService.profile, v => this.profile = v);
    this.autoSubscribe(this.rideInCourseService.ride, v => {
      this.ride = v;
      const subStatus = v.status!;
      if (subStatus && subStatus !== this.lastSubStatus) {
        this.lastSubStatus = subStatus;
        this.readyPromise.then(() => this.actions(subStatus));
      }
    });
  }

  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    if (this.watchId) {
      Geolocation.clearWatch({ id: this.watchId });
      this.watchId = null;
    }
  }

  async ngAfterViewInit() {
    this.spinner.show();
    try {
      const latLng = await this.locationService.getCurrentCoordinates();
      if (!latLng) {
        this.toastr.error('Error al obtener la ubicación');
        return;
      }
      this.center = { lat: latLng.lat, lng: latLng.lng };
      setTimeout(() => this.mapElement?.panTo?.(this.center), 200);
      this.directionsService = new google.maps.DirectionsService();
      this.directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#000000',
          strokeOpacity: 0.6,
          strokeWeight: 5,
        },
      });
      this.directionsRenderer.setMap(this.mapElement.googleMap!);
      await this.initMarkers();
      this.readyResolve();
      if (this.lastSubStatus !== null) {
        this.actions(this.lastSubStatus);
      }
    } catch (err) {
      this.modalCtrl.dismiss()
      this.toastr.error('No se pudo inicializar el mapa');
    } finally {
      this.spinner.hide();
    }
  }

  private buildIcon(url: string, width: number, height: number): HTMLElement {
    const img = document.createElement('img');
    img.src = url;
    img.style.width = `${width}px`;
    img.style.height = `${height}px`;
    img.style.userSelect = 'none';
    return img;
  }

  // -------------------- MODALS --------------------
  async openModalOptions() {
    const modal = await this.modalCtrl.create({
      component: RideAceptedOptionsComponent,
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();

    const data = await modal.onDidDismiss();
    if (data.data?.cancel_ride) {
      this.openModalAlert('ABANDONED');
    }
  }
  async openModalDetails() {
    const modal = await this.modalCtrl.create({
      component: RideAceptedDetailComponent,
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1
    });
    await modal.present();
  }

  async openModalAlert(type_alert: string) {
    const modal = await this.modalCtrl.create({
      component: RideAceptedAlertsComponent,
      backdropDismiss: false,
      cssClass: 'back-onboarding',
      componentProps: { type_alert }
    });
    await modal.present();
  }

  async openModalQualifyRide() {
    const modal = await this.modalCtrl.create({
      component: RideAceptedQualifyComponent,
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
      backdropDismiss: false
    });
    await modal.present();
  }

  // -------------------- ACTIONS --------------------
  actions(status: StatusRide) {
    switch (status) {
      case 'ACCEPTED':
        this.accepted();
      break;
      case 'ARRIVED':
        this.arrived();
      break;
      case 'STARTED':
        this.started();
      break;
      case 'COMPLETED':
        this.completed();
      break;
      case 'ABANDONED':
        this.abandoned();
      break;
    }
  }

  accepted()  {
    const origen = this.getOrigin();
    if (!origen) {
      this.toastr.error('No hay coordenadas de origen');
      return;
    }
    this.startTrackingTaxista(origen, true, false);
  }
  arrived()  {
    const origen = this.getOrigin();
    if (!origen) {
      this.toastr.error('No hay coordenadas para validar');
      return;
    }
    this.ridesService.updateRide(this.ride.id!, {
      status: StatusRide.ARRIVED,
      activation_id: this.profile?.last_active_activation?.id!
    }).pipe(
      switchMap(() => this.rideInCourseService.loadAndSetRide(this.ride.id!, false)),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe({
      next:() => this.startTrackingTaxista(origen, true, false)
    });
  }
  started()  {
    const destino = this.getDestination();
    if (!destino) {
      this.toastr.error('No hay coordenadas de destino');
      return;
    }
    this.ridesService.updateRide(this.ride.id!, {
      status: StatusRide.STARTED,
      activation_id: this.profile?.last_active_activation?.id!
    }).pipe(
      switchMap(() => this.rideInCourseService.loadAndSetRide(this.ride.id!, false)),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe({
      next:() => this.startTrackingTaxista(destino, false, true)
    });
  }
  completed()  {
    this.ridesService.updateRide(this.ride.id!, {
      status: StatusRide.COMPLETED,
      activation_id: this.profile?.last_active_activation?.id!
    }).pipe(
      switchMap(() => this.rideInCourseService.loadAndSetRide(this.ride.id!, false)),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe({
      next:() => this.endRide(true)
    });
  }
  abandoned()  {
    this.ridesService.updateRide(this.ride.id!, {
      status: StatusRide.ABANDONED,
      activation_id: this.profile?.last_active_activation?.id!
    }).pipe(
      switchMap(() => this.rideInCourseService.loadAndSetRide(this.ride.id!, false)),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe({
      next:() => this.endRide(false)
    });
  }









  async endRide(qualify: boolean) {
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = null;
    }
    let topModal = await this.modalCtrl.getTop();
    while (topModal) {
      await this.modalCtrl.dismiss();
      topModal = await this.modalCtrl.getTop();
    }
    // if (qualify) this.openModalQualifyRide();
    this.directionsRenderer.set('directions', null);
  }
















  // -------------------- CORE MAP LOGIC --------------------

  private async initMarkers() {
    const { AdvancedMarkerElement } = (await google.maps.importLibrary('marker')) as google.maps.MarkerLibrary;

    // origen
    const origen = this.getOrigin();
    if (origen) {
      this.originMarker = new AdvancedMarkerElement({
        position: origen,
        title: 'Origen',
        content: this.buildIcon('assets/custom-icons/morigen.svg', 30, 30),
        map: null, // controlaremos visibilidad después
      });
    }

    // destino
    const destino = this.getDestination();
    if (destino) {
      this.destinyMarker = new AdvancedMarkerElement({
        position: destino,
        title: 'Destino',
        content: this.buildIcon('assets/custom-icons/mdestino.svg', 30, 30),
        map: null,
      });
    }

    // taxista (siempre existe porque usamos ubicación actual)
    const coords = await this.locationService.getCurrentCoordinates();
    if (!coords) {
      this.toastr.error('No se pudo obtener ubicación inicial del taxista');
      return;
    }
    this.taxistaMarker = new AdvancedMarkerElement({
      position: coords,
      title: 'Taxista',
      content: this.buildIcon('assets/custom-icons/taxi.svg', 30, 30),
      map: this.mapElement.googleMap!, // visible por defecto
    });

    // centra al taxista inicialmente
    this.center = coords;
    this.mapElement.panTo(coords);
  }

  private showRoute(config: RouteConfig) {
    if (!this.directionsService || !this.directionsRenderer) return;

    // visibilidad markers
    if (this.originMarker) {
      this.originMarker.map = config.showOrigin ? this.mapElement.googleMap! : null;
      if (config.showOrigin) this.originMarker.position = config.to; // aseguramos sync si to = origen
    }
    if (this.destinyMarker) {
      this.destinyMarker.map = config.showDestination ? this.mapElement.googleMap! : null;
      if (config.showDestination) this.destinyMarker.position = config.to; // sync por si cambió
    }
    if (this.taxistaMarker) {
      this.taxistaMarker.map = this.mapElement.googleMap!;
      this.taxistaMarker.position = config.from;
    }

    // ruta
    this.directionsService.route(
      {
        origin: config.from,
        destination: config.to,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          this.directionsRenderer.setDirections(result);
        } else {
          console.warn('Directions status:', status);
        }
      }
    );
  }

  private async startTrackingTaxista(to: google.maps.LatLngLiteral, showOrigin: boolean, showDestination: boolean) {
    // asegura que exista marker del taxista
    if (!this.taxistaMarker) {
      const { AdvancedMarkerElement } = (await google.maps.importLibrary('marker')) as google.maps.MarkerLibrary;
      const pos = await this.locationService.getCurrentCoordinates();
      if (!pos) {
        this.toastr.error('No se pudo obtener ubicación del taxista');
        return;
      }
      this.taxistaMarker = new AdvancedMarkerElement({
        position: pos,
        title: 'Taxista',
        content: this.buildIcon('assets/custom-icons/taxi.svg', 30, 30),
        map: this.mapElement.googleMap!
      });
    }

    // Dibuja primera vez con la última posición conocida
    const currentPos = this.taxistaMarker.position as google.maps.LatLngLiteral;
    this.showRoute({ from: currentPos, to, showOrigin, showDestination });

    // Reinicia watch si ya hay uno
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = null;
    }

    this.watchId = await Geolocation.watchPosition(
      { enableHighAccuracy: true, timeout: 5000 },
      (position, err) => {
        if (position) {
          const newCoords: google.maps.LatLngLiteral = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          if (this.taxistaMarker) this.taxistaMarker.position = newCoords;
          this.showRoute({ from: newCoords, to, showOrigin, showDestination });
        }
      }
    );
  }

  // -------------------- HELPERS --------------------
  private getOrigin(): google.maps.LatLngLiteral | null {
    const lat = parseFloat(this.ride?.origin_lat as any);
    const lng = parseFloat(this.ride?.origin_long as any);
    if (isFinite(lat) && isFinite(lng)) return { lat, lng };
    return null;
  }

  private getDestination(): google.maps.LatLngLiteral | null {
    const lat = parseFloat(this.ride?.destination_lat as any);
    const lng = parseFloat(this.ride?.destination_long as any);
    if (isFinite(lat) && isFinite(lng)) return { lat, lng };
    return null;
  }
}

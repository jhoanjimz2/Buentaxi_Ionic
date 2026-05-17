import { AfterViewInit, Component, ViewChild, OnDestroy, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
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
import { ActiveService }                                          from 'src/app/services/active.service';
import { StateDriver }                                            from 'src/app/interfaces/state-driver';

interface RouteConfig {
  from: google.maps.LatLngLiteral;
  to: google.maps.LatLngLiteral;
  showOrigin: boolean;
  showDestination: boolean;
}

@Component({
  selector: 'app-ride-acepted',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  private activeService = inject(ActiveService);
  private cd = inject(ChangeDetectorRef);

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
    this.autoSubscribe(this.profileService.profile, v => {
      this.profile = v;
      this.cd.markForCheck();
    });
    this.autoSubscribe(this.rideInCourseService.ride, v => {
      this.ride = v;
      this.cd.markForCheck();
      const subStatus = v.status!;
      if (subStatus && subStatus !== this.lastSubStatus) {
        this.lastSubStatus = subStatus;
        this.readyPromise.then(() => this.actions(subStatus, true)); // true = isAutomatic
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
      this.cd.markForCheck();
      setTimeout(() => {
        this.mapElement?.panTo?.(this.center);
        this.cd.markForCheck();
      }, 200);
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
        this.actions(this.lastSubStatus, true); // true = isAutomatic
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

  // -------------------- HELPERS --------------------
  private isSimpleRide(): boolean {
    // Una carrera es sencilla si NO tiene destino
    return !this.getDestination();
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

    const { data } = await modal.onDidDismiss();

    // Si el usuario confirmó, ejecutar la acción correspondiente con isAutomatic = false
    if (data?.confirmed) {
      switch (data.action) {
        case StatusRide.ARRIVED:
          this.arrived(false); // false = llamada manual desde botón
          break;
        case StatusRide.STARTED:
          this.started(false);
          break;
        case StatusRide.COMPLETED:
          this.completed(false);
          break;
        case StatusRide.ABANDONED:
          this.abandoned(false);
          break;
      }
    }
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
  actions(status: StatusRide, isAutomatic: boolean = false) {
    switch (status) {
      case 'ACCEPTED':
        this.accepted(isAutomatic);
      break;
      case 'ARRIVED':
        this.arrived(isAutomatic);
      break;
      case 'STARTED':
        this.started(isAutomatic);
      break;
      case 'COMPLETED':
        this.completed(isAutomatic);
      break;
      case 'ABANDONED':
        this.abandoned(isAutomatic);
      break;
    }
  }

  accepted(isAutomatic: boolean = false)  {
    const origen = this.getOrigin();
    if (!origen) {
      this.toastr.error('No hay coordenadas de origen');
      return;
    }

    // Siempre cambiar a GOINGTOORIGIN (ACCEPTED no hace updateRide)
    this.activeService.setActiveDriver(StateDriver.GOINGTOORIGIN);
    this.startTrackingTaxista(origen, true, false);
  }

  arrived(isAutomatic: boolean = false)  {
    const origen = this.getOrigin();
    if (!origen) {
      this.toastr.error('No hay coordenadas para validar');
      return;
    }

    // Si es automático (restauración) Y ya estamos en ARRIVED, solo hacer tracking
    if (isAutomatic && this.ride.status === StatusRide.ARRIVED) {
      this.activeService.setActiveDriver(StateDriver.ARRIVEONSITE);
      this.startTrackingTaxista(origen, true, false);
      return;
    }

    // Si es manual o no estamos en ARRIVED, hacer updateRide
    this.ridesService.updateRide(this.ride.id!, {
      status: StatusRide.ARRIVED,
      activation_id: this.profile?.last_active_activation?.id!
    }).pipe(
      switchMap(() => this.rideInCourseService.loadAndSetRide(this.ride.id!, false)),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe({
      next:() => {
        this.activeService.setActiveDriver(StateDriver.ARRIVEONSITE);
        this.startTrackingTaxista(origen, true, false);
      }
    });
  }

  started(isAutomatic: boolean = false)  {
    // Si es automático (restauración) Y ya estamos en STARTED, solo hacer tracking
    if (isAutomatic && this.ride.status === StatusRide.STARTED) {
      if (this.isSimpleRide()) {
        // Carrera sencilla: solo tracking del taxista, sin ruta
        this.activeService.setActiveDriver(StateDriver.ARRIVEONSITE);
        this.startTrackingTaxistaOnly();
      } else {
        // Carrera normal: cambiar a GOINGTODESTINY
        this.activeService.setActiveDriver(StateDriver.GOINGTODESTINY);
        const destino = this.getDestination();
        if (!destino) {
          this.toastr.error('No hay coordenadas de destino');
          return;
        }
        this.startTrackingTaxista(destino, false, true);
      }
      return;
    }

    // Si es manual o no estamos en STARTED, hacer updateRide
    this.ridesService.updateRide(this.ride.id!, {
      status: StatusRide.STARTED,
      activation_id: this.profile?.last_active_activation?.id!
    }).pipe(
      switchMap(() => this.rideInCourseService.loadAndSetRide(this.ride.id!, false)),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe({
      next:() => {
        if (this.isSimpleRide()) {
          // Carrera sencilla: solo tracking del taxista, sin ruta
          this.activeService.setActiveDriver(StateDriver.ARRIVEONSITE);
          this.startTrackingTaxistaOnly();
          // TODO: Descomentar cuando implementes el endpoint de coordenadas
          // this.startSendingCoordinatesToEndpoint();
        } else {
          // Carrera normal: cambiar a GOINGTODESTINY
          this.activeService.setActiveDriver(StateDriver.GOINGTODESTINY);
          const destino = this.getDestination();
          if (!destino) {
            this.toastr.error('No hay coordenadas de destino');
            return;
          }
          this.startTrackingTaxista(destino, false, true);
        }
      }
    });
  }

  completed(isAutomatic: boolean = false)  {
    // Si es automático (restauración) Y ya estamos en COMPLETED, solo terminar
    if (isAutomatic && this.ride.status === StatusRide.COMPLETED) {
      this.endRide(true);
      return;
    }

    // Si es manual o no estamos en COMPLETED, hacer updateRide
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

  abandoned(isAutomatic: boolean = false)  {
    // Si es automático (restauración) Y ya estamos en ABANDONED, solo terminar
    if (isAutomatic && this.ride.status === StatusRide.ABANDONED) {
      this.endRide(false);
      return;
    }

    // Si es manual o no estamos en ABANDONED, hacer updateRide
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

    // Cambiar estado a ACTIVE (sin carrera en curso) y desconectar del socket de rides
    this.activeService.setActiveDriver(StateDriver.ACTIVE);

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
        map: null,
      });
    }

    // destino (solo si existe)
    const destino = this.getDestination();
    if (destino) {
      this.destinyMarker = new AdvancedMarkerElement({
        position: destino,
        title: 'Destino',
        content: this.buildIcon('assets/custom-icons/mdestino.svg', 30, 30),
        map: null,
      });
    }

    // taxista
    const coords = await this.locationService.getCurrentCoordinates();
    if (!coords) {
      this.toastr.error('No se pudo obtener ubicación inicial del taxista');
      return;
    }
    this.taxistaMarker = new AdvancedMarkerElement({
      position: coords,
      title: 'Taxista',
      content: this.buildIcon('assets/custom-icons/taxi.svg', 30, 30),
      map: this.mapElement.googleMap!,
    });

    this.center = coords;
    this.mapElement.panTo(coords);
  }

  private showRoute(config: RouteConfig) {
    if (!this.directionsService || !this.directionsRenderer) return;

    // visibilidad markers
    if (this.originMarker) {
      this.originMarker.map = config.showOrigin ? this.mapElement.googleMap! : null;
      if (config.showOrigin) this.originMarker.position = config.to;
    }
    if (this.destinyMarker) {
      this.destinyMarker.map = config.showDestination ? this.mapElement.googleMap! : null;
      if (config.showDestination) this.destinyMarker.position = config.to;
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

    const currentPos = this.taxistaMarker.position as google.maps.LatLngLiteral;
    this.showRoute({ from: currentPos, to, showOrigin, showDestination });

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

  // Tracking solo del taxista (para carreras sencillas en STARTED)
  private async startTrackingTaxistaOnly() {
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

    // Ocultar markers de origen y destino
    if (this.originMarker) this.originMarker.map = null;
    if (this.destinyMarker) this.destinyMarker.map = null;

    // Limpiar ruta
    this.directionsRenderer.set('directions', null);

    // Limpiar watch anterior
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = null;
    }

    // Solo actualizar posición del taxista
    this.watchId = await Geolocation.watchPosition(
      { enableHighAccuracy: true, timeout: 5000 },
      (position, err) => {
        if (position) {
          const newCoords: google.maps.LatLngLiteral = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          if (this.taxistaMarker) {
            this.taxistaMarker.position = newCoords;
            // Centrar mapa en taxista
            this.mapElement.panTo(newCoords);

            // TODO: Descomentar cuando implementes el endpoint
            // Para carreras sencillas en STARTED, enviar coordenadas al backend
            // if (this.isSimpleRide() && this.ride.status === StatusRide.STARTED) {
            //   this.sendCoordinatesToBackend(newCoords);
            // }
          }
        }
      }
    );
  }

  // -------------------- COORDINATE TRACKING --------------------

  /**
   * Inicia el envío periódico de coordenadas al endpoint para carreras sencillas
   * Esta función debe llamarse cuando se inicia un viaje simple (STARTED)
   * NOTA: Ya está integrado en startTrackingTaxistaOnly(), pero puedes usar este método
   * si prefieres controlar el envío desde aquí con intervalos independientes
   */
  private startSendingCoordinatesToEndpoint() {
    // OPCIÓN 1: Ya está implementado en startTrackingTaxistaOnly() - envía en cada watchPosition
    // Solo descomenta las líneas en ese método

    // OPCIÓN 2: Enviar en intervalos fijos independientes (ej: cada 5 segundos)
    // Descomentar si prefieres esta opción:
    /*
    const intervalId = setInterval(() => {
      if (this.taxistaMarker && this.isSimpleRide() && this.ride.status === StatusRide.STARTED) {
        const currentPos = this.taxistaMarker.position as google.maps.LatLngLiteral;
        this.sendCoordinatesToBackend(currentPos);
      }
    }, 5000);
    // TODO: Guardar intervalId en una variable de instancia para limpiarlo en endRide()
    */

    console.log('Envío de coordenadas activado para carrera sencilla');
  }

  /**
   * Envía las coordenadas actuales del taxista al backend
   * @param coords Coordenadas actuales del taxista
   */
  private sendCoordinatesToBackend(coords: google.maps.LatLngLiteral) {
    // TODO: Implementar llamada HTTP al endpoint
    // Ejemplo de implementación:
    /*
    this.ridesService.updateDriverLocation(this.ride.id!, {
      latitude: coords.lat,
      longitude: coords.lng,
      timestamp: new Date().toISOString()
    }).subscribe({
      next: () => {
        console.log('Coordenadas enviadas correctamente:', coords);
      },
      error: (err) => {
        console.error('Error enviando coordenadas:', err);
        // Opcional: reintentar o notificar al usuario
      }
    });
    */

    console.log('TODO: Enviar coordenadas al backend:', coords);
  }

  // -------------------- GETTERS --------------------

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

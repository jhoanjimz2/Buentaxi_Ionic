import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild, OnDestroy, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }                       from '@angular/forms';
import { ModalController }                                                                            from '@ionic/angular';
import { QuoteService }                                                                               from 'src/app/services/quote.service';
import { PoligonosService }                                                                           from 'src/app/services/poligonos.service';
import { NgxSpinnerService }                                                                          from 'ngx-spinner';
import { ToastrService }                                                                              from 'ngx-toastr';
import { RouteService }                                                                               from 'src/app/services/route.service';
import { PlacesService }                                                                              from 'src/app/services/places.service';
import { SeatDataProfileComponent }                                                                   from 'src/app/modals/seat-data-profile/seat-data-profile.component';
import { LocationService }                                                                            from 'src/app/services/location.service';
import { ResponseCotizacion }                                                                         from 'src/app/interfaces/quote';
import { environment }                                                                                from 'src/environments/environment';
import { Observable, Subscription }                                                                   from 'rxjs';
import { ViewOfficialRatesComponent }                                                                 from 'src/app/modals/view-official-rates/view-official-rates.component';
import { ChangeDetectorRef }                                                                          from '@angular/core';
import { trigger, state, style, transition, animate }                                                 from '@angular/animations';
import { CommonModule }                                                                               from '@angular/common';
import { CardBodyComponent, CardComponent }                                                           from '../card/card.component';
import { IonIcon }                                                                                    from '@ionic/angular/standalone';
import { FormattNumberPipe }                                                                          from 'src/app/pipes/formatt-number.pipe';

@Component({
  selector: 'app-form-quote',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './form-quote.component.html',
  styleUrls: ['./form-quote.component.scss'],
  animations: [
    trigger('collapseAnimation', [
      state('expanded', style({ height: '*', opacity: 1, overflow: 'hidden' })),
      state('collapsed', style({ height: '0px', opacity: 0, overflow: 'hidden' })),
      transition('expanded <=> collapsed', animate('300ms ease'))
    ])
  ],
  imports: [
    ReactiveFormsModule,
    CommonModule,
    CardComponent,
    CardBodyComponent,
    IonIcon,
    FormattNumberPipe
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FormQuoteComponent implements AfterViewInit, OnDestroy {
  @ViewChild('inputOrigenAddress', { static: false }) inputOrigenAddress!: ElementRef<HTMLInputElement>;
  @ViewChild('inputDestinoAddress', { static: false }) inputDestinoAddress!: ElementRef<HTMLInputElement>;

  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private quoteService = inject(QuoteService);
  private spinner = inject(NgxSpinnerService);
  private toastr = inject(ToastrService);
  private poligonosService = inject(PoligonosService);
  private routeService = inject(RouteService);
  private placesService = inject(PlacesService);
  private locationService = inject(LocationService);
  private cd = inject(ChangeDetectorRef);

  form: FormGroup = this.formBuilder.group({
    origen: new FormControl('', Validators.required),
    destino: new FormControl('', Validators.required),
    festivo: new FormControl(false),
    llamada: new FormControl(false),
  });

  optionsPosition: PositionOptions = {
    maximumAge: 3000,
    timeout: 10000,
    enableHighAccuracy: true,
  };

  geocoder = new google.maps.Geocoder();
  completeOrigen!: google.maps.places.Autocomplete;
  completeDestino!: google.maps.places.Autocomplete;

  origenPlace: google.maps.places.PlaceResult | null = null;
  destinoPlace: google.maps.places.PlaceResult | null = null;

  santaMartaBounds = new google.maps.LatLngBounds(
    new google.maps.LatLng(11.075323, -74.236415),
    new google.maps.LatLng(11.319601, -73.568291)
  );

  public readonly tarifaMinima: number = environment.tarifa_minima;
  quote: ResponseCotizacion | null = null;
  subscriptions: Subscription[] = [];
  isCollapsed = false;

  constructor() {
    this.autoSubscribe(this.quoteService.response, v => {
      this.quote = v;
      this.cd.markForCheck();

      if (!v) {
        setTimeout(() => this.setupAutocomplete(), 100);
      }
    });
    this.autoSubscribe(this.quoteService.isCollapsed, v => {
      this.isCollapsed = v;
      this.cd.markForCheck();
    });
  }

  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.cleanupAutocomplete();
  }

  ngAfterViewInit() {
    const data = localStorage.getItem('appBuentaxi_onBoardingDataProfileUser');
    if (!data) this.openModalSeatDataProfile();

    setTimeout(() => {
      this.setupAutocomplete();
    }, 100);
  }

  toggleCollapse() {
    this.quoteService.isCollapsed = !this.isCollapsed;
  }

  async openModalSeatDataProfile() {
    const modal = await this.modalCtrl.create({
      component: SeatDataProfileComponent,
      backdropDismiss: false,
      cssClass: 'back-onboarding',
    });
    await modal.present();
  }

  private cleanupAutocomplete() {
    if (this.completeOrigen) {
      google.maps.event.clearInstanceListeners(this.completeOrigen);
      this.completeOrigen = null as any;
    }
    if (this.completeDestino) {
      google.maps.event.clearInstanceListeners(this.completeDestino);
      this.completeDestino = null as any;
    }
  }

  setupAutocomplete() {
    if (this.completeOrigen && this.completeDestino) {
      return;
    }
    this.cleanupAutocomplete();

    if (!this.inputOrigenAddress?.nativeElement || !this.inputDestinoAddress?.nativeElement) {
      return;
    }

    const origenElement = this.inputOrigenAddress.nativeElement;
    const destinoElement = this.inputDestinoAddress.nativeElement;

    if (!origenElement.isConnected || !destinoElement.isConnected) {
      setTimeout(() => this.setupAutocomplete(), 50);
      return;
    }

    try {

      this.completeOrigen = new google.maps.places.Autocomplete(origenElement, {
        fields: ['name', 'geometry', 'place_id', 'formatted_address'],
        bounds: this.santaMartaBounds,
        strictBounds: true,
        componentRestrictions: { country: 'co' }
      });

      this.completeDestino = new google.maps.places.Autocomplete(destinoElement, {
        fields: ['name', 'geometry', 'place_id', 'formatted_address'],
        bounds: this.santaMartaBounds,
        strictBounds: true,
        componentRestrictions: { country: 'co' }
      });

      this.completeOrigen.addListener('place_changed', () => {
        const place = this.completeOrigen.getPlace();
        if (place && place.geometry && place.geometry.location) {
          this.origenPlace = place;
          this.form.controls['origen'].setValue(place.name || place.formatted_address);
        }
      });

      this.completeDestino.addListener('place_changed', () => {
        const place = this.completeDestino.getPlace();
        if (place && place.geometry && place.geometry.location) {
          this.destinoPlace = place;
          this.form.controls['destino'].setValue(place.name || place.formatted_address);
        }
      });


    } catch (error) {
    }
  }

  async setCurrentLocation(target: 'origen' | 'destino') {
    this.spinner.show()
    try {
      const latLng = await this.locationService.getCurrentCoordinates();
      if (!latLng) {
        this.spinner.hide()
        this.toastr.error('Error al obtener la ubicación');
        return;
      }

      const place = await this.placesService.getPlaceFromLatLng(latLng);
      if (place) {
        this.form.controls[target].setValue(place.formatted_address);
        if (target === 'origen') {
          this.origenPlace = place;
        } else {
          this.destinoPlace = place;
        }
      } else {
        this.toastr.error('No se pudo obtener la dirección desde la ubicación actual.', 'Error');
      }
      this.spinner.hide()
    } catch (error) {
      this.spinner.hide()
      this.toastr.error('Error al obtener la ubicación actual');
    }
  }

  async validRoute() {
    if (!this.origenPlace || !this.destinoPlace) {
      this.toastr.error('Selecciona ubicaciones válidas de origen y destino');
      return;
    }

    this.spinner.show();

    try {
      const origenLocation = this.origenPlace.geometry?.location;
      const destinoLocation = this.destinoPlace.geometry?.location;

      if (!origenLocation || !destinoLocation) {
        this.spinner.hide();
        this.toastr.error('Error en las ubicaciones seleccionadas');
        return;
      }

      const validO = this.poligonosService.verificarPunto(origenLocation.lat(), origenLocation.lng());
      const validD = this.poligonosService.verificarPunto(destinoLocation.lat(), destinoLocation.lng());

      const route = await this.routeService.calculateRoute(origenLocation, destinoLocation);

      if (!route.distanciaRecorrida || !route.tiempo || !validO.valid || !validD.valid) {
        this.spinner.hide();
        this.toastr.error('Ingresa direcciones correctas dentro de Santa Marta');
        return;
      }

      this.quoteService.request = {
        origen: validO.uuid,
        destino: validD.uuid,
        distanciaRecorrida: route.distanciaRecorrida,
        tiempo: route.tiempo,
        festivoDomingo: this.form.controls['festivo'].value,
        llamadaApp: this.form.controls['llamada'].value,
      };

      this.spinner.hide();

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

          this.clearFormAndInputs();
        },
        error: (error) => {
          this.toastr.error('Error al obtener la cotización');
        }
      });

    } catch (error) {
      this.spinner.hide();
      this.toastr.error('Error al procesar la ruta');
    }
  }

  async openModalOfficialRates() {
    const modal = await this.modalCtrl.create({
      component: ViewOfficialRatesComponent,
      cssClass: ['radius-modals', 'modal-95vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  private clearFormAndInputs() {
    this.form.reset();

    this.origenPlace = null;
    this.destinoPlace = null;

    this.completeOrigen = null!
    this.completeDestino = null!

    setTimeout(() => {
      if (this.inputOrigenAddress?.nativeElement) {
        this.inputOrigenAddress.nativeElement.value = '';
      }
      if (this.inputDestinoAddress?.nativeElement) {
        this.inputDestinoAddress.nativeElement.value = '';
      }
    }, 0);
  }

  reset() {
    this.quoteService.response = null;
    this.clearFormAndInputs();
    this.cd.detectChanges();
    setTimeout(() => {
      this.quote = null;
      this.cd.detectChanges();
      setTimeout(() => {
        this.setupAutocomplete();
      }, 100);
    }, 50);
  }
}

import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild }                from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }            from '@angular/forms';
import { ModalController }                                                                 from '@ionic/angular';
import { ToastrService }                                                                   from 'ngx-toastr';
import { Observable, Subscription }                                                        from 'rxjs';
import { HeaderTabsComponent }                                                             from 'src/app/components/header-tabs/header-tabs.component';
import { Banner }                                                                          from 'src/app/interfaces/banners/banners';
import { MyDevice }                                                                        from 'src/app/interfaces/my-device';
import { DriversFoundComponent }                                                           from 'src/app/modals/drivers-found/drivers-found.component';
import { BannersService }                                                                  from 'src/app/services/banners.service';
import { QualifyService }                                                                  from 'src/app/services/qualify.service';
import { IonContent }                                                                      from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent }                                                from 'src/app/components/card/card.component';
import { CommonModule }                                                                    from '@angular/common';
import { PlacaColombianaDirective }                                                        from 'src/app/directives/placa-colombiana.directive';

@Component({
  selector: 'app-qualify',
  templateUrl: './qualify.page.html',
  styleUrls: ['./qualify.page.scss'],
  imports: [
    HeaderTabsComponent,
    PlacaColombianaDirective,
    IonContent,
    CardComponent,
    CardBodyComponent,
    ReactiveFormsModule,
    CommonModule
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ]
})
export class QualifyPage {
  @ViewChild('swiperContainer', { static: false }) swiperContainer!: ElementRef;

  private bannersService = inject(BannersService);
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private qualifyService = inject(QualifyService);
  private toastr = inject(ToastrService);

  form: FormGroup = this.formBuilder.group({
    plate: new FormControl('', [Validators.required, Validators.pattern(/^[A-Z]{3}[0-9]{3}$/)]),
  });

  subscriptions: Subscription[] = [];
  myDevice: MyDevice = {} as MyDevice;
  banners: Banner[] = [];

  constructor() {
    this.autoSubscribe(this.qualifyService.getMyDevice(), v => this.myDevice = v);
    this.autoSubscribe(this.bannersService.banners, v => {
      this.banners = v;
      if (v.length) {
        setTimeout(() => this.updateSwipper(), 0);
      }
    });
    this.loadBanners()
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  ngAfterViewInit() {
    if (this.banners.length) {
      this.updateSwipper();
    }
  }

  async openModalDriversFound() {
    const modal = await this.modalCtrl.create({
      component: DriversFoundComponent,
      cssClass: ['radius-modals', 'modal-95vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  searchDriversByPlate() {
    this.qualifyService.updateMyDevice({
      placa: this.form.controls['plate'].value
    })
    this.qualifyService.getDriversByPlate(this.myDevice).subscribe({
      next:(response: any) => {
        if (response.length) { this.openModalDriversFound(); }
        else this.toastr.error(response.error, 'Error');
      }
    })
  }

  loadBanners() {
    this.bannersService.getBanners()
  }

  updateSwipper() {
    const swiperEl = this.swiperContainer.nativeElement;
    Object.assign(swiperEl, {
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      loop: true,
      speed: 1500,
    });
    swiperEl.initialize();
  }

}

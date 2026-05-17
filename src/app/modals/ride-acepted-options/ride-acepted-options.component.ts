import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ModalController }                                                  from '@ionic/angular';
import { CardBodyComponent, CardComponent, ItemCardMenuComponent }          from 'src/app/components/card/card.component';

@Component({
  selector: 'app-ride-acepted-options',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ride-acepted-options.component.html',
  styleUrls: ['./ride-acepted-options.component.scss'],
  imports: [
    CardComponent,
    CardBodyComponent,
    ItemCardMenuComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class RideAceptedOptionsComponent {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;

  private modalCtrl = inject(ModalController);

  swiperInstance: any;

  ngAfterViewInit(): void {
    customElements.whenDefined('swiper-container').then(() => {
      this.swiperInstance = this.swiperContainer.nativeElement.swiper;
    });
  }

  more() {
    this.swiperInstance.slideTo(1, 300)
  }

  closeModal() {
    this.modalCtrl.dismiss({
      cancel_ride: true,
      type: ''
    });
  }

}

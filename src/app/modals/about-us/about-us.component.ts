import { Component, inject }                      from '@angular/core';
import { HeaderModalsComponent }                  from 'src/app/components/header-modals/header-modals.component';
import { AboutUsItem }                            from 'src/app/interfaces/about-us';
import { AboutUsService }                         from 'src/app/services/about-us.service';
import { IonContent, IonIcon, IonLabel, IonItem } from '@ionic/angular/standalone';
import { CommonModule }                           from '@angular/common';

@Component({
  selector: 'app-about-us',
  templateUrl: './about-us.component.html',
  styleUrls: ['./about-us.component.scss'],
  imports: [
    HeaderModalsComponent,
    IonContent,
    IonItem,
    IonIcon,
    IonLabel,
    CommonModule
  ]
})
export class AboutUsComponent {

  private aboutUsService = inject(AboutUsService)

  aboutUs: AboutUsItem[] = []

  constructor() {
    this.aboutUsService.getDataAboutUs().subscribe({
      next: (response) => {
        const data = localStorage.getItem('appBuentaxi_useMode');
        if ( data === 'pasajero' ) this.aboutUs = response.pasajero;
        if ( data === 'conductor' ) this.aboutUs = response.conductor;
      },
    });
  }

}

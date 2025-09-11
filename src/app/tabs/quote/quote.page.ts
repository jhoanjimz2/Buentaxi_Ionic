import { Component }           from '@angular/core';
import { CommonModule }        from '@angular/common';
import { IonContent }          from '@ionic/angular/standalone';
import { HeaderTabsComponent } from 'src/app/components/header-tabs/header-tabs.component';
import { FormQuoteComponent }  from 'src/app/components/form-quote/form-quote.component';
import { MapQuoteComponent }   from 'src/app/components/map-quote/map-quote.component';

@Component({
  selector: 'app-quote',
  templateUrl: './quote.page.html',
  styleUrls: ['./quote.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    CommonModule,
    HeaderTabsComponent,
    FormQuoteComponent,
    MapQuoteComponent
  ],
  schemas: [

  ]
})
export class QuotePage{}

import { CommonModule }                     from '@angular/common';
import { Component, ChangeDetectionStrategy }                        from '@angular/core';
import { IonContent, IonIcon }              from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent } from 'src/app/components/card/card.component';
import { FormattNumberPipe }                from 'src/app/pipes/formatt-number.pipe';

@Component({
  selector: 'app-view-official-rates',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './view-official-rates.component.html',
  styleUrls: ['./view-official-rates.component.scss'],
  imports: [
    IonContent,
    CardComponent,
    CardBodyComponent,
    IonIcon,
    CommonModule,
    FormattNumberPipe
  ]
})
export class ViewOfficialRatesComponent {

  tarifasTaxi = [
    { iconName: 'buentaxi-carrera-minima', nombre: "Carrera mínima", valor: 8600 },
    { iconName: 'buentaxi-caida-mts', nombre: "Valor (120 mts) recorridos", valor: 121 },
    { iconName: 'buentaxi-caida-seg', nombre: "Valor (40 seg) en espera", valor: 121 },
    { iconName: 'buentaxi-nocturno', nombre: "Recargo nocturno (8 pm a 5 am)", valor: 1341 },
    { iconName: 'buentaxi-dominical', nombre: "Recargo dominical o festivo", valor: 1341 },
    { iconName: 'buentaxi-terminal', nombre: "Recargo salida de la terminal de transporte", valor: 1341 },
    { iconName: 'buentaxi-aeropuerto', nombre: "Recargo salida del aeropuerto", valor: 5590 },
    { iconName: 'buentaxi-moteles', nombre: "Recargo salida y entrada de moteles", valor: 5590 },
    { iconName: 'buentaxi-llamada', nombre: "Recargo servicio por llamadas y app", valor: 335 },
    { iconName: 'buentaxi-hora-contratada', nombre: "Valor de hora contratada", valor: 40136 }
  ];

  constructor() { }

}

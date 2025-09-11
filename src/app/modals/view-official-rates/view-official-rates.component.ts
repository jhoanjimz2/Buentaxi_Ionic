import { CommonModule }                     from '@angular/common';
import { Component }                        from '@angular/core';
import { IonContent, IonIcon }              from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent } from 'src/app/components/card/card.component';
import { FormattNumberPipe }                from 'src/app/pipes/formatt-number.pipe';

@Component({
  selector: 'app-view-official-rates',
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
    { iconName: 'buentaxi-carrera-minima', nombre: "Carrera mínima", valor: 8000 },
    { iconName: 'buentaxi-caida-mts', nombre: "Valor (120 mts) recorridos", valor: 113 },
    { iconName: 'buentaxi-caida-seg', nombre: "Valor (40 seg) en espera", valor: 113 },
    { iconName: 'buentaxi-nocturno', nombre: "Recargo nocturno (8 pm a 5 am)", valor: 1250 },
    { iconName: 'buentaxi-dominical', nombre: "Recargo dominical o festivo", valor: 1250 },
    { iconName: 'buentaxi-terminal', nombre: "Recargo salida de la terminal de transporte", valor: 1250 },
    { iconName: 'buentaxi-aeropuerto', nombre: "Recargo salida del aeropuerto", valor: 5200 },
    { iconName: 'buentaxi-moteles', nombre: "Recargo salida y entrada de moteles", valor: 5200 },
    { iconName: 'buentaxi-llamada', nombre: "Recargo servicio por llamadas y app", valor: 300 },
    { iconName: 'buentaxi-hora-contratada', nombre: "Valor de hora contratada", valor: 37350 }
  ];

  constructor() { }

}

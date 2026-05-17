import { CommonModule } from '@angular/common';
import { Component }           from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-coming-soon-tab',
  templateUrl: './coming-soon-tab.component.html',
  styleUrls: ['./coming-soon-tab.component.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonIcon,
    CommonModule
  ]
})
export class ComingSoonTabComponent {
  constructor() {}
}

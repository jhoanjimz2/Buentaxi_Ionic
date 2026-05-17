import { CommonModule }                           from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { IonIcon }                                from '@ionic/angular/standalone';

@Component({
  selector: 'app-coming-soon-fullscreen',
  templateUrl: './coming-soon-fullscreen.component.html',
  styleUrls: ['./coming-soon-fullscreen.component.scss'],
  standalone: true,
  imports: [
    IonIcon,
    CommonModule
  ]
})
export class ComingSoonFullscreenComponent {
  @Output() back: EventEmitter<any> = new EventEmitter<any>();

  goBack() {
    this.back.emit();
  }
}

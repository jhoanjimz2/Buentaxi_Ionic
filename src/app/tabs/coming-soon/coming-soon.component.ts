import { CommonModule }                           from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IonIcon }                                from '@ionic/angular/standalone';

@Component({
  selector: 'app-coming-soon',
  templateUrl: './coming-soon.component.html',
  styleUrls: ['./coming-soon.component.scss'],
  imports: [
    IonIcon,
    CommonModule
  ]
})
export class ComingSoonComponent {
  @Output() back: EventEmitter<any> = new EventEmitter<any>();
  @Input() type: boolean = false;

  goBack() {
    this.back.emit()
  }

}

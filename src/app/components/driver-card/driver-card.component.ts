import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProfileDriver }                          from 'src/app/interfaces/qualify';
import { TypeActionDriver }                       from 'src/app/interfaces/type-action';
import { environment }                            from 'src/environments/environment';
import { CardBodyComponent, CardComponent }       from '../card/card.component';
import { CommonModule }                           from '@angular/common';
import { IonIcon }                                from '@ionic/angular/standalone';

@Component({
  selector: 'app-driver-card',
  templateUrl: './driver-card.component.html',
  styleUrls: ['./driver-card.component.scss'],
  imports: [
    CardComponent,
    CardBodyComponent,
    CommonModule,
    IonIcon
  ]
})
export class DriverCardComponent {
  @Output() action: EventEmitter<TypeActionDriver> = new EventEmitter<TypeActionDriver>();
  @Input() driver: ProfileDriver = {} as ProfileDriver;
  @Input() buttons: boolean = true;
  img: string = environment.apiImg;
  TypeActionDriver = TypeActionDriver;
  isLoading = true;
  hasError = false;

  reaction(type: TypeActionDriver) {
    this.action.emit(type)
  }
  onImageLoad() {
    this.isLoading = false;
  }
  onImageError(event: Event) {
    this.hasError = true;
    this.isLoading = false;
  }


}

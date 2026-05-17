import { Component, EventEmitter, inject, Input, Output, ChangeDetectionStrategy }                       from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController }                                                      from '@ionic/angular';
import { MyDevice }                                                             from 'src/app/interfaces/my-device';
import { CommentQualify, ProfileDriver }                                        from 'src/app/interfaces/qualify';
import { QualifyService }                                                       from 'src/app/services/qualify.service';
import { CardBodyComponent, CardComponent }                                     from '../card/card.component';
import { CommonModule }                                                         from '@angular/common';
import { IonIcon, IonSelect, IonSelectOption, IonTextarea }                     from '@ionic/angular/standalone';

@Component({
  selector: 'app-form-not-recommend',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './form-not-recommend.component.html',
  styleUrls: ['./form-not-recommend.component.scss'],
  imports: [
    ReactiveFormsModule,
    CardComponent,
    CardBodyComponent,
    CommonModule,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonTextarea
  ]
})
export class FormNotRecommendComponent {
  @Output() back: EventEmitter<any> = new EventEmitter<any>();
  @Input() commentsDriver: CommentQualify[] = [];
  @Input() driverSelect: ProfileDriver = {} as ProfileDriver;
  @Input() myDevice: MyDevice = {} as MyDevice;

  private formBuilder = inject(FormBuilder);
  private qualifyService = inject(QualifyService);
  private modalCtrl = inject(ModalController);

  form: FormGroup = this.formBuilder.group({
    comment: new FormControl('', [Validators.required]),
    driver: new FormControl('', [Validators.required]),
  });

  notRecommend() {
    this.qualifyService.updateNotRecommend({
      idDispositivo: this.myDevice.uuid,
      idVinculacion: this.driverSelect.idVinculacion,
      idComentario: this.form.controls['driver'].value,
      comentario: this.form.controls['comment'].value
    })
    this.qualifyService.createNoRecommend().subscribe({
      next: () => this.modalCtrl.dismiss()
    });
  }

}

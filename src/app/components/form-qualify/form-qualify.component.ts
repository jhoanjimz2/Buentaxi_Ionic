import { CommonModule }                                                             from '@angular/common';
import { AfterViewInit, Component, EventEmitter, inject, Input, OnDestroy, Output, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }     from '@angular/forms';
import { ModalController }                                                          from '@ionic/angular';
import { Observable, Subscription }                                                 from 'rxjs';
import { MyDevice }                                                                 from 'src/app/interfaces/my-device';
import { CommentQualify, ProfileDriver, Qualification }                             from 'src/app/interfaces/qualify';
import { TypeActionDriver }                                                         from 'src/app/interfaces/type-action';
import { QualifyService }                                                           from 'src/app/services/qualify.service';
import { CardBodyComponent, CardComponent }                                         from '../card/card.component';
import { IonSelect, IonSelectOption, IonIcon }                                      from '@ionic/angular/standalone';

@Component({
  selector: 'app-form-qualify',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './form-qualify.component.html',
  styleUrls: ['./form-qualify.component.scss'],
  imports: [
    ReactiveFormsModule,
    CommonModule,
    CardComponent,
    CardBodyComponent,
    IonSelect,
    IonSelectOption,
    IonIcon
  ]
})
export class FormQualifyComponent implements OnDestroy, AfterViewInit {
  @Output() back: EventEmitter<any> = new EventEmitter<any>();
  @Output() notRecommend: EventEmitter<any> = new EventEmitter<any>();
  @Input() commentsVehicle: CommentQualify[] = [];
  @Input() commentsDriver: CommentQualify[] = [];
  @Input() driverSelect: ProfileDriver = {} as ProfileDriver;
  @Input() myDevice: MyDevice = {} as MyDevice;

  private qualifyService = inject(QualifyService);
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private cdr = inject(ChangeDetectorRef);

  recommend: boolean = false;
  subscriptions: Subscription[] = [];

  typeQualify: TypeActionDriver = {} as TypeActionDriver;
  qualification: Qualification = {} as Qualification;

  form: FormGroup = this.formBuilder.group({
    email: new FormControl('', [Validators.required]),
    names: new FormControl('', [Validators.required]),
    phone: new FormControl('', [Validators.required]),
    vehicle: new FormControl('', [Validators.required]),
    driver: new FormControl('', [Validators.required]),
  });


  constructor() {
    this.autoSubscribe(this.qualifyService.getTypeQualify(), v => this.typeQualify = v);
    this.autoSubscribe(this.qualifyService.getQualification(), v => this.qualification = v);
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe((v) => {
      setter(v);
      this.cdr.markForCheck();
    });
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  ngAfterViewInit() {
    const data = localStorage.getItem('appBuentaxi_dataFormQualify')
    if (data) {
      const _data = JSON.parse(data);
      this.form.controls['email'].setValue(_data.email)
      this.form.controls['names'].setValue(_data.names)
      this.form.controls['phone'].setValue(_data.phone)
      this.cdr.markForCheck();
    }
  }

  _back() {
    this.back.emit();
    this.form.controls['vehicle'].reset();
    this.form.controls['driver'].reset();
    this.recommend = false;
    this.cdr.markForCheck();
  }

  toggleRecommend() {
    this.recommend = !this.recommend;
  }

  emitNotRecommend() {
    this.notRecommend.emit();
  }

  qualify() {
    this.qualifyService.updateQualification({
      buenServicio: (this.typeQualify == 'like') ? 1 : 0,
      idDispositivo: this.myDevice.uuid,
      idVinculacion: this.driverSelect.idVinculacion,
      correo: this.form.controls['email'].value,
      nombre: this.form.controls['names'].value,
      telefono: this.form.controls['phone'].value,
      recomienda: this.recommend ? 1 : 0,
      idComentariosConductor: [this.form.controls['driver'].value],
      idComentariosVehiculo: this.form.controls['vehicle'].value ? [this.form.controls['vehicle'].value] : []
    })
    this.setDataLocal();
    this.qualifyService.createQualification().subscribe(response => {
      this.driverSelect.GoodComment = 1;
      this.driverSelect.positivos += 1;
      if (this.recommend) {
        this.qualifyService.createRecommend().subscribe( response => {
          this.driverSelect.tiene_recomendacion = true;
          this._back();
        });
      } else {
        this._back();
      }
    });
  }

  setDataLocal() {
    localStorage.setItem('appBuentaxi_dataFormQualify', JSON.stringify({
      email: this.form.controls['email'].value,
      names: this.form.controls['names'].value,
      phone: this.form.controls['phone'].value
    }))
  }

}

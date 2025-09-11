import { Component, inject, Input, OnInit }                         from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ModalController }                                          from '@ionic/angular';
import { IonContent, IonSegment, IonSegmentButton, IonLabel }       from '@ionic/angular/standalone';

@Component({
  selector: 'app-filter-by',
  templateUrl: './filter-by.component.html',
  styleUrls: ['./filter-by.component.scss'],
  imports: [
    IonContent,
    ReactiveFormsModule,
    IonSegment,
    IonSegmentButton,
    IonLabel
  ]
})
export class FilterByComponent implements OnInit {
  @Input() search!: string;
  @Input() orderBy!: string;
  @Input() filterBy!: string;

  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);

  form: FormGroup = this.formBuilder.group({
    search: new FormControl(''),
    orderBy: new FormControl('Fecha'),
    filterBy: new FormControl('Finalizada'),
  });

  ngOnInit(){
    this.initDataFilter();
  }

  initDataFilter() {
    if(this.search)this.form.controls['search'].setValue(this.search);
    if(this.orderBy)this.form.controls['orderBy'].setValue(this.orderBy);
    if(this.filterBy)this.form.controls['filterBy'].setValue(this.filterBy);
  }

  aplicateFilters() {
    this.modalCtrl.dismiss({
      search: this.form.controls['search'].value,
      orderBy: this.form.controls['orderBy'].value,
      filterBy: this.form.controls['filterBy'].value,
    })
  }

}

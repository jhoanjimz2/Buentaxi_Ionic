import { Component, inject, ChangeDetectionStrategy, ChangeDetectorRef }                        from '@angular/core';
import { Question }                                 from 'src/app/interfaces/frequent-questions';
import { FrequentQuestionsService }                 from 'src/app/services/frequent-questions.service';
import { IonContent }                               from '@ionic/angular/standalone';
import { HeaderModalsComponent }                    from 'src/app/components/header-modals/header-modals.component';
import { CardBodyComponent, CardComponent }         from 'src/app/components/card/card.component';
import { CommonModule }                             from '@angular/common';

@Component({
  selector: 'app-frequent-questions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './frequent-questions.component.html',
  styleUrls: ['./frequent-questions.component.scss'],
  imports: [
    IonContent,
    HeaderModalsComponent,
    CardComponent,
    CardBodyComponent,
    CommonModule
  ]
})
export class FrequentQuestionsComponent {
  private frequentQuestionsService = inject(FrequentQuestionsService);
  private cd = inject(ChangeDetectorRef);

  opened: number | null = null;
  frequentQuestions: Question[] = [];

  constructor() {
    this.frequentQuestionsService.getDataFrequentQuestions().subscribe({
      next: (response) => {
        const data = localStorage.getItem('appBuentaxi_useMode');
        if ( data === 'pasajero' ) this.frequentQuestions = response.pasajero;
        if ( data === 'conductor' ) this.frequentQuestions = response.conductor;
        this.cd.markForCheck();
      }
    });
  }

  toggle(index: number) {
    this.opened = this.opened === index ? null : index;
  }
}

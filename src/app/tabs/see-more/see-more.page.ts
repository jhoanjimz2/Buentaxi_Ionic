import { Component, inject }                                                                            from '@angular/core';
import { ModalController }                                                                              from '@ionic/angular';
import { AboutUsComponent }                                                                             from 'src/app/modals/about-us/about-us.component';
import { FrequentQuestionsComponent }                                                                   from 'src/app/modals/frequent-questions/frequent-questions.component';
import { ProfileDriverComponent }                                                                       from 'src/app/modals/profile-driver/profile-driver.component';
import { SelectLanguageComponent }                                                                      from 'src/app/modals/select-language/select-language.component';
import { TermsConditionsComponent }                                                                     from 'src/app/modals/terms-conditions/terms-conditions.component';
import { TreatmentPersonalDataComponent }                                                               from 'src/app/modals/treatment-personal-data/treatment-personal-data.component';
import { IonContent }                                                                                   from '@ionic/angular/standalone';
import { HeaderTabsComponent }                                                                          from 'src/app/components/header-tabs/header-tabs.component';
import { CardBodyComponent, CardComponent, ItemCardMenuCenterComponent, ItemCardMenuComponent }         from 'src/app/components/card/card.component';
import { CommonModule }                                                                                 from '@angular/common';
import { RouterLink }                                                                                   from '@angular/router';

@Component({
  selector: 'app-see-more',
  templateUrl: './see-more.page.html',
  styleUrls: ['./see-more.page.scss'],
  imports: [
    IonContent,
    HeaderTabsComponent,
    CardComponent,
    CardBodyComponent,
    ItemCardMenuCenterComponent,
    ItemCardMenuComponent,
    CommonModule,
    RouterLink
  ]
})
export class SeeMorePage {
  private modalCtrl = inject(ModalController);

  get mode() {
    return localStorage.getItem('appBuentaxi_useMode')
  }

  async openModalProfileDriver() {
    const modal = await this.modalCtrl.create({
      component: ProfileDriverComponent
    });
    await modal.present();
  }
  async openModalAboutUs() {
    const modal = await this.modalCtrl.create({
      component: AboutUsComponent
    });
    await modal.present();
  }
  async openModalSelectLanguage() {
    const modal = await this.modalCtrl.create({
      component: SelectLanguageComponent
    });
    await modal.present();
  }
  async openModalTermsConditions() {
    const modal = await this.modalCtrl.create({
      component: TermsConditionsComponent
    });
    await modal.present();
  }
  async openModalFrequentAskedQuestions() {
    const modal = await this.modalCtrl.create({
      component: FrequentQuestionsComponent
    });
    await modal.present();
  }
  async openModalTreatmentPersonalData() {
    const modal = await this.modalCtrl.create({
      component: TreatmentPersonalDataComponent
    });
    await modal.present();
  }


}

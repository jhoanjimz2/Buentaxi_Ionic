import { Component, inject, OnDestroy, OnInit }                                                                        from '@angular/core';
import { ModalController }                                                                                             from '@ionic/angular';
import { Observable, Subscription }                                                                                    from 'rxjs';
import { HeaderTabsComponent }                                                                                         from 'src/app/components/header-tabs/header-tabs.component';
import { Ride }                                                                                                        from 'src/app/interfaces/rides/rides';
import { FilterByComponent }                                                                                           from 'src/app/modals/filter-by/filter-by.component';
import { RidesHistoryService }                                                                                         from 'src/app/services/rides-history.service';
import { IonContent, IonRefresher, IonRefresherContent, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent }         from '@ionic/angular/standalone';
import { RideComponent }                                                                                               from 'src/app/components/ride/ride.component';
import { CommonModule }                                                                                                from '@angular/common';

@Component({
  selector: 'app-rides-history',
  templateUrl: './rides-history.page.html',
  styleUrls: ['./rides-history.page.scss'],
  imports: [
    HeaderTabsComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonIcon,
    RideComponent,
    CommonModule,
    IonInfiniteScroll,
    IonInfiniteScrollContent
  ]
})
export class RidesHistoryPage implements OnInit, OnDestroy {
  private modalCtrl = inject(ModalController);
  private ridesHistoryService = inject(RidesHistoryService);

  rides: Ride[] = [];
  subscriptions: Subscription[] = [];

  search = '';
  orderBy = '';
  filterBy = '';

  constructor() {
    this.autoSubscribe(this.ridesHistoryService.rides, v => this.rides = v);
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  ngOnInit(): void {
    this.ridesHistoryService.resetHistory();
  }

  refresh(event: any): void {
    this.ridesHistoryService.resetHistory();
    setTimeout(() => event.target.complete(), 500);
  }

  loadMore(event: any): void {
    this.ridesHistoryService.loadNextPage();
    setTimeout(() => event.target.complete(), 500);
  }

  async openModalFilterBy() {
    const modal = await this.modalCtrl.create({
      component: FilterByComponent,
      componentProps: {
        search: this.search,
        orderBy: this.orderBy,
        filterBy: this.filterBy
      },
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1,
    });
    await modal.present();

    const data = await modal.onDidDismiss();

    if (data.data) {
      this.search = data.data.search;
      this.orderBy = data.data.orderBy;
      this.filterBy = data.data.filterBy;
    }
  }
}

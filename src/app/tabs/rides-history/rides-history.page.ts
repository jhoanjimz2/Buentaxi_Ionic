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

  allRides: Ride[] = []; // Todas las carreras sin filtrar
  rides: Ride[] = []; // Carreras filtradas para mostrar
  subscriptions: Subscription[] = [];

  search = '';
  orderBy = '';
  filterBy = '';

  constructor() {
    this.autoSubscribe(this.ridesHistoryService.rides, v => {
      this.allRides = v;
      this.applyFilters();
    });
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

  hasActiveFilters(): boolean {
    return !!(this.search || this.orderBy || this.filterBy);
  }

  getActiveFiltersCount(): number {
    let count = 0;
    if (this.search) count++;
    if (this.orderBy) count++;
    if (this.filterBy) count++;
    return count;
  }

  clearFilters(): void {
    this.search = '';
    this.orderBy = '';
    this.filterBy = '';
    this.applyFilters();
  }

  clearSearchFilter(): void {
    this.search = '';
    this.applyFilters();
  }

  clearOrderFilter(): void {
    this.orderBy = '';
    this.applyFilters();
  }

  clearStatusFilter(): void {
    this.filterBy = '';
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.allRides];

    // Filtrar por búsqueda
    if (this.search && this.search.trim()) {
      const searchLower = this.search.toLowerCase().trim();
      filtered = filtered.filter(ride => {
        const origin = ride.origin_address?.toLowerCase() || '';
        const destination = ride.destination_address?.toLowerCase() || '';
        const descOrigin = ride.description_origin?.toLowerCase() || '';
        const descDestination = ride.description_destination?.toLowerCase() || '';

        return origin.includes(searchLower) ||
               destination.includes(searchLower) ||
               descOrigin.includes(searchLower) ||
               descDestination.includes(searchLower);
      });
    }

    // Filtrar por estado
    if (this.filterBy) {
      filtered = filtered.filter(ride => {
        const status = ride.status?.toLowerCase() || '';
        const filterLower = this.filterBy.toLowerCase();

        if (filterLower === 'finalizada') {
          return status === 'completed' || status === 'finalizada';
        } else if (filterLower === 'omitida') {
          return status === 'skipped' || status === 'omitida';
        } else if (filterLower === 'cancelada') {
          return status === 'cancelled' || status === 'canceled' || status === 'cancelada';
        }
        return true;
      });
    }

    // Ordenar
    if (this.orderBy) {
      filtered = this.sortRides(filtered, this.orderBy);
    }

    this.rides = filtered;
  }

  private sortRides(rides: Ride[], orderBy: string): Ride[] {
    const sorted = [...rides];

    switch(orderBy) {
      case 'Fecha':
        sorted.sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA; // Más reciente primero
        });
        break;

      case 'Valor':
        sorted.sort((a, b) => {
          const priceA = a.price || a.passenger_price || 0;
          const priceB = b.price || b.passenger_price || 0;
          return priceB - priceA; // Mayor precio primero
        });
        break;

      case 'Distancia':
        sorted.sort((a, b) => {
          const distA = this.calculateDistance(
            parseFloat(a.origin_lat || '0'),
            parseFloat(a.origin_long || '0'),
            parseFloat(a.destination_lat || '0'),
            parseFloat(a.destination_long || '0')
          );
          const distB = this.calculateDistance(
            parseFloat(b.origin_lat || '0'),
            parseFloat(b.origin_long || '0'),
            parseFloat(b.destination_lat || '0'),
            parseFloat(b.destination_long || '0')
          );
          return distB - distA; // Mayor distancia primero
        });
        break;
    }

    return sorted;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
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
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();

    const data = await modal.onDidDismiss();

    if (data.data) {
      this.search = data.data.search;
      this.orderBy = data.data.orderBy;
      this.filterBy = data.data.filterBy;
      this.applyFilters();
    }
  }
}

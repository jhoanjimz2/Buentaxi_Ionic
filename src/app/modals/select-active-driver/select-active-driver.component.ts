import { CommonModule }                             from '@angular/common';
import { Component, inject, Input }                 from '@angular/core';
import { FormsModule }                              from '@angular/forms';
import { ModalController }                          from '@ionic/angular';
import { Observable, Subscription, switchMap, tap } from 'rxjs';
import { ProfileUser }                              from 'src/app/interfaces/driver';
import { Linkages }                                 from 'src/app/interfaces/linkages';
import { StateDriver }                              from 'src/app/interfaces/state-driver';
import { ActiveService }                            from 'src/app/services/active.service';
import { LocationService }                          from 'src/app/services/location.service';
import { ProfileService }                           from 'src/app/services/profile.service';

@Component({
  selector: 'app-select-active-driver',
  templateUrl: './select-active-driver.component.html',
  styleUrls: ['./select-active-driver.component.scss'],
  imports: [
    CommonModule,
    FormsModule
  ]
})
export class SelectActiveDriverComponent {
  @Input() activeDriver!: boolean;

  private modalCtrl = inject(ModalController);
  private activeService = inject(ActiveService);
  private profileService = inject(ProfileService);
  private locationService = inject(LocationService);

  subscriptions: Subscription[] = [];
  profile: ProfileUser | null = null
  linkages: Linkages[] = [];
  linkage: string | null = '';

  constructor() {
    this.activeService.getVinculacionesDriver()
    this.autoSubscribe(this.activeService.linkages, v => {
      this.linkages = v;
      this.linkage = v[0]?.id || null;
    });
    this.autoSubscribe(this.profileService.profile, v => this.profile = v);
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  async activar() {
    if (!this.linkage) return;

    const coords = await this.locationService.getCurrentCoordinates()

    if (!coords) return;

    this.activeService.activate(this.linkage, coords.lat, coords.lng).pipe(
      tap(() => {
        this.modalCtrl.dismiss();
        this.activeService.setActiveDriver(StateDriver.ACTIVE);
      }),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe();
  }



  desactivar() {
    this.activeService.deactivate(
      this.profile?.last_active_activation?.linkage_id
    ).pipe(
      tap(() => {
        this.modalCtrl.dismiss();
        this.activeService.setActiveDriver(StateDriver.INACTIVE)
      }),
      switchMap(() => this.profileService.loadAndSetProfile())
    ).subscribe();
  }

  cancelar() {
    this.modalCtrl.dismiss();
  }



}

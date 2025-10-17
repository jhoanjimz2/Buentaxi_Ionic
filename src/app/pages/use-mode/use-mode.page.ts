import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild } from '@angular/core';
import { CommonModule }                                                                    from '@angular/common';
import { IonContent, IonIcon }                                                             from '@ionic/angular/standalone';
import { CardBodyComponent, CardComponent, ItemCardMenuComponent }                         from 'src/app/components/card/card.component';
import { ComingSoonComponent }                                                             from 'src/app/tabs/coming-soon/coming-soon.component';
import { Observable, Subscription }                                                        from 'rxjs';
import { ProfileUser }                                                                     from 'src/app/interfaces/driver';
import { Router }                                                                          from '@angular/router';
import { UseModeService }                                                                  from 'src/app/services/use-mode.service';
import { ActiveService }                                                                   from 'src/app/services/active.service';
import { MenuTabsService }                                                                 from 'src/app/services/menu-tabs.service';
import { ProfileService }                                                                  from 'src/app/services/profile.service';
import { StateDriver }                                                                     from 'src/app/interfaces/state-driver';

@Component({
  selector: 'app-use-mode',
  templateUrl: './use-mode.page.html',
  styleUrls: ['./use-mode.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    CommonModule,
    CardComponent,
    CardBodyComponent,
    ComingSoonComponent,
    IonIcon,
    ItemCardMenuComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class UseModePage implements AfterViewInit {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;
  private activeService = inject(ActiveService);
  private menuTabsService = inject(MenuTabsService);
  private profileService = inject(ProfileService);
  private router = inject(Router);
  private useModeService = inject(UseModeService);

  swiperInstance: any;

  subscriptions: Subscription[] = [];
  profile: ProfileUser | null = null

  constructor() {
    this.autoSubscribe(this.profileService.profile, v => this.profile = v);
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  ngAfterViewInit(): void {
    customElements.whenDefined('swiper-container').then(() => {
      this.swiperInstance = this.swiperContainer.nativeElement.swiper;
    });
  }

  back() {
    this.swiperInstance.slideTo(0, 300);
  }
  modePasajero() {
    this.useModeService.setUserMode();

    if (this.profile?.last_active_activation?.linkage_id) {
      this.activeService.deactivate(this.profile.last_active_activation.linkage_id).subscribe();
    }

    this.activeService.setActiveDriver(StateDriver.INACTIVE);

    this.menuTabsService.setDataMenuTabs()
    this.router.navigateByUrl('/', { replaceUrl: true });
  }
  modeConductor() {
    this.swiperInstance.slideTo(1, 300);
  }

  yaTengoUser() {
    this.useModeService.setDriverMode();
    this.menuTabsService.setDataMenuTabs()
    this.router.navigateByUrl('/login-driver', { replaceUrl: true });
  }

  crearUser() {
    this.useModeService.setDriverMode();
    this.menuTabsService.setDataMenuTabs()
    this.router.navigateByUrl('/verify-user', { replaceUrl: true });
  }


}

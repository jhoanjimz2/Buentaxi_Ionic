import { Component, inject, Input, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy }                                from '@angular/core';
import { Router }                                                  from '@angular/router';
import { AlertController, ModalController }                        from '@ionic/angular';
import { SeatDataProfileComponent }                                from 'src/app/modals/seat-data-profile/seat-data-profile.component';
import { ProfileDataUserService }                                  from 'src/app/services/profile-data-user.service';
import { AuthService }                                             from '../../core/auth/auth.service';
import { StateDriver }                                             from 'src/app/interfaces/state-driver';
import { ActiveService }                                           from 'src/app/services/active.service';
import { Observable, Subscription }                                from 'rxjs';
import { ProfileDriverComponent }                                  from 'src/app/modals/profile-driver/profile-driver.component';
import { UserDriver }                                              from 'src/app/interfaces/auth/login_driver';
import { ProfileService }                                          from 'src/app/services/profile.service';
import { ProfileUser }                                             from 'src/app/interfaces/driver';
import { IonHeader, IonIcon, IonAvatar, IonMenuToggle, IonButton } from '@ionic/angular/standalone';
import { CommonModule }                                            from '@angular/common';
import { RideNotificationService }                                 from 'src/app/services/ride-notification.service';

@Component({
  selector: 'app-header-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header-tabs.component.html',
  styleUrls: ['./header-tabs.component.scss'],
  imports: [
    IonHeader,
    IonIcon,
    IonAvatar,
    CommonModule,
    IonMenuToggle,
    IonButton
  ]
})
export class HeaderTabsComponent implements OnDestroy {
  @Input() icon_notification: boolean = true;
  @Input() icon_logout: boolean = false;

  private profileDataUserService = inject(ProfileDataUserService);
  private modalCtrl = inject(ModalController);
  private alertCtrl = inject(AlertController);
  private router = inject(Router);
  private authService = inject(AuthService);
  private activeService = inject(ActiveService);
  private profileService = inject(ProfileService);
  private rideNotificationService = inject(RideNotificationService);
  private cd = inject(ChangeDetectorRef);

  image: string | null = null;
  name: string | null = null;

  subscriptions: Subscription[] = [];
  profile: ProfileUser | null = null
  valideActiveDriver = StateDriver;
  activeDriver: StateDriver = StateDriver.INACTIVE;
  unreadCount: number = 0;

  constructor() {
    this.autoSubscribe(this.profileDataUserService.profileData$, v => {
      if (v) {
        this.image = v.image;
        this.name = v.name;
        this.cd.markForCheck();
      }
    });
    this.autoSubscribe(this.profileService.profile, v => { this.profile = v; this.cd.markForCheck(); });
    this.autoSubscribe(this.activeService.getActiveDriver(), v => { this.activeDriver = v; this.cd.markForCheck(); });
    this.autoSubscribe(this.rideNotificationService.unreadCount$, v => { this.unreadCount = v; this.cd.markForCheck(); });
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  get mode() {
    return localStorage.getItem('appBuentaxi_useMode')
  }

  get user():UserDriver {
    return JSON.parse(localStorage.getItem('appBuentaxi_userDriver')!)
  }

  openModalSeatData() {
    this.mode === 'pasajero' ?
      this.openModalSeatDataProfile() :
      this.openModalSeatDataProfileDriver()
  }

  async openModalSeatDataProfile() {
    const modal = await this.modalCtrl.create({
      component: SeatDataProfileComponent,
      backdropDismiss: false,
      cssClass: 'back-onboarding',
    });
    await modal.present();
  }

  async openModalSeatDataProfileDriver() {
    const modal = await this.modalCtrl.create({
      component: ProfileDriverComponent
    });
    await modal.present();
  }

  logoutSolo() {
    this.authService.logoutDriver().subscribe({
      next: () => {
        this.profileService.clearTokenProfile();
        this.profileService.clearProfileLogued();
        this.activeService.setActiveDriver(StateDriver.INACTIVE)
        this.router.navigateByUrl('/login-driver', { replaceUrl: true });
      }
    })
  }
  logout() {
    this.authService.logoutDriver().subscribe({
      next: () => {
        this.profileService.clearTokenProfile();
        this.profileService.clearProfileLogued();
        this.router.navigateByUrl('/login-driver', { replaceUrl: true });
      }
    })
  }
  desactivar() {
    this.activeService.deactivate(this.profile?.last_active_activation.linkage_id).subscribe({
      next: () => {
        this.activeService.setActiveDriver(StateDriver.INACTIVE)
        this.logout();
      }
    })
  }

  async alertLogout() {
    const active = localStorage.getItem('appBuentaxi_driverActive');
    const alert = await this.alertCtrl.create({
      header: 'Cerrar sesión?',
      mode: 'ios',
      buttons: [
        {
          text: 'No',
          role: 'cancel'
        },
        {
          text: 'Sí',
          role: 'confirm',
          handler: () =>
            active === 'ACTIVE' ? this.desactivar()
            : this.logoutSolo()
        }
      ]
    });

    await alert.present();
  }
}

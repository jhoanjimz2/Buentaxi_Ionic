import { Component, inject, ChangeDetectionStrategy, ChangeDetectorRef }                                                from '@angular/core';
import { MenuController, AlertController }                                  from '@ionic/angular';
import { Router }                                                           from '@angular/router';
import { IonMenu, IonContent, IonHeader, IonIcon, IonBadge, IonMenuToggle } from '@ionic/angular/standalone';
import { ActiveService }                                                    from '../../services/active.service';
import { Observable, Subscription }                                         from 'rxjs';
import { StateDriver }                                                      from 'src/app/interfaces/state-driver';
import { TabBarComponent }                                                  from '../tab-bar/tab-bar.component';
import { CommonModule }                                                     from '@angular/common';
import { NewRideNotificationComponent }                                     from '../new-ride-notification/new-ride-notification.component';
import { RideNotification, RideNotificationService }                        from 'src/app/services/ride-notification.service';
import { RideFocusService }                                                 from 'src/app/services/ride-focus.service';

@Component({
  selector: 'app-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonMenu,
    IonHeader,
    IonIcon,
    IonBadge,
    TabBarComponent,
    NewRideNotificationComponent,
    CommonModule,
    IonMenuToggle
  ]
})
export class MenuComponent {
  private activeService = inject(ActiveService);
  private menu = inject(MenuController);
  private alertController = inject(AlertController);
  private router = inject(Router);
  private subscriptions: Subscription[] = [];
  private rideNotificationService = inject(RideNotificationService);
  private rideFocusService = inject(RideFocusService);
  private cdr = inject(ChangeDetectorRef);

  showMenu = false;
  notifications: RideNotification[] = [];
  unreadCount = 0;

  constructor() {
    this.autoSubscribe(this.activeService.getActiveDriver(), state => {
      if (state !== StateDriver.ACTIVE) {
        this.showMenu = false;
        this.menu.enable(false, 'main-menu');
        this.menu.close('main-menu');
      } else {
        this.showMenu = true;
        this.menu.enable(true, 'main-menu');
      }
    });

    this.autoSubscribe(
      this.rideNotificationService.notifications$,
      v => this.notifications = v
    );

    this.autoSubscribe(
      this.rideNotificationService.unreadCount$,
      v => this.unreadCount = v
    );
    setInterval(() => {
      this.rideNotificationService.removeOldNotifications(24);
    }, 3600000);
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

  openMenu() {
    this.menu.open('main-menu');
  }

  closeMenu() {
    this.menu.close('main-menu');
  }

  toggleMenu() {
    this.menu.toggle('main-menu');
  }

  async onNotificationClick(notification: RideNotification) {
    if (!notification.ride?.id) {
      console.warn('Ride ID no disponible');
      return;
    }
    this.rideNotificationService.markAsRead(notification.id);
    await this.menu.close('main-menu');
    await this.router.navigate(['/tabs/available-rides']);
    setTimeout(() => {
      this.rideFocusService.setFocusRide(notification.ride.id!);
    }, 300);
  }

  async markAllAsRead() {
    if (this.unreadCount === 0) return;
    this.rideNotificationService.markAllAsRead();
  }

  async clearAll() {
    const alert = await this.alertController.create({
      header: 'Eliminar notificaciones',
      message: '¿Estás seguro de eliminar todas las notificaciones?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.rideNotificationService.clearAllNotifications();
          }
        }
      ]
    });

    await alert.present();
  }
}

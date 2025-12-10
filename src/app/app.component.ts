import { Component, inject }         from '@angular/core';
import { register }                  from 'swiper/element/bundle';
import { CustomIconsServiceService } from './services/custom-icons-service.service';
import { LanguageService }           from './services/language.service';
import { BackButtonService }         from './services/back-button.service';
import { RouterService }             from './services/router.service';
import { ProfileService }            from './services/profile.service';
import { map, of, switchMap, tap }   from 'rxjs';
import { StateDriver }               from './interfaces/state-driver';
import { ActiveService }             from './services/active.service';
import { RideInCourseService }       from './services/ride-in-course.service';
import { IonApp, IonRouterOutlet }   from '@ionic/angular/standalone';
import { NgxSpinnerModule }          from 'ngx-spinner';
import { Platform }                  from '@ionic/angular';
import { SplashScreen }              from '@capacitor/splash-screen';
import { StatusBar, Style }          from '@capacitor/status-bar';
import { Capacitor }                 from '@capacitor/core';
import { MenuComponent }             from './components/menu/menu.component';

register();

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    IonApp,
    IonRouterOutlet,
    NgxSpinnerModule,
    MenuComponent
  ]
})
export class AppComponent {

  private customIconsService = inject(CustomIconsServiceService);
  private activeService = inject(ActiveService);
  private backButtonService = inject(BackButtonService);
  private languageService = inject(LanguageService);
  private profileService = inject(ProfileService);
  private rideInCourseService = inject(RideInCourseService);
  private routerService = inject(RouterService);
  private platform = inject(Platform);

  constructor() {
    this.platform.ready().then(() => {
      this.initializeApp();
    });
  }

  async initializeApp() {
    try {
      this.customIconsService.addMyIcons();
      await this.setupStatusBar();
      this.languageService.setLanguage();
      this.backButtonService.subscribeBackButton();
      this.routerService.getUrlsRouter();
      const profile = localStorage.getItem('appBuentaxi_userDriver');
      if (profile) {
        await this.loadProfile();
      }
      await this.hideSplashScreen();
    } catch (error) {
      await this.hideSplashScreen();
    }
  }

  async setupStatusBar() {
    try {
      if (Capacitor.isNativePlatform()) {
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setOverlaysWebView({ overlay: false });
        await StatusBar.setBackgroundColor({ color: '#ffffff' });
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } catch (error) {
      console.error('StatusBar setup error:', error);
    }
  }

  async loadProfile(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.profileService.getProfile().pipe(
        tap(profile => {
          this.profileService.setProfileLogued(profile);
          if (profile.last_active_activation) {
            this.activeService.setActiveDriver(StateDriver.ACTIVE);
          }
        }),
        switchMap(profile => {
          if (profile?.last_active_activation?.last_ride?.id) {
            return this.rideInCourseService.loadAndSetRide(
              profile.last_active_activation.last_ride.id
            ).pipe(map(() => profile));
          }
          return of(profile);
        }),
      ).subscribe({
        next: (profile) => {
        },
        error: (error) => {
          reject(error);
        },
        complete: () => {
          resolve();
        }
      });
    });
  }

  async hideSplashScreen() {
    try {
      await SplashScreen.hide();
      await new Promise(resolve => setTimeout(resolve, 200));
      await this.setupStatusBar();
    } catch (error) {
    }
  }
}

import { Component, inject }                 from '@angular/core';
import { SplashScreen }                      from '@capacitor/splash-screen';
import { register }                          from 'swiper/element/bundle';
import { CustomIconsServiceService }         from './services/custom-icons-service.service';
import { LanguageService }                   from './services/language.service';
import { BackButtonService }                 from './services/back-button.service';
import { RouterService }                     from './services/router.service';
import { ProfileService }                    from './services/profile.service';
import { map, of, switchMap, tap }           from 'rxjs';
import { StateDriver }                       from './interfaces/state-driver';
import { ActiveService }                     from './services/active.service';
import { RideInCourseService }               from './services/ride-in-course.service';
import { IonApp, IonRouterOutlet }           from '@ionic/angular/standalone';
import { NgxSpinnerModule }                  from 'ngx-spinner';

register();

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [IonApp, IonRouterOutlet,NgxSpinnerModule]
})
export class AppComponent {
  private customIconsService = inject(CustomIconsServiceService);
  private activeService = inject(ActiveService);
  private backButtonService = inject(BackButtonService);
  private languageService = inject(LanguageService);
  private profileService = inject(ProfileService);
  private rideInCourseService = inject(RideInCourseService);
  private routerService = inject(RouterService);

  constructor() {
    SplashScreen.hide();
    this.customIconsService.addMyIcons();
    this.languageService.setLanguage();
    this.backButtonService.subscribeBackButton();
    this.routerService.getUrlsRouter();

    const profile = localStorage.getItem('appBuentaxi_userDriver');
    if (profile) this.loadProfile()
  }

  loadProfile() {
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
    ).subscribe()
  }




}

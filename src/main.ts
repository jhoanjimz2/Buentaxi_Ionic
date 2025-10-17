import { bootstrapApplication }                                                     from '@angular/platform-browser';
import { RouteReuseStrategy }                                                       from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular }                                  from '@ionic/angular/standalone';
import { AppComponent }                                                             from './app/app.component';
import { provideRouter }                                                            from '@angular/router';
import { routes }                                                                   from './app/app.routes';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { provideAnimations }                                                        from '@angular/platform-browser/animations';
import { provideToastr }                                                            from 'ngx-toastr';
import { importProvidersFrom }                                                      from '@angular/core';
import { NgxSpinnerModule }                                                         from 'ngx-spinner';
import { CustomHttpInterceptor }                                                    from './app/core/intercepthor/custom-http-interceptor.service';
import { registerLocaleData }                                                       from '@angular/common';
import localeEs                                                                     from '@angular/common/locales/es';
import { SocialSharing }                                                            from '@awesome-cordova-plugins/social-sharing/ngx';
import { TranslateModule, TranslateLoader }                                         from '@ngx-translate/core';
import { TranslateHttpLoader }                                                      from '@ngx-translate/http-loader';
import { ModalController }                                                          from '@ionic/angular';
import { addIcons }                                                                 from 'ionicons';
import * as allIcons                                                                from 'ionicons/icons';
import { LiveUpdatesService }                                                       from './app/services/live-updates.service';

addIcons(allIcons);

registerLocaleData(localeEs, 'es');

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

bootstrapApplication(AppComponent, {
  providers: [
    provideIonicAngular({
      mode: 'ios',
    }),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: CustomHttpInterceptor,
      multi: true
    },
    provideAnimations(),
    provideToastr({
      timeOut: 3000,
      preventDuplicates: true,
      positionClass: 'toast-bottom-center',
      closeButton: true,
      progressBar: true
    }),
    importProvidersFrom(
      NgxSpinnerModule.forRoot({
        type: 'ball-scale-multiple'
      }),
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
        defaultLanguage: 'es'
      })
    ),

    SocialSharing,
    LiveUpdatesService,
    ModalController
  ]
})

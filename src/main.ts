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

addIcons(allIcons);

// Registrar locale español
registerLocaleData(localeEs, 'es');

// Factory para TranslateHttpLoader
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

bootstrapApplication(AppComponent, {
  providers: [
    // Ionic configuration
    provideIonicAngular(),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },

    // Router configuration
    provideRouter(routes),

    // HTTP Client with interceptors
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: CustomHttpInterceptor,
      multi: true
    },

    // Animations
    provideAnimations(),

    // Toastr configuration
    provideToastr({
      timeOut: 2000,
      preventDuplicates: true,
      positionClass: 'toast-bottom-center'
    }),

    // Import providers from modules that need .forRoot()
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
      })
    ),

    // Other services
    SocialSharing,

    // Ionic services específicos
    ModalController
  ]
});

import { Component, inject }                  from '@angular/core';
import { register }                           from 'swiper/element/bundle';
import { CustomIconsServiceService }          from './services/custom-icons-service.service';
import { LanguageService }                    from './services/language.service';
import { BackButtonService }                  from './services/back-button.service';
import { RouterService }                      from './services/router.service';
import { ProfileService }                     from './services/profile.service';
import { LiveUpdatesService, UpdateStrategy } from './services/live-updates.service';
import { map, of, switchMap, tap }            from 'rxjs';
import { StateDriver }                        from './interfaces/state-driver';
import { ActiveService }                      from './services/active.service';
import { RideInCourseService }                from './services/ride-in-course.service';
import { IonApp, IonRouterOutlet }            from '@ionic/angular/standalone';
import { NgxSpinnerModule }                   from 'ngx-spinner';
import { Platform }                           from '@ionic/angular';
import { SplashScreen }                       from '@capacitor/splash-screen';
import { StatusBar, Style }                   from '@capacitor/status-bar';
import { Capacitor }                          from '@capacitor/core';
import { environment }                        from '../environments/environment';

register();

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [IonApp, IonRouterOutlet, NgxSpinnerModule]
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
  private liveUpdates = inject(LiveUpdatesService);

  private isFirstAppflowConnection = true; // Cambiar a false después de la primera versión en stores

  constructor() {
    this.platform.ready().then(() => {
      this.initializeApp();
    });
  }

  async initializeApp() {

    try {
      // 1. Servicios básicos primero
      this.customIconsService.addMyIcons();
      await this.setupStatusBar();

      // 2. Configurar LiveUpdates ANTES de cargar perfil
      await this.initializeLiveUpdates();

      // 3. Otros servicios
      this.languageService.setLanguage();
      this.backButtonService.subscribeBackButton();
      this.routerService.getUrlsRouter();

      // 4. Cargar perfil si existe
      const profile = localStorage.getItem('appBuentaxi_userDriver');
      if (profile) {
        await this.loadProfile();
      }

      // 5. Ocultar splash screen al final
      await this.hideSplashScreen();

    } catch (error) {
      // Asegurar que splash se oculte incluso si hay error
      await this.hideSplashScreen();
    }
  }

  private async initializeLiveUpdates() {
    try {

      const updateEnvironment = environment.production ? 'production' : 'staging';

      // Estrategia según el estado de la app
      let strategy: UpdateStrategy;

      if (this.isFirstAppflowConnection) {
        // Primera vez conectando con Appflow - configuración especial
        strategy = 'prompt-user'; // Preguntar al usuario si quiere actualizar

        // Configurar para primera vez
        await this.liveUpdates.configureForFirstTimeAppflow(updateEnvironment);
      } else {
        // App ya establecida con LiveUpdates
        if (environment.production) {
          strategy = 'background'; // Producción: background para no molestar usuarios
        } else {
          strategy = 'immediate'; // Desarrollo: aplicar inmediatamente
        }

        // Configuración normal
        await this.liveUpdates.setDynamicConfig({
          channel: updateEnvironment === 'production' ? 'Production' : 'Staging',
          maxVersions: updateEnvironment === 'staging' ? 5 : 3
        });
      }

      // Inicializar con la estrategia seleccionada
      await this.liveUpdates.initialize(strategy);


      // Debug info en desarrollo
      if (!environment.production) {
        const debugInfo = await this.liveUpdates.getDebugInfo();
      }

    } catch (error) {
      // No bloquear la app si LiveUpdates falla
    }
  }

  async setupStatusBar() {
    try {
      if (Capacitor.isNativePlatform()) {

        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setOverlaysWebView({ overlay: false });
        await StatusBar.setBackgroundColor({ color: '#ffffff' });

        // Pequeña pausa para asegurar aplicación
        await new Promise(resolve => setTimeout(resolve, 100));

      }
    } catch (error) {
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

      // Pausa para transición suave
      await new Promise(resolve => setTimeout(resolve, 200));

      // Re-aplicar StatusBar después de ocultar splash
      await this.setupStatusBar();

    } catch (error) {
    }
  }

  // Métodos mejorados para control manual de updates

  /**
   * Verificar actualizaciones manualmente con feedback visual
   */
  async checkForUpdatesManually(): Promise<boolean> {
    try {

      const result = await this.liveUpdates.manualSync(true); // Con progress

      if (result?.activeApplicationPathChanged) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Obtener información de debug completa
   */
  async getLiveUpdatesDebugInfo() {
    try {
      const debugInfo = await this.liveUpdates.getDebugInfo();
      return debugInfo;
    } catch (error) {
      return null;
    }
  }

  /**
   * Forzar actualización inmediata
   */
  async forceUpdate(): Promise<boolean> {
    try {

      const hasUpdate = await this.liveUpdates.checkForUpdates();

      if (hasUpdate) {
        await this.liveUpdates.applyPendingUpdate();
        return true;
      } else {
        return false;
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Cambiar canal de actualizaciones dinámicamente
   */
  async switchUpdateChannel(channel: 'production' | 'staging'): Promise<boolean> {
    try {

      // Configurar nuevo canal
      await this.liveUpdates.setDynamicConfig({
        channel: channel === 'production' ? 'Production' : 'Staging',
        maxVersions: channel === 'staging' ? 5 : 3
      });

      // Verificar actualizaciones inmediatamente
      const hasUpdate = await this.checkForUpdatesManually();

      if (hasUpdate) {
      } else {
      }

      return hasUpdate;
    } catch (error) {
      return false;
    }
  }

  /**
   * Reiniciar configuración de LiveUpdates (solo para desarrollo)
   */
  async resetLiveUpdatesConfig(): Promise<void> {
    try {
      if (!environment.production) {
        await this.liveUpdates.resetAndSync();
      } else {
      }
    } catch (error) {
    }
  }

  /**
   * Obtener estado actual de actualizaciones
   */
  getLiveUpdatesStatus() {
    return {
      hasPendingUpdate: this.liveUpdates.hasPendingUpdate(),
      isUpdating: this.liveUpdates.isCurrentlyUpdating(),
      progress: this.liveUpdates.getUpdateProgress()
    };
  }

  /**
   * Configurar modo de primera conexión (llamar después de primera versión en stores)
   */
  setFirstAppflowConnectionComplete() {
    this.isFirstAppflowConnection = false;
  }
}

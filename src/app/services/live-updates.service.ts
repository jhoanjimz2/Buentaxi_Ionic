import { Injectable }                                          from '@angular/core';
import * as LiveUpdates                                        from '@capacitor/live-updates';
import { App }                                                 from '@capacitor/app';
import { SplashScreen }                                        from '@capacitor/splash-screen';
import { Capacitor }                                           from '@capacitor/core';
import { LoadingController, AlertController, ToastController } from '@ionic/angular';

export type UpdateStrategy = 'background' | 'immediate' | 'force-update' | 'none' | 'prompt-user';

interface UpdateProgress {
  isDownloading: boolean;
  progress?: number;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LiveUpdatesService {
  private updateStrategy: UpdateStrategy = 'background';
  private isInitialized = false;
  private pendingUpdate = false;
  private isUpdating = false;
  private updateProgress: UpdateProgress = { isDownloading: false };
  private loading: any = null;

  constructor(
    private loadingController: LoadingController,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  async initialize(strategy: UpdateStrategy = 'background') {
    if (!Capacitor.isNativePlatform() || this.isInitialized) {
      return;
    }

    this.updateStrategy = strategy;
    this.isInitialized = true;

    try {

      // Verificar configuración actual
      const currentConfig = await this.getCurrentConfig();

      switch (strategy) {
        case 'background':
          await this.initializeBackground();
          break;
        case 'immediate':
          await this.initializeImmediate();
          break;
        case 'force-update':
          await this.initializeForceUpdate();
          break;
        case 'prompt-user':
          await this.initializeWithUserPrompt();
          break;
        case 'none':
          break;
      }

      // Configurar listeners globales
      this.setupGlobalListeners();

    } catch (error) {
    }
  }

  private async initializeBackground() {
    try {

      // Primera verificación silenciosa
      const result = await this.performSyncWithProgress(false);

      if (result?.activeApplicationPathChanged) {
        this.pendingUpdate = true;
        await this.showUpdateAvailableToast();
      } else {
      }
    } catch (error) {
    }
  }

  private async initializeImmediate() {
    try {

      const result = await this.performSyncWithProgress(true, 'Verificando actualizaciones...');

      if (result?.activeApplicationPathChanged) {
        await this.showReloadProgress();
        await LiveUpdates.reload();
      } else {
        if (this.loading) {
          await this.loading.dismiss();
        }
      }
    } catch (error) {
      if (this.loading) {
        await this.loading.dismiss();
      }
    }
  }

  private async initializeForceUpdate() {
    try {
      await SplashScreen.show();

      const result = await this.performSyncWithProgress(false);

      if (result?.activeApplicationPathChanged) {
        await LiveUpdates.reload();
      } else {
        await SplashScreen.hide();
      }
    } catch (error) {
      await SplashScreen.hide();
    }
  }

  private async initializeWithUserPrompt() {
    try {

      const result = await this.performSyncWithProgress(false);

      if (result?.activeApplicationPathChanged) {
        this.pendingUpdate = true;
        await this.showUpdatePrompt();
      } else {
      }
    } catch (error) {
    }
  }

  private setupGlobalListeners() {
    // Listener para cuando la app se reanuda
    App.addListener('resume', async () => {
      if (this.isUpdating) return;


      try {
        const result = await this.performSyncWithProgress(false);

        if (result?.activeApplicationPathChanged) {
          this.pendingUpdate = true;

          if (this.updateStrategy === 'immediate') {
            await this.reload();
          } else if (this.updateStrategy === 'prompt-user') {
            await this.showUpdatePrompt();
          } else {
            await this.showUpdateAvailableToast();
          }
        }
      } catch (error) {
      }
    });

    // Listener para cuando la app va a segundo plano
    App.addListener('pause', () => {
    });
  }

  private async performSyncWithProgress(showProgress: boolean, message: string = 'Sincronizando...'): Promise<any> {
    this.isUpdating = true;
    this.updateProgress = { isDownloading: true, message };

    let loading = null;
    if (showProgress) {
      loading = await this.loadingController.create({
        message,
        spinner: 'dots',
        backdropDismiss: false
      });
      await loading.present();
      this.loading = loading;
    }

    try {
      const result = await LiveUpdates.sync();


      if (loading) {
        await loading.dismiss();
        this.loading = null;
      }

      this.updateProgress = { isDownloading: false };
      this.isUpdating = false;

      return result;
    } catch (error) {

      if (loading) {
        await loading.dismiss();
        this.loading = null;
      }

      this.updateProgress = { isDownloading: false };
      this.isUpdating = false;

      throw error;
    }
  }

  private async showReloadProgress() {
    const loading = await this.loadingController.create({
      message: 'Aplicando actualización...',
      spinner: 'dots',
      backdropDismiss: false
    });
    await loading.present();

    // Dar tiempo para mostrar el loading antes de recargar
    setTimeout(() => {
      loading.dismiss();
    }, 1000);
  }

  private async showUpdateAvailableToast() {
    const toast = await this.toastController.create({
      message: '✨ Nueva actualización disponible',
      duration: 3000,
      position: 'top',
      color: 'primary',
      buttons: [
        {
          text: 'Aplicar',
          handler: () => {
            this.applyPendingUpdate();
          }
        },
        {
          text: 'Después',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }

  private async showUpdatePrompt() {
    const alert = await this.alertController.create({
      header: 'Actualización Disponible',
      message: 'Hay una nueva versión disponible. ¿Deseas aplicarla ahora?',
      backdropDismiss: false,
      buttons: [
        {
          text: 'Después',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Actualizar',
          handler: () => {
            this.applyPendingUpdate();
          }
        }
      ]
    });
    await alert.present();
  }

  // Métodos públicos mejorados

  async setDynamicConfig(config: {
    channel?: string;
    appId?: string;
    maxVersions?: number;
  }) {
    if (!Capacitor.isNativePlatform()) {
      return null;
    }

    try {
      await LiveUpdates.setConfig(config);

      // Verificar inmediatamente después de cambiar configuración
      const result = await this.performSyncWithProgress(false);

      return result;
    } catch (error) {
      throw error;
    }
  }

  async getCurrentConfig() {
    if (!Capacitor.isNativePlatform()) return null;

    try {
      const config = await LiveUpdates.getConfig();
      return config;
    } catch (error) {
      return null;
    }
  }

  async manualSync(showProgress: boolean = true) {
    if (!Capacitor.isNativePlatform()) {
      return null;
    }

    if (this.isUpdating) {
      return null;
    }

    try {
      const result = await this.performSyncWithProgress(showProgress, 'Buscando actualizaciones...');

      if (result?.activeApplicationPathChanged) {
        this.pendingUpdate = true;

        if (this.updateStrategy === 'immediate') {
          await this.reload();
        } else {
          await this.showUpdateAvailableToast();
        }
      } else {

        if (showProgress) {
          const toast = await this.toastController.create({
            message: '✅ La app está actualizada',
            duration: 2000,
            position: 'bottom',
            color: 'success'
          });
          await toast.present();
        }
      }

      return result;
    } catch (error) {

      const toast = await this.toastController.create({
        message: '❌ Error verificando actualizaciones',
        duration: 3000,
        position: 'bottom',
        color: 'danger'
      });
      await toast.present();

      return null;
    }
  }

  async reload() {
    if (!Capacitor.isNativePlatform()) return;

    try {
      await this.showReloadProgress();
      await LiveUpdates.reload();
    } catch (error) {
    }
  }

  async applyPendingUpdate() {
    if (this.pendingUpdate && !this.isUpdating) {
      await this.reload();
    } else if (!this.pendingUpdate) {
    }
  }

  // Configuración específica para primera vez en Appflow
  async configureForFirstTimeAppflow(environment: 'production' | 'staging' = 'production') {
    try {

      const config = {
        channel: environment === 'production' ? 'Production' : 'Staging',
        maxVersions: environment === 'staging' ? 5 : 3
      };

      const result = await this.setDynamicConfig(config);

      // Verificar inmediatamente si hay updates disponibles

      if (result?.activeApplicationPathChanged) {
        this.pendingUpdate = true;

        // Para primera vez, mostrar siempre prompt al usuario
        await this.showUpdatePrompt();
      } else {
      }

      return result;
    } catch (error) {
      throw error;
    }
  }

  // Getters mejorados
  hasPendingUpdate(): boolean {
    return this.pendingUpdate;
  }

  isCurrentlyUpdating(): boolean {
    return this.isUpdating;
  }

  getUpdateProgress(): UpdateProgress {
    return this.updateProgress;
  }

  async checkForUpdates(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;

    if (this.isUpdating) {
      return false;
    }

    try {
      const result = await this.performSyncWithProgress(false);

      if (result?.activeApplicationPathChanged) {
        this.pendingUpdate = true;
        return true;
      } else {
        return false;
      }
    } catch (error) {
      return false;
    }
  }

  async checkAndApplyUpdate(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;

    if (this.isUpdating) {
      return false;
    }

    try {
      const result = await this.performSyncWithProgress(true, 'Verificando actualizaciones...');

      if (result?.activeApplicationPathChanged) {
        await this.showReloadProgress();
        await LiveUpdates.reload();
        return true;
      } else {
        return false;
      }
    } catch (error) {
      return false;
    }
  }

  async getDebugInfo() {
    if (!Capacitor.isNativePlatform()) return null;

    try {
      const currentConfig = await this.getCurrentConfig();
      return {
        currentConfig,
        strategy: this.updateStrategy,
        isInitialized: this.isInitialized,
        pendingUpdate: this.pendingUpdate,
        isUpdating: this.isUpdating,
        updateProgress: this.updateProgress,
        platform: Capacitor.getPlatform(),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return null;
    }
  }

  // Método para testing y desarrollo
  async resetAndSync() {
    if (!Capacitor.isNativePlatform()) return null;

    try {

      await LiveUpdates.resetConfig();
      this.pendingUpdate = false;
      this.isUpdating = false;

      // Re-aplicar configuración y sincronizar
      const result = await this.manualSync(true);

      return result;
    } catch (error) {
      return null;
    }
  }
}

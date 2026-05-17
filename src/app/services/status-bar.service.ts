import { Injectable }       from '@angular/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Platform }         from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class StatusBarService {

  constructor(private platform: Platform) {}

  async setLightStatusBar() {
    if (this.platform.is('capacitor')) {
      try {
        // Solo cambia el estilo del texto (compatible con Android 15)
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setOverlaysWebView({ overlay: true });
      } catch (error) {
        console.error('Error setting light status bar:', error);
      }
    }
  }

  async setDarkStatusBar() {
    if (this.platform.is('capacitor')) {
      try {
        // Solo cambia el estilo del texto (compatible con Android 15)
        await StatusBar.setStyle({ style: Style.Light });
        await StatusBar.setOverlaysWebView({ overlay: true });
      } catch (error) {
        console.error('Error setting dark status bar:', error);
      }
    }
  }

  async setCustomStatusBar(textStyle: Style) {
    if (this.platform.is('capacitor')) {
      try {
        // Solo cambia el estilo del texto (compatible con Android 15)
        await StatusBar.setStyle({ style: textStyle });
        await StatusBar.setOverlaysWebView({ overlay: true });
      } catch (error) {
        console.error('Error setting custom status bar:', error);
      }
    }
  }

  async showStatusBar() {
    if (this.platform.is('capacitor')) {
      try {
        await StatusBar.show();
      } catch (error) {
        console.error('Error showing status bar:', error);
      }
    }
  }

  async hideStatusBar() {
    if (this.platform.is('capacitor')) {
      try {
        await StatusBar.hide();
      } catch (error) {
        console.error('Error hiding status bar:', error);
      }
    }
  }
}

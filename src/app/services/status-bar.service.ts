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
        await StatusBar.setBackgroundColor({ color: '#ffffff' });
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setOverlaysWebView({ overlay: false });
      } catch (error) {
      }
    }
  }

  async setDarkStatusBar() {
    if (this.platform.is('capacitor')) {
      try {
        await StatusBar.setBackgroundColor({ color: '#000000' });
        await StatusBar.setStyle({ style: Style.Light });
        await StatusBar.setOverlaysWebView({ overlay: false });
      } catch (error) {
      }
    }
  }

  async setCustomStatusBar(backgroundColor: string, textStyle: Style) {
    if (this.platform.is('capacitor')) {
      try {
        await StatusBar.setBackgroundColor({ color: backgroundColor });
        await StatusBar.setStyle({ style: textStyle });
        await StatusBar.setOverlaysWebView({ overlay: false });
      } catch (error) {
      }
    }
  }

  async showStatusBar() {
    if (this.platform.is('capacitor')) {
      try {
        await StatusBar.show();
      } catch (error) {
      }
    }
  }

  async hideStatusBar() {
    if (this.platform.is('capacitor')) {
      try {
        await StatusBar.hide();
      } catch (error) {
      }
    }
  }
}

import { inject, Injectable }                               from '@angular/core';
import { ModalController, NavController, Platform }         from '@ionic/angular';
import { Subscription }                                     from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BackButtonService {
  private modalCtrl = inject(ModalController);
  private navCtrl = inject(NavController);
  private platform = inject(Platform);

  backButtonSubscribe: Subscription | undefined;

  subscribeBackButton() {
    this.backButtonSubscribe = this.platform.backButton.subscribeWithPriority(
      1,
      async () => {
        const modal = await this.modalCtrl.getTop();
        if (modal) {
          this.modalCtrl.dismiss();
          return;
        }
        this.navCtrl.back();
      }
    );
  }

  backNavigation() {
    const currentUrl = localStorage.getItem('appBuentaxi_currentUrl');
    const previousUrl = localStorage.getItem('appBuentaxi_previousUrl');

    if (
      currentUrl === '/verify-user' ||
      currentUrl === '/login-driver'
    ) {
      this.navCtrl.navigateBack(['/use-mode']);
      return;
    }
    if (
      currentUrl === '/create-user-driver' ||
      currentUrl === '/pre-register-driver'
    ) {
      this.navCtrl.navigateBack(['/verify-user']);
      return;
    }

    if (currentUrl === '/change-password') {
      this.navCtrl.navigateBack(['/login-driver']);
      return;
    }

    this.navCtrl.back();
  }
}

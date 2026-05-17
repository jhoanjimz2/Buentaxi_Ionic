import { Component, inject, ChangeDetectionStrategy, ChangeDetectorRef }                from '@angular/core';
import { Router }                           from '@angular/router';
import { ModalController }                  from '@ionic/angular';
import { Observable, Subscription }         from 'rxjs';
import { AuthService }                      from 'src/app/core/auth/auth.service';
import { DriverResponse }                   from 'src/app/interfaces/auth/verify_code';
import { IonContent, IonIcon }              from '@ionic/angular/standalone';

@Component({
  selector: 'app-user-driver-created',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-driver-created.component.html',
  styleUrls: ['./user-driver-created.component.scss'],
  imports: [
    IonContent,
    IonIcon
  ]
})
export class UserDriverCreatedComponent {
  private router = inject(Router);
  private modalCtrl = inject(ModalController);
  private authService = inject(AuthService);
  private cd = inject(ChangeDetectorRef);

  driverResponse: DriverResponse = {} as DriverResponse;
  subscriptions: Subscription[] = [];

  constructor() {
    this.autoSubscribe(this.authService.getDriverResponse(), v => {
      this.driverResponse = v;
      this.cd.markForCheck();
    });
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  goToLogin() {
    this.modalCtrl.dismiss(true)
    this.router.navigateByUrl('/login-driver', { replaceUrl: true });
  }

}

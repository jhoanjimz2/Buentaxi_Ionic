import { Component, inject, ChangeDetectionStrategy, ChangeDetectorRef }                                                    from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController }                                                      from '@ionic/angular';
import { Observable, Subscription }                                             from 'rxjs';
import { ProfileUser }                                                          from 'src/app/interfaces/driver';
import { ProfileService }                                                       from 'src/app/services/profile.service';
import { IonContent, IonAvatar }                                                from '@ionic/angular/standalone';
import { HeaderModalsComponent }                                                from 'src/app/components/header-modals/header-modals.component';

@Component({
  selector: 'app-profile-driver',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-driver.component.html',
  styleUrls: ['./profile-driver.component.scss'],
  imports: [
    IonContent,
    HeaderModalsComponent,
    IonAvatar,
    ReactiveFormsModule
  ]
})
export class ProfileDriverComponent {
  private formBuilder = inject(FormBuilder);
  private modalCtrl = inject(ModalController);
  private profileService = inject(ProfileService);
  private cd = inject(ChangeDetectorRef);

  form: FormGroup = this.formBuilder.group({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required]),
    identity: new FormControl('', [Validators.required]),
    phone: new FormControl('', [Validators.required]),
  });
  profileDriver: ProfileUser = {} as ProfileUser;
  subscriptions: Subscription[] = [];

  constructor() {
    this.profileService.getProfile().subscribe({
      next: (response) => {
        this.profileService.profile = response;
      }
    });
    this.autoSubscribe(this.profileService.profile, v => {
      if (v) {
        this.profileDriver = v;
        this.form.patchValue({
          name: v.name,
          email: v.email,
          identity: v.identity_number,
          phone: v.phone
        });
        this.cd.markForCheck();
      }
    });
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }


  validatePhone() {
    this.modalCtrl.dismiss()
  }

}

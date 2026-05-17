import { CommonModule }                                                                    from '@angular/common';
import { Component, ViewChild, ElementRef, AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Observable, Subscription }                                                        from 'rxjs';
import { DriverCardComponent }                                                             from 'src/app/components/driver-card/driver-card.component';
import { FormNotRecommendComponent }                                                       from 'src/app/components/form-not-recommend/form-not-recommend.component';
import { FormQualifyComponent }                                                            from 'src/app/components/form-qualify/form-qualify.component';
import { ShareInfoComponent }                                                              from 'src/app/components/share-info/share-info.component';
import { MyDevice }                                                                        from 'src/app/interfaces/my-device';
import { CommentQualify, ProfileDriver }                                                   from 'src/app/interfaces/qualify';
import { TypeActionDriver }                                                                from 'src/app/interfaces/type-action';
import { CommentsQualifyService }                                                          from 'src/app/services/comments-qualify.service';
import { QualifyService }                                                                  from 'src/app/services/qualify.service';
import { ShareImageService }                                                               from 'src/app/services/share-image.service';

@Component({
  selector: 'app-drivers-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './drivers-found.component.html',
  styleUrls: ['./drivers-found.component.scss'],
  imports: [
    DriverCardComponent,
    FormQualifyComponent,
    FormNotRecommendComponent,
    ShareInfoComponent,
    CommonModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DriversFoundComponent implements AfterViewInit {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;

  private qualifyService = inject(QualifyService);
  private commentsQualifyService = inject(CommentsQualifyService);
  private shareImageService = inject(ShareImageService);
  private cd = inject(ChangeDetectorRef);

  swiperInstance: any;

  drivers: ProfileDriver[] = [];
  subscriptions: Subscription[] = [];
  commentsVehicle: CommentQualify[] = [];
  commentsDriver: CommentQualify[] = [];
  driverSelect: ProfileDriver = {} as ProfileDriver;
  myDevice: MyDevice = {} as MyDevice;

  isSharing: boolean = false;
  shareError: string | null = null;

  constructor(){
    this.autoSubscribe(this.qualifyService.getDrivers(), v => { this.drivers = v; this.cd.markForCheck(); });
    this.autoSubscribe(this.qualifyService.getDriverSelect(), v => { this.driverSelect = v; this.cd.markForCheck(); });
    this.autoSubscribe(this.qualifyService.getMyDevice(), v => { this.myDevice = v; this.cd.markForCheck(); });
  }

  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  ngAfterViewInit(): void {
    customElements.whenDefined('swiper-container').then(() => {
      this.swiperInstance = this.swiperContainer.nativeElement.swiper;
    });
  }

  async action(type: TypeActionDriver, driver: ProfileDriver) {
    this.qualifyService.updateTypeQualify(type);
    this.qualifyService.updateDriverSelect(driver);

    if (type === TypeActionDriver.Dislike) {
      this.getCommentsBad();
      this.swiperInstance.slideTo(1, 300);
    }

    if (type === TypeActionDriver.Like) {
      this.getCommentsGood();
      this.swiperInstance.slideTo(1, 300);
    }

    if (type === TypeActionDriver.Share) {
      await this.handleShareAction();
    }
  }
  private async handleShareAction() {
    if (this.isSharing) {
      return;
    }

    this.isSharing = true;
    this.shareError = null;
    this.cd.markForCheck();

    try {
      this.swiperInstance.slideTo(3, 300);
      await new Promise(resolve => setTimeout(resolve, 500));
      if (!this.isShareSlideReady()) {
        throw new Error('El slide de compartir no está listo');
      }
      await this.shareImageService.shareCapturedImage();
    } catch (error) {
      this.shareError = error instanceof Error ? error.message : 'Error desconocido';
    } finally {
      this.swiperInstance.slideTo(0, 300);
      setTimeout(() => {
        this.isSharing = false;
        this.shareError = null;
        this.cd.markForCheck();
      }, 1000);
    }
  }

  private isShareSlideReady(): boolean {
    const shareContainer = document.getElementById('imgShared');
    if (!shareContainer) {
      return false;
    }

    const isVisible = shareContainer.offsetWidth > 0 && shareContainer.offsetHeight > 0;
    if (!isVisible) {
      return false;
    }
    return true;
  }
  async shareWithRetry(maxRetries: number = 2) {
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        await this.handleShareAction();
        return;

      } catch (error) {
        attempt++;
        if (attempt >= maxRetries) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }
  }

  back() {
    this.swiperInstance.slideTo(0, 300);
  }

  backNotRecommend() {
    this.swiperInstance.slideTo(1, 300);
  }

  notRecommend() {
    this.swiperInstance.slideTo(2, 300);
  }

  getCommentsBad() {
    this.commentsQualifyService.getCommentsBad().subscribe({
      next: (response) => {
        this.commentsVehicle = response.vehicle;
        this.commentsDriver = response.driver;
        this.cd.markForCheck();
      }
    });
  }

  getCommentsGood() {
    this.commentsQualifyService.getCommentsGood().subscribe({
      next: (response) => {
        this.commentsVehicle = response.vehicle;
        this.commentsDriver = response.driver;
        this.cd.markForCheck();
      }
    });
  }
  get isSharingInProgress(): boolean {
    return this.isSharing;
  }
  get hasShareError(): boolean {
    return this.shareError !== null;
  }
}

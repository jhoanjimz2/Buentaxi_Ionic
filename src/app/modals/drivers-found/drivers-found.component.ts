import { CommonModule }                                                                    from '@angular/common';
import { Component, ViewChild, ElementRef, AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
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

  swiperInstance: any;

  drivers: ProfileDriver[] = [];
  subscriptions: Subscription[] = [];
  commentsVehicle: CommentQualify[] = [];
  commentsDriver: CommentQualify[] = [];
  driverSelect: ProfileDriver = {} as ProfileDriver;
  myDevice: MyDevice = {} as MyDevice;

  constructor(){
    this.autoSubscribe(this.qualifyService.getDrivers(), v => this.drivers = v);
    this.autoSubscribe(this.qualifyService.getDriverSelect(), v => this.driverSelect = v);
    this.autoSubscribe(this.qualifyService.getMyDevice(), v => this.myDevice = v);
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
      this.swiperInstance.slideTo(3, 300);
      await this.shareImageService.shareCapturedImage();
      this.swiperInstance.slideTo(0, 300);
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
      next:(response)=> {
        this.commentsVehicle = response.vehicle
        this.commentsDriver = response.driver;
      }
    })
  }
  getCommentsGood() {
    this.commentsQualifyService.getCommentsGood().subscribe({
      next:(response)=> {
        this.commentsVehicle = response.vehicle
        this.commentsDriver = response.driver;
      }
    })
  }
}

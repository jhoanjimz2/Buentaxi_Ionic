import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { RideAceptedQualifyComponent } from './ride-acepted-qualify.component';

describe('RideAceptedQualifyComponent', () => {
  let component: RideAceptedQualifyComponent;
  let fixture: ComponentFixture<RideAceptedQualifyComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RideAceptedQualifyComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(RideAceptedQualifyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

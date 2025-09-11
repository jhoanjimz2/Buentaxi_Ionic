import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvailableRidesPage } from './available-rides.page';

describe('AvailableRidesPage', () => {
  let component: AvailableRidesPage;
  let fixture: ComponentFixture<AvailableRidesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AvailableRidesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

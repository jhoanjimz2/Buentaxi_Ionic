import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RidesHistoryPage } from './rides-history.page';

describe('RidesHistoryPage', () => {
  let component: RidesHistoryPage;
  let fixture: ComponentFixture<RidesHistoryPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RidesHistoryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

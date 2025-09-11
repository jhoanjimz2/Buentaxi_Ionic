import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreRegisterDriverPage } from './pre-register-driver.page';

describe('PreRegisterDriverPage', () => {
  let component: PreRegisterDriverPage;
  let fixture: ComponentFixture<PreRegisterDriverPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PreRegisterDriverPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

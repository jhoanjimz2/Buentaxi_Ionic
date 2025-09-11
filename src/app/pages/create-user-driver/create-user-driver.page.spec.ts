import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateUserDriverPage } from './create-user-driver.page';

describe('CreateUserDriverPage', () => {
  let component: CreateUserDriverPage;
  let fixture: ComponentFixture<CreateUserDriverPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateUserDriverPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

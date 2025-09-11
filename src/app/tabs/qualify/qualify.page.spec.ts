import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QualifyPage } from './qualify.page';

describe('QualifyPage', () => {
  let component: QualifyPage;
  let fixture: ComponentFixture<QualifyPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(QualifyPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

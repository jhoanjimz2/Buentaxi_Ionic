import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UseModePage } from './use-mode.page';

describe('UseModePage', () => {
  let component: UseModePage;
  let fixture: ComponentFixture<UseModePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UseModePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { CommonModule }                               from '@angular/common';
import { Component, Input, ChangeDetectionStrategy }  from '@angular/core';
import { IonIcon }                                    from "@ionic/angular/standalone";

@Component({
  selector: 'app-button-tab',
  templateUrl: './button-tab.component.html',
  styleUrls: ['./button-tab.component.scss'],
  imports: [IonIcon, CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ButtonTabComponent {
  @Input() iconName: string = '';
  @Input() routeTab: string = '';
  @Input() currentTab: string = '';

  isActive(): boolean {
    return this.currentTab === this.routeTab;
  }
}

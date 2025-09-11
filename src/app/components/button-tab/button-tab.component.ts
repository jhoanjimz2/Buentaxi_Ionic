import { CommonModule }                               from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { IonIcon }                                    from "@ionic/angular/standalone";

@Component({
  selector: 'app-button-tab',
  templateUrl: './button-tab.component.html',
  styleUrls: ['./button-tab.component.scss'],
  imports: [IonIcon, CommonModule]
})
export class ButtonTabComponent implements OnChanges {
  visibleState: 'visible' | 'invisible' | 'hidden' = 'hidden';

  @Input() iconName: string = '';
  @Input() routeTab: string = '';
  @Input() currentTab: string = '';

  ngOnChanges(changes: SimpleChanges): void {
    if ('currentTab' in changes) {
      this.updateVisibility();
    }
  }

  isActive(): boolean {
    return this.currentTab === this.routeTab;
  }

  updateVisibility(): void {
    if (this.isActive()) {
      this.visibleState = 'invisible';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this.visibleState = 'visible';
        });
      });
    } else if (this.visibleState === 'visible') {
      this.visibleState = 'invisible';
      setTimeout(() => {
        this.visibleState = 'hidden';
      }, 500);
    }
  }

}

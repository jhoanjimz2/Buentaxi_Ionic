import { Component, ViewChild, AfterViewInit, inject } from '@angular/core';
import { MenuTabsService }                             from '../services/menu-tabs.service';
import { MenuTab }                                     from '../interfaces/menu-tabs';
import { Observable, Subscription }                    from 'rxjs';
import { ButtonTabComponent }                          from '../components/button-tab/button-tab.component';
import { TabBarComponent }                             from '../components/tab-bar/tab-bar.component';
import { IonTabButton, IonTabBar, IonTabs }            from '@ionic/angular/standalone';
import { CommonModule }                                from '@angular/common';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, TabBarComponent, ButtonTabComponent, CommonModule],
})
export class TabsPage implements AfterViewInit {
  @ViewChild(IonTabs) tabs!: IonTabs;
  private menuTabsService = inject(MenuTabsService);

  subscriptions: Subscription[] = [];
  menu: MenuTab[] = [];
  currentTab = '';

  constructor() {
    this.autoSubscribe(this.menuTabsService.getMenuData(), v => this.menu = v);
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  ngAfterViewInit() {
    this.currentTab = this.tabs.getSelected()!;
    this.tabs.ionTabsWillChange.subscribe((event: any) => {
      this.currentTab = event.tab;
    });
  }

  isActive(tabName: string): boolean {
    return this.currentTab === tabName;
  }
}

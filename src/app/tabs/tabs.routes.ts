import { Routes }            from '@angular/router';
import { TabsPage }          from './tabs.page';
import { tabsRedirectGuard } from '../guards/tabs-redirect.guard';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: '',
        canActivate: [tabsRedirectGuard],
        loadComponent: () => import('../components/blank/blank.component').then(m => m.BlankComponent)
      },
      {
        path: 'quote',
        loadComponent: () => import('./quote/quote.page').then(m => m.QuotePage)
      },
      {
        path: 'coming-soon',
        loadComponent: () => import('./coming-soon-tab/coming-soon-tab.component').then(m => m.ComingSoonTabComponent)
      },
      {
        path: 'qualify',
        loadComponent: () => import('./qualify/qualify.page').then(m => m.QualifyPage)
      },
      {
        path: 'see-more',
        loadComponent: () => import('./see-more/see-more.page').then(m => m.SeeMorePage)
      },
      {
        path: 'available-rides',
        loadComponent: () => import('./available-rides/available-rides.page').then(m => m.AvailableRidesPage)
      },
      {
        path: 'rides-history',
        loadComponent: () => import('./rides-history/rides-history.page').then(m => m.RidesHistoryPage)
      }
    ]
  }
];

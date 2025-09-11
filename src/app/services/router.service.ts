import { inject, Injectable }            from '@angular/core';
import { Router, NavigationEnd }         from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class RouterService {
  private router = inject(Router);
  currentTitle = '';

  async getUrlsRouter() {
    localStorage.setItem('appBuentaxi_currentUrl', this.router.url);
    this.router.events.subscribe(async (event) => {
      if (event instanceof NavigationEnd) {
        const currentUrl = localStorage.getItem('appBuentaxi_currentUrl');
        if (currentUrl !== '/')
          localStorage.setItem('appBuentaxi_previousUrl', currentUrl!);

        localStorage.setItem('appBuentaxi_currentUrl', event.url);
        this.getNavPage(event.url);
      }
    });
  }

  getNavPage(url: string) {
    let data = { PAGINA: url };
    if (url.includes('?')) {
      const arrayUrl = url.split('?');
      data = { PAGINA: arrayUrl[0] };
    }
  }
}

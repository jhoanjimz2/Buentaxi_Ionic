import { Injectable }                       from '@angular/core';
import Echo, { EchoOptions }                from 'laravel-echo';
import Pusher, { Options as PusherOptions } from 'pusher-js';
import { environment }                      from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EchoService {
  public echo: Echo<'pusher'>;

  constructor() {
    (window as any).Pusher = Pusher;

    const options: EchoOptions<'pusher'> & Partial<PusherOptions> = {
      broadcaster: 'pusher',
      key: environment.echo.key,
      wsHost: environment.echo.wsHost,
      wsPort: environment.echo.wsPort,
      wssPort: environment.echo.wssPort,
      forceTLS: environment.echo.forceTLS,
      disableStats: environment.echo.disableStats,
      enabledTransports: environment.echo.transports as ('ws' | 'wss')[],
      cluster: environment.echo.cluster,
    };

    this.echo = new Echo(options);

    const pusher = (this.echo.connector.pusher as Pusher);

    pusher.connection.bind('message', (message: any) => {
      // console.log(message);
    });
  }

  listen(channelName: string, eventName: string, callback: (data: any) => void) {
    this.echo.channel(channelName).listen(eventName, callback);
  }

  disconnect() {
    this.echo.disconnect();
  }
}

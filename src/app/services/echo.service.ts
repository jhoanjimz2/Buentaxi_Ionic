import { inject, Injectable }      from '@angular/core';
import { HttpClient }              from '@angular/common/http';
import Echo                        from 'laravel-echo';
import Pusher                      from 'pusher-js';
import { environment }             from 'src/environments/environment';
import { RidesService }            from './rides.service';
import { RideNotificationService } from './ride-notification.service';
import { NativeAudio }             from '@capacitor-community/native-audio';
import { ModalController }         from '@ionic/angular';
import { map }                     from 'rxjs';
import { RespGetRide }             from '../interfaces/rides/rides';

@Injectable({
  providedIn: 'root',
})
export class EchoService {
  public echo!: Echo<'reverb'>;
  private ridesService = inject(RidesService);
  private rideNotificationService = inject(RideNotificationService);
  private modalCtrl = inject(ModalController);
  private http = inject(HttpClient);
  private audioLoaded = false;

  constructor() {
    this.initializeAudio();
  }

  private async initializeAudio() {
    try {
      await NativeAudio.preload({
        assetId: 'notification',
        assetPath: 'notification.mp3',
        audioChannelNum: 1,
        isUrl: false
      });
      this.audioLoaded = true;
    } catch (error) {
      console.error('Error loading audio:', error);
    }
  }

  conected() {
    (window as any).Pusher = Pusher;
    this.echo = new Echo({
      broadcaster: 'reverb',
      key: environment.echo.key,
      wsHost: environment.echo.wsHost,
      wsPort: environment.echo.wsPort,
      wssPort: environment.echo.wssPort,
      forceTLS: environment.echo.forceTLS,
      enabledTransports: environment.echo.transports as ['ws', 'wss']
    });
  }

  listen(channelName: string, eventName: string, callback: (data: any) => void) {
    const channel = this.echo.channel(channelName);
    channel.listen(eventName, (data: any) => {
      callback(data);
    });
  }

  disconnect() {
    this.echo?.disconnect();
  }

  private async playNotificationSound() {
    if (this.audioLoaded) {
      try {
        await NativeAudio.play({
          assetId: 'notification',
        });
      } catch (error) {
        console.error('Error playing audio:', error);
      }
    }
  }

  conectRides() {
    this.listen('rides', '.RideStatusChanged', (data) => {
      const notifyStatuses = ['CANCELED', 'REQUESTED', 'ACCEPTED'];
      if (notifyStatuses.includes(data.status)) {
        this.playNotificationSound();
        this.ridesService.updateRidesInBackground(false);
        if (data.status === 'REQUESTED' && data.id) {
          this.getRide(data.id).subscribe({
            next: (ride) => {
              this.rideNotificationService.addNotification(ride!);
            }
          });
        }
      }
    });
  }

  getRide(idRide: string) {
    return this.http.get<RespGetRide>(`${environment.apiNew}/rides/${idRide}`)
      .pipe(
        map((response: RespGetRide) => response.data)
      );
  }
}

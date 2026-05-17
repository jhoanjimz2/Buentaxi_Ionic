import { CommonModule }      from '@angular/common';
import { Component, Input, ChangeDetectionStrategy }  from '@angular/core';
import { IonicModule }       from '@ionic/angular';
import { Ride }              from 'src/app/interfaces/rides/rides';
import { FormattNumberPipe } from 'src/app/pipes/formatt-number.pipe';

@Component({
  selector: 'app-new-ride-notification',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './new-ride-notification.component.html',
  styleUrls: ['./new-ride-notification.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    FormattNumberPipe
  ]
})
export class NewRideNotificationComponent {
  @Input() ride?: Ride;

  getTimeAgo(created_at: Date): string {
    if (!created_at) return 'Ahora';

    const now = new Date().getTime();
    const createdTime = new Date(created_at).getTime();
    const diffInMinutes = Math.floor((now - createdTime) / 60000);

    if (diffInMinutes < 1) return 'Ahora';
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `Hace ${diffInHours}h`;

    return `Hace ${Math.floor(diffInHours / 24)}d`;
  }
}

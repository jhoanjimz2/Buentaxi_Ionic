import { Injectable }                  from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Ride }                        from '../interfaces/rides/rides';

export interface RideNotification {
  ride: Ride;
  isRead: boolean;
  timestamp: Date;
  id: string;
}

@Injectable({
  providedIn: 'root'
})
export class RideNotificationService {
  private notificationsSubject = new BehaviorSubject<RideNotification[]>([]);
  public notifications$: Observable<RideNotification[]> = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$: Observable<number> = this.unreadCountSubject.asObservable();

  constructor() {}

  addNotification(ride: Ride): void {
    const currentNotifications = this.notificationsSubject.value;

    const existingIndex = currentNotifications.findIndex(n => n?.ride?.id === ride?.id);

    if (existingIndex === -1) {
      const newNotification: RideNotification = {
        ride: ride,
        isRead: false,
        timestamp: new Date(),
        id: `notification_${ride.id}_${Date.now()}`
      };

      const updatedNotifications = [newNotification, ...currentNotifications];
      this.notificationsSubject.next(updatedNotifications);
      this.updateUnreadCount(updatedNotifications);
    }
  }

  // Marcar una notificación como leída
  markAsRead(notificationId: string): void {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map(notification => {
      if (notification.id === notificationId) {
        return { ...notification, isRead: true };
      }
      return notification;
    });

    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount(updatedNotifications);
  }

  markAsReadByRideId(rideId: number): void {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map((notification: any) => {
      if (notification.ride.id === rideId) {
        return { ...notification, isRead: true };
      }
      return notification;
    });

    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount(updatedNotifications);
  }

  getNotifications(): RideNotification[] {
    return this.notificationsSubject.value;
  }

  getUnreadNotifications(): RideNotification[] {
    return this.notificationsSubject.value.filter(n => !n.isRead);
  }

  getUnreadCount(): number {
    return this.unreadCountSubject.value;
  }

  clearAllNotifications(): void {
    this.notificationsSubject.next([]);
    this.unreadCountSubject.next(0);
  }

  removeOldNotifications(hoursOld: number = 24): void {
    const currentNotifications = this.notificationsSubject.value;
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - hoursOld);

    const filteredNotifications = currentNotifications.filter(
      notification => notification.timestamp > cutoffTime
    );

    this.notificationsSubject.next(filteredNotifications);
    this.updateUnreadCount(filteredNotifications);
  }

  markAllAsRead(): void {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map(notification => ({
      ...notification,
      isRead: true
    }));

    this.notificationsSubject.next(updatedNotifications);
    this.unreadCountSubject.next(0);
  }

  private updateUnreadCount(notifications: RideNotification[]): void {
    const unreadCount = notifications.filter(n => !n.isRead).length;
    this.unreadCountSubject.next(unreadCount);
  }

  findNotificationByRideId(rideId: number): RideNotification | undefined {
    return this.notificationsSubject.value.find((n: any) => n.ride.id === rideId);
  }
}

import { Component, EventEmitter, OnInit, Output, OnDestroy, ChangeDetectionStrategy, signal } from '@angular/core';

@Component({
  selector: 'app-countdown-timer',
  templateUrl: './countdown-timer.component.html',
  styleUrls: ['./countdown-timer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CountdownTimerComponent implements OnInit, OnDestroy {
  timeLeft = signal<number>(60);
  intervalId: any;

  @Output() finished = new EventEmitter<boolean>();

  ngOnInit() {
    this.startCountdown();
  }

  startCountdown() {
    this.clearCountdown();
    this.intervalId = setInterval(() => {
      if (this.timeLeft() > 0) {
        this.timeLeft.update(v => v - 1);
        this.finished.emit(false);
      } else {
        this.finished.emit(true);
        this.clearCountdown();
      }
    }, 1000);
  }

  restart() {
    this.timeLeft.set(60);
    this.startCountdown();
  }

  stop() {
    this.clearCountdown();
  }

  private clearCountdown() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  ngOnDestroy() {
    this.clearCountdown();
  }
}

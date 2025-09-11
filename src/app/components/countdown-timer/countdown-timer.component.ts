import { Component, EventEmitter, OnInit, Output, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-countdown-timer',
  templateUrl: './countdown-timer.component.html',
  styleUrls: ['./countdown-timer.component.scss']
})
export class CountdownTimerComponent implements OnInit, OnDestroy {
  timeLeft: number = 60;
  intervalId: any;

  @Output() finished = new EventEmitter<boolean>();

  ngOnInit() {
    this.startCountdown();
  }

  startCountdown() {
    this.intervalId = setInterval(() => {
      if (this.timeLeft > 0) {
        this.timeLeft--;
        this.finished.emit(false);
      } else {
        this.finished.emit(true);
        clearInterval(this.intervalId);
      }
    }, 1000);
  }

  restart() {
    this.timeLeft = 60;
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
    clearInterval(this.intervalId);
  }
}

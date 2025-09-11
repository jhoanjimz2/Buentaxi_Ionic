import { CommonModule } from '@angular/common';
import { Component }    from '@angular/core';

@Component({
  selector: 'app-radar',
  templateUrl: './radar.component.html',
  styleUrls: ['./radar.component.scss'],
  imports: [
    CommonModule
  ]
})
export class RadarComponent {
  scaleMarks = Array.from({length: 24}, (_, i) => ({
    angle: i * 15,
    major: i % 3 === 0
  }));

  Math = Math;
}

import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { GameTimerService } from '../../services/game-timer.service';

@Component({
  selector: 'app-item-timer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="timer-wrap">
      <div class="timer-bar-bg">
        <div class="timer-bar" [style.width.%]="barPercent"></div>
      </div>
      <span class="timer-text">{{ displaySeconds }}s</span>
    </div>
  `,
  styles: [`
    .timer-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      direction: ltr;
    }
    .timer-bar-bg {
      flex: 1;
      height: 8px;
      border-radius: 4px;
      background: rgba(255,255,255,0.25);
      overflow: hidden;
    }
    .timer-bar {
      height: 100%;
      border-radius: 4px;
      background: linear-gradient(90deg, #4CAF50, #FFB300, #F44336);
      transition: width 0.1s linear;
    }
    .timer-text {
      font-size: 18px;
      font-weight: 700;
      color: white;
      min-width: 48px;
      text-align: left;
    }
  `],
})
export class ItemTimerComponent implements OnInit, OnDestroy {
  @Input() maxSeconds = 60;

  elapsed = 0;
  private sub: Subscription | null = null;

  constructor(private timer: GameTimerService) {}

  ngOnInit(): void {
    this.sub = this.timer.elapsed$.subscribe((ms) => {
      this.elapsed = ms;
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get displaySeconds(): string {
    return (this.elapsed / 1000).toFixed(1);
  }

  get barPercent(): number {
    const pct = (this.elapsed / (this.maxSeconds * 1000)) * 100;
    return Math.min(pct, 100);
  }
}

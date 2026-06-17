import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ItemTimerComponent } from '../../item-timer/item-timer.component';
import { GameTimerService } from '../../../services/game-timer.service';
import { CombinationBoard } from '../../../data/assessment-boards.data';
import { ItemResponse } from '../../../models/game-session.model';

type MarkState = 'idle' | 'correct' | 'wrong' | 'self';

export interface CombinationBoardResult {
  boardIndex: number;
  boardLabel: string;
  items: ItemResponse[];
}

@Component({
  selector: 'app-combination-board',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, ItemTimerComponent],
  template: `
    <div class="combo-board" dir="rtl">
      <div class="inst-banner">
        <span class="inst-student">👦 לתלמיד: <strong>קרא את הצרופים</strong></span>
        <span class="inst-teacher">📋 לבודק: {{ board.vowelGroup }} | סמן נכון / שגוי</span>
      </div>
      <div class="board-header">
        <div class="board-info">
          <span class="board-num">{{ board.label }}</span>
          <span class="vowel-group">{{ board.vowelGroup }}</span>
        </div>
        <div class="item-progress">{{ currentIndex + 1 }} / {{ board.items.length }}</div>
      </div>

      <div class="main-area">
        <div class="progress-dots">
          @for (item of board.items; track item.id; let i = $index) {
            <div
              class="dot"
              [class.done]="i < currentIndex"
              [class.current]="i === currentIndex"
              [class.correct]="responses[i]?.isCorrect"
              [class.self-corrected]="responses[i]?.isSelfCorrected"
              [class.wrong]="responses[i] && !responses[i]?.isCorrect && !responses[i]?.isSelfCorrected"
            ></div>
          }
        </div>

        <div class="combo-display" [class.pop-in]="animating" [class.flash-correct]="markState === 'correct'" [class.flash-self]="markState === 'self'" [class.flash-wrong]="markState === 'wrong'">
          {{ currentItem?.display }}
        </div>

        <div class="mark-row">
          <button
            class="mark-btn correct-btn"
            [disabled]="answered"
            (click)="mark(true, false)"
          >
            <span class="mark-icon">✓</span>
            <span class="mark-label">נכון</span>
          </button>
          <button
            class="mark-btn self-btn"
            [disabled]="answered"
            (click)="mark(false, true)"
          >
            <span class="mark-icon">↻</span>
            <span class="mark-label">תיקון עצמי</span>
          </button>
          <button
            class="mark-btn wrong-btn"
            [disabled]="answered"
            (click)="mark(false, false)"
          >
            <span class="mark-icon">✗</span>
            <span class="mark-label">שגוי</span>
          </button>
        </div>

        <div class="timer-row">
          <app-item-timer [maxSeconds]="10"></app-item-timer>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .combo-board {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .inst-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 18px;
      background: rgba(0,0,0,0.22);
      border-bottom: 1px solid rgba(255,255,255,0.1);
      gap: 10px;
      flex-wrap: wrap;
    }
    .inst-student { font-size: 14px; color: #90CAF9; }
    .inst-teacher { font-size: 12px; color: rgba(255,179,0,0.85); }
    .board-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 20px;
      background: rgba(0,0,0,0.2);
    }
    .board-info { display: flex; flex-direction: column; }
    .board-num { font-size: 15px; font-weight: 700; color: white; }
    .vowel-group { font-size: 12px; color: rgba(255,255,255,0.65); }
    .item-progress { font-size: 15px; color: rgba(255,255,255,0.8); }

    .main-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 24px;
      padding: 16px;
    }
    .progress-dots {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .dot {
      width: 10px; height: 10px;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      transition: all 0.3s;
    }
    .dot.done.correct { background: #4CAF50; }
    .dot.done.self-corrected { background: #FFB300; }
    .dot.done.wrong { background: #F44336; }
    .dot.current { background: white; transform: scale(1.3); box-shadow: 0 0 8px rgba(255,255,255,0.6); }

    .combo-display {
      font-size: clamp(100px, 18vw, 180px);
      font-weight: 900;
      color: white;
      line-height: 1;
      text-shadow: 0 4px 24px rgba(0,0,0,0.35);
      font-family: 'Rubik', sans-serif;
      transition: color 0.2s;
    }
    .combo-display.pop-in { animation: popIn 0.3s ease; }
    .combo-display.flash-correct { color: #A5D6A7; }
    .combo-display.flash-wrong   { color: #EF9A9A; }
    .combo-display.flash-self    { color: #FFE082; }
    @keyframes popIn {
      0% { transform: scale(0.6); opacity: 0; }
      80% { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }

    .mark-row {
      display: flex;
      gap: 24px;
    }
    .mark-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100px;
      height: 90px;
      border-radius: 20px;
      border: 3px solid transparent;
      cursor: pointer;
      font-family: 'Rubik', sans-serif;
      transition: all 0.18s;
      gap: 4px;
    }
    .mark-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .mark-icon { font-size: 32px; font-weight: 900; line-height: 1; }
    .mark-label { font-size: 16px; font-weight: 700; }

    .correct-btn {
      background: rgba(46,125,50,0.35);
      border-color: #4CAF50;
      color: #A5D6A7;
    }
    .correct-btn:hover:not(:disabled) {
      background: rgba(46,125,50,0.65);
      transform: scale(1.06);
    }

    .self-btn {
      background: rgba(230,115,0,0.35);
      border-color: #FFB300;
      color: #FFE082;
    }
    .self-btn:hover:not(:disabled) {
      background: rgba(230,115,0,0.65);
      transform: scale(1.06);
    }

    .wrong-btn {
      background: rgba(198,40,40,0.35);
      border-color: #F44336;
      color: #EF9A9A;
    }
    .wrong-btn:hover:not(:disabled) {
      background: rgba(198,40,40,0.65);
      transform: scale(1.06);
    }

    .timer-row { width: 260px; }
  `],
})
export class CombinationBoardComponent implements OnInit, OnChanges, OnDestroy {
  @Input() board!: CombinationBoard;
  @Output() boardDone = new EventEmitter<CombinationBoardResult>();

  currentIndex = 0;
  animating = false;
  answered = false;
  markState: MarkState = 'idle';
  responses: (ItemResponse | null)[] = [];

  constructor(private timer: GameTimerService) {}

  ngOnInit(): void {
    if (this.board) this.reinitialize();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['board'] && !changes['board'].firstChange && this.board) {
      this.reinitialize();
    }
  }

  ngOnDestroy(): void {
    this.timer.reset();
  }

  private reinitialize(): void {
    this.currentIndex = 0;
    this.animating = false;
    this.answered = false;
    this.markState = 'idle';
    this.responses = new Array(this.board.items.length).fill(null);
    this.timer.reset();
    this.showCurrentItem();
  }

  get currentItem() {
    return this.board.items[this.currentIndex] ?? null;
  }

  mark(isCorrect: boolean, isSelfCorrected = false): void {
    if (this.answered || !this.currentItem) return;
    const elapsed = this.timer.stop();
    this.answered = true;
    this.markState = isSelfCorrected ? 'self' : isCorrect ? 'correct' : 'wrong';

    this.responses[this.currentIndex] = {
      itemId: this.currentItem.id,
      displayValue: this.currentItem.display,
      responseTimeMs: elapsed,
      isCorrect,
      isSelfCorrected,
      interactionMode: 'teacher_marked',
    };

    setTimeout(() => this.advance(), 700);
  }

  private advance(): void {
    this.currentIndex++;
    if (this.currentIndex >= this.board.items.length) {
      this.emit();
      return;
    }
    this.showCurrentItem();
  }

  private showCurrentItem(): void {
    this.answered = false;
    this.markState = 'idle';
    this.animating = false;
    setTimeout(() => {
      this.animating = true;
      this.timer.start();
    }, 50);
  }

  private emit(): void {
    const items = this.responses.filter(Boolean) as ItemResponse[];
    this.boardDone.emit({
      boardIndex: this.board.boardIndex,
      boardLabel: this.board.label,
      items,
    });
  }
}

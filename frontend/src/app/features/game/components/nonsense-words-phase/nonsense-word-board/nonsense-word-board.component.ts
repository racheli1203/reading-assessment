import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ItemTimerComponent } from '../../item-timer/item-timer.component';
import { TeacherPanelComponent, TeacherDecision } from '../../teacher-panel/teacher-panel.component';
import { GameTimerService } from '../../../services/game-timer.service';
import { NonsenseWordBoard, NONSENSE_WORD_ERROR_TYPES } from '../../../data/assessment-boards.data';
import { ItemResponse } from '../../../models/game-session.model';

export interface NonsenseBoardResult {
  boardIndex: number;
  boardLabel: string;
  items: ItemResponse[];
}

@Component({
  selector: 'app-nonsense-word-board',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    ItemTimerComponent,
    TeacherPanelComponent,
  ],
  template: `
    <div class="nsw-board" dir="rtl">
      <!-- Instruction banner -->
      <div class="inst-banner">
        <span class="inst-student">👦 לתלמיד: <strong>קרא את המילים</strong></span>
        <span class="inst-teacher">📋 לבודק: סמן מפענחת/מצרפת או תבניתית/גלובלית + תיקון עצמי</span>
      </div>

      <!-- Student area -->
      <div class="student-area">
        <div class="board-info">
          <span class="board-label">{{ board.label }}</span>
          <span class="board-desc">{{ board.description }}</span>
        </div>

        <div class="progress-dots">
          @for (item of board.items; track item.id; let i = $index) {
            <div
              class="dot"
              [class.done]="i < currentIndex"
              [class.current]="i === currentIndex"
              [class.correct]="responses[i]?.isCorrect"
              [class.wrong]="responses[i] && !responses[i]?.isCorrect"
            ></div>
          }
        </div>

        <div class="word-display" [class.pop-in]="animating">
          {{ currentItem?.display }}
        </div>

        <div class="word-list">
          @for (item of board.items; track item.id; let i = $index) {
            <span
              class="word-chip"
              [class.current]="i === currentIndex"
              [class.done-correct]="responses[i]?.isCorrect"
              [class.done-wrong]="responses[i] && !responses[i]?.isCorrect"
            >
              {{ item.display }}
              @if (responses[i]?.isCorrect) { ✓ }
              @else if (responses[i] && !responses[i]?.isCorrect) { ✗ }
            </span>
          }
        </div>

        <div class="timer-row">
          <app-item-timer [maxSeconds]="30"></app-item-timer>
        </div>
      </div>

      <!-- Teacher panel -->
      <app-teacher-panel
        [disabled]="currentIndex >= board.items.length"
        [showErrorType]="true"
        [showReadingStrategy]="true"
        [errorTypes]="errorTypes"
        (decision)="onDecision($event)"
        (skip)="onSkip()"
      ></app-teacher-panel>
    </div>
  `,
  styles: [`
    .nsw-board { display: flex; flex-direction: column; height: 100%; }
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
    .student-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 16px;
    }
    .board-info { text-align: center; }
    .board-label { font-size: 18px; font-weight: 700; color: white; display: block; }
    .board-desc { font-size: 13px; color: rgba(255,255,255,0.65); display: block; }
    .progress-dots { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
    .dot {
      width: 10px; height: 10px;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      transition: all 0.3s;
    }
    .dot.done.correct { background: #4CAF50; }
    .dot.done.wrong { background: #F44336; }
    .dot.current { background: #FFB300; transform: scale(1.3); box-shadow: 0 0 8px #FFB300; }

    .word-display {
      font-size: clamp(80px, 14vw, 160px);
      font-weight: 900;
      color: white;
      line-height: 1;
      text-shadow: 0 4px 24px rgba(0,0,0,0.35);
      font-family: 'Rubik', sans-serif;
    }
    .word-display.pop-in { animation: popIn 0.3s ease; }
    @keyframes popIn {
      0% { transform: scale(0.6); opacity: 0; }
      80% { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }

    .word-list {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
      max-width: 600px;
    }
    .word-chip {
      font-size: 16px;
      font-family: 'Rubik', sans-serif;
      padding: 4px 12px;
      border-radius: 20px;
      border: 2px solid rgba(255,255,255,0.3);
      color: rgba(255,255,255,0.6);
      transition: all 0.3s;
    }
    .word-chip.current {
      color: white;
      border-color: #FFB300;
      background: rgba(255,179,0,0.2);
      font-weight: 700;
    }
    .word-chip.done-correct { color: #A5D6A7; border-color: #4CAF50; background: rgba(76,175,80,0.15); }
    .word-chip.done-wrong { color: #EF9A9A; border-color: #F44336; background: rgba(244,67,54,0.15); }
    .timer-row { width: 260px; }
  `],
})
export class NonsenseWordBoardComponent implements OnInit, OnChanges, OnDestroy {
  @Input() board!: NonsenseWordBoard;
  @Output() boardDone = new EventEmitter<NonsenseBoardResult>();

  readonly errorTypes = [...NONSENSE_WORD_ERROR_TYPES];

  currentIndex = 0;
  animating = false;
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
    this.responses = new Array(this.board.items.length).fill(null);
    this.timer.reset();
    this.showCurrentItem();
  }

  get currentItem() {
    return this.board.items[this.currentIndex] ?? null;
  }

  onDecision(decision: TeacherDecision): void {
    if (!this.currentItem) return;
    const elapsed = this.timer.stop();
    this.responses[this.currentIndex] = {
      itemId: this.currentItem.id,
      displayValue: this.currentItem.display,
      responseTimeMs: elapsed,
      isCorrect: decision.isCorrect,
      isSelfCorrected: decision.isSelfCorrected,
      interactionMode: 'teacher_marked',
      errorType: decision.errorType,
      teacherNotes: decision.teacherNotes,
      readingStrategy: decision.readingStrategy ?? null,
    };
    this.advance();
  }

  onSkip(): void {
    if (!this.currentItem) return;
    this.timer.stop();
    this.responses[this.currentIndex] = {
      itemId: this.currentItem.id,
      displayValue: this.currentItem.display,
      responseTimeMs: 0,
      isCorrect: false,
      isSelfCorrected: false,
      interactionMode: 'teacher_marked',
      errorType: 'skipped',
    };
    this.advance();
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

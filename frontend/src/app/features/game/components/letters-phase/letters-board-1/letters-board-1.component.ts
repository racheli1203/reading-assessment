import {
  Component,
  OnInit,
  OnDestroy,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { GameStateService } from '../../../services/game-state.service';
import { GameTimerService } from '../../../services/game-timer.service';
import { TeacherPanelComponent, TeacherDecision } from '../../teacher-panel/teacher-panel.component';
import { ItemTimerComponent } from '../../item-timer/item-timer.component';
import { LETTERS_BOARD_1, LETTER_ERROR_TYPES } from '../../../data/assessment-boards.data';

@Component({
  selector: 'app-letters-board-1',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    TeacherPanelComponent,
    ItemTimerComponent,
  ],
  template: `
    <div class="board1-wrap" dir="rtl">
      <!-- Instruction banner -->
      <div class="inst-banner">
        <span class="inst-student">👦 לתלמיד: <strong>קרא את שמות האותיות</strong></span>
        <span class="inst-teacher">📋 לבודק: שיום שמות האותיות | סמן ✓ / ✗ / ↻ לכל אות</span>
      </div>

      <!-- Student area -->
      <div class="student-display">
        <div class="progress-dots">
          @for (item of letters; track item.id; let i = $index) {
            <div
              class="dot"
              [class.dot-correct]="results[i] === 'correct'"
              [class.dot-self]="results[i] === 'self'"
              [class.dot-wrong]="results[i] === 'wrong'"
              [class.current]="i === currentIndex"
            ></div>
          }
        </div>

        <div class="letter-display" [class.pop-in]="animating">
          {{ currentLetter?.display }}
        </div>

        <div class="board-label">לוח 1 — סדר האלפבית (שיום)</div>

        <div class="timer-container">
          <app-item-timer [maxSeconds]="15"></app-item-timer>
        </div>
      </div>

      <!-- Teacher panel -->
      <app-teacher-panel
        [disabled]="currentIndex >= letters.length"
        [showErrorType]="true"
        [errorTypes]="errorTypes"
        (decision)="onDecision($event)"
        (skip)="onSkip()"
      ></app-teacher-panel>
    </div>
  `,
  styles: [`
    .board1-wrap {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .inst-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 20px;
      background: rgba(0,0,0,0.25);
      border-bottom: 1px solid rgba(255,255,255,0.1);
      gap: 12px;
      flex-wrap: wrap;
    }
    .inst-student {
      font-size: 15px;
      color: #90CAF9;
    }
    .inst-teacher {
      font-size: 12px;
      color: rgba(255,179,0,0.85);
      text-align: left;
    }
    .student-display {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
      padding: 20px;
    }
    .progress-dots {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      justify-content: center;
      max-width: 400px;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      transition: background 0.3s, transform 0.2s;
    }
    .dot.dot-correct { background: #4CAF50; }
    .dot.dot-self    { background: #FF8C00; }
    .dot.dot-wrong   { background: #EF5350; }
    .dot.current {
      background: #FFB300;
      box-shadow: 0 0 8px #FFB300;
      transform: scale(1.3);
    }
    .letter-display {
      font-size: clamp(180px, 28vw, 300px);
      font-weight: 900;
      color: white;
      line-height: 1;
      text-shadow: 0 4px 24px rgba(0,0,0,0.35);
      font-family: 'Rubik', sans-serif;
      user-select: none;
      transition: transform 0.2s;
    }
    .letter-display.pop-in {
      animation: popIn 0.3s ease;
    }
    @keyframes popIn {
      0% { transform: scale(0.6); opacity: 0; }
      80% { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }
    .board-label {
      color: rgba(255,255,255,0.55);
      font-size: 14px;
    }
    .timer-container {
      width: 280px;
    }
  `],
})
export class LettersBoard1Component implements OnInit, OnDestroy {
  @Output() boardComplete = new EventEmitter<void>();

  readonly letters = LETTERS_BOARD_1;
  readonly errorTypes = [...LETTER_ERROR_TYPES];

  currentIndex = 0;
  animating = false;
  results: Array<'correct' | 'self' | 'wrong'> = [];

  constructor(
    private gameState: GameStateService,
    private timer: GameTimerService,
  ) {}

  ngOnInit(): void {
    this.showCurrentItem();
  }

  ngOnDestroy(): void {
    this.timer.reset();
  }

  get currentLetter() {
    return this.letters[this.currentIndex] ?? null;
  }

  onDecision(decision: TeacherDecision): void {
    if (!this.currentLetter) return;
    const elapsed = this.timer.stop();
    this.results.push(decision.isSelfCorrected ? 'self' : decision.isCorrect ? 'correct' : 'wrong');
    this.gameState.addFullResponse({
      itemId: this.currentLetter.id,
      displayValue: this.currentLetter.display,
      responseTimeMs: elapsed,
      isCorrect: decision.isCorrect,
      isSelfCorrected: decision.isSelfCorrected,
      interactionMode: 'teacher_marked',
      errorType: decision.errorType,
      level: this.currentLetter.level,
      teacherNotes: decision.teacherNotes,
    });
    this.advance();
  }

  onSkip(): void {
    if (!this.currentLetter) return;
    this.timer.stop();
    this.results.push('wrong');
    this.gameState.addFullResponse({
      itemId: this.currentLetter.id,
      displayValue: this.currentLetter.display,
      responseTimeMs: 0,
      isCorrect: false,
      isSelfCorrected: false,
      interactionMode: 'teacher_marked',
      errorType: 'skipped',
      level: this.currentLetter.level,
    });
    this.advance();
  }

  private advance(): void {
    this.currentIndex++;
    if (this.currentIndex >= this.letters.length) {
      this.saveBoard();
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

  private saveBoard(): void {
    this.gameState.flushLettersBoard1(0, 'לוח 1 — סדר האלפבית').then(() => {
      this.boardComplete.emit();
    });
  }
}

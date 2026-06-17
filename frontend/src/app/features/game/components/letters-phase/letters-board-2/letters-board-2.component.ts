import {
  Component,
  OnInit,
  OnDestroy,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService } from '../../../services/game-state.service';
import { GameTimerService } from '../../../services/game-timer.service';
import { ItemTimerComponent } from '../../item-timer/item-timer.component';
import { LETTERS_BOARD_2 } from '../../../data/assessment-boards.data';
import { ItemResponse } from '../../../models/game-session.model';

type AnswerState = 'idle' | 'correct' | 'wrong';

interface Choice {
  label: string;
  isCorrect: boolean;
  state: AnswerState;
}

@Component({
  selector: 'app-letters-board-2',
  standalone: true,
  imports: [CommonModule, ItemTimerComponent],
  template: `
    <div class="board2-wrap" dir="rtl">
      <div class="inst-banner">
        <span class="inst-student">👦 לתלמיד: <strong>קרא את הצלילים</strong></span>
        <span class="inst-teacher">📋 לבודק: זיהוי ושיום צלילי האותיות | אם מתקשה — נסה ״איפה ש? כ?״</span>
      </div>
      <div class="student-display">
        <div class="progress-dots">
          @for (item of letters; track item.id; let i = $index) {
            <div
              class="dot"
              [class.done]="i < currentIndex"
              [class.current]="i === currentIndex"
              [class.correct]="responses[i]?.isCorrect"
              [class.wrong]="responses[i] && !responses[i]?.isCorrect"
            ></div>
          }
        </div>

        <div class="letter-display" [class.pop-in]="animating">
          {{ currentLetter?.display }}
        </div>

        <p class="instruction">מה הצליל של האות הזאת?</p>

        <div class="choices-row">
          @for (choice of choices; track $index; let i = $index) {
            <button
              class="choice-btn"
              [class.correct]="choice.state === 'correct'"
              [class.wrong]="choice.state === 'wrong'"
              [disabled]="answered"
              (click)="selectChoice(i)"
            >
              {{ choice.label }}
            </button>
          }
        </div>

        <div class="timer-container">
          <app-item-timer [maxSeconds]="15"></app-item-timer>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .board2-wrap {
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
    .inst-student { font-size: 15px; color: #90CAF9; }
    .inst-teacher { font-size: 12px; color: rgba(255,179,0,0.85); }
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
      width: 10px; height: 10px;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      transition: all 0.3s;
    }
    .dot.done.correct { background: #4CAF50; }
    .dot.done.wrong { background: #F44336; }
    .dot.current { background: #FFB300; transform: scale(1.3); box-shadow: 0 0 8px #FFB300; }
    .letter-display {
      font-size: clamp(160px, 25vw, 280px);
      font-weight: 900;
      color: white;
      line-height: 1;
      text-shadow: 0 4px 24px rgba(0,0,0,0.35);
      font-family: 'Rubik', sans-serif;
      user-select: none;
    }
    .letter-display.pop-in { animation: popIn 0.3s ease; }
    @keyframes popIn {
      0% { transform: scale(0.6); opacity: 0; }
      80% { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }
    .instruction {
      color: rgba(255,255,255,0.75);
      font-size: 18px;
      margin: 0;
    }
    .choices-row {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .choice-btn {
      min-width: 140px;
      height: 60px;
      font-size: 20px;
      font-weight: 700;
      font-family: 'Rubik', sans-serif;
      border: 3px solid rgba(255,255,255,0.5);
      border-radius: 16px;
      background: rgba(255,255,255,0.15);
      color: white;
      cursor: pointer;
      transition: all 0.2s;
      padding: 0 20px;
    }
    .choice-btn:hover:not(:disabled) {
      background: rgba(255,255,255,0.3);
      transform: scale(1.05);
    }
    .choice-btn:disabled { cursor: not-allowed; }
    .choice-btn.correct {
      background: #2E7D32 !important;
      border-color: #4CAF50 !important;
      animation: correctBounce 0.4s ease;
    }
    .choice-btn.wrong {
      background: #C62828 !important;
      border-color: #F44336 !important;
      animation: shake 0.4s ease;
    }
    @keyframes correctBounce {
      0%,100% { transform: scale(1); }
      50% { transform: scale(1.12); }
    }
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      25% { transform: translateX(-8px); }
      75% { transform: translateX(8px); }
    }
    .timer-container { width: 280px; }
  `],
})
export class LettersBoard2Component implements OnInit, OnDestroy {
  @Output() boardComplete = new EventEmitter<void>();

  readonly letters = LETTERS_BOARD_2;

  currentIndex = 0;
  animating = false;
  answered = false;
  choices: Choice[] = [];
  responses: (ItemResponse | null)[] = new Array(LETTERS_BOARD_2.length).fill(null);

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

  selectChoice(index: number): void {
    if (this.answered || !this.currentLetter) return;
    const elapsed = this.timer.stop();
    this.answered = true;

    const chosen = this.choices[index];
    const isCorrect = chosen.isCorrect;

    this.choices[index].state = isCorrect ? 'correct' : 'wrong';
    if (!isCorrect) {
      const correctIdx = this.choices.findIndex((c) => c.isCorrect);
      this.choices[correctIdx].state = 'correct';
    }

    this.responses[this.currentIndex] = {
      itemId: this.currentLetter.id,
      displayValue: this.currentLetter.display,
      responseTimeMs: elapsed,
      isCorrect,
      isSelfCorrected: false,
      interactionMode: 'student_choice',
      studentAnswer: chosen.label,
      level: this.currentLetter.level,
    };

    setTimeout(() => this.advance(), 900);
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
    this.answered = false;
    this.animating = false;
    this.buildChoices();
    setTimeout(() => {
      this.animating = true;
      this.timer.start();
    }, 50);
  }

  private buildChoices(): void {
    const letter = this.letters[this.currentIndex];
    if (!letter) return;

    const all = [
      { label: letter.soundName, isCorrect: true, state: 'idle' as AnswerState },
      ...letter.distractors.map((d) => ({
        label: d,
        isCorrect: false,
        state: 'idle' as AnswerState,
      })),
    ];
    // Shuffle
    this.choices = all.sort(() => Math.random() - 0.5);
  }

  private saveBoard(): void {
    const validResponses = this.responses.filter(Boolean) as ItemResponse[];
    validResponses.forEach((r) => this.gameState.addFullResponse(r));
    this.gameState.flushLettersBoard2(1, 'לוח 2 — מבולגן (זיהוי)').then(() => {
      this.boardComplete.emit();
    });
  }
}

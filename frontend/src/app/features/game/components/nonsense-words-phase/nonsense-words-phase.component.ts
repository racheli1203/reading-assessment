import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  NonsenseWordBoardComponent,
  NonsenseBoardResult,
} from './nonsense-word-board/nonsense-word-board.component';
import { GameStateService } from '../../services/game-state.service';
import { NONSENSE_WORD_BOARDS } from '../../data/assessment-boards.data';
import { BoardResult, SessionObservations } from '../../models/game-session.model';

type NonsenseStep = 'intro' | 'playing' | 'observations' | 'done';

@Component({
  selector: 'app-nonsense-words-phase',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    NonsenseWordBoardComponent,
  ],
  template: `
    <div class="nonsense-phase" dir="rtl">
      @switch (step) {
        @case ('intro') {
          <div class="center-screen">
            <div class="phase-intro-card wide">
              <div class="card-top">
                <div class="phase-emoji">🔮</div>
                <h2>מילות תפל</h2>
              </div>
              <div class="inst-section">
                <div class="inst-goal">
                  <span class="goal-label">📌 מטרה:</span>
                  <span>קריאת מילים ללא הפקת משמעות</span>
                </div>
                <div class="inst-box student-box">
                  <div class="inst-box-title">👦 הוראה לתלמיד</div>
                  <div class="inst-box-text">״קרא את המילים״</div>
                </div>
                <div class="inst-box teacher-box">
                  <div class="inst-box-title">📋 הוראה לבודק</div>
                  <div class="inst-box-text">יש לציין את תשובת התלמיד ולסמן האם קריאתו הייתה <strong>מפענחת/מצרפת</strong> או <strong>תבניתית/גלובלית</strong> וכן לציין בכל מקום שהיה תיקון עצמי.</div>
                </div>
                <div class="inst-box findings-box">
                  <div class="inst-box-title">🔍 ממצאים</div>
                  <div class="inst-box-text">יכולת מיזוג הברות תוך שליטה בפענוח</div>
                </div>
              </div>
              <button mat-flat-button color="primary" class="big-btn" (click)="step = 'playing'">
                <mat-icon>play_arrow</mat-icon>
                מתחילים!
              </button>
            </div>
          </div>
        }
        @case ('playing') {
          <app-nonsense-word-board
            [board]="currentBoard"
            (boardDone)="onBoardDone($event)"
          ></app-nonsense-word-board>
        }
        @case ('observations') {
          <div class="center-screen">
            <div class="phase-intro-card wide">
              <div class="phase-emoji">👁️</div>
              <h2>תצפיות כלליות</h2>
              <p>מלא תצפיות כלליות לפני שנמשיך לדוח.</p>

              <div class="obs-section">
                <div class="obs-row">
                  <div class="obs-label">שיתוף פעולה:</div>
                  <div class="obs-btns">
                    <button class="obs-btn" [class.obs-active]="observations.cooperation === 'high'" (click)="observations.cooperation = 'high'">גבוה</button>
                    <button class="obs-btn" [class.obs-active]="observations.cooperation === 'medium'" (click)="observations.cooperation = 'medium'">בינוני</button>
                    <button class="obs-btn" [class.obs-active]="observations.cooperation === 'low'" (click)="observations.cooperation = 'low'">נמוך</button>
                  </div>
                </div>
                <div class="obs-row">
                  <div class="obs-label">טווח קשב:</div>
                  <div class="obs-btns">
                    <button class="obs-btn" [class.obs-active]="observations.attentionSpan === 'good'" (click)="observations.attentionSpan = 'good'">תקין</button>
                    <button class="obs-btn" [class.obs-active]="observations.attentionSpan === 'reduced'" (click)="observations.attentionSpan = 'reduced'">מוגבל</button>
                    <button class="obs-btn" [class.obs-active]="observations.attentionSpan === 'poor'" (click)="observations.attentionSpan = 'poor'">ירוד</button>
                  </div>
                </div>
                <div class="obs-row">
                  <div class="obs-label">מוסחות:</div>
                  <div class="obs-btns">
                    <button class="obs-btn" [class.obs-active]="observations.distractibility === 'minimal'" (click)="observations.distractibility = 'minimal'">מינימלית</button>
                    <button class="obs-btn" [class.obs-active]="observations.distractibility === 'moderate'" (click)="observations.distractibility = 'moderate'">בינונית</button>
                    <button class="obs-btn" [class.obs-active]="observations.distractibility === 'high'" (click)="observations.distractibility = 'high'">גבוהה</button>
                  </div>
                </div>
                <div class="obs-label" style="margin-top:12px">הערות כלליות:</div>
                <textarea
                  class="obs-ta"
                  [(ngModel)]="observations.generalNotes"
                  placeholder="הערות כלליות על ביצוע המבדק..."
                  rows="3"
                ></textarea>
              </div>

              <button mat-flat-button color="primary" class="big-btn" (click)="finishAndNavigate()" [disabled]="saving">
                <mat-icon>analytics</mat-icon>
                {{ saving ? 'שומר...' : 'לדוח ניתוח AI' }}
              </button>
            </div>
          </div>
        }
        @case ('done') {
          <div class="center-screen">
            <div class="phase-intro-card">
              <div class="phase-emoji">🏆</div>
              <h2>סיימנו את שלב א׳!</h2>
              <p>כל הכבוד! הנתונים נשמרו. עוברים לדוח AI.</p>
              <button mat-flat-button color="primary" class="big-btn" (click)="navigateToReport()">
                <mat-icon>analytics</mat-icon>
                לדוח ניתוח AI
              </button>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .nonsense-phase { height: 100%; display: flex; flex-direction: column; }
    .center-screen {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      overflow-y: auto;
    }
    .phase-intro-card {
      background: rgba(255,255,255,0.12);
      backdrop-filter: blur(12px);
      border-radius: 24px;
      padding: 36px 32px;
      text-align: center;
      color: white;
      max-width: 460px;
      width: 100%;
    }
    .phase-intro-card.wide { max-width: 560px; }
    .card-top { margin-bottom: 18px; }
    .phase-emoji { font-size: 52px; margin-bottom: 10px; }
    h2 { font-size: 24px; font-weight: 800; margin: 0; }
    p { font-size: 16px; color: rgba(255,255,255,0.8); margin: 0 0 20px; }

    .inst-section {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 24px;
      text-align: right;
    }
    .inst-goal {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: rgba(255,255,255,0.85);
      padding: 8px 12px;
      background: rgba(255,255,255,0.08);
      border-radius: 10px;
    }
    .goal-label { font-weight: 700; white-space: nowrap; }
    .inst-box { border-radius: 12px; padding: 12px 14px; text-align: right; }
    .student-box {
      background: rgba(33,150,243,0.22);
      border: 1px solid rgba(33,150,243,0.45);
    }
    .teacher-box {
      background: rgba(255,179,0,0.18);
      border: 1px solid rgba(255,179,0,0.45);
    }
    .findings-box {
      background: rgba(76,175,80,0.18);
      border: 1px solid rgba(76,175,80,0.45);
    }
    .inst-box-title { font-size: 12px; font-weight: 700; opacity: 0.85; margin-bottom: 5px; }
    .inst-box-text { font-size: 15px; line-height: 1.5; font-weight: 500; }

    /* Observations */
    .obs-section {
      background: rgba(255,255,255,0.08);
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 20px;
      text-align: right;
    }
    .obs-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .obs-label {
      font-size: 14px;
      font-weight: 700;
      color: rgba(255,255,255,0.85);
      min-width: 110px;
      flex-shrink: 0;
    }
    .obs-btns { display: flex; gap: 8px; flex-wrap: wrap; }
    .obs-btn {
      padding: 6px 14px;
      border-radius: 20px;
      border: 2px solid rgba(255,255,255,0.3);
      background: rgba(255,255,255,0.07);
      color: rgba(255,255,255,0.75);
      font-family: 'Rubik', sans-serif;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.18s;
    }
    .obs-btn:hover { background: rgba(255,255,255,0.15); }
    .obs-btn.obs-active {
      background: rgba(33,150,243,0.4);
      border-color: #42A5F5;
      color: white;
      font-weight: 700;
    }
    .obs-ta {
      width: 100%;
      background: rgba(255,255,255,0.1);
      border: 1px solid rgba(255,255,255,0.25);
      border-radius: 10px;
      color: white;
      font-family: 'Rubik', sans-serif;
      font-size: 14px;
      padding: 10px 12px;
      resize: vertical;
      box-sizing: border-box;
      direction: rtl;
    }
    .obs-ta::placeholder { color: rgba(255,255,255,0.4); }
    .obs-ta:focus { outline: none; border-color: #42A5F5; }

    .big-btn {
      height: 52px; font-size: 18px; font-weight: 700;
      border-radius: 14px; padding: 0 32px;
      display: inline-flex; align-items: center; gap: 8px;
    }
  `],
})
export class NonsenseWordsPhaseComponent {
  step: NonsenseStep = 'intro';
  readonly boards = NONSENSE_WORD_BOARDS;

  currentBoardIndex = 0;
  completedBoards: BoardResult[] = [];
  saving = false;

  observations: SessionObservations = {
    cooperation: undefined,
    attentionSpan: undefined,
    distractibility: undefined,
    generalNotes: '',
  };

  constructor(
    private gameState: GameStateService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  get currentBoard() {
    return this.boards[this.currentBoardIndex];
  }

  onBoardDone(result: NonsenseBoardResult): void {
    this.completedBoards.push({
      boardIndex: result.boardIndex,
      boardLabel: result.boardLabel,
      items: result.items,
      completedAt: new Date().toISOString(),
      wasSkipped: false,
    });

    this.currentBoardIndex++;
    if (this.currentBoardIndex >= this.boards.length) {
      this.saveAndGoToObservations();
    }
  }

  private saveAndGoToObservations(): void {
    this.gameState
      .flushNonsenseWordsBoard(this.completedBoards)
      .catch(() => {})
      .then(() => {
        this.step = 'observations';
      });
  }

  async finishAndNavigate(): Promise<void> {
    this.saving = true;
    try {
      await this.gameState.saveSessionObservations(this.observations);
      await this.gameState.completeSession();
    } catch {
      // non-blocking — navigate even if save fails
    }
    this.saving = false;
    this.navigateToReport();
  }

  navigateToReport(): void {
    const sessionId = this.route.parent?.snapshot.paramMap.get('sessionId');
    this.router.navigate(['/game/session', sessionId, 'report']);
  }
}

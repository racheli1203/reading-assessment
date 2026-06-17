import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LettersBoard1Component } from './letters-board-1/letters-board-1.component';
import { LettersBoard2Component } from './letters-board-2/letters-board-2.component';
import { GameStateService } from '../../services/game-state.service';

type LettersStep = 'intro' | 'board1' | 'between' | 'board2' | 'done';

@Component({
  selector: 'app-letters-phase',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    LettersBoard1Component,
    LettersBoard2Component,
  ],
  template: `
    <div class="letters-phase" dir="rtl">
      @switch (step) {
        @case ('intro') {
          <div class="center-screen">
            <div class="phase-intro-card wide">
              <div class="card-top">
                <div class="phase-emoji">🔤</div>
                <h2>לוח 1 — שיום שמות האותיות</h2>
              </div>
              <div class="inst-section">
                <div class="inst-goal">
                  <span class="goal-label">📌 מטרה:</span>
                  <span>שיום שמות האותיות</span>
                </div>
                <div class="inst-box student-box">
                  <div class="inst-box-title">👦 הוראה לתלמיד</div>
                  <div class="inst-box-text">״קרא את שמות האותיות״</div>
                </div>
                <div class="inst-box teacher-box">
                  <div class="inst-box-title">📋 הוראה לבודק</div>
                  <div class="inst-box-text">הצג אות אחת בכל פעם. סמן ✓ אם שיים נכון, ✗ אם שגה, ↻ אם תיקן עצמאית. ציין סוג שגיאה אם רלוונטי.</div>
                </div>
                <div class="inst-box findings-box">
                  <div class="inst-box-title">🔍 ממצאים</div>
                  <div class="inst-box-text">איזה אותיות משיים והאם שולט ברצף האותיות?</div>
                </div>
              </div>
              <button mat-flat-button color="primary" class="big-btn" (click)="step = 'board1'">
                <mat-icon>play_arrow</mat-icon>
                מתחילים!
              </button>
            </div>
          </div>
        }
        @case ('board1') {
          <app-letters-board-1 (boardComplete)="onBoard1Done()"></app-letters-board-1>
        }
        @case ('between') {
          <div class="center-screen">
            <div class="phase-intro-card wide">
              <div class="card-top">
                <div class="phase-emoji">⭐</div>
                <h2>לוח 2 — זיהוי ושיום צלילי האותיות</h2>
              </div>
              <div class="inst-section">
                <div class="inst-goal">
                  <span class="goal-label">📌 מטרה:</span>
                  <span>זיהוי ושיום צלילי האותיות</span>
                </div>
                <div class="inst-box student-box">
                  <div class="inst-box-title">👦 הוראה לתלמיד</div>
                  <div class="inst-box-text">״קרא את הצלילים״</div>
                </div>
                <div class="inst-box teacher-box">
                  <div class="inst-box-title">📋 הוראה לבודק</div>
                  <div class="inst-box-text">במידה והתלמיד מתקשה בשיום הצלילים ניתן לנסות ברמת זיהוי: שאל את התלמיד: ״איפה ש? כ?״ וכדומה. יש לציין האם ענה כשיום/זיהוי.</div>
                </div>
                <div class="inst-box findings-box">
                  <div class="inst-box-title">🔍 ממצאים</div>
                  <div class="inst-box-text">באיזה צלילי אותיות שולט ברמת שיום ובאלו רק ברמת זיהוי? מה מהירות שליפת הצלילים?</div>
                </div>
              </div>
              <button mat-flat-button color="primary" class="big-btn" (click)="step = 'board2'">
                <mat-icon>arrow_forward</mat-icon>
                המשך ללוח 2
              </button>
            </div>
          </div>
        }
        @case ('board2') {
          <app-letters-board-2 (boardComplete)="onBoard2Done()"></app-letters-board-2>
        }
        @case ('done') {
          <div class="center-screen">
            <div class="phase-intro-card wide">
              <div class="phase-emoji">🎉</div>
              <h2>סיימנו את שלב האותיות!</h2>
              <p>לפני שעוברים לצרופים — מלא ממצאים לשלב זה:</p>

              <div class="notes-section">
                <div class="notes-label">סוג קריאה שנצפה:</div>
                <div class="strategy-row">
                  <button
                    class="strat-btn"
                    [class.strat-active]="lettersStrategy === 'decoding'"
                    (click)="toggleStrategy('decoding')"
                  >🔬 מפענחת / מצרפת</button>
                  <button
                    class="strat-btn"
                    [class.strat-active]="lettersStrategy === 'pattern'"
                    (click)="toggleStrategy('pattern')"
                  >🧩 תבניתית / גלובלית</button>
                  <button
                    class="strat-btn"
                    [class.strat-active]="lettersStrategy === 'both'"
                    (click)="toggleStrategy('both')"
                  >↔ שניהם</button>
                </div>
                <div class="notes-label" style="margin-top:12px">הערות לשלב:</div>
                <textarea
                  class="notes-ta"
                  [(ngModel)]="lettersNotes"
                  placeholder="הערות נוספות לשלב האותיות..."
                  rows="3"
                ></textarea>
              </div>

              <button mat-flat-button color="primary" class="big-btn" (click)="goNext()" [disabled]="saving">
                <mat-icon>arrow_forward</mat-icon>
                {{ saving ? 'שומר...' : 'המשך לצרופים' }}
              </button>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1; min-height: 0; }
    .letters-phase { flex: 1; display: flex; flex-direction: column; min-height: 0; }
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
      max-width: 420px;
      width: 100%;
      box-shadow: 0 8px 32px rgba(0,0,0,0.25);
    }
    .phase-intro-card.wide { max-width: 560px; }
    .card-top { margin-bottom: 20px; }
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

    .inst-box {
      border-radius: 12px;
      padding: 12px 14px;
      text-align: right;
    }
    .student-box {
      background: rgba(33, 150, 243, 0.22);
      border: 1px solid rgba(33, 150, 243, 0.45);
    }
    .teacher-box {
      background: rgba(255, 179, 0, 0.18);
      border: 1px solid rgba(255, 179, 0, 0.45);
    }
    .findings-box {
      background: rgba(76, 175, 80, 0.18);
      border: 1px solid rgba(76, 175, 80, 0.45);
    }
    .inst-box-title {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.5px;
      opacity: 0.85;
      margin-bottom: 5px;
    }
    .inst-box-text {
      font-size: 15px;
      line-height: 1.5;
      font-weight: 500;
    }

    /* Phase notes (done screen) */
    .notes-section {
      background: rgba(255,255,255,0.08);
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 20px;
      text-align: right;
    }
    .notes-label {
      font-size: 13px;
      font-weight: 700;
      color: rgba(255,255,255,0.75);
      margin-bottom: 8px;
    }
    .strategy-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 4px;
    }
    .strat-btn {
      flex: 1;
      min-width: 120px;
      padding: 8px 10px;
      border-radius: 10px;
      border: 2px solid rgba(255,255,255,0.3);
      background: rgba(255,255,255,0.07);
      color: rgba(255,255,255,0.75);
      font-family: 'Rubik', sans-serif;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.18s;
    }
    .strat-btn:hover { background: rgba(255,255,255,0.15); }
    .strat-btn.strat-active {
      background: rgba(33,150,243,0.35);
      border-color: #42A5F5;
      color: white;
      font-weight: 700;
    }
    .notes-ta {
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
    .notes-ta::placeholder { color: rgba(255,255,255,0.4); }
    .notes-ta:focus { outline: none; border-color: #42A5F5; }

    .big-btn {
      height: 52px;
      font-size: 18px;
      font-weight: 700;
      border-radius: 14px;
      padding: 0 32px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
  `],
})
export class LettersPhaseComponent {
  step: LettersStep = 'intro';
  lettersStrategy: 'decoding' | 'pattern' | 'both' | null = null;
  lettersNotes = '';
  saving = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private gameState: GameStateService,
  ) {}

  onBoard1Done(): void {
    this.step = 'between';
  }

  onBoard2Done(): void {
    this.step = 'done';
  }

  toggleStrategy(val: 'decoding' | 'pattern' | 'both'): void {
    this.lettersStrategy = this.lettersStrategy === val ? null : val;
  }

  async goNext(): Promise<void> {
    this.saving = true;
    try {
      await this.gameState.saveLettersPhaseNotes({
        readingStrategy: this.lettersStrategy,
        notes: this.lettersNotes || undefined,
      });
    } catch {
      // non-blocking — continue even if save fails
    }
    this.saving = false;
    const sessionId = this.route.parent?.snapshot.paramMap.get('sessionId');
    this.router.navigate(['/game/session', sessionId, 'combinations']);
  }
}

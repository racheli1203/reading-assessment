import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  CombinationBoardComponent,
  CombinationBoardResult,
} from './combination-board/combination-board.component';
import { GameStateService } from '../../services/game-state.service';
import {
  COMBINATION_BOARDS,
  DEFAULT_COMBINATIONS_STARTING_BOARD,
} from '../../data/assessment-boards.data';
import { BoardResult } from '../../models/game-session.model';

type CombinationsStep = 'intro' | 'playing' | 'done';

@Component({
  selector: 'app-combinations-phase',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    CombinationBoardComponent,
  ],
  template: `
    <div class="combinations-phase" dir="rtl">
      @switch (step) {
        @case ('intro') {
          <div class="center-screen">
            <div class="phase-intro-card wide">
              <div class="card-top">
                <div class="phase-emoji">🔡</div>
                <h2>שלב צרופים</h2>
              </div>
              <div class="inst-section">
                <div class="inst-goal">
                  <span class="goal-label">📌 מטרה:</span>
                  <span>קריאת הצרופים</span>
                </div>
                <div class="inst-box student-box">
                  <div class="inst-box-title">👦 הוראה לתלמיד</div>
                  <div class="inst-box-text">״קרא את הצרופים״</div>
                </div>
                <div class="inst-box teacher-box">
                  <div class="inst-box-title">📋 הוראה לבודק</div>
                  <div class="inst-box-text">התחל בלוח מס׳ 13 ובהתאם לרמת הדיוק בתנועות בחר את הלוח המתאים. בהתאם לתנועה שהתלמיד שולט, יש לסמן את תשובת התלמיד.</div>
                </div>
                <div class="inst-box findings-box">
                  <div class="inst-box-title">🔍 ממצאים</div>
                  <div class="inst-box-text">באלו תנועות שולט ובאלו מתבלבל?</div>
                </div>
              </div>
              <div class="board-select">
                <label>לוח התחלה:</label>
                <select [(ngModel)]="startingBoard" [ngModelOptions]="{ standalone: true }">
                  @for (b of allBoards; track b.boardIndex) {
                    <option [value]="b.boardIndex">{{ b.label }} — {{ b.vowelGroup }}</option>
                  }
                </select>
              </div>
              <button mat-flat-button color="primary" class="big-btn" (click)="startPlaying()">
                <mat-icon>play_arrow</mat-icon>
                מתחילים!
              </button>
            </div>
          </div>
        }
        @case ('playing') {
          <app-combination-board
            [board]="currentBoard"
            (boardDone)="onBoardDone($event)"
          ></app-combination-board>

          <div class="bottom-nav" dir="rtl">
            <div class="nav-info">
              לוח {{ currentBoardIndex + 1 }} מתוך {{ boardsToPlay.length }}
            </div>
            <div class="nav-buttons">
              <button
                mat-stroked-button
                class="nav-btn"
                [disabled]="currentBoardIndex === 0"
                (click)="prevBoard()"
              >
                <mat-icon>arrow_back</mat-icon>
                קודם
              </button>
              <button
                mat-stroked-button
                class="nav-btn"
                (click)="skipBoard()"
              >
                <mat-icon>skip_next</mat-icon>
                דלג
              </button>
              <button
                mat-stroked-button
                class="nav-btn"
                (click)="stopEarly()"
              >
                <mat-icon>stop</mat-icon>
                סיים
              </button>
            </div>
          </div>
        }
        @case ('done') {
          <div class="center-screen">
            <div class="phase-intro-card wide">
              <div class="phase-emoji">🌟</div>
              <h2>סיימנו צרופים!</h2>
              <p>עברנו {{ completedBoards.length }} לוחות. לפני שעוברים — מלא ממצאים:</p>

              <div class="notes-section">
                <div class="notes-label">סוג קריאה שנצפה:</div>
                <div class="strategy-row">
                  <button
                    class="strat-btn"
                    [class.strat-active]="combosStrategy === 'decoding'"
                    (click)="toggleCombosStrategy('decoding')"
                  >🔬 מפענחת / מצרפת</button>
                  <button
                    class="strat-btn"
                    [class.strat-active]="combosStrategy === 'pattern'"
                    (click)="toggleCombosStrategy('pattern')"
                  >🧩 תבניתית / גלובלית</button>
                  <button
                    class="strat-btn"
                    [class.strat-active]="combosStrategy === 'both'"
                    (click)="toggleCombosStrategy('both')"
                  >↔ שניהם</button>
                </div>
                <div class="notes-label" style="margin-top:12px">הערות לשלב:</div>
                <textarea
                  class="notes-ta"
                  [(ngModel)]="combosNotes"
                  placeholder="הערות נוספות לשלב הצרופים..."
                  rows="3"
                ></textarea>
              </div>

              <button mat-flat-button color="primary" class="big-btn" (click)="goNext()" [disabled]="saving">
                <mat-icon>arrow_forward</mat-icon>
                {{ saving ? 'שומר...' : 'המשך למילות תפל' }}
              </button>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1; min-height: 0; }
    .combinations-phase { flex: 1; display: flex; flex-direction: column; min-height: 0; }
    .center-screen {
      flex: 1;
      min-height: 0;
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
    p { color: rgba(255,255,255,0.8); font-size: 15px; margin: 0 0 20px; }

    .inst-section {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 20px;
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

    .board-select {
      display: flex;
      align-items: center;
      gap: 12px;
      justify-content: center;
      margin-bottom: 20px;
      color: rgba(255,255,255,0.9);
      font-size: 14px;
    }
    .board-select select {
      background: #004D40;
      color: white;
      border: 2px solid rgba(255,255,255,0.4);
      border-radius: 8px;
      padding: 6px 10px;
      font-family: 'Rubik', sans-serif;
      font-size: 13px;
      cursor: pointer;
    }
    .board-select select option {
      background: #004D40;
      color: white;
    }
    .big-btn {
      height: 52px; font-size: 18px; font-weight: 700;
      border-radius: 14px; padding: 0 32px;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .bottom-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 16px;
      background: rgba(0,0,0,0.35);
      backdrop-filter: blur(4px);
      flex-shrink: 0;
    }
    .nav-info { color: rgba(255,255,255,0.75); font-size: 14px; }
    .nav-buttons { display: flex; gap: 8px; }
    .nav-btn {
      color: rgba(255,255,255,0.8) !important;
      border-color: rgba(255,255,255,0.35) !important;
      height: 36px;
      font-size: 13px;
      border-radius: 10px;
    }

    /* done screen notes */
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
    .strategy-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
    .strat-btn {
      flex: 1;
      min-width: 110px;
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
  `],
})
export class CombinationsPhaseComponent implements OnInit {
  step: CombinationsStep = 'intro';
  readonly allBoards = COMBINATION_BOARDS;

  startingBoard = DEFAULT_COMBINATIONS_STARTING_BOARD;
  boardsToPlay = COMBINATION_BOARDS.slice(DEFAULT_COMBINATIONS_STARTING_BOARD);

  currentBoardIndex = 0;
  completedBoards: BoardResult[] = [];
  boardSequence: number[] = [];

  combosStrategy: 'decoding' | 'pattern' | 'both' | null = null;
  combosNotes = '';
  saving = false;

  constructor(
    private gameState: GameStateService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {}

  get currentBoard() {
    return this.boardsToPlay[this.currentBoardIndex];
  }

  startPlaying(): void {
    this.boardsToPlay = COMBINATION_BOARDS.slice(this.startingBoard);
    this.currentBoardIndex = 0;
    this.completedBoards = [];
    this.boardSequence = [];
    this.step = 'playing';
  }

  onBoardDone(result: CombinationBoardResult): void {
    const board: BoardResult = {
      boardIndex: result.boardIndex,
      boardLabel: result.boardLabel,
      items: result.items,
      completedAt: new Date().toISOString(),
      wasSkipped: false,
    };
    this.completedBoards.push(board);
    this.boardSequence.push(result.boardIndex);
    this.advance();
  }

  prevBoard(): void {
    if (this.currentBoardIndex > 0) this.currentBoardIndex--;
  }

  skipBoard(): void {
    const board = this.currentBoard;
    this.completedBoards.push({
      boardIndex: board.boardIndex,
      boardLabel: board.label,
      items: [],
      completedAt: new Date().toISOString(),
      wasSkipped: true,
    });
    this.boardSequence.push(board.boardIndex);
    this.advance();
  }

  stopEarly(): void {
    this.saveAndFinish();
  }

  private advance(): void {
    this.currentBoardIndex++;
    if (this.currentBoardIndex >= this.boardsToPlay.length) {
      this.saveAndFinish();
    }
  }

  private saveAndFinish(): void {
    this.gameState
      .flushCombinationsBoard(
        this.completedBoards[this.completedBoards.length - 1],
        this.startingBoard,
        this.completedBoards,
        this.boardSequence,
      )
      .then(() => (this.step = 'done'));
  }

  toggleCombosStrategy(val: 'decoding' | 'pattern' | 'both'): void {
    this.combosStrategy = this.combosStrategy === val ? null : val;
  }

  async goNext(): Promise<void> {
    this.saving = true;
    try {
      await this.gameState.saveCombinationsPhaseNotes({
        readingStrategy: this.combosStrategy,
        notes: this.combosNotes || undefined,
      });
    } catch {
      // non-blocking
    }
    this.saving = false;
    const sessionId = this.route.parent?.snapshot.paramMap.get('sessionId');
    this.router.navigate(['/game/session', sessionId, 'nonsense-words']);
  }
}

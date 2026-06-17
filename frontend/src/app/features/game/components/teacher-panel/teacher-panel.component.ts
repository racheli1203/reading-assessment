import { Component, Input, Output, EventEmitter, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { GameTimerService } from '../../services/game-timer.service';

export interface TeacherDecision {
  isCorrect: boolean;
  isSelfCorrected: boolean;
  errorType: string | null;
  teacherNotes: string;
  readingStrategy?: 'decoding' | 'pattern' | null;
}

@Component({
  selector: 'app-teacher-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  template: `
    <div class="teacher-panel" dir="rtl">

      <!-- Action buttons — hidden while in pendingWrong state -->
      @if (!pendingWrong) {
        <div class="actions-row">
          <button
            mat-flat-button
            class="btn-correct"
            (click)="decide(true, false)"
            [disabled]="disabled"
          >
            <mat-icon>check_circle</mat-icon>
            נכון
          </button>

          <button
            mat-flat-button
            class="btn-wrong"
            (click)="markWrong()"
            [disabled]="disabled"
          >
            <mat-icon>cancel</mat-icon>
            שגוי
          </button>

          <button
            mat-flat-button
            class="btn-self-correct"
            (click)="decide(true, true)"
            [disabled]="disabled"
          >
            <mat-icon>autorenew</mat-icon>
            תיקון עצמי
          </button>

          <button
            mat-stroked-button
            class="btn-skip"
            (click)="skip.emit()"
            [disabled]="disabled"
          >
            <mat-icon>skip_next</mat-icon>
            דלג
          </button>
        </div>
      } @else {
        <!-- Pending-wrong confirmation row -->
        <div class="actions-row pending-row">
          <span class="pending-badge">
            <mat-icon class="pending-icon">cancel</mat-icon>
            שגוי — מלא פרטים ולחץ המשך
          </span>
          <div class="pending-actions">
            <button mat-button class="btn-cancel" (click)="cancelWrong()">ביטול</button>
            <button mat-flat-button class="btn-confirm" (click)="confirmWrong()">
              <mat-icon>arrow_back</mat-icon>
              המשך
            </button>
          </div>
        </div>
      }

      <!-- Error type + notes — always visible, active only when pendingWrong -->
      @if (showErrorType) {
        <div class="extras-row" [class.extras-active]="pendingWrong" [class.extras-inactive]="!pendingWrong">
          <mat-form-field appearance="outline" class="error-select" subscriptSizing="dynamic">
            <mat-label>סוג שגיאה</mat-label>
            <mat-select [(ngModel)]="selectedErrorType" [disabled]="!pendingWrong">
              <mat-option [value]="null">ללא</mat-option>
              @for (e of errorTypes; track e.value) {
                <mat-option [value]="e.value">{{ e.label }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="notes-field" subscriptSizing="dynamic">
            <mat-label>הערות</mat-label>
            <input matInput [(ngModel)]="notes" placeholder="הערות אופציונליות..." [readonly]="!pendingWrong" />
          </mat-form-field>
        </div>
      }

      <!-- Reading strategy — always active (can be set for any response) -->
      @if (showReadingStrategy) {
        <div class="strategy-row">
          <span class="strategy-label">אסטרטגיית קריאה:</span>
          <button
            class="strat-btn"
            [class.strat-active]="readingStrategy === 'decoding'"
            (click)="toggleStrategy('decoding')"
            type="button"
          >🔬 מפענחת / מצרפת</button>
          <button
            class="strat-btn"
            [class.strat-active]="readingStrategy === 'pattern'"
            (click)="toggleStrategy('pattern')"
            type="button"
          >🧩 תבניתית / גלובלית</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .teacher-panel {
      background: rgba(0,0,0,0.45);
      backdrop-filter: blur(8px);
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .actions-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .pending-row {
      align-items: center;
      justify-content: space-between;
    }
    .pending-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #EF9A9A;
      font-size: 15px;
      font-weight: 700;
    }
    .pending-icon { font-size: 20px; color: #EF9A9A; }
    .pending-actions { display: flex; gap: 8px; align-items: center; }
    .btn-cancel {
      color: rgba(255,255,255,0.55) !important;
      font-size: 13px;
    }

    .extras-row {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
      transition: opacity 0.2s;
    }
    .extras-inactive {
      opacity: 0.35;
      pointer-events: none;
    }
    .extras-active {
      opacity: 1;
      pointer-events: auto;
    }

    .btn-correct {
      background: #2E7D32 !important;
      color: white !important;
      font-size: 15px;
      font-weight: 700;
      border-radius: 12px;
      padding: 0 20px;
      height: 44px;
    }
    .btn-wrong {
      background: #C62828 !important;
      color: white !important;
      font-size: 15px;
      font-weight: 700;
      border-radius: 12px;
      padding: 0 20px;
      height: 44px;
    }
    .btn-self-correct {
      background: #E65100 !important;
      color: white !important;
      font-size: 15px;
      font-weight: 700;
      border-radius: 12px;
      padding: 0 20px;
      height: 44px;
    }
    .btn-skip {
      color: rgba(255,255,255,0.8) !important;
      border-color: rgba(255,255,255,0.4) !important;
      border-radius: 12px;
      height: 44px;
      padding: 0 16px;
    }
    .btn-confirm {
      background: #1565C0 !important;
      color: white !important;
      font-size: 15px;
      font-weight: 700;
      border-radius: 12px;
      padding: 0 24px;
      height: 44px;
    }
    .error-select { width: 200px; }
    .notes-field { flex: 1; min-width: 180px; }
    ::ng-deep .teacher-panel .mat-mdc-form-field {
      --mdc-outlined-text-field-label-text-color: rgba(255,255,255,0.7);
      --mdc-outlined-text-field-input-text-color: white;
      --mdc-outlined-text-field-outline-color: rgba(255,255,255,0.35);
      --mdc-outlined-text-field-focus-outline-color: #FFB300;
    }
    ::ng-deep .teacher-panel .mat-mdc-select-value-text { color: white; }
    .strategy-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .strategy-label {
      color: rgba(255,255,255,0.75);
      font-size: 13px;
      white-space: nowrap;
    }
    .strat-btn {
      padding: 6px 14px;
      border-radius: 20px;
      border: 2px solid rgba(255,255,255,0.35);
      background: rgba(255,255,255,0.1);
      color: rgba(255,255,255,0.8);
      font-family: 'Rubik', sans-serif;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .strat-btn:hover { background: rgba(255,255,255,0.2); }
    .strat-btn.strat-active {
      background: #F57F17;
      border-color: #FFB300;
      color: white;
    }
  `],
})
export class TeacherPanelComponent {
  @Input() disabled = false;
  @Input() showErrorType = true;
  @Input() showReadingStrategy = false;
  @Input() errorTypes: { value: string; label: string }[] = [];
  @Output() decision = new EventEmitter<TeacherDecision>();
  @Output() skip = new EventEmitter<void>();

  pendingWrong = false;
  selectedErrorType: string | null = null;
  notes = '';
  readingStrategy: 'decoding' | 'pattern' | null = null;

  constructor(@Optional() private timer: GameTimerService) {}

  toggleStrategy(val: 'decoding' | 'pattern'): void {
    this.readingStrategy = this.readingStrategy === val ? null : val;
  }

  markWrong(): void {
    this.timer?.pause();
    this.pendingWrong = true;
  }

  cancelWrong(): void {
    this.pendingWrong = false;
    this.selectedErrorType = null;
    this.notes = '';
  }

  confirmWrong(): void {
    this.pendingWrong = false;
    this.emit(false, false);
  }

  decide(isCorrect: boolean, isSelfCorrected: boolean): void {
    this.emit(isCorrect, isSelfCorrected);
  }

  private emit(isCorrect: boolean, isSelfCorrected: boolean): void {
    this.decision.emit({
      isCorrect,
      isSelfCorrected,
      errorType: isCorrect ? null : (this.selectedErrorType ?? null),
      teacherNotes: this.notes,
      readingStrategy: this.readingStrategy,
    });
    this.selectedErrorType = null;
    this.notes = '';
    this.readingStrategy = null;
    this.pendingWrong = false;
  }
}

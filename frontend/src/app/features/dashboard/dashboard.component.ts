import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ClassesService } from '../../core/services/classes.service';
import { AuthService } from '../../core/services/auth.service';
import { GameSessionsService } from '../game/services/game-sessions.service';
import { SchoolClass } from '../../core/models/class.model';
import { GameSession } from '../game/models/game-session.model';

const DASH_AVATAR_COLORS = ['#1A237E', '#4A148C', '#1B5E20', '#BF360C', '#004D40', '#E65100'];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page-container">

      <!-- Welcome -->
      <div class="welcome-banner">
        <div>
          <h1>שלום, {{ auth.displayName$ | async }}</h1>
          <p>ברוכה הבאה למערכת מבדק קריאה</p>
        </div>
        <button mat-flat-button color="accent" routerLink="/game">
          <mat-icon>play_circle</mat-icon>
          מבדק קריאה חדש
        </button>
      </div>

      <!-- Stats -->
      <div class="stats-row">
        <mat-card class="stat-card">
          <mat-icon class="stat-icon">class</mat-icon>
          <div class="stat-number">{{ classes.length }}</div>
          <div class="stat-label">כיתות</div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon class="stat-icon" style="color: #E65100">people</mat-icon>
          <div class="stat-number">{{ totalStudents }}</div>
          <div class="stat-label">תלמידים</div>
        </mat-card>

        <mat-card class="stat-card clickable-stat" routerLink="/game/reports">
          <mat-icon class="stat-icon" style="color: #4527A0">psychology</mat-icon>
          <div class="stat-number">{{ completedGameSessions.length }}</div>
          <div class="stat-label">דוחות קריאה AI</div>
        </mat-card>
      </div>

      <!-- Grid: Classes + Recent Reports -->
      <div class="dashboard-grid">

        <!-- Classes -->
        <mat-card class="classes-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>class</mat-icon>
              הכיתות שלי
            </mat-card-title>
            <span class="spacer"></span>
            <button mat-button color="primary" routerLink="/classes">הצג הכל</button>
          </mat-card-header>
          <mat-card-content>
            @if (classes.length === 0) {
              <div class="empty-state">
                <mat-icon>class</mat-icon>
                <h3>אין כיתות עדיין</h3>
                <button mat-flat-button color="primary" routerLink="/classes/new">הוסף כיתה</button>
              </div>
            } @else {
              <div class="class-chips">
                @for (cls of classes; track cls.id) {
                  <mat-chip-option
                    [routerLink]="['/students']"
                    [queryParams]="{ classId: cls.id }"
                    class="class-chip"
                  >
                    <mat-icon matChipAvatar>class</mat-icon>
                    {{ cls.name }}
                    <span class="student-count">{{ cls.studentCount ?? 0 }} תלמידים</span>
                  </mat-chip-option>
                }
              </div>
            }
          </mat-card-content>
        </mat-card>

        <!-- Recent AI Reports -->
        <mat-card class="reports-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon style="color: #4527A0">psychology</mat-icon>
              דוחות קריאה אחרונים
            </mat-card-title>
            <span class="spacer"></span>
            <button mat-button color="primary" routerLink="/game/reports">הצג הכל</button>
          </mat-card-header>
          <mat-card-content>
            @if (loadingGameSessions) {
              <div class="loading-row">
                <mat-spinner diameter="28"></mat-spinner>
                <span>טוען דוחות...</span>
              </div>
            } @else if (recentGameSessions.length === 0) {
              <div class="empty-state">
                <mat-icon>psychology</mat-icon>
                <h3>אין דוחות עדיין</h3>
                <p>לאחר השלמת מבדק קריאה, הדוח יופיע כאן.</p>
                <button mat-flat-button color="primary" routerLink="/game">
                  <mat-icon>play_circle</mat-icon> התחל מבדק
                </button>
              </div>
            } @else {
              <div class="game-sessions-list">
                @for (s of recentGameSessions; track s.id) {
                  <div
                    class="game-session-row"
                    [routerLink]="['/game/session', s.id, 'report']"
                    [queryParams]="{mode:'view'}"
                  >
                    <div class="gs-avatar" [style.background]="sessionAvatarColor(s)">
                      {{ studentInitials(s) }}
                    </div>
                    <div class="gs-info">
                      <div class="gs-name">{{ s.student?.firstName }} {{ s.student?.lastName }}</div>
                      <div class="gs-meta">{{ s.student?.class?.name ?? '—' }} · {{ s.sessionDate | date:'dd/MM/yy' }}</div>
                    </div>
                    <div class="gs-right">
                      @if (sessionAvgAccuracy(s) !== null) {
                        <span class="acc-chip" [class]="sessionAccuracyClass(s)">{{ sessionAvgAccuracy(s) }}%</span>
                      }
                      <mat-icon class="row-arrow">arrow_back</mat-icon>
                    </div>
                  </div>
                }
              </div>
            }
          </mat-card-content>
        </mat-card>

      </div>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <h3>פעולות מהירות</h3>
        <div class="actions-row">
          <button mat-stroked-button routerLink="/classes/new">
            <mat-icon>add</mat-icon> כיתה חדשה
          </button>
          <button mat-stroked-button routerLink="/students">
            <mat-icon>person_add</mat-icon> הוסף תלמיד
          </button>
          <button mat-flat-button color="primary" routerLink="/game">
            <mat-icon>play_circle</mat-icon> מבדק קריאה חדש
          </button>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .welcome-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
      h1 { margin: 0; font-size: 28px; font-weight: 700; color: #1A237E; }
      p { margin: 4px 0 0; color: #6B7A8D; }
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .stat-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px 16px;
      gap: 4px;
      text-align: center;
    }
    .stat-icon { font-size: 32px; width: 32px; height: 32px; color: #1A237E; }
    .stat-number { font-size: 32px; font-weight: 800; color: #1A237E; line-height: 1.1; }
    .stat-label { font-size: 13px; color: #6B7A8D; }
    .clickable-stat {
      cursor: pointer;
      transition: box-shadow 0.2s;
      &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.12) !important; }
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 2fr;
      gap: 16px;
      margin-bottom: 24px;
      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    mat-card-header {
      display: flex;
      align-items: center;
      mat-card-title { display: flex; align-items: center; gap: 8px; font-size: 16px; }
    }
    .spacer { flex: 1; }

    .class-chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 0; }
    .class-chip { cursor: pointer; }
    .student-count { margin-right: 4px; font-size: 12px; color: #6B7A8D; }

    .reports-card { border-right: 4px solid #7B1FA2 !important; }

    .loading-row { display: flex; align-items: center; gap: 12px; padding: 16px 0; color: #6B7A8D; }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 24px 0;
      color: #9E9E9E;
      text-align: center;
      mat-icon { font-size: 40px; width: 40px; height: 40px; }
      h3 { margin: 0; color: #555; }
      p { margin: 0; font-size: 13px; }
    }

    .game-sessions-list { display: flex; flex-direction: column; gap: 2px; }
    .game-session-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 8px;
      border-radius: 10px;
      cursor: pointer;
      transition: background 0.15s;
      &:hover { background: #F3E5F5; }
    }
    .gs-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 13px;
      font-weight: 800;
      flex-shrink: 0;
    }
    .gs-info { flex: 1; }
    .gs-name { font-size: 14px; font-weight: 600; color: #222; }
    .gs-meta { font-size: 12px; color: #888; }
    .gs-right {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .acc-chip {
      font-size: 12px;
      font-weight: 700;
      padding: 2px 10px;
      border-radius: 20px;
    }
    .acc-high-d { background: #E8F5E9; color: #2E7D32; }
    .acc-mid-d  { background: #FFF3E0; color: #E65100; }
    .acc-low-d  { background: #FFEBEE; color: #C62828; }
    .row-arrow { font-size: 18px; color: #BDBDBD; }

    .quick-actions {
      h3 { margin: 0 0 12px; color: #6B7A8D; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    }
    .actions-row { display: flex; gap: 12px; flex-wrap: wrap; }
  `],
})
export class DashboardComponent implements OnInit {
  classes: SchoolClass[] = [];
  completedGameSessions: GameSession[] = [];
  loadingGameSessions = true;
  totalStudents = 0;

  constructor(
    public auth: AuthService,
    private classesService: ClassesService,
    private gameSessionsService: GameSessionsService,
  ) {}

  ngOnInit(): void {
    this.classesService.getAll().subscribe({
      next: (classes) => {
        this.classes = classes;
        this.totalStudents = classes.reduce((sum, c) => sum + (c.studentCount ?? 0), 0);
      },
    });

    this.gameSessionsService.findAllReports().subscribe({
      next: (sessions) => {
        this.completedGameSessions = sessions;
        this.loadingGameSessions = false;
      },
      error: () => { this.loadingGameSessions = false; },
    });
  }

  get recentGameSessions(): GameSession[] {
    return this.completedGameSessions.slice(0, 6);
  }

  studentInitials(s: GameSession): string {
    return (s.student?.firstName?.[0] ?? '') + (s.student?.lastName?.[0] ?? '');
  }

  sessionAvatarColor(s: GameSession): string {
    const idx = s.studentId.charCodeAt(0) % DASH_AVATAR_COLORS.length;
    return DASH_AVATAR_COLORS[idx];
  }

  sessionAvgAccuracy(s: GameSession): number | null {
    const rows = s.aiAnalysis?.formSummary?.foundationRows;
    if (rows?.length) {
      const valid = rows.filter(r => r.accuracy > 0);
      if (valid.length) return Math.round(valid.reduce((sum, r) => sum + r.accuracy, 0) / valid.length);
    }
    return null;
  }

  sessionAccuracyClass(s: GameSession): string {
    const acc = this.sessionAvgAccuracy(s);
    if (acc === null) return '';
    if (acc >= 80) return 'acc-high-d';
    if (acc >= 60) return 'acc-mid-d';
    return 'acc-low-d';
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { GameSessionsService } from '../../services/game-sessions.service';
import { GameSession } from '../../models/game-session.model';

interface StudentGroup {
  studentId: string;
  studentName: string;
  initials: string;
  className: string;
  avatarColor: string;
  sessions: GameSession[];
}

const AVATAR_PALETTE = [
  '#1A237E', '#1B5E20', '#4A148C', '#BF360C',
  '#004D40', '#880E4F', '#0D47A1', '#E65100',
  '#006064', '#37474F',
];

@Component({
  selector: 'app-reports-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatInputModule, MatFormFieldModule, MatProgressSpinnerModule,
    MatTooltipModule, MatChipsModule, MatDividerModule,
  ],
  template: `
    <div class="page" dir="rtl">

      <!-- Header -->
      <div class="page-header">
        <div class="header-right">
          <button mat-icon-button [routerLink]="filterStudentId ? '/students' : '/game'" class="back-btn" [matTooltip]="filterStudentId ? 'חזרה לתלמידים' : 'חזרה למשחק קריאה'">
            <mat-icon>arrow_forward</mat-icon>
          </button>
          <div>
            <h1 class="page-title">
              @if (filterStudentName) {
                דוחות קריאה — {{ filterStudentName }}
              } @else {
                דוחות מבדקי קריאה
              }
            </h1>
            @if (!loading) {
              <p class="page-sub">
                @if (filterStudentId) {
                  {{ visibleSessions.length }} מבדקים הושלמו
                } @else {
                  {{ studentGroups.length }} תלמידים · {{ filteredTotal }} מבדקים הושלמו
                }
              </p>
            }
          </div>
        </div>
        <button mat-flat-button color="primary" routerLink="/game" class="new-session-btn">
          <mat-icon>play_circle</mat-icon>
          מבדק חדש
        </button>
      </div>

      @if (loading) {
        <div class="loading-state">
          <mat-spinner diameter="48"></mat-spinner>
          <p>טוען דוחות...</p>
        </div>
      } @else if (filterStudentId && visibleSessions.length === 0) {
        <!-- Empty state for specific student -->
        <div class="empty-state">
          <mat-icon class="empty-icon">assignment_turned_in</mat-icon>
          <h2>אין דוחות לתלמיד זה</h2>
          @if (filterStudentName) {
            <p>לא נמצאו מבדקים שהושלמו עבור {{ filterStudentName }}.</p>
          }
          <button mat-flat-button color="primary" routerLink="/game">
            <mat-icon>play_circle</mat-icon>
            התחל מבדק
          </button>
        </div>
      } @else if (!filterStudentId && allSessions.length === 0) {
        <!-- Empty state global -->
        <div class="empty-state">
          <mat-icon class="empty-icon">assignment_turned_in</mat-icon>
          <h2>אין דוחות עדיין</h2>
          <p>לאחר השלמת מבדק קריאה, הדוח יופיע כאן.</p>
          <button mat-flat-button color="primary" routerLink="/game">
            <mat-icon>play_circle</mat-icon>
            התחל מבדק ראשון
          </button>
        </div>
      } @else {

        <!-- Search & Filter — hidden when filtering by specific student -->
        @if (!filterStudentId) {
        <div class="filter-bar">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>חיפוש לפי שם תלמיד</mat-label>
            <mat-icon matPrefix>search</mat-icon>
            <input matInput [(ngModel)]="searchText" placeholder="שם פרטי או משפחה..." (ngModelChange)="onFilterChange()">
            @if (searchText) {
              <button matSuffix mat-icon-button (click)="searchText = ''; onFilterChange()">
                <mat-icon>close</mat-icon>
              </button>
            }
          </mat-form-field>

          <div class="class-filter">
            <button
              mat-stroked-button
              [class.active-filter]="!selectedClass"
              (click)="selectedClass = ''; onFilterChange()"
            >
              כל הכיתות
            </button>
            @for (cls of classes; track cls) {
              <button
                mat-stroked-button
                [class.active-filter]="selectedClass === cls"
                (click)="selectedClass = cls; onFilterChange()"
              >
                {{ cls }}
              </button>
            }
          </div>
        </div>
        } <!-- end @if (!filterStudentId) -->

        <!-- No results -->
        @if (studentGroups.length === 0) {
          <div class="no-results">
            <mat-icon>search_off</mat-icon>
            <p>לא נמצאו תלמידים התואמים את החיפוש</p>
          </div>
        }

        <!-- Student Groups -->
        <div class="student-groups">
          @for (group of studentGroups; track group.studentId) {
            <mat-card class="student-card">

              <!-- Student Header -->
              <div class="student-header">
                <div class="student-avatar" [style.background]="group.avatarColor">
                  {{ group.initials }}
                </div>
                <div class="student-meta">
                  <div class="student-name">{{ group.studentName }}</div>
                  <div class="student-class">
                    <mat-icon class="class-icon">class</mat-icon>
                    {{ group.className }}
                  </div>
                </div>
                <div class="student-badge">
                  <span class="badge">{{ group.sessions.length }} מבדקים</span>
                </div>
              </div>

              <mat-divider></mat-divider>

              <!-- Sessions Table -->
              <div class="sessions-list">
                <div class="sessions-header">
                  <span class="col-date">תאריך</span>
                  <span class="col-duration">משך</span>
                  <span class="col-accuracy">דיוק ממוצע</span>
                  <span class="col-phase">שלב</span>
                  <span class="col-actions"></span>
                </div>

                @for (session of group.sessions; track session.id) {
                  <div class="session-row" (click)="viewReport(session)">
                    <span class="col-date">
                      <mat-icon class="row-icon">calendar_today</mat-icon>
                      {{ formatDate(session.sessionDate) }}
                    </span>
                    <span class="col-duration">
                      <mat-icon class="row-icon">schedule</mat-icon>
                      {{ formatDuration(session) }}
                    </span>
                    <span class="col-accuracy">
                      @if (avgAccuracy(session) !== null) {
                        <span class="accuracy-pill" [class]="accuracyClass(avgAccuracy(session))">
                          {{ avgAccuracy(session) }}%
                        </span>
                      } @else {
                        <span class="accuracy-pill acc-none">—</span>
                      }
                    </span>
                    <span class="col-phase">
                      <span class="phase-tag">שלב א׳</span>
                    </span>
                    <span class="col-actions" (click)="$event.stopPropagation()">
                      @if (confirmDeleteId === session.id) {
                        <span class="confirm-delete">
                          <span class="confirm-label">למחוק?</span>
                          <button mat-icon-button class="confirm-yes" (click)="confirmDelete(session)" matTooltip="כן, מחק">
                            <mat-icon>check</mat-icon>
                          </button>
                          <button mat-icon-button class="confirm-no" (click)="cancelDelete()" matTooltip="ביטול">
                            <mat-icon>close</mat-icon>
                          </button>
                        </span>
                      } @else {
                        <button
                          mat-flat-button
                          color="primary"
                          class="view-btn"
                          (click)="viewReport(session)"
                        >
                          <mat-icon>description</mat-icon>
                          צפה בדוח
                        </button>
                        <button
                          mat-icon-button
                          class="delete-btn"
                          (click)="requestDelete(session.id)"
                          matTooltip="מחק דוח"
                        >
                          <mat-icon>delete_outline</mat-icon>
                        </button>
                      }
                    </span>
                  </div>
                }
              </div>

            </mat-card>
          }
        </div>

      }
    </div>
  `,
  styles: [`
    .page {
      max-width: 960px;
      margin: 0 auto;
      padding: 28px 20px 60px;
    }

    /* Header */
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
      gap: 16px;
    }
    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .back-btn { color: #1A237E !important; }
    .page-title {
      font-size: 26px;
      font-weight: 800;
      color: #1A237E;
      margin: 0;
    }
    .page-sub {
      font-size: 13px;
      color: #6B7A8D;
      margin: 2px 0 0;
    }
    .new-session-btn { border-radius: 10px; }

    /* Loading */
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 80px 20px;
      color: #6B7A8D;
    }

    /* Empty */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 80px 20px;
      text-align: center;
      color: #6B7A8D;
    }
    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #C5CAE9;
    }
    .empty-state h2 { margin: 0; color: #3C4A5C; font-size: 20px; }
    .empty-state p { margin: 0; font-size: 14px; }

    .no-results {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 32px;
      color: #9E9E9E;
      font-size: 15px;
      justify-content: center;
    }
    .no-results mat-icon { font-size: 24px; }

    /* Filter bar */
    .filter-bar {
      display: flex;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .search-field {
      width: 280px;
      ::ng-deep .mat-mdc-form-field-subscript-wrapper { display: none; }
    }
    .class-filter {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      padding-bottom: 4px;
    }
    .class-filter button {
      border-radius: 20px !important;
      font-size: 13px;
      height: 36px;
      padding: 0 16px;
      border-color: #C5CAE9 !important;
      color: #3C4A5C !important;
      transition: all 0.18s;
    }
    .class-filter button.active-filter {
      background: #1A237E !important;
      color: white !important;
      border-color: #1A237E !important;
    }

    /* Student groups */
    .student-groups {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .student-card {
      border-radius: 16px !important;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07) !important;
      transition: box-shadow 0.2s;
      &:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.12) !important; }
    }

    /* Student header */
    .student-header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px 20px;
      background: #F8F9FF;
    }
    .student-avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 16px;
      font-weight: 800;
      flex-shrink: 0;
    }
    .student-meta { flex: 1; }
    .student-name {
      font-size: 17px;
      font-weight: 700;
      color: #1A237E;
    }
    .student-class {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: #6B7A8D;
      margin-top: 2px;
    }
    .class-icon { font-size: 14px; width: 14px; height: 14px; }
    .badge {
      background: #E8EAF6;
      color: #1A237E;
      border-radius: 20px;
      padding: 3px 12px;
      font-size: 12px;
      font-weight: 700;
    }

    /* Sessions table */
    .sessions-list {
      padding: 8px 0 4px;
    }
    .sessions-header {
      display: grid;
      grid-template-columns: 130px 110px 130px 80px 1fr;
      gap: 8px;
      padding: 6px 20px;
      font-size: 11px;
      font-weight: 700;
      color: #9E9E9E;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      border-bottom: 1px solid #EEF0F8;
    }
    .session-row {
      display: grid;
      grid-template-columns: 130px 110px 130px 80px 1fr;
      gap: 8px;
      align-items: center;
      padding: 10px 20px;
      cursor: pointer;
      transition: background 0.15s;
      border-bottom: 1px solid #F5F5F5;
      &:last-child { border-bottom: none; }
      &:hover { background: #F0F4FF; }
    }
    .confirm-delete {
      display: flex;
      align-items: center;
      gap: 2px;
      animation: fadeIn 0.15s ease;
    }
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
    .confirm-label {
      font-size: 13px;
      font-weight: 700;
      color: #C62828;
      white-space: nowrap;
      margin-left: 4px;
    }
    .confirm-yes {
      color: #2E7D32 !important;
    }
    .confirm-no {
      color: #666 !important;
    }
    .delete-btn {
      color: #BDBDBD !important;
      transition: color 0.15s;
      &:hover { color: #C62828 !important; }
    }
    .col-date, .col-duration {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 14px;
      color: #444;
    }
    .row-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
      color: #9E9E9E;
    }
    .col-accuracy { display: flex; align-items: center; }
    .accuracy-pill {
      display: inline-block;
      padding: 3px 12px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
    }
    .acc-high { background: #E8F5E9; color: #2E7D32; }
    .acc-mid  { background: #FFF3E0; color: #E65100; }
    .acc-low  { background: #FFEBEE; color: #C62828; }
    .acc-none { background: #F5F5F5; color: #9E9E9E; }
    .phase-tag {
      font-size: 12px;
      background: #EDE7F6;
      color: #4527A0;
      border-radius: 8px;
      padding: 3px 8px;
      font-weight: 600;
    }
    .col-actions { display: flex; justify-content: flex-end; }
    .view-btn {
      height: 32px;
      font-size: 13px;
      border-radius: 8px !important;
      gap: 4px;
    }
    .view-btn mat-icon { font-size: 16px; width: 16px; height: 16px; }
  `],
})
export class ReportsListComponent implements OnInit {
  allSessions: GameSession[] = [];
  loading = true;
  searchText = '';
  selectedClass = '';
  confirmDeleteId: string | null = null;
  deleting = false;
  filterStudentId: string | null = null;
  filterStudentName: string | null = null;

  private _studentGroups: StudentGroup[] = [];
  private _filteredTotal = 0;

  constructor(
    private sessions: GameSessionsService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  get visibleSessions(): GameSession[] {
    if (!this.filterStudentId) return this.allSessions;
    return this.allSessions.filter(s => s.studentId === this.filterStudentId);
  }

  ngOnInit(): void {
    this.filterStudentId = this.route.snapshot.queryParamMap.get('studentId');
    this.sessions.findAllReports().subscribe({
      next: (sessions) => {
        this.allSessions = sessions;
        this.loading = false;
        if (this.filterStudentId) {
          const found = sessions.find(s => s.studentId === this.filterStudentId);
          if (found?.student) {
            this.filterStudentName = `${found.student.firstName} ${found.student.lastName}`.trim();
          }
        }
        this.rebuildGroups();
      },
      error: () => { this.loading = false; },
    });
  }

  onFilterChange(): void {
    this.rebuildGroups();
  }

  get classes(): string[] {
    const names = new Set<string>();
    this.allSessions.forEach(s => { if (s.student?.class?.name) names.add(s.student.class.name); });
    return Array.from(names).sort((a, b) => a.localeCompare(b, 'he'));
  }

  get studentGroups(): StudentGroup[] {
    return this._studentGroups;
  }

  get filteredTotal(): number {
    return this._filteredTotal;
  }

  private rebuildGroups(): void {
    const search = this.searchText.trim().toLowerCase();
    const base = this.filterStudentId ? this.visibleSessions : this.allSessions;
    const filtered = base.filter(s => {
      const fullName = `${s.student?.firstName ?? ''} ${s.student?.lastName ?? ''}`.toLowerCase();
      const matchesSearch = !search || fullName.includes(search);
      const matchesClass = !this.selectedClass || s.student?.class?.name === this.selectedClass;
      return matchesSearch && matchesClass;
    });

    this._filteredTotal = filtered.length;

    const map = new Map<string, GameSession[]>();
    for (const s of filtered) {
      const key = s.studentId;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    }

    let idx = 0;
    this._studentGroups = Array.from(map.entries()).map(([studentId, sessions]) => {
      const first = sessions[0];
      const firstName = first.student?.firstName ?? '';
      const lastName = first.student?.lastName ?? '';
      const initials = (firstName[0] ?? '') + (lastName[0] ?? '');
      const group: StudentGroup = {
        studentId,
        studentName: `${firstName} ${lastName}`.trim(),
        initials,
        className: first.student?.class?.name ?? '—',
        avatarColor: AVATAR_PALETTE[idx % AVATAR_PALETTE.length],
        sessions: sessions.sort((a, b) => b.sessionDate.localeCompare(a.sessionDate)),
      };
      idx++;
      return group;
    }).sort((a, b) => a.studentName.localeCompare(b.studentName, 'he'));
  }

  avgAccuracy(session: GameSession): number | null {
    const rows = session.aiAnalysis?.formSummary?.foundationRows;
    if (rows?.length) {
      const valid = rows.filter(r => r.accuracy > 0);
      if (valid.length) return Math.round(valid.reduce((s, r) => s + r.accuracy, 0) / valid.length);
    }
    const vals = [
      session.aiAnalysis?.lettersAnalysis?.accuracyPercent,
      session.aiAnalysis?.combinationsAnalysis?.accuracyPercent,
      session.aiAnalysis?.nonsenseWordsAnalysis?.accuracyPercent,
    ].filter((v): v is number => v != null && v > 0);
    if (vals.length) return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    return null;
  }

  accuracyClass(acc: number | null): string {
    if (acc === null) return 'acc-none';
    if (acc >= 80) return 'acc-high';
    if (acc >= 60) return 'acc-mid';
    return 'acc-low';
  }

  formatDuration(session: GameSession): string {
    const min = session.aiAnalysis?.formSummary?.durationMinutes;
    return min ? min + " דק'" : '—';
  }

  formatDate(dateStr: string): string {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: '2-digit' });
    } catch { return dateStr; }
  }

  requestDelete(id: string): void {
    this.confirmDeleteId = id;
  }

  cancelDelete(): void {
    this.confirmDeleteId = null;
  }

  confirmDelete(session: GameSession): void {
    if (this.deleting) return;
    this.deleting = true;
    this.sessions.remove(session.id).subscribe({
      next: () => {
        this.allSessions = this.allSessions.filter(s => s.id !== session.id);
        this.confirmDeleteId = null;
        this.deleting = false;
        this.rebuildGroups();
      },
      error: () => {
        this.confirmDeleteId = null;
        this.deleting = false;
      },
    });
  }

  viewReport(session: GameSession): void {
    this.router.navigate(['/game/session', session.id, 'report'], {
      queryParams: { mode: 'view' },
    });
  }
}

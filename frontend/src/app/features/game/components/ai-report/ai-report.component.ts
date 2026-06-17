import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { interval, Subscription } from 'rxjs';
import { GameSessionsService } from '../../services/game-sessions.service';
import { GameSession, AiAnalysisResult, FormSummaryRow, SessionObservations } from '../../models/game-session.model';

@Component({
  selector: 'app-ai-report',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="report-wrap" dir="rtl">
      @if (!analysis) {
        <div class="waiting-screen">
          <div class="ai-animation">
            <div class="ai-circle" [class.error-circle]="timedOut"></div>
            <mat-icon class="ai-icon">{{ timedOut ? 'error_outline' : 'psychology' }}</mat-icon>
          </div>
          @if (!timedOut) {
            <h2>מנתח את תוצאות המבדק...</h2>
            <p>הבינה המלאכותית בוחנת את הנתונים ומכינה דוח מפורט.</p>
            <p class="dots">{{ dots }}</p>
          } @else {
            <h2 class="error-title">הניתוח לא הסתיים</h2>
            <div class="error-box">
              <p>ייתכן שמפתח ה-API של OpenAI לא מוגדר.</p>
              <p>יש לוודא שהקובץ <code>backend/.env</code> מכיל:</p>
              <code class="env-line">OPENAI_API_KEY=sk-...</code>
              <p>לאחר הגדרת המפתח יש להפעיל מחדש את הבאקאנד.</p>
            </div>
          }
          <button mat-stroked-button class="exit-btn" (click)="exitToGame()">
            <mat-icon>home</mat-icon>
            חזרה לדף הבית
          </button>
        </div>
      } @else {
        <div class="report-content">

          <!-- Print Header -->
          <div class="print-header">
            <div class="print-title">דף סיכום ממצאים — שלב א׳: אבני יסוד</div>
            <div class="print-logo">מבדק קריאה</div>
          </div>

          <!-- Student Info Header -->
          <div class="student-header">
            <div class="header-grid">
              <div class="header-field">
                <span class="field-label">שם התלמיד:</span>
                <span class="field-value">{{ session?.student ? (session!.student!.firstName + ' ' + session!.student!.lastName) : '—' }}</span>
              </div>
              <div class="header-field">
                <span class="field-label">כיתה:</span>
                <span class="field-value">{{ session?.student?.class?.name ?? '—' }}</span>
              </div>
              <div class="header-field">
                <span class="field-label">תאריך:</span>
                <span class="field-value">{{ session?.sessionDate ?? '—' }}</span>
              </div>
              <div class="header-field">
                <span class="field-label">משך (דקות):</span>
                <span class="field-value auto-field">{{ analysis.formSummary?.durationMinutes ?? '—' }}</span>
              </div>
            </div>
          </div>

          <!-- Foundation Table (אבני יסוד) -->
          <div class="report-section">
            <h2 class="section-title">
              <mat-icon>foundation</mat-icon>
              טבלת אבני יסוד
              <span class="auto-badge">🤖 חושב אוטומטית</span>
            </h2>

            <div class="table-container">
              <table class="summary-table">
                <thead>
                  <tr>
                    <th>נושא</th>
                    <th>קצב</th>
                    <th>שטף</th>
                    <th>דיוק %</th>
                    <th>קריאה מפענחת</th>
                    <th>קריאה תבניתית</th>
                    <th>הערות</th>
                  </tr>
                </thead>
                <tbody>
                  @if (analysis.formSummary?.foundationRows?.length) {
                    @for (row of analysis.formSummary!.foundationRows; track $index) {
                      <tr class="auto-row">
                        <td class="topic-cell">{{ row.topic }}</td>
                        <td>
                          <span class="speed-badge speed-{{ row.speed }}">{{ row.speed }}</span>
                        </td>
                        <td class="fluency-cell">{{ row.fluencyNote }}</td>
                        <td class="accuracy-cell">
                          <span class="accuracy-num" [class.acc-high]="row.accuracy >= 80" [class.acc-mid]="row.accuracy >= 60 && row.accuracy < 80" [class.acc-low]="row.accuracy < 60">
                            {{ row.accuracy | number:'1.0-0' }}
                          </span>
                        </td>
                        <td class="check-cell">
                          <span class="check" [class.checked]="row.decodingReading">{{ row.decodingReading ? '✓' : '☐' }}</span>
                        </td>
                        <td class="check-cell">
                          <span class="check" [class.checked]="row.patternReading">{{ row.patternReading ? '✓' : '☐' }}</span>
                        </td>
                        <td class="notes-cell">{{ row.notes || '—' }}</td>
                      </tr>
                    }
                  } @else {
                    @for (row of defaultFoundationRows; track $index) {
                      <tr class="auto-row">
                        <td class="topic-cell">{{ row }}</td>
                        <td>—</td>
                        <td>—</td>
                        <td>—</td>
                        <td class="check-cell">☐</td>
                        <td class="check-cell">☐</td>
                        <td>—</td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>
          </div>


          <!-- Session Observations -->
          @if (session?.sessionObservations) {
            <div class="report-section obs-section-card">
              <h2 class="section-title">
                <mat-icon>visibility</mat-icon>
                תצפיות כלליות
              </h2>
              <div class="obs-grid">
                <div class="obs-item">
                  <span class="obs-label">שיתוף פעולה:</span>
                  <span class="obs-value">{{ cooperationLabel(session!.sessionObservations!.cooperation) }}</span>
                </div>
                <div class="obs-item">
                  <span class="obs-label">טווח קשב:</span>
                  <span class="obs-value">{{ attentionLabel(session!.sessionObservations!.attentionSpan) }}</span>
                </div>
                <div class="obs-item">
                  <span class="obs-label">מוסחות:</span>
                  <span class="obs-value">{{ distractibilityLabel(session!.sessionObservations!.distractibility) }}</span>
                </div>
                @if (session!.sessionObservations!.generalNotes) {
                  <div class="obs-item obs-notes">
                    <span class="obs-label">הערות:</span>
                    <span class="obs-value">{{ session!.sessionObservations!.generalNotes }}</span>
                  </div>
                }
              </div>
            </div>
          }

          <!-- AI Summary -->
          @if (summaryParagraphs.length) {
            <div class="report-section summary-card">
              <h2 class="section-title">
                <mat-icon>psychology</mat-icon>
                סיכום פדגוגי
                <span class="auto-badge">🤖 נוצר על ידי AI</span>
              </h2>
              @for (para of summaryParagraphs; track $index) {
                <p class="summary-para">{{ para }}</p>
              }
            </div>
          }

          <!-- Recommendations -->
          @if (analysis.formSummary?.recommendations?.length) {
            <div class="report-section recs-card">
              <h2 class="section-title">
                <mat-icon>lightbulb</mat-icon>
                המלצות
              </h2>
              <ul class="recs-list">
                @for (rec of analysis.formSummary!.recommendations; track $index) {
                  <li>{{ rec }}</li>
                }
              </ul>
            </div>
          } @else if (analysis.integratedSummary?.recommendations) {
            <div class="report-section recs-card">
              <h2 class="section-title">
                <mat-icon>lightbulb</mat-icon>
                המלצות
              </h2>
              <p class="summary-text">{{ analysis.integratedSummary.recommendations }}</p>
            </div>
          }

          <!-- Signature Row -->
          <div class="signature-row no-print-hide">
            <div class="sig-field">
              <div class="sig-line"></div>
              <div class="sig-label">חתימת המורה</div>
            </div>
            <div class="sig-field">
              <div class="sig-line"></div>
              <div class="sig-label">תאריך</div>
            </div>
          </div>

          <!-- Actions -->
          <div class="report-actions no-print">
            <button mat-flat-button color="primary" (click)="print()">
              <mat-icon>print</mat-icon>
              הדפסה
            </button>
            <button mat-stroked-button (click)="exitToGame()">
              <mat-icon>home</mat-icon>
              סיים
            </button>
          </div>

          <div class="generated-at">
            נוצר על ידי {{ analysis.modelUsed }} · {{ analysis.generatedAt | date:'short' }}
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      flex: 1;
      overflow-y: auto;
    }

    .report-wrap {
      min-height: 100%;
      background: #F0F4F8;
    }

    /* Waiting screen */
    .waiting-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100%;
      gap: 20px;
      color: white;
      text-align: center;
      padding: 40px;
      background: linear-gradient(160deg, #1B5E20 0%, #388E3C 100%);
    }
    .ai-animation {
      position: relative;
      width: 120px;
      height: 120px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ai-circle {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 4px solid rgba(255,255,255,0.3);
      border-top-color: #FFB300;
      animation: spin 1.2s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .ai-icon { font-size: 56px; width: 56px; height: 56px; color: white; }
    h2 { font-size: 26px; font-weight: 800; margin: 0; }
    p { color: rgba(255,255,255,0.8); font-size: 16px; margin: 0; }
    .dots { font-size: 28px; letter-spacing: 4px; }
    .exit-btn {
      color: rgba(255,255,255,0.8) !important;
      border-color: rgba(255,255,255,0.35) !important;
      border-radius: 12px;
      margin-top: 8px;
    }
    .error-circle { border-top-color: #EF5350; animation: none; }
    .error-title { color: #EF9A9A; }
    .error-box {
      background: rgba(0,0,0,0.3);
      border-radius: 12px;
      padding: 16px 24px;
      max-width: 460px;
      text-align: right;
    }
    .error-box p { margin: 4px 0; font-size: 15px; }
    .error-box code { font-size: 13px; color: #FFD54F; direction: ltr; display: inline-block; }
    .env-line {
      display: block;
      background: rgba(0,0,0,0.4);
      padding: 6px 12px;
      border-radius: 6px;
      margin: 8px 0;
      font-size: 14px;
    }

    /* Report content */
    .report-content {
      max-width: 900px;
      margin: 0 auto;
      padding: 24px 20px 80px;
    }

    /* Print header (hidden on screen) */
    .print-header { display: none; }

    /* Student info header */
    .student-header {
      background: #1A237E;
      color: white;
      border-radius: 16px;
      padding: 20px 24px;
      margin-bottom: 16px;
    }
    .header-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr;
      gap: 12px;
    }
    .header-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .field-label {
      font-size: 11px;
      font-weight: 600;
      color: rgba(255,255,255,0.65);
      letter-spacing: 0.5px;
    }
    .field-value {
      font-size: 16px;
      font-weight: 700;
      color: white;
    }
    .auto-field { color: #FFD54F; }

    /* Sections */
    .report-section {
      background: white;
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.06);
    }
    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 17px;
      font-weight: 700;
      color: #1A237E;
      margin: 0 0 14px;
    }
    .section-title mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .auto-badge {
      font-size: 11px;
      font-weight: 600;
      background: #E3F2FD;
      color: #1565C0;
      border-radius: 20px;
      padding: 2px 10px;
      margin-right: 4px;
    }
    /* Table */
    .table-container { overflow-x: auto; }
    .summary-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    .summary-table th {
      background: #E8EAF6;
      color: #1A237E;
      font-weight: 700;
      padding: 8px 10px;
      text-align: right;
      border-bottom: 2px solid #C5CAE9;
      white-space: nowrap;
    }
    .summary-table td {
      padding: 8px 10px;
      border-bottom: 1px solid #EEE;
      vertical-align: middle;
      text-align: right;
    }
    .auto-row { background: #F8FBFF; }
    .auto-row:hover { background: #EEF4FF; }
    .empty-row { background: #FAFAFA; }
    .empty-cell { color: #BDBDBD; font-style: italic; }

    .topic-cell { font-weight: 600; color: #333; min-width: 150px; }
    .fluency-cell { font-size: 13px; color: #555; max-width: 140px; }
    .accuracy-cell { font-weight: 700; text-align: center; }
    .accuracy-num { font-size: 16px; }
    .acc-high { color: #2E7D32; }
    .acc-mid { color: #E65100; }
    .acc-low { color: #C62828; }
    .check-cell { text-align: center; }
    .check { font-size: 18px; color: #BDBDBD; }
    .check.checked { color: #2E7D32; }
    .notes-cell { font-size: 12px; color: #666; max-width: 120px; }

    .speed-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 20px;
      font-weight: 700;
      font-size: 12px;
    }
    .speed-מהיר { background: #E8F5E9; color: #2E7D32; }
    .speed-בינוני { background: #FFF3E0; color: #E65100; }
    .speed-איטי { background: #FFEBEE; color: #C62828; }

    /* Observations */
    .obs-section-card { border-right: 4px solid #7B1FA2; }
    .obs-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
    }
    .obs-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .obs-notes { grid-column: 1 / -1; }
    .obs-label { font-size: 12px; font-weight: 600; color: #888; }
    .obs-value { font-size: 15px; font-weight: 700; color: #333; }

    /* Summary & Recs */
    .summary-card { border-right: 4px solid #1565C0; }
    .recs-card { border-right: 4px solid #E65100; }
    .summary-text { font-size: 15px; line-height: 1.8; color: #333; margin: 0; white-space: pre-wrap; }
    .summary-para {
      font-size: 15px;
      line-height: 1.9;
      color: #222;
      margin: 0 0 14px;
      text-align: justify;
    }
    .summary-para:last-child { margin-bottom: 0; }
    .recs-list {
      margin: 0;
      padding-right: 20px;
    }
    .recs-list li {
      font-size: 14px;
      color: #444;
      margin-bottom: 6px;
      line-height: 1.6;
    }

    /* Signature */
    .signature-row {
      display: flex;
      gap: 40px;
      justify-content: flex-start;
      margin: 20px 0;
      padding: 0 8px;
    }
    .sig-field { display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .sig-line { width: 160px; border-bottom: 1px solid #333; margin-bottom: 4px; height: 32px; }
    .sig-label { font-size: 12px; color: #666; }

    .generated-at { text-align: center; font-size: 11px; color: #AAA; margin-top: 12px; }

    .report-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      margin-top: 24px;
    }

    /* Print styles */
    @media print {
      .report-wrap { background: white; }
      .no-print { display: none !important; }
      .waiting-screen { display: none; }
      .print-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 2px solid #1A237E;
        padding-bottom: 8px;
        margin-bottom: 16px;
      }
      .print-title { font-size: 18px; font-weight: 800; color: #1A237E; }
      .print-logo { font-size: 13px; color: #888; }
      .report-content { padding: 0; max-width: 100%; }
      .student-header { border-radius: 0; border: 2px solid #1A237E; }
      .report-section { box-shadow: none; border: 1px solid #DDD; page-break-inside: avoid; }
      .auto-badge { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    }
  `],
})
export class AiReportComponent implements OnInit, OnDestroy {
  analysis: AiAnalysisResult | null = null;
  session: GameSession | null = null;
  timedOut = false;
  dots = '●●●';

  readonly defaultFoundationRows = [
    'אותיות — שיום שמות',
    'אותיות — זיהוי צלילים',
    'תנועות זהות — הברות פתוחות',
    'תנועות זהות — הברות סגורות',
    'תנועות שונות',
    'שוואים וחטפים',
  ];

  private sessionId = '';
  private pollSub: Subscription | null = null;
  private dotInterval: ReturnType<typeof setInterval> | null = null;
  private dotCount = 0;
  private pollCount = 0;
  private readonly POLL_TIMEOUT = 30;

  constructor(
    private sessions: GameSessionsService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.sessionId = this.route.parent?.snapshot.paramMap.get('sessionId') ?? '';
    this.startPolling();
    this.startDotAnimation();
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
    if (this.dotInterval) clearInterval(this.dotInterval);
  }

  get summaryParagraphs(): string[] {
    const text = this.analysis?.formSummary?.summaryText
      ?? this.analysis?.integratedSummary?.studentReadingProfile
      ?? '';
    return text
      .split(/\n\n+/)
      .map(p => p.trim())
      .filter(p => p.length > 0);
  }

  cooperationLabel(val: SessionObservations['cooperation']): string {
    return val === 'high' ? 'גבוה' : val === 'medium' ? 'בינוני' : val === 'low' ? 'נמוך' : '—';
  }

  attentionLabel(val: SessionObservations['attentionSpan']): string {
    return val === 'good' ? 'תקין' : val === 'reduced' ? 'מוגבל' : val === 'poor' ? 'ירוד' : '—';
  }

  distractibilityLabel(val: SessionObservations['distractibility']): string {
    return val === 'minimal' ? 'מינימלית' : val === 'moderate' ? 'בינונית' : val === 'high' ? 'גבוהה' : '—';
  }

  print(): void {
    window.print();
  }

  exitToGame(): void {
    this.router.navigate(['/game']);
  }

  private startPolling(): void {
    const check = (s: GameSession) => {
      this.session = s;
      if (s.aiAnalysis) {
        this.analysis = s.aiAnalysis;
        this.pollSub?.unsubscribe();
        if (this.dotInterval) clearInterval(this.dotInterval);
        return true;
      }
      return false;
    };

    this.sessions.findOne(this.sessionId).subscribe((s) => {
      if (check(s)) return;
    });

    this.pollSub = interval(3000).subscribe(() => {
      this.pollCount++;
      if (this.pollCount >= this.POLL_TIMEOUT) {
        this.timedOut = true;
        this.pollSub?.unsubscribe();
        if (this.dotInterval) clearInterval(this.dotInterval);
        return;
      }
      this.sessions.findOne(this.sessionId).subscribe((s) => {
        check(s);
      });
    });
  }

  private startDotAnimation(): void {
    this.dotInterval = setInterval(() => {
      this.dotCount = (this.dotCount + 1) % 4;
      this.dots = '●'.repeat(this.dotCount) + '○'.repeat(3 - this.dotCount);
    }, 500);
  }
}

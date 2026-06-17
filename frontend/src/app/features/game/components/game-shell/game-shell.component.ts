import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GameStateService } from '../../services/game-state.service';
import { GameTimerService } from '../../services/game-timer.service';
import { GameSessionsService } from '../../services/game-sessions.service';

@Component({
  selector: 'app-game-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  providers: [GameStateService, GameTimerService],
  template: `
    <div class="game-shell" [class]="phaseClass" #shellEl dir="rtl">
      @if (loading) {
        <div class="loading-overlay">
          <mat-spinner diameter="60" color="accent"></mat-spinner>
          <p>טוען את המבדק...</p>
        </div>
      } @else {
        <!-- Top bar -->
        <div class="top-bar">
          <div class="phase-info">
            <span class="phase-label">{{ phaseLabel }}</span>
          </div>
          <div class="top-actions">
            @if (isViewMode) {
              <button mat-stroked-button class="back-btn" (click)="exitGame()">
                <mat-icon>arrow_forward</mat-icon>
                חזרה לדוחות
              </button>
            } @else {
              <button mat-icon-button class="fullscreen-btn" (click)="toggleFullscreen()">
                <mat-icon>{{ isFullscreen ? 'fullscreen_exit' : 'fullscreen' }}</mat-icon>
              </button>
              <button mat-icon-button class="exit-btn" (click)="exitGame()">
                <mat-icon>close</mat-icon>
              </button>
            }
          </div>
        </div>

        <!-- Student content (85%) -->
        <div class="student-area">
          <router-outlet></router-outlet>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; height: 100vh; }

    .game-shell {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      font-family: 'Rubik', sans-serif;
      transition: background 0.5s ease;
    }

    .phase-letters {
      background: linear-gradient(160deg, #1A237E 0%, #3949AB 40%, #5C6BC0 100%);
    }
    .phase-combinations {
      background: linear-gradient(160deg, #004D40 0%, #00796B 40%, #26A69A 100%);
    }
    .phase-nonsense {
      background: linear-gradient(160deg, #BF360C 0%, #E64A19 40%, #FF7043 100%);
    }
    .phase-report {
      background: linear-gradient(160deg, #1B5E20 0%, #388E3C 100%);
    }

    .loading-overlay {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
      color: white;
      font-size: 20px;
    }

    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 16px;
      background: rgba(0,0,0,0.25);
      backdrop-filter: blur(4px);
      min-height: 52px;
      flex-shrink: 0;
    }

    .phase-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .phase-label {
      color: white;
      font-size: 16px;
      font-weight: 700;
    }

    .top-actions {
      display: flex;
      gap: 4px;
    }
    .fullscreen-btn, .exit-btn {
      color: rgba(255,255,255,0.8) !important;
    }
    .exit-btn { color: rgba(255,100,100,0.9) !important; }
    .back-btn {
      color: white !important;
      border-color: rgba(255,255,255,0.4) !important;
      font-size: 13px;
      height: 34px;
    }

    .student-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
  `],
})
export class GameShellComponent implements OnInit, OnDestroy {
  @ViewChild('shellEl') shellEl!: ElementRef<HTMLElement>;

  loading = true;
  isFullscreen = false;
  isViewMode = false;
  phaseLabel = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gameState: GameStateService,
    private sessions: GameSessionsService,
  ) {}

  ngOnInit(): void {
    this.isViewMode = this.route.snapshot.queryParamMap.get('mode') === 'view';
    const sessionId = this.route.snapshot.paramMap.get('sessionId')!;
    this.sessions.findOne(sessionId).subscribe({
      next: (session) => {
        this.gameState.setSession(session);
        this.loading = false;
        this.updatePhaseLabel();
        if (!this.isViewMode) this.requestFullscreen();
      },
      error: () => this.router.navigate(['/game']),
    });

    this.router.events.subscribe(() => this.updatePhaseLabel());
  }

  ngOnDestroy(): void {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  get phaseClass(): string {
    const url = this.router.url;
    if (url.includes('/letters')) return 'phase-letters';
    if (url.includes('/combinations')) return 'phase-combinations';
    if (url.includes('/nonsense')) return 'phase-nonsense';
    if (url.includes('/report')) return 'phase-report';
    return 'phase-letters';
  }

  private updatePhaseLabel(): void {
    const url = this.router.url;
    if (url.includes('/letters')) this.phaseLabel = 'שלב א׳ — אותיות';
    else if (url.includes('/combinations')) this.phaseLabel = 'שלב ב׳ — צרופים';
    else if (url.includes('/nonsense')) this.phaseLabel = 'שלב ג׳ — מילות תפל';
    else if (url.includes('/report')) this.phaseLabel = 'דוח AI';
    else this.phaseLabel = '';
  }

  private requestFullscreen(): void {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().then(() => (this.isFullscreen = true)).catch(() => {});
    }
  }

  toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => (this.isFullscreen = true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => (this.isFullscreen = false)).catch(() => {});
    }
  }

  exitGame(): void {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    this.router.navigate(this.isViewMode ? ['/game/reports'] : ['/game']);
  }
}

import { Routes } from '@angular/router';

export const GAME_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/game-launcher/game-launcher.component').then(
        (m) => m.GameLauncherComponent,
      ),
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./components/reports-list/reports-list.component').then(
        (m) => m.ReportsListComponent,
      ),
  },
  {
    path: 'session/:sessionId',
    loadComponent: () =>
      import('./components/game-shell/game-shell.component').then(
        (m) => m.GameShellComponent,
      ),
    children: [
      { path: '', redirectTo: 'letters', pathMatch: 'full' },
      {
        path: 'letters',
        loadComponent: () =>
          import('./components/letters-phase/letters-phase.component').then(
            (m) => m.LettersPhaseComponent,
          ),
      },
      {
        path: 'combinations',
        loadComponent: () =>
          import('./components/combinations-phase/combinations-phase.component').then(
            (m) => m.CombinationsPhaseComponent,
          ),
      },
      {
        path: 'nonsense-words',
        loadComponent: () =>
          import('./components/nonsense-words-phase/nonsense-words-phase.component').then(
            (m) => m.NonsenseWordsPhaseComponent,
          ),
      },
      {
        path: 'report',
        loadComponent: () =>
          import('./components/ai-report/ai-report.component').then(
            (m) => m.AiReportComponent,
          ),
      },
    ],
  },
];

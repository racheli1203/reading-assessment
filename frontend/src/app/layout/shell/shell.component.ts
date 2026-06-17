import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NavbarComponent } from '../navbar/navbar.component';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  path: string;
  icon: string;
  label: string;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatSidenavModule, MatListModule, MatIconModule, MatButtonModule,
    NavbarComponent,
  ],
  template: `
    <mat-sidenav-container class="shell-container">
      <mat-sidenav #sidenav mode="side" [opened]="true" class="sidenav">
        <div class="sidenav-logo">
          <mat-icon class="logo-icon">menu_book</mat-icon>
          <div>
            <div class="logo-title">מבדק קריאה</div>
            <div class="logo-sub">מערכת הערכה</div>
          </div>
        </div>

        <mat-nav-list>
          @for (item of navItems; track item.path) {
            <a
              mat-list-item
              [routerLink]="item.path"
              routerLinkActive="active-link"
              [routerLinkActiveOptions]="{ exact: item.path === '/' }"
            >
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>

        <div class="sidenav-footer">
          <div class="teacher-info">
            <mat-icon>person</mat-icon>
            <span>{{ auth.displayName$ | async }}</span>
          </div>
          <button mat-stroked-button color="warn" (click)="auth.logout()" class="logout-btn">
            <mat-icon>logout</mat-icon> יציאה
          </button>
        </div>
      </mat-sidenav>

      <mat-sidenav-content>
        <app-navbar (menuToggle)="sidenav.toggle()"></app-navbar>
        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell-container { height: 100vh; }

    .sidenav {
      width: 240px;
      background: #1A237E;
      color: white;
      display: flex;
      flex-direction: column;
    }

    .sidenav-logo {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px;
      background: rgba(0,0,0,0.2);
    }
    .logo-icon { font-size: 32px; width: 32px; height: 32px; color: #FFB300; }
    .logo-title { font-size: 16px; font-weight: 700; }
    .logo-sub { font-size: 11px; opacity: 0.7; }

    mat-nav-list { flex: 1; padding-top: 8px; }

    ::ng-deep .sidenav .mat-mdc-list-item {
      color: white !important;
      border-radius: 8px;
      margin: 2px 8px;

      &:hover {
        background: rgba(255,255,255,0.1) !important;
        color: white !important;
      }

      .mat-icon { color: white; }

      .mdc-list-item__primary-text { color: white !important; }
    }

    ::ng-deep .sidenav .active-link {
      background: rgba(255,179,0,0.2) !important;
      color: #FFD54F !important;
      .mat-icon { color: #FFB300 !important; }
      .mdc-list-item__primary-text { color: #FFD54F !important; }
    }

    .sidenav-footer {
      padding: 16px;
      border-top: 1px solid rgba(255,255,255,0.15);
    }
    .teacher-info {
      display: flex;
      align-items: center;
      gap: 8px;
      color: rgba(255,255,255,0.7);
      font-size: 13px;
      margin-bottom: 8px;
      .mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }
    .logout-btn { width: 100%; font-size: 13px; color: rgba(255,255,255,0.7) !important; border-color: rgba(255,255,255,0.3) !important; }

    .main-content {
      min-height: calc(100vh - 64px);
      background: #F7F9FC;
    }
  `],
})
export class ShellComponent {
  navItems: NavItem[] = [
    { path: '/dashboard', icon: 'dashboard', label: 'לוח בקרה' },
    { path: '/classes', icon: 'class', label: 'כיתות' },
    { path: '/students', icon: 'people', label: 'תלמידים' },
    { path: '/game', icon: 'sports_esports', label: 'משחק קריאה' },
    { path: '/game/reports', icon: 'assignment_turned_in', label: 'דוחות קריאה' },
  ];

  constructor(public auth: AuthService) {}
}

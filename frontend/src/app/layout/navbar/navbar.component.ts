import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, RouterModule],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <button mat-icon-button (click)="menuToggle.emit()">
        <mat-icon>menu</mat-icon>
      </button>
      <span class="app-title">
        <mat-icon class="title-icon">menu_book</mat-icon>
        מבדק קריאה
      </span>
      <span class="spacer"></span>
      <button mat-button [matMenuTriggerFor]="userMenu" class="user-btn">
        <mat-icon>account_circle</mat-icon>
        <span class="user-name">{{ auth.displayName$ | async }}</span>
      </button>
      <mat-menu #userMenu="matMenu">
        <button mat-menu-item (click)="auth.logout()">
          <mat-icon>logout</mat-icon>
          <span>התנתקות</span>
        </button>
      </mat-menu>
    </mat-toolbar>
  `,
  styles: [`
    .navbar { position: sticky; top: 0; z-index: 100; }
    .app-title { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 18px; }
    .title-icon { font-size: 22px; }
    .spacer { flex: 1; }
    .user-btn { display: flex; align-items: center; gap: 4px; }
    .user-name { font-size: 14px; }
  `],
})
export class NavbarComponent {
  @Output() menuToggle = new EventEmitter<void>();
  constructor(public auth: AuthService) {}
}

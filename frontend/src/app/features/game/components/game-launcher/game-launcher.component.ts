import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { StudentsService } from '../../../../core/services/students.service';
import { ClassesService } from '../../../../core/services/classes.service';
import { Student } from '../../../../core/models/student.model';
import { SchoolClass } from '../../../../core/models/class.model';
import { GameSessionsService } from '../../services/game-sessions.service';

@Component({
  selector: 'app-game-launcher',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatCardModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="launcher-bg" dir="rtl">
      <div class="launcher-card">
        <div class="launcher-header">
          <div class="launcher-icon">🎮</div>
          <h1>מבדק קריאה — שלב א׳</h1>
          <p class="launcher-sub">אבני יסוד: אותיות, צרופים ומילות תפל</p>
        </div>

        <div class="launcher-body">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>בחר כיתה</mat-label>
            <mat-select [(ngModel)]="selectedClassId" (ngModelChange)="onClassChange($event)">
              @for (c of classes; track c.id) {
                <mat-option [value]="c.id">{{ c.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width" [class.hidden]="!selectedClassId">
            <mat-label>בחר תלמיד/ה</mat-label>
            <mat-select [(ngModel)]="selectedStudentId">
              @for (s of students; track s.id) {
                <mat-option [value]="s.id">{{ s.firstName }} {{ s.lastName }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <button
            mat-flat-button
            color="primary"
            class="start-btn"
            [disabled]="!selectedStudentId || loading"
            (click)="startSession()"
          >
            @if (loading) {
              <mat-spinner diameter="22" color="accent"></mat-spinner>
            } @else {
              <mat-icon>play_arrow</mat-icon>
              התחל משחק
            }
          </button>
        </div>

        <div class="launcher-tips">
          <p>💡 <strong>הנחיות:</strong> ודאו שהתלמיד/ה יושב/ת מולכם ומוכן/ה להתחיל.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .launcher-bg {
      min-height: calc(100vh - 64px);
      background: linear-gradient(135deg, #1A237E 0%, #3949AB 50%, #5C6BC0 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .launcher-card {
      background: white;
      border-radius: 24px;
      padding: 40px;
      max-width: 480px;
      width: 100%;
      box-shadow: 0 24px 64px rgba(0,0,0,0.3);
    }
    .launcher-header {
      text-align: center;
      margin-bottom: 32px;
    }
    .launcher-icon {
      font-size: 64px;
      line-height: 1;
      margin-bottom: 12px;
    }
    h1 {
      font-size: 26px;
      font-weight: 800;
      color: #1A237E;
      margin: 0 0 8px;
    }
    .launcher-sub {
      color: #666;
      font-size: 15px;
      margin: 0;
    }
    .launcher-body {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .full-width { width: 100%; }
    .hidden { display: none; }
    .start-btn {
      width: 100%;
      height: 52px;
      font-size: 18px;
      font-weight: 700;
      border-radius: 14px;
      margin-top: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .launcher-tips {
      margin-top: 24px;
      padding: 14px 16px;
      background: #F3F4FF;
      border-radius: 12px;
      font-size: 13px;
      color: #3949AB;
      line-height: 1.6;
      p { margin: 0; }
    }
  `],
})
export class GameLauncherComponent implements OnInit {
  classes: SchoolClass[] = [];
  students: Student[] = [];
  selectedClassId = '';
  selectedStudentId = '';
  loading = false;

  constructor(
    private classesService: ClassesService,
    private studentsService: StudentsService,
    private gameSessions: GameSessionsService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.classesService.getAll().subscribe((c) => (this.classes = c));
  }

  onClassChange(classId: string): void {
    this.selectedStudentId = '';
    this.students = [];
    if (classId) {
      this.studentsService.getByClass(classId).subscribe((s) => (this.students = s));
    }
  }

  startSession(): void {
    if (!this.selectedStudentId) return;
    this.loading = true;
    this.gameSessions
      .create({
        studentId: this.selectedStudentId,
        sessionDate: new Date().toISOString().split('T')[0],
      })
      .subscribe({
        next: (session) => {
          this.router.navigate(['/game/session', session.id, 'letters']);
        },
        error: () => {
          this.loading = false;
        },
      });
  }
}

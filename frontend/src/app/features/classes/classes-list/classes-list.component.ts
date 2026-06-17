import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { ClassesService } from '../../../core/services/classes.service';
import { SchoolClass } from '../../../core/models/class.model';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-classes-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatTableModule, MatTooltipModule,
  ],
  template: `
    <div class="page-container">
      <div class="action-bar">
        <h2 class="page-title">
          <mat-icon>class</mat-icon>
          הכיתות שלי
        </h2>
        <button mat-flat-button color="primary" routerLink="new">
          <mat-icon>add</mat-icon>
          כיתה חדשה
        </button>
      </div>

      @if (classes.length === 0 && !loading) {
        <div class="empty-state">
          <mat-icon>class</mat-icon>
          <h3>אין כיתות עדיין</h3>
          <p>הוסיפי את הכיתה הראשונה שלך</p>
          <button mat-flat-button color="primary" routerLink="new">הוסף כיתה</button>
        </div>
      }

      @if (classes.length > 0) {
        <div class="classes-grid">
          @for (cls of classes; track cls.id) {
            <mat-card class="class-card">
              <mat-card-header>
                <div mat-card-avatar class="class-avatar">
                  <mat-icon>class</mat-icon>
                </div>
                <mat-card-title>{{ cls.name }}</mat-card-title>
                <mat-card-subtitle>{{ cls.schoolYear || 'שנה לא הוגדרה' }}</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="class-stat">
                  <mat-icon>people</mat-icon>
                  <span>{{ cls.studentCount ?? 0 }} תלמידים</span>
                </div>
              </mat-card-content>
              <mat-card-actions>
                <button mat-button color="primary" [routerLink]="['/students']" [queryParams]="{ classId: cls.id }">
                  <mat-icon>people</mat-icon>
                  תלמידים
                </button>
                <button mat-button [routerLink]="[cls.id, 'edit']">
                  <mat-icon>edit</mat-icon>
                  עריכה
                </button>
                <button mat-button color="warn" (click)="deleteClass(cls)">
                  <mat-icon>delete</mat-icon>
                  מחיקה
                </button>
              </mat-card-actions>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 22px; color: #1A237E; }
    .classes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }
    .class-card { border-radius: 12px !important; }
    .class-avatar {
      background: #E8EAF6;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      mat-icon { color: #3949AB; }
    }
    .class-stat { display: flex; align-items: center; gap: 8px; color: #6B7A8D; font-size: 14px;
      mat-icon { font-size: 18px; width: 18px; height: 18px; } }
    mat-card-actions { display: flex; gap: 4px; }
  `],
})
export class ClassesListComponent implements OnInit {
  classes: SchoolClass[] = [];
  loading = true;

  constructor(
    private classesService: ClassesService,
    private dialog: MatDialog,
    private toastr: ToastrService,
  ) {}

  ngOnInit() {
    this.loadClasses();
  }

  loadClasses() {
    this.loading = true;
    this.classesService.getAll().subscribe({
      next: (data) => {
        this.classes = data;
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  deleteClass(cls: SchoolClass) {
    const data: ConfirmDialogData = {
      title: 'מחיקת כיתה',
      message: `מחיקת הכיתה "${cls.name}" תמחק את כל התלמידים והמבדקים שלהם. האם אתה בטוח?`,
      confirmText: 'מחק',
      danger: true,
    };
    this.dialog.open(ConfirmDialogComponent, { data, direction: 'rtl' }).afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.classesService.delete(cls.id).subscribe({
        next: () => {
          this.toastr.success(`הכיתה "${cls.name}" נמחקה`);
          this.loadClasses();
        },
        error: () => this.toastr.error('שגיאה במחיקה'),
      });
    });
  }
}

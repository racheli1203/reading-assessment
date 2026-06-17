import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { StudentsService } from '../../../core/services/students.service';
import { ClassesService } from '../../../core/services/classes.service';
import { Student } from '../../../core/models/student.model';
import { SchoolClass } from '../../../core/models/class.model';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-students-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatTableModule, MatSelectModule, MatFormFieldModule, MatTooltipModule,
  ],
  template: `
    <div class="page-container">
      <div class="action-bar">
        <h2 class="page-title">
          <mat-icon>people</mat-icon>
          תלמידים
        </h2>
        <div class="action-controls">
          <mat-form-field appearance="outline" class="class-filter">
            <mat-label>כיתה</mat-label>
            <mat-select [(ngModel)]="selectedClassId" (ngModelChange)="onClassChange($event)">
              <mat-option value="">— בחר כיתה —</mat-option>
              @for (cls of classes; track cls.id) {
                <mat-option [value]="cls.id">{{ cls.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <button mat-flat-button color="primary" [routerLink]="['/students/new']" [queryParams]="selectedClassId ? { classId: selectedClassId } : {}">
            <mat-icon>person_add</mat-icon>
            הוסף תלמיד
          </button>
        </div>
      </div>

      @if (!selectedClassId) {
        <div class="empty-state">
          <mat-icon>people</mat-icon>
          <h3>בחרי כיתה</h3>
          <p>בחרי כיתה מהרשימה כדי לראות את התלמידים</p>
        </div>
      } @else if (students.length === 0 && !loading) {
        <div class="empty-state">
          <mat-icon>person_off</mat-icon>
          <h3>אין תלמידים בכיתה זו</h3>
          <button mat-flat-button color="primary" [routerLink]="['/students/new']" [queryParams]="{ classId: selectedClassId }">הוסף תלמיד</button>
        </div>
      } @else if (students.length > 0) {
        <mat-card>
          <table mat-table [dataSource]="students" class="students-table">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>שם</th>
              <td mat-cell *matCellDef="let s">
                <strong>{{ s.lastName }} {{ s.firstName }}</strong>
              </td>
            </ng-container>
            <ng-container matColumnDef="studentId">
              <th mat-header-cell *matHeaderCellDef>ת.ז.</th>
              <td mat-cell *matCellDef="let s">{{ s.studentId }}</td>
            </ng-container>
            <ng-container matColumnDef="birthDate">
              <th mat-header-cell *matHeaderCellDef>תאריך לידה</th>
              <td mat-cell *matCellDef="let s">{{ s.birthDate ? (s.birthDate | date:'dd/MM/yyyy') : '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let s">
                <button mat-icon-button color="primary"
                  matTooltip="דוחות קריאה"
                  [routerLink]="['/game/reports']"
                  [queryParams]="{ studentId: s.id }">
                  <mat-icon>psychology</mat-icon>
                </button>
                <button mat-icon-button matTooltip="עריכה" [routerLink]="[s.id, 'edit']">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button color="warn" matTooltip="מחיקה" (click)="deleteStudent(s)">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .page-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 22px; color: #1A237E; }
    .action-controls { display: flex; align-items: center; gap: 12px; }
    .class-filter { width: 200px; }
    .students-table { width: 100%; }
    td, th { padding: 12px 16px; }
  `],
})
export class StudentsListComponent implements OnInit {
  students: Student[] = [];
  classes: SchoolClass[] = [];
  selectedClassId = '';
  loading = false;
  displayedColumns = ['name', 'studentId', 'birthDate', 'actions'];

  constructor(
    private studentsService: StudentsService,
    private classesService: ClassesService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit() {
    this.classesService.getAll().subscribe((classes) => {
      this.classes = classes;
      const classId = this.route.snapshot.queryParamMap.get('classId');
      if (classId) {
        this.selectedClassId = classId;
        this.loadStudents();
      }
    });
  }

  onClassChange(classId: string) {
    void this.router.navigate([], { queryParams: classId ? { classId } : {}, queryParamsHandling: 'merge' });
    if (classId) this.loadStudents();
    else this.students = [];
  }

  loadStudents() {
    if (!this.selectedClassId) return;
    this.loading = true;
    this.studentsService.getByClass(this.selectedClassId).subscribe({
      next: (data) => { this.students = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  deleteStudent(s: Student) {
    const data: ConfirmDialogData = {
      title: 'מחיקת תלמיד',
      message: `האם למחוק את ${s.firstName} ${s.lastName}? כל המבדקים שלו יימחקו.`,
      confirmText: 'מחק',
      danger: true,
    };
    this.dialog.open(ConfirmDialogComponent, { data, direction: 'rtl' }).afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.studentsService.delete(s.id).subscribe({
        next: () => { this.toastr.success('התלמיד נמחק'); this.loadStudents(); },
        error: () => this.toastr.error('שגיאה במחיקה'),
      });
    });
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ToastrService } from 'ngx-toastr';
import { StudentsService } from '../../../core/services/students.service';
import { ClassesService } from '../../../core/services/classes.service';
import { SchoolClass } from '../../../core/models/class.model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  template: `
    <div class="page-container">
      <div class="form-page">
        <div class="action-bar">
          <button mat-icon-button routerLink="/students">
            <mat-icon>arrow_forward</mat-icon>
          </button>
          <h2>{{ isEdit ? 'עריכת תלמיד' : 'תלמיד חדש' }}</h2>
        </div>

        <mat-card>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="form-row">
                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>שם פרטי</mat-label>
                  <input matInput formControlName="firstName">
                  @if (form.get('firstName')?.hasError('required') && form.get('firstName')?.touched) {
                    <mat-error>שדה חובה</mat-error>
                  }
                </mat-form-field>
                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>שם משפחה</mat-label>
                  <input matInput formControlName="lastName">
                  @if (form.get('lastName')?.hasError('required') && form.get('lastName')?.touched) {
                    <mat-error>שדה חובה</mat-error>
                  }
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>תעודת זהות</mat-label>
                <input matInput formControlName="studentId">
                <mat-icon matPrefix>badge</mat-icon>
                @if (form.get('studentId')?.hasError('required') && form.get('studentId')?.touched) {
                  <mat-error>שדה חובה</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>כיתה</mat-label>
                <mat-select formControlName="classId">
                  @for (cls of classes; track cls.id) {
                    <mat-option [value]="cls.id">{{ cls.name }}</mat-option>
                  }
                </mat-select>
                <mat-icon matPrefix>class</mat-icon>
                @if (form.get('classId')?.hasError('required') && form.get('classId')?.touched) {
                  <mat-error>חובה לבחור כיתה</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>תאריך לידה (אופציונלי)</mat-label>
                <input matInput [matDatepicker]="picker" formControlName="birthDate">
                <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
                <mat-datepicker #picker></mat-datepicker>
                <mat-icon matPrefix>cake</mat-icon>
              </mat-form-field>

              <div class="form-actions">
                <button mat-button type="button" routerLink="/students">ביטול</button>
                <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || loading">
                  @if (loading) {
                    <mat-spinner diameter="20"></mat-spinner>
                  } @else {
                    {{ isEdit ? 'שמור שינויים' : 'הוסף תלמיד' }}
                  }
                </button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .action-bar { display: flex; align-items: center; gap: 8px; margin-bottom: 16px;
      h2 { margin: 0; font-size: 20px; color: #1A237E; } }
    .form-row { display: flex; gap: 16px; }
    .full-width { width: 100%; margin-bottom: 8px; }
    .half-width { flex: 1; margin-bottom: 8px; }
    .form-actions { display: flex; justify-content: flex-start; gap: 8px; margin-top: 16px; }
    mat-card-content { padding: 24px !important; }
  `],
})
export class StudentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private studentsService = inject(StudentsService);
  private classesService = inject(ClassesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    studentId: ['', Validators.required],
    classId: ['', Validators.required],
    birthDate: [null as Date | null],
  });
  classes: SchoolClass[] = [];
  isEdit = false;
  loading = false;
  studentId?: string;

  ngOnInit() {
    this.classesService.getAll().subscribe((classes) => {
      this.classes = classes;
    });

    this.studentId = this.route.snapshot.paramMap.get('id') ?? undefined;
    const classIdParam = this.route.snapshot.queryParamMap.get('classId');
    if (classIdParam) this.form.patchValue({ classId: classIdParam });

    if (this.studentId) {
      this.isEdit = true;
      this.studentsService.getOne(this.studentId).subscribe((s) => {
        this.form.patchValue({
          firstName: s.firstName,
          lastName: s.lastName,
          studentId: s.studentId,
          classId: s.classId,
          birthDate: s.birthDate ? new Date(s.birthDate) : null,
        });
      });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    const v = this.form.value;
    const dto = {
      firstName: v.firstName!,
      lastName: v.lastName!,
      studentId: v.studentId!,
      classId: v.classId!,
      birthDate: v.birthDate ? (v.birthDate as Date).toISOString().split('T')[0] : undefined,
    };

    const req$ = this.isEdit
      ? this.studentsService.update(this.studentId!, dto)
      : this.studentsService.create(dto);

    req$.subscribe({
      next: () => {
        this.toastr.success(this.isEdit ? 'התלמיד עודכן' : 'התלמיד נוסף');
        void this.router.navigate(['/students'], { queryParams: { classId: dto.classId } });
      },
      error: (err) => {
        this.loading = false;
        const msg = (err.error?.message as string) ?? 'שגיאה בשמירה';
        this.toastr.error(msg);
      },
    });
  }
}

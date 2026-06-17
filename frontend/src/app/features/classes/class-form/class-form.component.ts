import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { ClassesService } from '../../../core/services/classes.service';

@Component({
  selector: 'app-class-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page-container">
      <div class="form-page">
        <div class="action-bar">
          <button mat-icon-button routerLink="/classes">
            <mat-icon>arrow_forward</mat-icon>
          </button>
          <h2>{{ isEdit ? 'עריכת כיתה' : 'כיתה חדשה' }}</h2>
        </div>

        <mat-card>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>שם הכיתה</mat-label>
                <input matInput formControlName="name" placeholder="למשל: כיתה א׳1">
                <mat-icon matPrefix>class</mat-icon>
                @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                  <mat-error>שדה חובה</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>שנת לימודים (אופציונלי)</mat-label>
                <input matInput formControlName="schoolYear" placeholder='למשל: תשפ"ה'>
                <mat-icon matPrefix>calendar_today</mat-icon>
              </mat-form-field>

              <div class="form-actions">
                <button mat-button type="button" routerLink="/classes">ביטול</button>
                <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || loading">
                  @if (loading) {
                    <mat-spinner diameter="20"></mat-spinner>
                  } @else {
                    {{ isEdit ? 'שמור שינויים' : 'צור כיתה' }}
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
    .full-width { width: 100%; margin-bottom: 8px; }
    .form-actions { display: flex; justify-content: flex-start; gap: 8px; margin-top: 16px; }
    mat-card-content { padding: 24px !important; }
  `],
})
export class ClassFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private classesService = inject(ClassesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);

  form = this.fb.group({
    name: ['', Validators.required],
    schoolYear: [''],
  });
  isEdit = false;
  loading = false;
  classId?: string;

  ngOnInit() {
    this.classId = this.route.snapshot.paramMap.get('id') ?? undefined;
    if (this.classId) {
      this.isEdit = true;
      this.classesService.getOne(this.classId).subscribe((cls) => {
        this.form.patchValue({ name: cls.name, schoolYear: cls.schoolYear ?? '' });
      });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    const dto = { name: this.form.value.name!, schoolYear: this.form.value.schoolYear || undefined };

    const req$ = this.isEdit
      ? this.classesService.update(this.classId!, dto)
      : this.classesService.create(dto);

    req$.subscribe({
      next: () => {
        this.toastr.success(this.isEdit ? 'הכיתה עודכנה' : 'הכיתה נוצרה');
        void this.router.navigate(['/classes']);
      },
      error: () => {
        this.loading = false;
        this.toastr.error('שגיאה בשמירה');
      },
    });
  }
}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="auth-page">
      <mat-card class="auth-card">
        <div class="auth-header">
          <mat-icon class="auth-icon">menu_book</mat-icon>
          <h1>מבדק קריאה</h1>
          <p>הרשמה למערכת</p>
        </div>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>שם מלא</mat-label>
              <input matInput formControlName="fullName" autocomplete="name">
              <mat-icon matPrefix>person</mat-icon>
              @if (form.get('fullName')?.hasError('required') && form.get('fullName')?.touched) {
                <mat-error>שדה חובה</mat-error>
              }
              @if (form.get('fullName')?.hasError('minlength') && form.get('fullName')?.touched) {
                <mat-error>שם חייב להכיל לפחות 2 תווים</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>כתובת מייל</mat-label>
              <input matInput formControlName="email" type="email" autocomplete="email">
              <mat-icon matPrefix>email</mat-icon>
              @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                <mat-error>שדה חובה</mat-error>
              }
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <mat-error>כתובת מייל לא תקינה</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>סיסמה</mat-label>
              <input matInput formControlName="password" [type]="hidePassword ? 'password' : 'text'" autocomplete="new-password">
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                <mat-error>שדה חובה</mat-error>
              }
              @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
                <mat-error>סיסמה חייבת להכיל לפחות 6 תווים</mat-error>
              }
            </mat-form-field>

            <button
              mat-flat-button color="primary"
              type="submit"
              class="submit-btn"
              [disabled]="form.invalid || loading"
            >
              @if (loading) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                הרשמה
              }
            </button>
          </form>

          <div class="auth-footer">
            <span>יש לך חשבון?</span>
            <a routerLink="/auth/login">כניסה</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1A237E 0%, #3949AB 50%, #5C6BC0 100%);
      padding: 16px;
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
      border-radius: 16px !important;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3) !important;
    }
    .auth-header {
      text-align: center;
      padding: 32px 24px 16px;
      .auth-icon { font-size: 56px; width: 56px; height: 56px; color: #3949AB; }
      h1 { margin: 8px 0 4px; font-size: 24px; font-weight: 700; color: #1A237E; }
      p { margin: 0; color: #6B7A8D; font-size: 14px; }
    }
    mat-card-content { padding: 16px 24px 24px !important; }
    .full-width { width: 100%; margin-bottom: 8px; }
    .submit-btn {
      width: 100%;
      height: 48px;
      font-size: 16px;
      font-weight: 600;
      margin-top: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .auth-footer {
      text-align: center;
      margin-top: 16px;
      font-size: 14px;
      color: #6B7A8D;
      a { color: #3949AB; text-decoration: none; font-weight: 600; margin-right: 4px;
          &:hover { text-decoration: underline; } }
    }
  `],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  loading = false;
  hidePassword = true;

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    const { email, password, fullName } = this.form.value;

    this.auth.register(email!, password!, fullName!).subscribe({
      next: () => {
        this.toastr.success('נרשמת בהצלחה!');
        void this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        const msg = (err.error?.message as string) ?? 'שגיאה בהרשמה';
        this.toastr.error(msg);
      },
    });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, tap } from 'rxjs';
import { Router } from '@angular/router';
import { User, AuthResponse } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'access_token';
  private readonly API = '/api/auth';

  private userSubject = new BehaviorSubject<User | null>(this.loadUser());
  user$ = this.userSubject.asObservable();
  displayName$ = this.user$.pipe(
    map(user => {
      if (!user) return null;
      const name = user.fullName;
      if (!name || name.includes('�') || name.trim() === '') {
        return user.email.split('@')[0];
      }
      return name;
    }),
  );

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {
    this.refreshProfile();
  }

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.API}/login`, { email, password }).pipe(
      tap((res) => this.handleAuth(res)),
    );
  }

  register(email: string, password: string, fullName: string) {
    return this.http.post<AuthResponse>(`${this.API}/register`, { email, password, fullName }).pipe(
      tap((res) => this.handleAuth(res)),
    );
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem('current_user');
    this.userSubject.next(null);
    void this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  private handleAuth(res: AuthResponse) {
    localStorage.setItem(this.TOKEN_KEY, res.accessToken);
    localStorage.setItem('current_user', JSON.stringify(res.user));
    this.userSubject.next(res.user);
  }

  private loadUser(): User | null {
    const raw = localStorage.getItem('current_user');
    return raw ? (JSON.parse(raw) as User) : null;
  }

  private refreshProfile(): void {
    if (!this.getToken()) return;
    this.http.get<User>(`${this.API}/me`).subscribe({
      next: (user) => {
        localStorage.setItem('current_user', JSON.stringify(user));
        this.userSubject.next(user);
      },
      error: () => {},
    });
  }
}

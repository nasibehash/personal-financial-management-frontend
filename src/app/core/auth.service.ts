import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { RegisterRequest, TokenResponse } from './models';

const SESSION_HINT_KEY = 'spendwise.session';
const USER_NAME_KEY = 'spendwise.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly accessToken = signal<string | null>(null);
  private refreshInFlight$: Observable<boolean> | null = null;

  readonly userName = signal<string | null>(readStorage(USER_NAME_KEY));
  readonly isAuthenticated = computed(() => this.accessToken() !== null);

  get token(): string | null {
    return this.accessToken();
  }

  login(userName: string, password: string): Observable<void> {
    return this.http.post<TokenResponse>(`${API_BASE_URL}/auth/login`, { userName, password }).pipe(
      tap((response) => {
        this.accessToken.set(response.accessToken);
        this.userName.set(userName);
        writeStorage(SESSION_HINT_KEY, '1');
        writeStorage(USER_NAME_KEY, userName);
      }),
      map(() => undefined),
    );
  }

  register(request: RegisterRequest): Observable<void> {
    return this.http.post(`${API_BASE_URL}/auth/register`, request).pipe(map(() => undefined));
  }

  refresh(): Observable<boolean> {
    if (!this.refreshInFlight$) {
      this.refreshInFlight$ = this.http
        .post<TokenResponse>(`${API_BASE_URL}/auth/refresh`, {})
        .pipe(
          tap((response) => this.accessToken.set(response.accessToken)),
          map(() => true),
          catchError(() => {
            this.clearSession();
            return of(false);
          }),
          finalize(() => (this.refreshInFlight$ = null)),
          shareReplay(1),
        );
    }
    return this.refreshInFlight$;
  }

  ensureSession(): Observable<boolean> {
    if (this.accessToken()) {
      return of(true);
    }
    if (!readStorage(SESSION_HINT_KEY)) {
      return of(false);
    }
    return this.refresh();
  }

  logout(): void {
    this.http
      .post(`${API_BASE_URL}/auth/logout`, {})
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.clearSession();
        void this.router.navigate(['/login']);
      });
  }

  expireSession(): void {
    this.clearSession();
    void this.router.navigate(['/login']);
  }

  private clearSession(): void {
    this.accessToken.set(null);
    removeStorage(SESSION_HINT_KEY);
  }
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

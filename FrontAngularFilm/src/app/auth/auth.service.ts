import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom, tap } from 'rxjs';
import { AuthResponse, Credentials, RegisterRequest, User } from './auth.model';

const TOKEN_KEY = 'filmrepo.token';

/**
 * Holds the JWT and the current user. The token is kept in localStorage so that
 * the user stays logged in after a page reload.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private readonly tokenSignal = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly user = signal<User | null>(null);
  readonly token = this.tokenSignal.asReadonly();
  readonly loggedIn = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.role === 1);

  /**
   * Load the current user when a token was saved by a previous visit.
   * The app waits for it before the first navigation, so that route guards know the user.
   */
  async restoreSession(): Promise<void> {
    if (!this.tokenSignal()) {
      return;
    }
    try {
      this.user.set(await firstValueFrom(this.http.get<User>('/api/auth/me')));
    } catch {
      this.logout();
    }
  }

  login(credentials: Credentials): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/login', credentials)
      .pipe(tap((res) => this.setSession(res)));
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/register', request)
      .pipe(tap((res) => this.setSession(res)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
    this.user.set(null);
  }

  private setSession({ token, user }: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.tokenSignal.set(token);
    this.user.set(user);
  }
}

import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, MeResponse } from '../../shared/models/auth.models';
import { TokenStorage } from './token.storage';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiBaseUrl;

  me = signal<MeResponse | null>(null);

  constructor(private http: HttpClient, private token: TokenStorage) {}

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/auth/login`, payload).pipe(
      tap((res) => this.token.setToken(res.access_token))
    );
  }

  fetchMe(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.base}/auth/me`).pipe(
      tap((me) => this.me.set(me))
    );
  }

  logout(): void {
    this.token.clear();
    this.me.set(null);
  }

  isLoggedIn(): boolean {
    return !!this.token.getToken();
  }
}

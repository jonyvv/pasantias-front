import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/user';
import { TokenService } from './token.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private tokenService: TokenService
  ) {}

  register(data: RegisterRequest) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, data).pipe(
      tap((response) => this.setSession(response))
    );
  }

  login(data: LoginRequest) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, data).pipe(
      tap((response) => this.setSession(response))
    );
  }

  logout() {
    this.tokenService.clear();
    this.currentUserSubject.next(null);
  }

  loadUserFromStorage(): User | null {
    const token = this.tokenService.getAccessToken();
    const user = this.tokenService.getUser();

    if (token && user) {
      const parsedUser = JSON.parse(user) as User;
      this.currentUserSubject.next(parsedUser);
      return parsedUser;
    }

    this.currentUserSubject.next(null);
    return null;
  }

  getToken(): string | null {
    return this.tokenService.getAccessToken();
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  updateCurrentUser(user: User): void {
    this.tokenService.setUser(JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  private setSession(response: AuthResponse): void {
    this.tokenService.setTokens(response.tokens.access.token, response.tokens.refresh.token);
    this.tokenService.setUser(JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
  }
}

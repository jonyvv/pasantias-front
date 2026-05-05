import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from 'src/environments/environment';
import {
  ChangePasswordRequest,
  UpdateProfileRequest,
  UpsertUserRequest,
  User,
  UserFilters,
  UsersResponse
} from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly baseUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getUsers(filters: UserFilters): Observable<UsersResponse> {
    let params = new HttpParams()
      .set('page', `${filters.page}`)
      .set('limit', `${filters.limit}`);

    if (filters.sortBy) {
      params = params.set('sortBy', filters.sortBy);
    }

    if (filters.name) {
      params = params.set('name', filters.name);
    }

    if (filters.role) {
      params = params.set('role', filters.role);
    }

    return this.http.get<UsersResponse>(this.baseUrl, { params }).pipe(
      map((response) => ({
        ...response,
        results: response.results.map((user) => this.normalizeUser(user))
      }))
    );
  }

  createUser(payload: UpsertUserRequest): Observable<User> {
    return this.http.post<User>(this.baseUrl, payload).pipe(
      map((user) => this.normalizeUser(user))
    );
  }

  updateUser(userId: string, payload: UpsertUserRequest): Observable<User> {
    return this.http.patch<User>(`${this.baseUrl}/${userId}`, payload).pipe(
      map((user) => this.normalizeUser(user))
    );
  }

  deleteUser(userId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${userId}`);
  }

  getUser(userId: string): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/${userId}`).pipe(
      map((user) => this.normalizeUser(user))
    );
  }

  updateProfile(userId: string, payload: UpdateProfileRequest): Observable<User> {
    return this.http.patch<User>(`${this.baseUrl}/${userId}`, payload).pipe(
      map((user) => this.normalizeUser(user))
    );
  }

  changePassword(userId: string, payload: ChangePasswordRequest): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${userId}`, {
      password: payload.newPassword
    });
  }

  private normalizeUser(user: User & { _id?: string }): User {
    return {
      ...user,
      id: user.id || user._id || ''
    };
  }
}

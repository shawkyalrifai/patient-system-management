import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";
import { Router } from "@angular/router";
import { AuthRequest } from "../models/auth-request";
import { AuthResponse } from "../models/auth-response";
import { User } from "../models/user";
import {DecodedUser} from "../models/decoded-user";

const BASE_URL = 'http://localhost:8080/api/auth';
const TOKEN_KEY = 'jwt_token';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient, private router: Router) {}

  login(authRequest: AuthRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${BASE_URL}/login`, authRequest).pipe(
      tap((response) => {
        this.setToken(response.token);
      })
    );
  }

  register(user: User): Observable<User> {
    return this.http.post<User>(`${BASE_URL}/register`, user);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.router.navigate(['/login']);
  }

  public setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  public getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  /**
   * Checks if a token exists and is not expired.
   */
  public isAuthenticated(): boolean {
    const user = this.decodeToken();
    if (!user) {
      return false;
    }

    const expirationDate = new Date(0);
    expirationDate.setUTCSeconds(user.exp);

    const now = new Date();

    if (expirationDate < now) {
      this.logout();
      return false;
    }

    return true;
  }

  /**
   * Checks if the authenticated user has the ADMIN role.
   */
  public isAdmin(): boolean {
    const user = this.decodeToken();
    if (!user) { return false; }

    const adminRoles = ['ADMIN', 'ROLE_ADMIN'];

    const hasAdminRole = user.roles.some(role => adminRoles.includes(role));
    return hasAdminRole;
  }   /**
   * Decodes the JWT payload to extract user information (roles, expiry).
   * Note: This implementation is basic and assumes the token is valid.
   * A third-party library (like 'jwt-decode') is often used in production.
   */

  private decodeToken(): DecodedUser | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')));

      const rolesArray = payload.role ? [payload.role] : [];

      return {
        username: payload.sub,
        roles: rolesArray,
        exp: payload.exp,
        iat: payload.iat
      } as DecodedUser;

    } catch (e) {
      console.error("Failed to decode token:", e);
      this.logout();
      return null;
    }
  }
}

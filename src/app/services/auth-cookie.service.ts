import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface UserSession {
  token: string;
  userId: number;
  email: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthCookieService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_ID_KEY = 'user_id';
  private readonly EMAIL_KEY = 'user_email';
  private readonly COOKIE_EXPIRY_DAYS = 7;
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private isAuthenticatedSignal = signal(false);
  private readonly http = inject(HttpClient);

  constructor() {
    this.initializeAuth();
  }

  private async initializeAuth() {
    if (this.isBrowser) {
      const isValid = await this.checkAuthenticated();
      this.isAuthenticatedSignal.set(isValid);
    }
  }

  /**
   * Guarda los datos de sesión en cookies
   */
  saveUserSession(session: UserSession): void {
    if (!this.isBrowser) return;
    this.setCookie(this.TOKEN_KEY, session.token, this.COOKIE_EXPIRY_DAYS);
    this.setCookie(this.USER_ID_KEY, session.userId.toString(), this.COOKIE_EXPIRY_DAYS);
    this.setCookie(this.EMAIL_KEY, session.email, this.COOKIE_EXPIRY_DAYS);
    this.isAuthenticatedSignal.set(true);
  }

  /**
   * Obtiene la sesión de usuario desde cookies
   */
  getUserSession(): UserSession | null {
    if (!this.isBrowser) return null;
    
    const token = this.getCookie(this.TOKEN_KEY);
    const userId = this.getCookie(this.USER_ID_KEY);
    const email = this.getCookie(this.EMAIL_KEY);

    if (token && userId && email) {
      if (this.isTokenValid(token)) {
        return {
          token,
          userId: parseInt(userId, 10),
          email,
        };
      } else {
        this.clearUserSession(); // Invalid token, remove all cookies
      }
    }
    return null;
  }

  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated(): boolean {
    return this.isAuthenticatedSignal();
  }

  /**
   * Limpia las cookies de sesión
   */
  clearUserSession(): void {
    if (!this.isBrowser) return;
    this.deleteCookie(this.TOKEN_KEY);
    this.deleteCookie(this.USER_ID_KEY);
    this.deleteCookie(this.EMAIL_KEY);
    this.isAuthenticatedSignal.set(false);
  }

  /**
   * Obtiene el token JWT
   */
  getToken(): string | null {
    if (!this.isBrowser) return null;
    return this.getCookie(this.TOKEN_KEY);
  }

  /**
   * Obtiene el ID del usuario
   */
  getUserId(): number | null {
    if (!this.isBrowser) return null;
    const userId = this.getCookie(this.USER_ID_KEY);
    return userId ? parseInt(userId, 10) : null;
  }

  /**
   * Obtiene el email del usuario
   */
  getEmail(): string | null {
    if (!this.isBrowser) return null;
    return this.getCookie(this.EMAIL_KEY);
  }

  /**
   * Establece una cookie
   */
  private setCookie(name: string, value: string, days: number): void {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${encodeURIComponent(value)};${expires};path=/;SameSite=Lax`;
  }

  /**
   * Obtiene una cookie
   */
  private getCookie(name: string): string | null {
    const nameEQ = `${name}=`;
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.startsWith(nameEQ)) {
        return decodeURIComponent(cookie.substring(nameEQ.length));
      }
    }
    return null;
  }

  /**
   * Elimina una cookie
   */
  private deleteCookie(name: string): void {
    this.setCookie(name, '', -1);
  }

  /**
   * Verifica el estado actual de autenticación leyendo y validando el token de las cookies
   */
  private async checkAuthenticated(): Promise<boolean> {
    if (!this.isBrowser) return false;
    const token = this.getCookie(this.TOKEN_KEY);
    const userId = this.getCookie(this.USER_ID_KEY);
    const email = this.getCookie(this.EMAIL_KEY);
    
    if (token && userId && email) {
      if (this.isTokenValid(token)) {
        try {
          await firstValueFrom(this.http.post('http://localhost:8081/users/validate-token', { token }));
          return true;
        } catch (e) {
          this.clearUserSession();
          return false;
        }
      } else {
        this.clearUserSession(); // Invalid token, remove all cookies
        return false;
      }
    }
    return false;
  }

  /**
   * Comprueba si un JWT es válido basado en su tiempo de expiración (exp)
   */
  private isTokenValid(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;

      // Reemplaza los caracteres específicos de base64url 
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      
      if (payload.exp) {
        const currentTime = Math.floor(Date.now() / 1000);
        return payload.exp > currentTime;
      }
      return true;
    } catch (e) {
      return false;
    }
  }
}

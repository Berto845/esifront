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
  private readonly ANONYMOUS_TOKEN_KEY = 'anon_token';
  private readonly COOKIE_EXPIRY_DAYS = 7;
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private isAuthenticatedSignal = signal(false);
  private readonly http = inject(HttpClient);

  constructor() {
    // La autenticación real se confirma contra el backend al arrancar.
    this.isAuthenticatedSignal.set(false);
  }

  saveUserSession(session: UserSession): void {
    if (!this.isBrowser) return;
    this.setCookie(this.TOKEN_KEY, session.token, this.COOKIE_EXPIRY_DAYS);
    this.setCookie(this.USER_ID_KEY, session.userId.toString(), this.COOKIE_EXPIRY_DAYS);
    this.setCookie(this.EMAIL_KEY, session.email, this.COOKIE_EXPIRY_DAYS);
    this.isAuthenticatedSignal.set(true);
  }

  async migrateAnonymousReservations(): Promise<void> {
    if (!this.isBrowser) return;
    const anonymousToken = this.getAnonymousToken();
    const authToken = this.getCookie(this.TOKEN_KEY);
    
    if (anonymousToken && authToken) {
      try {
        await firstValueFrom(
          this.http.put<void>(
            `http://localhost:8080/reservas/migrar?tokenAnonimo=${encodeURIComponent(anonymousToken)}&tokenAutenticado=${encodeURIComponent(authToken)}`,
            {}
          )
        );
        console.log('Reservas anónimas migradas exitosamente');
        this.clearAnonymousToken();
      } catch (error) {
        console.error('Error migrando reservas anónimas', error);
      }
    }
  }

  getUserSession(): UserSession | null {
    if (!this.isBrowser) return null;
    const token = this.getCookie(this.TOKEN_KEY);
    const userId = this.getCookie(this.USER_ID_KEY);
    const email = this.getCookie(this.EMAIL_KEY);
    if (token && userId && email) {
      return { token, userId: parseInt(userId, 10), email };
    }
    return null;
  }

  private hasStoredSession(): boolean {
    if (!this.isBrowser) return false;
    return Boolean(
      this.getCookie(this.TOKEN_KEY) &&
      this.getCookie(this.USER_ID_KEY) &&
      this.getCookie(this.EMAIL_KEY)
    );
  }

  isAuthenticated(): boolean {
    return this.isAuthenticatedSignal();
  }

  clearUserSession(): void {
    if (!this.isBrowser) return;
    this.deleteCookie(this.TOKEN_KEY);
    this.deleteCookie(this.USER_ID_KEY);
    this.deleteCookie(this.EMAIL_KEY);
    this.isAuthenticatedSignal.set(false);
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    // Si está autenticado, devolver token de usuario
    const authToken = this.getCookie(this.TOKEN_KEY);
    if (authToken) {
      return authToken;
    }
    // Si no, devolver o crear token anónimo
    let anonToken = this.getCookie(this.ANONYMOUS_TOKEN_KEY);
    if (!anonToken) {
      anonToken = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.setCookie(this.ANONYMOUS_TOKEN_KEY, anonToken, this.COOKIE_EXPIRY_DAYS);
    }
    return anonToken;
  }

  private getOrCreateAnonymousToken(): string {
    if (!this.isBrowser) return '';
    let anonToken = this.getCookie(this.ANONYMOUS_TOKEN_KEY);
    if (!anonToken) {
      anonToken = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.setCookie(this.ANONYMOUS_TOKEN_KEY, anonToken, this.COOKIE_EXPIRY_DAYS);
    }
    return anonToken;
  }

  getAnonymousToken(): string | null {
    if (!this.isBrowser) return null;
    return this.getCookie(this.ANONYMOUS_TOKEN_KEY);
  }

  clearAnonymousToken(): void {
    if (!this.isBrowser) return;
    this.deleteCookie(this.ANONYMOUS_TOKEN_KEY);
  }

  getUserId(): number | null {
    if (!this.isBrowser) return null;
    const userId = this.getCookie(this.USER_ID_KEY);
    return userId ? parseInt(userId, 10) : null;
  }

  getEmail(): string | null {
    if (!this.isBrowser) return null;
    return this.getCookie(this.EMAIL_KEY);
  }

  // Ahora público: valida el token contra el backend cada vez que se llama
  async checkAuthenticated(): Promise<boolean> {
    if (!this.isBrowser) return false;
    const token = this.getCookie(this.TOKEN_KEY);
    const userId = this.getCookie(this.USER_ID_KEY);
    const email = this.getCookie(this.EMAIL_KEY);

    if (!token || !userId || !email) {
      this.clearUserSession();
      return false;
    }

    try {
      await firstValueFrom(
        this.http.post('http://localhost:8081/users/validate-token', { token })
      );
      this.isAuthenticatedSignal.set(true);
      return true;
    } catch (e) {
      this.clearUserSession();
      return false;
    }
  }

  private setCookie(name: string, value: string, days: number): void {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${encodeURIComponent(value)};${expires};path=/;SameSite=Lax`;
  }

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

  private deleteCookie(name: string): void {
    this.setCookie(name, '', -1);
  }
}
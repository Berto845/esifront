import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthCookieService } from './auth-cookie.service';

@Injectable({
  providedIn: 'root',
})
export class LogoutService {
  private readonly http = inject(HttpClient);
  private readonly authCookieService = inject(AuthCookieService);

  logout(): Observable<void> | null {
    const session = this.authCookieService.getUserSession();

    if (!session) {
      this.authCookieService.clearUserSession();
      return null;
    }

    return this.http.delete<void>('http://localhost:8081/users/logout', {
      body: {
        token: session.token,
        userId: session.userId,
        email: session.email,
      },
      withCredentials: true,
    });
  }
}

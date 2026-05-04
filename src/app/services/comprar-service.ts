import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthCookieService } from './auth-cookie.service';

@Injectable({
  providedIn: 'root',
})
export class ComprarService {
  
  private http = inject(HttpClient);
  private authCookieService = inject(AuthCookieService);
  private baseUrl = 'http://localhost:8080/pagar';

  private getCsrfToken(): string {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('XSRF-TOKEN='))
      ?.split('=')[1] ?? '';
  }

  private csrfHeaders(): HttpHeaders {
    return new HttpHeaders({ 'X-XSRF-TOKEN': this.getCsrfToken() });
  }

  async prepararPago(centimos: number, idReserva: number): Promise<string> {
    const sessionData = this.authCookieService.getUserSession();
    const body: any = { centimos, idReserva };

    if (sessionData) {
      body.token = sessionData.token;
      body.userId = sessionData.userId;
      body.email = sessionData.email;
    }

    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/prepararPago`, body, {
        responseType: 'text' as 'json',
        withCredentials: true,
        headers: this.csrfHeaders()  // ← añadido
      })
    );
  }

  async confirmarPago(email?: string): Promise<string> {
    const sessionData = this.authCookieService.getUserSession();
    const body: any = email?.trim() ? { email: email.trim() } : {};

    if (sessionData) {
      body.token = sessionData.token;
      body.userId = sessionData.userId;
      body.userEmail = sessionData.email;
    }

    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/confirmar`, body, {
        responseType: 'text' as 'json',
        withCredentials: true,
        headers: this.csrfHeaders()  // ← añadido
      })
    );
  }

  async saveUserSession(): Promise<void> {
    const sessionData = this.authCookieService.getUserSession();
    
    if (!sessionData) {
      console.warn('No hay datos de sesión para guardar');
      return;
    }

    return firstValueFrom(
      this.http.post<void>(
        'http://localhost:8081/users/savesession',
        { token: sessionData.token, userId: sessionData.userId, email: sessionData.email },
        { withCredentials: true }
        // ← este va a :8081, servidor diferente, no necesita el CSRF de Spring
      )
    );
  }

  getPrecio(): Promise<number> {
    return firstValueFrom(
      this.http.get<number>('http://localhost:8080/reservas/precioTotal', {
        withCredentials: true
      })
    );
  }

}
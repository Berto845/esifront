import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthCookieService } from '../auth-cookie-service/auth-cookie.service';

@Injectable({
  providedIn: 'root',
})
export class ComprarService {
  
  private http = inject(HttpClient);
  private authCookieService = inject(AuthCookieService);
  private baseUrl = 'http://localhost:8080/pagar';

  async prepararPago(centimos: number, idReserva: number): Promise<string> {
    const sessionData = this.authCookieService.getUserSession();
    if (!sessionData) {
      throw new Error('No hay sesión de usuario');
    }

    const body: any = { centimos, idReserva };

    body.token = sessionData.token;
    body.userId = sessionData.userId;
    body.email = sessionData.email;

    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/prepararPago`, body, {
        responseType: 'text' as 'json'
      })
    );
  }

  async confirmarPago(email?: string): Promise<string> {
    const sessionData = this.authCookieService.getUserSession();
    if (!sessionData) {
      throw new Error('No hay sesión de usuario');
    }

    const body: any = email?.trim() ? { email: email.trim() } : {};

    body.token = sessionData.token;
    body.userId = sessionData.userId;
    body.userEmail = sessionData.email;

    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/confirmar`, body, {
        responseType: 'text' as 'json'
      })
    );
  }

  getPrecio(): Promise<number> {
    const token = this.authCookieService.getToken();
    if (!token) {
      throw new Error('No hay token de usuario');
    }

    return firstValueFrom(
      this.http.get<number>(`http://localhost:8080/reservas/precioTotal?token=${encodeURIComponent(token)}`)
    );
  }

}
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthCookieService } from './auth-cookie.service';

@Injectable({
  providedIn: 'root',
})
export class ComprarService {
  
  private http = inject(HttpClient);
  private authCookieService = inject(AuthCookieService);
  private baseUrl = 'http://localhost:8080/pagar';

  async prepararPago(centimos: number, idReserva: number): Promise<string> {
    const sessionData = this.authCookieService.getUserSession();
    const body: any = {
      centimos,
      idReserva
    };

    // Incluir datos de sesión si están disponibles
    if (sessionData) {
      body.token = sessionData.token;
      body.userId = sessionData.userId;
      body.email = sessionData.email;
    }

    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/prepararPago`, body, {
        responseType: 'text' as 'json',
        withCredentials: true
      })
    );
  }

  async confirmarPago(email?: string): Promise<string> {
    const sessionData = this.authCookieService.getUserSession();
    const body: any = email?.trim() ? { email: email.trim() } : {};

    // Incluir datos de sesión si están disponibles
    if (sessionData) {
      body.token = sessionData.token;
      body.userId = sessionData.userId;
      body.userEmail = sessionData.email;
    }

    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/confirmar`, body, {
        responseType: 'text' as 'json',
        withCredentials: true,
      })
    );
  }

  /**
   * Guarda la sesión del usuario en el backend
   */
  async saveUserSession(): Promise<void> {
    const sessionData = this.authCookieService.getUserSession();
    
    if (!sessionData) {
      console.warn('No hay datos de sesión para guardar');
      return;
    }

    return firstValueFrom(
      this.http.post<void>(
        'http://localhost:8081/users/savesession',
        {
          token: sessionData.token,
          userId: sessionData.userId,
          email: sessionData.email
        },
        {
          withCredentials: true,
        }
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
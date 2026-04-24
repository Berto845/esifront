import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ComprarService {
  
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8080/pagar';

  async prepararPago(centimos: number, idReserva: number): Promise<string> {
    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/prepararPago`, {
        centimos,
        idReserva
      }, { responseType: 'text' as 'json', withCredentials: true })
    );
  }

  async confirmarPago(email?: string): Promise<string> {
    const body = email?.trim() ? { email: email.trim() } : {};

    return firstValueFrom(
      this.http.post<string>(`${this.baseUrl}/confirmar`, body, {
        responseType: 'text' as 'json',
        withCredentials: true,
      })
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
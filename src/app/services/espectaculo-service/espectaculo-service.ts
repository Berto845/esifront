import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthCookieService } from '../auth-cookie-service/auth-cookie.service';

@Injectable({
  providedIn: 'root',
})
export class EspectaculoService {
  private http = inject(HttpClient);
  private authCookieService = inject(AuthCookieService);

  getEscenarios() {
    return this.http.get("http://localhost:8080/busqueda/getEscenarios");
  }

  getEspectaculos(escenario: any) {
    return this.http.get(`http://localhost:8080/busqueda/getEspectaculos/${escenario.id}`);
  }

  buscarEspectaculosPorArtista(artista: string) {
    let params = new HttpParams();
    if (artista.trim()) {
      params = params.set('artista', artista.trim());
    }
    return this.http.get("http://localhost:8080/busqueda/getEspectaculos", { params });
  }

  buscarEspectaculosPorFecha(fecha: string) {
    let params = new HttpParams();
    if (fecha.trim()) {
      params = params.set('fecha', fecha.trim());
    }
    return this.http.get("http://localhost:8080/busqueda/getEspectaculosPorFecha", { params });
  }

  getNumeroEntradas(espectaculo: any) {
    return this.http.get(`http://localhost:8080/busqueda/getEntradas?espectaculoId=${espectaculo.id}`);
  }

  getEntradasLibres(espectaculo: any) {
    return this.http.get(`http://localhost:8080/busqueda/getEntradasLibres?espectaculoId=${espectaculo.id}`);
  }

  reservarEntrada(entradaId: number) {
    const token = this.authCookieService.getToken();
    return this.http.put<number>(
      `http://localhost:8080/reservas/reservar?idEntrada=${entradaId}&token=${encodeURIComponent(token ?? '')}`,
      {}
    );
  }

  desreservarEntrada(entradaId: number) {
    const token = this.authCookieService.getToken();
    return this.http.put<number>(
      `http://localhost:8080/reservas/desreservar?idEntrada=${entradaId}&token=${encodeURIComponent(token ?? '')}`,
      {}
    );
  }

  joinQueue(espectaculoId: number) {
    const token = this.authCookieService.getToken();
    return this.http.post(
      `http://localhost:8080/cola/join?espectaculoId=${espectaculoId}&token=${encodeURIComponent(token ?? '')}`,
      {}
    );
  }

  leaveQueue(espectaculoId: number) {
    const token = this.authCookieService.getToken();
    return this.http.post(
      `http://localhost:8080/cola/leave?espectaculoId=${espectaculoId}&token=${encodeURIComponent(token ?? '')}`,
      {}
    );
  }

  getQueueStatus(espectaculoId: number) {
    const token = this.authCookieService.getToken();
    return this.http.get(
      `http://localhost:8080/cola/status?espectaculoId=${espectaculoId}&token=${encodeURIComponent(token ?? '')}`
    );
  }

  getEntradasReservadas() {
    const token = this.authCookieService.getToken();
    if (!token) {
      return this.http.get<number[]>(`http://localhost:8080/reservas/mis-entradas?token=`);
    }
    return this.http.get<number[]>(
      `http://localhost:8080/reservas/mis-entradas?token=${encodeURIComponent(token)}`
    );
  }

}
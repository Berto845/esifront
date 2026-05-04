import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class EspectaculoService {

  constructor(private http: HttpClient) { }

  private getCsrfToken(): string {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('XSRF-TOKEN='))
      ?.split('=')[1] ?? '';
  }

  private csrfHeaders(): HttpHeaders {
    return new HttpHeaders({ 'X-XSRF-TOKEN': this.getCsrfToken() });
  }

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
    return this.http.put<number>(
      `http://localhost:8080/reservas/reservar?idEntrada=${entradaId}`,
      {},
      { withCredentials: true, headers: this.csrfHeaders() }
    );
  }

  desreservarEntrada(entradaId: number) {
    return this.http.put<number>(
      `http://localhost:8080/reservas/desreservar?idEntrada=${entradaId}`,
      {},
      { withCredentials: true, headers: this.csrfHeaders() }
    );
  }

}
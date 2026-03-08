import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class EspectaculoService {

  constructor(private http: HttpClient) { }

  getEscenarios() {
    return this.http.get("http://localhost:8080/busqueda/getEscenarios");
  }

  getEspectaculos(escenario: any) {
    return this.http.get(`http://localhost:8080/busqueda/getEspectaculos/${escenario.id}`);
  }

  getNumeroEntradas(espectaculo: any) {
    return this.http.get(`http://localhost:8080/busqueda/getEntradas?espectaculoId=${espectaculo.id}`);
  }

    getEntradasLibres(espectaculo: any) {
    return this.http.get(`http://localhost:8080/busqueda/getEntradasLibres?espectaculoId=${espectaculo.id}`);
  }

  reservarEntrada(entradaId: number) {
    return this.http.put<number>(`http://localhost:8080/reservas/reservar?idEntrada=${entradaId}`, {}, { withCredentials: true });
  }

  desreservarEntrada(entradaId: number) {
    return this.http.put<number>(`http://localhost:8080/reservas/desreservar?idEntrada=${entradaId}`, {}, { withCredentials: true });
  }

}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PagoHistorial {
  id: number;
  costo: number;
  fechaPago: string;
  idEntrada: number;
  artista: string;
  fechaEspectaculo: string;
  escenarioNombre: string;
}

@Injectable({
  providedIn: 'root',
})
export class HistorialPagosService {
  private apiUrl = 'http://localhost:8080/pagar';

  constructor(private http: HttpClient) {}

  getPagosUsuario(userId: number): Observable<PagoHistorial[]> {
    return this.http.get<PagoHistorial[]>(`${this.apiUrl}/getMisPagos?userId=${userId}`, {
      withCredentials: true,
    });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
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

  getPagosUsuario(userId: number, token?: string): Observable<PagoHistorial[]> {
    let params = new HttpParams().set('userId', String(userId));
    if (token) {
      params = params.set('token', token);
    }
    return this.http.get<PagoHistorial[]>(`${this.apiUrl}/getMisPagos?userId=${userId}`, { params });
  }
}

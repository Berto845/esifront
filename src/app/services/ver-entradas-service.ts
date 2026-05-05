import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Entrada {
  id: number;
  precio: number;
  artista: string;
  fecha: string;
  escenarioNombre: string;
}

@Injectable({
  providedIn: 'root',
})
export class VerEntradasService {
  private apiUrl = 'http://localhost:8080/busqueda';

  constructor(private http: HttpClient) {}

  getEntradasUsuario(userId: number, token?: string): Observable<Entrada[]> {
    let params = new HttpParams().set('userId', String(userId));
    if (token) {
      params = params.set('token', token);
    }
    return this.http.get<Entrada[]>(`${this.apiUrl}/getMisEntradas`, { params });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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

  getEntradasUsuario(userId: number): Observable<Entrada[]> {
    return this.http.get<Entrada[]>(`${this.apiUrl}/getMisEntradas?userId=${userId}`, {
      withCredentials: true,
    });
  }
}

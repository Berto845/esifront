import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface CancelarCuentaPayload {
  userId: number;
  email: string;
}

@Injectable({
  providedIn: 'root',
})
export class CancelarCuentaService {
  private readonly http = inject(HttpClient);

  cancelarCuenta(payload: CancelarCuentaPayload): Observable<void> {
    return this.http.delete<void>('http://localhost:8081/users/cancelar-cuenta', {
      body: payload,
      withCredentials: true,
    });
  }
}

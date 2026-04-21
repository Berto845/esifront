import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

export interface RegisterPayload {
  nombre: string;
  apellidos: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  constructor(private http: HttpClient) {}

  register(payload: RegisterPayload) {
    return this.http.post(
      'http://localhost:8081/users/registrar',
      {
        nombre: payload.nombre,
        apellidos: payload.apellidos,
        email: payload.email,
        pwd1: payload.password,
        pwd2: payload.password
      },
      {
        withCredentials: true,
        responseType: 'text',
      }
    );
  }
}

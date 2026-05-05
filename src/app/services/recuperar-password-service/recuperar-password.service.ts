import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecuperarPasswordService {

  private apiUrl = 'http://localhost:8081/users';

  constructor(private http: HttpClient) { }

  requestPasswordReset(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/recuperar-password`, { email });
  }

  resetPassword(token: string, pwd1: string, pwd2: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password/${token}`, { pwd1, pwd2 });
  }
}
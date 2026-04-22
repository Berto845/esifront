import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login-service';

@Component({
  selector: 'app-login-component',
  imports: [CommonModule, RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  errorMessage = signal<string | null>(null);
  private failedAttempts = 0;

  constructor(
    private loginService: LoginService,
    private router: Router
  ) { }

  onSubmit(event: Event, email: string, password: string): void {
    event.preventDefault();
    this.errorMessage.set(null);

    if (!email || !password) {
      this.errorMessage.set('Error en el inicio de sesión');
      return;
    }

    this.loginService.login(email, password).subscribe({
      next: (response) => {
        if (response.trim() === 'Login failed' || response.trim() === '') {
          this.handleFailedLogin();
          return;
        }

        this.failedAttempts = 0;
        this.errorMessage.set(null);
        // Guardar token/usuario si es necesario, o navegar a inicio
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.handleFailedLogin();
      }
    });
  }

  private handleFailedLogin(): void {
    this.failedAttempts += 1;
    this.errorMessage.set('Error en el inicio de sesión');

    if (this.failedAttempts === 3) {
      window.alert('Se han detectado varios intentos fallidos de inicio de sesión.');
      this.failedAttempts = 0; // Reiniciar contador después de la alerta
    }
  }
}

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login-service';
import { ValidatorService } from '../../services/validator.service';

@Component({
  selector: 'app-login-component',
  imports: [CommonModule, RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  errorMessage = signal<string | null>(null);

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
          this.errorMessage.set('Error en el inicio de sesión');
          return;
        }
        // Guardar token/usuario si es necesario, o navegar a inicio
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.errorMessage.set('Error en el inicio de sesión');
      }
    });
  }
}

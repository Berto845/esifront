import { Component } from '@angular/core';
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
  errorMessage: string | null = null;

  constructor(
    private loginService: LoginService,
    private validatorService: ValidatorService,
    private router: Router
  ) { }

  onSubmit(event: Event, email: string, password: string): void {
    event.preventDefault();
    this.errorMessage = null;

    const emailError = this.validatorService.validateEmail(email);
    if (emailError) {
      this.errorMessage = emailError;
      return;
    }

    const passwordError = this.validatorService.validatePassword(password);
    if (passwordError) {
      this.errorMessage = passwordError;
      return;
    }

    this.loginService.login(email, password).subscribe({
      next: (response) => {
        if (response.trim() === 'Login failed' || response.trim() === '') {
          this.errorMessage = 'Login failed. Credenciales incorrectas.';
          return;
        }
        // Guardar token/usuario si es necesario, o navegar a inicio
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.errorMessage = err.error?.message || 'Error en el inicio de sesión';
      }
    });
  }
  
}

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LoginService } from '../../services/login-service/login-service';
import { AuthCookieService } from '../../services/auth-cookie-service/auth-cookie.service';
import { ComprarService } from '../../services/comprar-service/comprar-service';

@Component({
  selector: 'app-login-component',
  imports: [CommonModule, RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  errorMessage = signal<string | null>(null);
  showPassword = signal(false);
  private failedAttempts = 0;
  private returnUrl: string = '/';

  constructor(
    private loginService: LoginService,
    private authCookieService: AuthCookieService,
    private comprarService: ComprarService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {
    // Obtener la URL de retorno si existe
    this.activatedRoute.queryParams.subscribe(params => {
      this.returnUrl = params['returnUrl'] || '/';
    });
  }

  onSubmit(event: Event, email: string, password: string): void {
    event.preventDefault();
    this.errorMessage.set(null);

    if (!email || !password) {
      this.errorMessage.set('Error en el inicio de sesión');
      return;
    }

    this.loginService.login(email, password).subscribe({
      next: (response) => {
        // Validar que tenemos los datos necesarios
        if (!response || !response.token || !response.userId) {
          this.handleFailedLogin();
          return;
        }

        // Guardar la sesión en cookies
        this.authCookieService.saveUserSession({
          token: response.token,
          userId: response.userId,
          email: response.email,
        });

        this.failedAttempts = 0;
        this.errorMessage.set(null);

        // Navegar a la URL de retorno o a inicio
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.handleFailedLogin();
      }
    });
  }

  toggleShowPassword(): void {
    this.showPassword.set(!this.showPassword());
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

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
  banTimeRemaining = signal<number | null>(null);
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
      next: async (response) => {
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

        // Migrar las reservas anónimas al token autenticado
        try {
          await this.authCookieService.migrateAnonymousReservations();
        } catch (error) {
          console.error('Error durante la migración de reservas', error);
          // Continuar aunque falle la migración
        }

        this.failedAttempts = 0;
        this.errorMessage.set(null);

        // Navegar a la URL de retorno o a inicio
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.handleFailedLogin(this.extractErrorMessage(err));
      }
    });
  }

  toggleShowPassword(): void {
    this.showPassword.set(!this.showPassword());
  }

  private handleFailedLogin(serverMessage?: string | null): void {
    if (serverMessage) {
      this.errorMessage.set(serverMessage);

      if (serverMessage.toLowerCase().includes('demasiados intentos')) {
        const banTime = this.extractBanTime(serverMessage);
        if (banTime !== null) {
          this.banTimeRemaining.set(banTime);
          const displayMessage = `⏱️ Cuenta bloqueada\n\nDemasiados intentos fallidos de inicio de sesión.\n\n⏳ Tiempo de espera: ${banTime} segundo${banTime !== 1 ? 's' : ''}\n\nPor favor, intenta más tarde.`;
          window.alert(displayMessage);
        } else {
          window.alert(serverMessage);
        }
        return;
      }
    }

    this.failedAttempts += 1;
    this.errorMessage.set('Error en el inicio de sesión');
  }

  private extractBanTime(message: string): number | null {
    const match = message.match(/(\d+)\s+segundo/i);
    return match ? parseInt(match[1], 10) : null;
  }

  private extractErrorMessage(err: unknown): string | null {
    if (!err || typeof err !== 'object') {
      return null;
    }

    const error = err as { error?: unknown; message?: string };

    if (typeof error.error === 'string') {
      return error.error;
    }

    if (error.error && typeof error.error === 'object') {
      const nestedError = error.error as { message?: string };
      if (typeof nestedError.message === 'string') {
        return nestedError.message;
      }
    }

    if (typeof error.message === 'string') {
      return error.message;
    }

    return null;
  }
}

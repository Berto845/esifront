import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LogoutService } from '../../services/logout-service/logout-service';
import { AuthCookieService } from '../../services/auth-cookie-service/auth-cookie.service';

@Component({
  selector: 'app-logout-component',
  imports: [],
  templateUrl: './logout-component.html',
  styleUrl: './logout-component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoutComponent {
  readonly isSubmitting = signal(false);
  readonly statusMessage = signal('');
  readonly statusType = signal<'idle' | 'error' | 'success'>('idle');

  private readonly logoutService = inject(LogoutService);
  private readonly authCookieService = inject(AuthCookieService);
  private readonly router = inject(Router);

  cerrarSesion(): void {
    this.isSubmitting.set(true);
    this.statusType.set('idle');
    this.statusMessage.set('');

    const logoutRequest = this.logoutService.logout();

    if (!logoutRequest) {
      this.statusType.set('success');
      this.statusMessage.set('Sesión cerrada. Redirigiendo al login...');
      this.router.navigate(['/login']);
      return;
    }

    logoutRequest.subscribe({
      next: () => {
        this.authCookieService.clearUserSession();
        this.statusType.set('success');
        this.statusMessage.set('Sesión cerrada. Redirigiendo al login...');

        setTimeout(() => {
          this.isSubmitting.set(false);
          this.router.navigate(['/login']);
        }, 900);
      },
      error: (error) => {
        this.isSubmitting.set(false);
        this.statusType.set('error');
        this.statusMessage.set(error.error?.message || error.error || 'No se ha podido cerrar la sesión.');
      },
    });
  }

  volver(): void {
    this.router.navigate(['/']);
  }
}

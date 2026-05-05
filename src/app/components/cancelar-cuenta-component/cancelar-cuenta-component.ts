import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthCookieService } from '../../services/auth-cookie-service/auth-cookie.service';
import { CancelarCuentaService } from '../../services/cancelar-cuenta-service/cancelar-cuenta-service';

@Component({
  selector: 'app-cancelar-cuenta-component',
  imports: [],
  templateUrl: './cancelar-cuenta-component.html',
  styleUrl: './cancelar-cuenta-component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CancelarCuentaComponent {
  readonly isSubmitting = signal(false);
  readonly statusMessage = signal('');
  readonly statusType = signal<'idle' | 'error' | 'success'>('idle');

  private readonly cancelarCuentaService = inject(CancelarCuentaService);
  private readonly authCookieService = inject(AuthCookieService);
  private readonly router = inject(Router);

  confirmarCancelacion(): void {
    const session = this.authCookieService.getUserSession();

    if (!session) {
      this.statusType.set('error');
      this.statusMessage.set('No se ha podido recuperar tu sesión. Redirigiendo al login...');
      this.router.navigate(['/login']);
      return;
    }

    this.isSubmitting.set(true);
    this.statusType.set('idle');
    this.statusMessage.set('');

    this.cancelarCuentaService.cancelarCuenta({
      token: session.token,
      userId: session.userId,
      email: session.email,
    }).subscribe({
      next: () => {
        this.authCookieService.clearUserSession();
        this.isSubmitting.set(false);
        this.statusType.set('success');
        this.statusMessage.set('Tu cuenta se ha eliminado correctamente. Redirigiendo al login...');

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1200);
      },
      error: (error) => {
        this.isSubmitting.set(false);
        this.statusType.set('error');
        this.statusMessage.set(error.error?.message || error.error || 'No se ha podido cancelar la cuenta.');
      },
    });
  }

  volverAlInicio(): void {
    this.router.navigate(['/']);
  }
}

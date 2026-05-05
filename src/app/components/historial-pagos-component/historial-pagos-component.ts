import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { HistorialPagosService, PagoHistorial } from '../../services/historial-pagos-service/historial-pagos-service';
import { AuthCookieService } from '../../services/auth-cookie-service/auth-cookie.service';

@Component({
  selector: 'app-historial-pagos-component',
  imports: [CommonModule],
  templateUrl: './historial-pagos-component.html',
  styleUrl: './historial-pagos-component.css',
})
export class HistorialPagosComponent implements OnInit {
  pagos = signal<PagoHistorial[]>([]);
  isLoading = signal(false);
  error = signal('');
  userId: number | null = null;

  constructor(
    private historialPagosService: HistorialPagosService,
    private authCookieService: AuthCookieService
  ) {}

  ngOnInit(): void {
    this.userId = this.authCookieService.getUserId();
    if (this.userId) {
      this.cargarPagos();
    } else {
      this.error.set('Debes iniciar sesión para ver tus pagos.');
    }
  }

  cargarPagos(): void {
    if (!this.userId) return;

    this.isLoading.set(true);
    this.error.set('');

    const token = this.authCookieService.getToken() ?? undefined;
    this.historialPagosService.getPagosUsuario(this.userId, token).subscribe({
      next: (pagos) => {
        this.pagos.set(pagos);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar pagos:', err);
        this.error.set('Error al cargar los pagos. Por favor, intenta más tarde.');
        this.isLoading.set(false);
      },
    });
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatearPrecio(precio: number): string {
    return (precio / 100).toFixed(2);
  }
}

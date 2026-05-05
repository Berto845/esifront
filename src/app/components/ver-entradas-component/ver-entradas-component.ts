import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VerEntradasService, Entrada } from '../../services/ver-entradas-service/ver-entradas-service';
import { AuthCookieService } from '../../services/auth-cookie-service/auth-cookie.service';

@Component({
  selector: 'app-ver-entradas-component',
  imports: [CommonModule],
  templateUrl: './ver-entradas-component.html',
  styleUrl: './ver-entradas-component.css',
})
export class VerEntradasComponent implements OnInit {
  entradas = signal<Entrada[]>([]);
  isLoading = signal(false);
  error = signal('');
  userId: number | null = null;

  constructor(
    private verEntradasService: VerEntradasService,
    private authCookieService: AuthCookieService
  ) {}

  ngOnInit() {
    this.userId = this.authCookieService.getUserId();
    if (this.userId) {
      this.cargarEntradas();
    }
  }

  cargarEntradas() {
    if (!this.userId) return;

    this.isLoading.set(true);
    this.error.set('');

    const token = this.authCookieService.getToken() ?? undefined;
    this.verEntradasService.getEntradasUsuario(this.userId, token).subscribe({
      next: (entradas) => {
        this.entradas.set(entradas);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar entradas:', err);
        this.error.set('Error al cargar las entradas. Por favor, intenta más tarde.');
        this.isLoading.set(false);
      },
    });
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  formatearPrecio(precio: number): string {
    return (precio / 100).toFixed(2);
  }
}

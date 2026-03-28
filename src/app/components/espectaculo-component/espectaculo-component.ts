import { ChangeDetectorRef, Component, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { EspectaculoService } from '../../services/espectaculo-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-espectaculo-component',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './espectaculo-component.html',
  styleUrl: './espectaculo-component.css',
})
export class EspectaculoComponent {
  escenarios: any[] = [];
  private entradasConOperacionPendiente = new Set<number>();

  constructor(
    private espectaculoService: EspectaculoService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private router: Router
  ) { }

  irAPagar(): void {
    this.router.navigate(['/comprar']);
  }

  getEscenarios() {
    this.espectaculoService.getEscenarios().subscribe({
      next: (response: any) => {
        this.ngZone.run(() => {
          this.escenarios = [...response];
          this.cdr.detectChanges();
        });
      },
      error: (error) => {
        console.log("ERROR obteniendo escenarios", error);
      }
    });
  }

  getEspectaculos(escenario: any) {

    if (escenario.espectaculos) {
      escenario.mostrarEspectaculos = !escenario.mostrarEspectaculos;
      this.cdr.detectChanges();
      return;
    }

    this.espectaculoService.getEspectaculos(escenario).subscribe({
      next: (response: any) => {
        this.ngZone.run(() => {
          escenario.espectaculos = [...response];
          escenario.mostrarEspectaculos = true;
          this.cdr.detectChanges();
        });
      },
      error: (error: any) => {
        console.log("ERROR obteniendo espectáculos", error);
      }
    });
  }

  getNumeroEntradas(espectaculo: any) {

    if (espectaculo.entradas) {
      espectaculo.mostrarEntradas = !espectaculo.mostrarEntradas;
      if (espectaculo.mostrarEntradas && !Array.isArray(espectaculo.entradasLibres)) {
        this.espectaculoService.getEntradasLibres(espectaculo).subscribe({
          next: (response: any) => {
            this.ngZone.run(() => {
              espectaculo.entradasLibres = [...response];
              this.cdr.detectChanges();
            });
          },
          error: (error: any) => {
            console.log("ERROR obteniendo entradas", error);
          }
        });
      }
      this.cdr.detectChanges();
      return;
    }

    this.espectaculoService.getNumeroEntradas(espectaculo).subscribe({
      next: (response: any) => {
        this.ngZone.run(() => {
          espectaculo.entradas = [...response];
          espectaculo.zonasEntradas = this.agruparEntradasPorZona(espectaculo.entradas);
          espectaculo.zonaActiva = espectaculo.zonasEntradas.length > 0 ? espectaculo.zonasEntradas[0].clave : null;
          espectaculo.mostrarEntradas = true;
          this.espectaculoService.getEntradasLibres(espectaculo).subscribe({
            next: (entradasLibres: any) => {
              this.ngZone.run(() => {
                espectaculo.entradasLibres = [...entradasLibres];
                this.cdr.detectChanges();
              });
            },
            error: (errorLibres: any) => {
              console.log("ERROR obteniendo entradas", errorLibres);
            }
          });
          this.cdr.detectChanges();
        });
      },
      error: (error: any) => {
        console.log("ERROR obteniendo entradas", error);
      }
    });
  }

  seleccionarZona(espectaculo: any, claveZona: string): void {
    espectaculo.zonaActiva = espectaculo.zonaActiva === claveZona ? null : claveZona;
    this.cdr.detectChanges();
  }

  getZonaActiva(espectaculo: any): any {
    if (!Array.isArray(espectaculo?.zonasEntradas) || !espectaculo?.zonaActiva) {
      return null;
    }

    return espectaculo.zonasEntradas.find((zona: any) => zona.clave === espectaculo.zonaActiva) ?? null;
  }

  formatEuroDesdeCentimos(precioCentimos: number): string {
    return `${(precioCentimos / 100).toFixed(2)} €`;
  }

  getTooltipEntrada(entrada: any): string {
    const precio = this.formatEuroDesdeCentimos(Number(entrada?.precio ?? 0));
    const tieneFila = entrada?.fila != null;
    const tieneColumna = entrada?.columna != null;

    if (tieneFila || tieneColumna) {
      const filaTexto = tieneFila ? `Fila: ${entrada.fila}` : 'Fila: -';
      const columnaTexto = tieneColumna ? `Columna: ${entrada.columna}` : 'Columna: -';
      return `Precio: ${precio} | ${filaTexto} | ${columnaTexto}`;
    }

    return `Precio: ${precio}`;
  }

  //TODO que las entradas VENDIDAS se muestren en ROJO
  toggleEntradaSeleccionada(espectaculo: any, entrada: any): void {
    const entradaId = this.parseEntradaId(entrada?.id);
    if (entradaId == null || this.entradasConOperacionPendiente.has(entradaId)) {
      return;
    }

    if (!(espectaculo.entradasSeleccionadas instanceof Set)) {
      espectaculo.entradasSeleccionadas = new Set<number>();
    }

    const estabaSeleccionada = espectaculo.entradasSeleccionadas.has(entradaId);

    if (estabaSeleccionada) {
      espectaculo.entradasSeleccionadas.delete(entradaId);
      this.entradasConOperacionPendiente.add(entradaId);
      this.espectaculoService.desreservarEntrada(entradaId).subscribe({
        next: () => {
          this.entradasConOperacionPendiente.delete(entradaId);
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          // Si falla la desreserva, restauramos la seleccion visual.
          espectaculo.entradasSeleccionadas.add(entradaId);
          this.entradasConOperacionPendiente.delete(entradaId);
          console.log("ERROR desreservando entrada", error);
          this.cdr.detectChanges();
        }
      });

    } else {
      espectaculo.entradasSeleccionadas.add(entradaId);
      this.entradasConOperacionPendiente.add(entradaId);
      this.espectaculoService.reservarEntrada(entradaId).subscribe({
        next: () => {
          this.entradasConOperacionPendiente.delete(entradaId);
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          // Si falla la reserva, quitamos la seleccion visual.
          espectaculo.entradasSeleccionadas.delete(entradaId);
          this.entradasConOperacionPendiente.delete(entradaId);
          console.log("ERROR reservando entrada", error);
          this.cdr.detectChanges();
        }
      });
    }

    this.cdr.detectChanges();
  }

  isEntradaSeleccionada(espectaculo: any, entrada: any): boolean {
    const entradaId = this.parseEntradaId(entrada?.id);
    if (!(espectaculo?.entradasSeleccionadas instanceof Set) || entradaId == null) {
      return false;
    }

    return espectaculo.entradasSeleccionadas.has(entradaId);
  }

  private parseEntradaId(id: unknown): number | null {
    const entradaId = Number(id);
    return Number.isFinite(entradaId) ? entradaId : null;
  }

  private agruparEntradasPorZona(entradas: any[]): any[] {
    if (!Array.isArray(entradas) || entradas.length === 0) {
      return [];
    }

    const mapaZonas = new Map<string, { nombre: string; tipo: 'zona' | 'precisa'; entradas: any[] }>();

    for (const entrada of entradas) {
      const tipo = this.obtenerTipoEntrada(entrada);
      const nombreZona = this.obtenerNombreZona(entrada, tipo);
      const clave = `${tipo}::${nombreZona}`;

      const grupo = mapaZonas.get(clave) ?? { nombre: nombreZona, tipo, entradas: [] };
      grupo.entradas.push(entrada);
      mapaZonas.set(clave, grupo);
    }

    return Array.from(mapaZonas.values())
      .map((grupo) => {
        const precios = grupo.entradas
          .map((entrada: any) => Number(entrada?.precio ?? 0))
          .filter((precio: number) => Number.isFinite(precio));

        const minPrecio = precios.length > 0 ? Math.min(...precios) : 0;
        const maxPrecio = precios.length > 0 ? Math.max(...precios) : 0;

        return {
          clave: `${grupo.tipo}::${grupo.nombre}`,
          nombre: grupo.nombre,
          tipo: grupo.tipo,
          entradas: grupo.entradas,
          minPrecio,
          maxPrecio,
          total: grupo.entradas.length,
        };
      })
      .sort((a, b) => {
        if (a.tipo !== b.tipo) {
          return a.tipo === 'zona' ? -1 : 1;
        }
        return a.nombre.localeCompare(b.nombre, 'es');
      });
  }

  private obtenerTipoEntrada(entrada: any): 'zona' | 'precisa' {
    const candidatos = [
      entrada?.tipoEntrada,
      entrada?.tipo,
      entrada?.kind,
      entrada?.clase,
      entrada?.categoria,
    ];

    for (const candidato of candidatos) {
      if (typeof candidato !== 'string') {
        continue;
      }

      const normalizado = this.normalizarTexto(candidato);
      if (normalizado.includes('precis')) {
        return 'precisa';
      }

      if (normalizado.includes('zona')) {
        return 'zona';
      }
    }

    if (entrada?.asiento != null || entrada?.fila != null || entrada?.butaca != null || entrada?.numeroAsiento != null) {
      return 'precisa';
    }

    if (entrada?.columna != null || entrada?.planta != null) {
      return 'precisa';
    }

    return 'zona';
  }

  private obtenerNombreZona(entrada: any, tipo: 'zona' | 'precisa'): string {
    if (tipo === 'zona' && entrada?.zona != null) {
      return `Zona ${entrada.zona}`;
    }

    if (tipo === 'precisa' && entrada?.planta != null) {
      return `Planta ${entrada.planta}`;
    }

    const posiblesCampos = [
      entrada?.zona,
      entrada?.sector,
      entrada?.area,
      entrada?.seccion,
      entrada?.ubicacion,
      entrada?.grada,
      entrada?.nombreZona,
      entrada?.zonaNombre,
      entrada?.tipo,
    ];

    for (const valor of posiblesCampos) {
      if (typeof valor === 'string' && valor.trim().length > 0) {
        return valor.trim();
      }

      if (typeof valor === 'number' && Number.isFinite(valor)) {
        return tipo === 'zona' ? `Zona ${valor}` : `Grupo ${valor}`;
      }

      if (valor && typeof valor === 'object') {
        const nombreObjeto = valor?.nombre ?? valor?.descripcion ?? '';
        if (typeof nombreObjeto === 'string' && nombreObjeto.trim().length > 0) {
          return nombreObjeto.trim();
        }
      }
    }

    if (tipo === 'precisa') {
      return 'Entradas precisas';
    }

    return 'Zona general';
  }

  private normalizarTexto(valor: string): string {
    return valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
  getEntradasLibres(espectaculo: any) {

    if (espectaculo.entradasLibres) {
      espectaculo.mostrarEntradasLibres = !espectaculo.mostrarEntradasLibres;
      this.cdr.detectChanges();
      return;
    }

    this.espectaculoService.getEntradasLibres(espectaculo).subscribe({
      next: (response: any) => {
        this.ngZone.run(() => {
          espectaculo.entradasLibres = [...response];
          espectaculo.mostrarEntradasLibres = true;
          this.cdr.detectChanges();
        });
      },
      error: (error: any) => {
        console.log("ERROR obteniendo entradas", error);
      }
    });
  }

  isEntradaLibre(espectaculo: any, entrada: any): boolean {
    if (!Array.isArray(espectaculo?.entradasLibres)) {
      return false;
    }

    return espectaculo.entradasLibres.some((libre: any) => libre.id === entrada?.id);
  }
}
import { ChangeDetectorRef, Component, NgZone, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EspectaculoService } from '../../services/espectaculo-service/espectaculo-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-espectaculo-component',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './espectaculo-component.html',
  styleUrl: './espectaculo-component.css',
})
export class EspectaculoComponent implements OnInit {
  escenarios: any[] = [];
  private entradasConOperacionPendiente = new Set<number>();
  private entradasReservadasDelBackend = new Set<number>();

  // Filtros
  readonly filtroArtista = signal('');
  readonly filtroFecha = signal('');
  readonly filtroEscenario = signal('');
  readonly filtroEscenariosList = signal<any[]>([]);
  readonly modoFiltro = signal(false); // false = mostrar todos, true = mostrar filtrados

  constructor(
    private espectaculoService: EspectaculoService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarEscenariosParaFiltro();
    this.cargarEntradasReservadas();
  }

  cargarEscenariosParaFiltro(): void {
    this.espectaculoService.getEscenarios().subscribe({
      next: (response: any) => {
        this.filtroEscenariosList.set(response ?? []);
      },
      error: (error) => {
        console.error('ERROR cargando escenarios', error);
      }
    });
  }

  cargarEntradasReservadas(): void {
    this.espectaculoService.getEntradasReservadas().subscribe({
      next: (entradasReservadas: number[]) => {
        // Guardar las entradas reservadas para usarlas cuando se carguen los espectáculos
        this.entradasReservadasDelBackend = new Set(entradasReservadas);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('ERROR cargando entradas reservadas', error);
        this.entradasReservadasDelBackend = new Set();
      }
    });
  }

  limpiarFiltros(): void {
    this.filtroArtista.set('');
    this.filtroFecha.set('');
    this.filtroEscenario.set('');
    this.modoFiltro.set(false);
    this.escenarios = [];
    this.cdr.detectChanges();
  }

  buscarConFiltros(): void {
    const artista = this.filtroArtista().trim();
    const fecha = this.filtroFecha().trim();
    const escenarioId = this.filtroEscenario().trim();

    // Si no hay filtros, mostrar todos los escenarios
    if (!artista && !fecha && !escenarioId) {
      this.modoFiltro.set(false);
      this.getEscenarios();
      return;
    }

    this.modoFiltro.set(true);
    const escenariosFiltrados: any[] = [];

    // Si hay escenario seleccionado, buscar por escenario
    if (escenarioId) {
      this.espectaculoService.getEspectaculos({ id: Number(escenarioId) }).subscribe({
        next: (response: any) => {
          this.ngZone.run(() => {
            const escenarioObj = this.filtroEscenariosList().find(e => e.id === Number(escenarioId));
            escenariosFiltrados.push({
              ...escenarioObj,
              espectaculos: response ?? [],
              mostrarEspectaculos: true
            });

            this.aplicarFiltrosLocales(escenariosFiltrados, artista, fecha);
            this.escenarios = escenariosFiltrados;
            this.escenarios.forEach((esc: any) => this.hidratarEstadoCola(esc.espectaculos ?? []));
            this.cdr.detectChanges();
          });
        },
        error: (error: any) => console.error('ERROR buscando por escenario', error)
      });
    } 
    // Si hay artista, buscar por artista
    else if (artista) {
      this.espectaculoService.buscarEspectaculosPorArtista(artista).subscribe({
        next: (response: any) => {
          this.ngZone.run(() => {
            this.agruparEspectaculosPorEscenario(response ?? [], escenariosFiltrados);
            this.aplicarFiltrosLocales(escenariosFiltrados, artista, fecha);
            this.escenarios = escenariosFiltrados;
            this.escenarios.forEach((esc: any) => this.hidratarEstadoCola(esc.espectaculos ?? []));
            this.cdr.detectChanges();
          });
        },
        error: (error: any) => console.error('ERROR buscando por artista', error)
      });
    }
    // Si hay fecha, buscar por fecha
    else if (fecha) {
      this.espectaculoService.buscarEspectaculosPorFecha(fecha).subscribe({
        next: (response: any) => {
          this.ngZone.run(() => {
            this.agruparEspectaculosPorEscenario(response ?? [], escenariosFiltrados);
            this.aplicarFiltrosLocales(escenariosFiltrados, artista, fecha);
            this.escenarios = escenariosFiltrados;
            this.escenarios.forEach((esc: any) => this.hidratarEstadoCola(esc.espectaculos ?? []));
            this.cdr.detectChanges();
          });
        },
        error: (error: any) => console.error('ERROR buscando por fecha', error)
      });
    }
  }

  private agruparEspectaculosPorEscenario(espectaculos: any[], resultado: any[]): void {
    const mapa = new Map<number, any>();

    espectaculos.forEach(esp => {
      const escenarioId = esp.escenarioId || 1;
      if (!mapa.has(escenarioId)) {
        const escenarioObj = this.filtroEscenariosList().find(e => e.id === escenarioId);
        mapa.set(escenarioId, {
          ...escenarioObj,
          id: escenarioId,
          espectaculos: [],
          mostrarEspectaculos: true
        });
      }
      mapa.get(escenarioId)!.espectaculos.push(esp);
    });

    resultado.push(...Array.from(mapa.values()));
  }

  private aplicarFiltrosLocales(escenarios: any[], artista: string, fecha: string): void {
    escenarios.forEach(escenario => {
      if (Array.isArray(escenario.espectaculos)) {
        escenario.espectaculos = escenario.espectaculos.filter((esp: any) => {
          const coincideArtista = !artista || esp.artista.toLowerCase().includes(artista.toLowerCase());
          const coincideFecha = !fecha || esp.fecha.startsWith(fecha);
          return coincideArtista && coincideFecha;
        });
      }
    });
  }

  irAPagar(): void {
    this.router.navigate(['/comprar']);
  }

  // Cola de espera: join/leave + polling
  joinQueue(espectaculo: any): void {
    if (!espectaculo || !espectaculo.id) return;
    // Bloquear si ya está en proceso
    if (espectaculo._joiningQueue) return;
    if (espectaculo._inQueue) return;

    espectaculo._joiningQueue = true;
    this.espectaculoService.joinQueue(espectaculo.id).subscribe({
      next: (resp: any) => {
        console.log('Respuesta de join:', resp);
        espectaculo._inQueue = true;
        espectaculo._joiningQueue = false;
        espectaculo.queue = resp; // guardar la respuesta como estado actual
        this.startQueuePolling(espectaculo);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        espectaculo._joiningQueue = false;
        console.error('ERROR apuntándose a la cola', err);
        this.cdr.detectChanges();
      }
    });
  }

  leaveQueue(espectaculo: any): void {
    if (!espectaculo || !espectaculo.id) return;
    if (espectaculo._leavingQueue) return;

    espectaculo._leavingQueue = true;
    this.espectaculoService.leaveQueue(espectaculo.id).subscribe({
      next: () => {
        espectaculo._inQueue = false;
        espectaculo._leavingQueue = false;
        this.stopQueuePolling(espectaculo);
        espectaculo.queue = undefined;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        espectaculo._leavingQueue = false;
        console.error('ERROR saliendo de la cola', err);
        this.cdr.detectChanges();
      }
    });
  }

  startQueuePolling(espectaculo: any): void {
    if (!espectaculo || !espectaculo.id) return;
    // already polling
    if (espectaculo._queueInterval) return;

    const fetchStatus = () => {
      this.espectaculoService.getQueueStatus(espectaculo.id).subscribe({
        next: (resp: any) => {
          espectaculo.queue = resp ?? {};
          
          // Calcular tiempo restante si hay expiración
          if (espectaculo.queue.expiracion) {
            const expirTime = new Date(espectaculo.queue.expiracion).getTime();
            const nowTime = new Date().getTime();
            const remainingMs = expirTime - nowTime;
            espectaculo.queue.remainingSeconds = Math.max(0, Math.floor(remainingMs / 1000));
            
            // Si expiró completamente, mostrar
            if (espectaculo.queue.remainingSeconds <= 0) {
              espectaculo.queue.estado = 'EXPIRED';
            }
          }
          
          // if not joined anymore, stop polling
          if (!espectaculo.queue || espectaculo.queue.estado === 'NOT_JOINED') {
            espectaculo._inQueue = false;
            this.stopQueuePolling(espectaculo);
          } else {
            espectaculo._inQueue = espectaculo.queue.estado !== 'NOT_JOINED';
          }
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('ERROR obteniendo estado de cola', err);
        }
      });
    };

    // immediate fetch + interval
    fetchStatus();
    espectaculo._queueInterval = setInterval(fetchStatus, 5000);
  }

  stopQueuePolling(espectaculo: any): void {
    try {
      if (espectaculo && espectaculo._queueInterval) {
        clearInterval(espectaculo._queueInterval);
        espectaculo._queueInterval = null;
      }
    } catch (e) {
      // ignore
    }
  }

  getEscenarios() {
    this.espectaculoService.getEscenarios().subscribe({
      next: (response: any) => {
        this.ngZone.run(() => {
          this.escenarios = response.map((escenario: any) => ({
            ...escenario,
            espectaculos: escenario.espectaculos?.map((e: any) => ({
              ...e,
              entradasSeleccionadas: new Set<number>()
            }))
          }));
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
          this.hidratarEstadoEspectaculos(escenario.espectaculos);
          escenario.mostrarEspectaculos = true;
          this.cdr.detectChanges();
        });
      },
      error: (error: any) => {
        console.log("ERROR obteniendo espectáculos", error);
      }
    });
  }

  private hidratarEstadoEspectaculos(espectaculos: any[]): void {
    if (!Array.isArray(espectaculos) || espectaculos.length === 0) {
      return;
    }

    for (const espectaculo of espectaculos) {
      // Inicializar entradasSeleccionadas (se rellenará cuando se carguen las entradas)
      espectaculo.entradasSeleccionadas = new Set<number>();
      
      if (!espectaculo?.requiereCola || !espectaculo?.id) {
        continue;
      }

      this.espectaculoService.getQueueStatus(espectaculo.id).subscribe({
        next: (resp: any) => {
          this.ngZone.run(() => {
            espectaculo.queue = resp ?? {};
            espectaculo._inQueue = !!resp && resp.estado !== 'NOT_JOINED';

            if (espectaculo._inQueue && !espectaculo._queueInterval) {
              this.startQueuePolling(espectaculo);
            }

            this.cdr.detectChanges();
          });
        },
        error: (err: any) => {
          console.error('ERROR hidratando estado de cola', err);
        }
      });
    }
  }

  private hidratarEstadoCola(espectaculos: any[]): void {
    this.hidratarEstadoEspectaculos(espectaculos);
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
          
          // Inicializar entradasSeleccionadas con las entradas reservadas del backend
          espectaculo.entradasSeleccionadas = new Set(
            espectaculo.entradas
              .map((entrada: any) => this.parseEntradaId(entrada.id))
              .filter((id: number | null) => id !== null && this.entradasReservadasDelBackend.has(id))
          );
          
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

  private refrescarEntradasLibres(espectaculo: any): void {
    this.espectaculoService.getEntradasLibres(espectaculo).subscribe({
      next: (response: any) => {
        this.ngZone.run(() => {
          espectaculo.entradasLibres = [...response];
          this.cdr.detectChanges();
        });
      },
      error: (error: any) => {
        console.log('ERROR refrescando entradas libres', error);
      }
    });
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
          this.refrescarEntradasLibres(espectaculo);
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
          this.refrescarEntradasLibres(espectaculo);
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
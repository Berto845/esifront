import { ChangeDetectorRef, Component, NgZone } from '@angular/core';
import { EspectaculoService } from '../../services/espectaculo-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-espectaculo-component',
  imports: [CommonModule],
  templateUrl: './espectaculo-component.html',
  styleUrl: './espectaculo-component.css',
})
export class EspectaculoComponent {
  escenarios: any[] = []; 

  constructor(
    private espectaculoService: EspectaculoService, 
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) { }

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
      this.cdr.detectChanges();
      return;
    }

    this.espectaculoService.getNumeroEntradas(espectaculo).subscribe({
      next: (response: any) => {
        this.ngZone.run(() => {
          espectaculo.entradas = [...response];
          espectaculo.mostrarEntradas = true;
          this.cdr.detectChanges(); 
        });
      },
      error: (error: any) => {
        console.log("ERROR obteniendo entradas", error);
      }
    });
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
    if (!espectaculo?.mostrarEntradasLibres || !Array.isArray(espectaculo?.entradasLibres)) {
      return false;
    }

    return espectaculo.entradasLibres.some((libre: any) => libre.id === entrada?.id);
  }
}
import { Component } from '@angular/core';
import { EspectaculoService } from '../../services/espectaculo-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-espectaculo-component',
  imports: [CommonModule],
  templateUrl: './espectaculo-component.html',
  styleUrl: './espectaculo-component.css',
})
export class EspectaculoComponent {

  escenarios: any = [];

  constructor(private espectaculoService: EspectaculoService) { }

  getEscenarios() {
    this.espectaculoService.getEscenarios().subscribe(
      (response) => {
        this.escenarios = response;
      },
      (error) => {
        console.log("ERROR", error);
      }
    );
  }

  getEspectaculos(escenario: any){
    this.espectaculoService.getEspectaculos(escenario).subscribe(
      (response: any)=> {
        escenario.espectaculos = response

      },
      (error: any)=> {
        console.log("ERROR", error)

      }
    )

  }

}

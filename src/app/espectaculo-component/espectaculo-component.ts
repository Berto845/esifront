import { Component } from '@angular/core';
import { EspectaculoService } from '../espectaculo-service';

@Component({
  selector: 'app-espectaculo-component',
  imports: [],
  templateUrl: './espectaculo-component.html',
  styleUrl: './espectaculo-component.css',
})
export class EspectaculoComponent {

  constructor(private espectaculoService: EspectaculoService) { }

  getEspectaculos() {
    this.espectaculoService.getEscenarios().subscribe(
      (response) => {
        console.log("Respuesta:", response);
      },
      (error) => {
        console.log("ERROR", error);
      }
    );
  }

}

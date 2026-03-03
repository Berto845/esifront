import { Component, signal } from '@angular/core';
import { EspectaculoComponent } from './components/espectaculo/espectaculo-component';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, EspectaculoComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('esifront');
}

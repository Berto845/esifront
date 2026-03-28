import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';


@Component({
  selector: 'app-inicio-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inicio-component.html',
  styleUrl: './inicio-component.css',
})
export class InicioComponent {
  constructor(private readonly router: Router) {}

  irAEspectaculos(): void {
    this.router.navigate(['/espectaculos']);
  }
}

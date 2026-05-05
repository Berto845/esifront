import { Component, computed, inject, signal, HostListener, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthCookieService } from './services/auth-cookie-service/auth-cookie.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly authCookieService = inject(AuthCookieService);
  // Al cambiar checkAuthenticated() a asíncrono en la inicialización, la app se basa en el signal
  protected readonly isLoggedIn = computed(() => this.authCookieService.isAuthenticated());
  protected readonly isAccountMenuOpen = signal(false);

  ngOnInit(): void {
    void this.authCookieService.checkAuthenticated().then((isLoggedIn) => {
      if (!isLoggedIn) {
        this.closeAccountMenu();
      }
    });
  }

  toggleAccountMenu(): void {
    this.isAccountMenuOpen.update((isOpen) => !isOpen);
  }

  closeAccountMenu(): void {
    this.isAccountMenuOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.navbar__account')) {
      this.closeAccountMenu();
    }
  }
}

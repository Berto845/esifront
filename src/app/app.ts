import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthCookieService } from './services/auth-cookie.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly authCookieService = inject(AuthCookieService);
  protected readonly isLoggedIn = computed(() => this.authCookieService.isAuthenticated());
}

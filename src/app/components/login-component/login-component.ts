import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login-service';

@Component({
  selector: 'app-login-component',
  imports: [RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  constructor(
    private loginService: LoginService,
    private router: Router
  ) { }

  onSubmit(event: Event, email: string, password: string): void {
    event.preventDefault();

    this.loginService.login(email, password).subscribe({
      next: (response) => {
        if (response.trim() === 'Login failed') {
          this.router.navigate(['/register']);
          return;
        }

        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.router.navigate(['/register']);
      }
    });
  }
  
}

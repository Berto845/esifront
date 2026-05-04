import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RecuperarPasswordService } from '../../services/recuperar-password.service';
import { AuthCookieService } from '../../services/auth-cookie.service';

@Component({
    selector: 'app-reset-password',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './reset-password.component.html',
    styleUrl: './reset-password.component.css'
})
export class ResetPasswordComponent implements OnInit {
    token: string = '';
    pwd1: string = '';
    pwd2: string = '';
    message: string = '';
    errorMsg: string = '';
    showPassword: boolean = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private recuperarPasswordService: RecuperarPasswordService,
        private authCookieService: AuthCookieService
    ) {}

    ngOnInit() {
        this.token = this.route.snapshot.paramMap.get('token') || '';
    }

    onSubmit() {
        this.errorMsg = '';
        this.message = '';

        if (!this.pwd1 || !this.pwd2) {
            this.errorMsg = 'Por favor, complete todos los campos.';
            return;
        }

        if (this.pwd1 !== this.pwd2) {
            this.errorMsg = 'Las contraseñas no coinciden.';
            return;
        }

        this.recuperarPasswordService.resetPassword(this.token, this.pwd1, this.pwd2).subscribe({
            next: () => {
                this.message = 'Contraseña cambiada exitosamente. Redirigiendo al login...';
                this.authCookieService.clearUserSession();
                setTimeout(() => this.router.navigate(['/login']), 6000);
            },
            error: (err) => {
                this.errorMsg = err.error?.message || 'Error al restablecer la contraseña. El token puede haber expirado.';
            }
        });
    }

    toggleShowPassword() {
        this.showPassword = !this.showPassword;
    }
}
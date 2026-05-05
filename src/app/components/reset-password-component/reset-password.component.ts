import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RecuperarPasswordService } from '../../services/recuperar-password-service/recuperar-password.service';
import { AuthCookieService } from '../../services/auth-cookie-service/auth-cookie.service';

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
    // Password strength / match state
    passwordStrength = signal<'weak' | 'medium' | 'strong'>('weak');
    strengthText = signal('Débil');
    passwordMismatch = signal(false);
    passwordMatchText = signal('');
    confirmPasswordTouched = signal(false);
    private currentPassword = '';
    private currentConfirmPassword = '';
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

    checkPasswordStrength(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.pwd1 = input.value;
        this.currentPassword = this.pwd1;
        this.updatePasswordValidation();
    }

    checkPasswordMatch(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.pwd2 = input.value;
        this.currentConfirmPassword = this.pwd2;
        this.confirmPasswordTouched.set(true);
        this.updatePasswordMatch();
    }

    private updatePasswordValidation(): void {
        const password = this.currentPassword;
        const strength = this.validatePasswordStrength(password);
        this.passwordStrength.set(strength);

        if (strength === 'strong') {
            this.strengthText.set('Fuerte');
        } else if (strength === 'medium') {
            this.strengthText.set('Media');
        } else {
            this.strengthText.set('Débil');
        }

        this.updatePasswordMatch();
    }

    private updatePasswordMatch(): void {
        if (!this.confirmPasswordTouched()) return;

        if (this.currentPassword !== this.currentConfirmPassword) {
            this.passwordMismatch.set(true);
            this.passwordMatchText.set('Las contraseñas no coinciden');
        } else {
            this.passwordMismatch.set(false);
            this.passwordMatchText.set('Las contraseñas coinciden');
        }
    }

    private validatePasswordStrength(password: string): 'weak' | 'medium' | 'strong' {
        if (!password) return 'weak';

        const hasMinLength = password.length >= 8;
        const hasUppercase = /[A-Z]/.test(password);
        const hasLowercase = /[a-z]/.test(password);
        const hasNumbers = /[0-9]/.test(password);
        const hasSymbols = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

        const checks = [hasMinLength, hasUppercase, hasLowercase, hasNumbers, hasSymbols].filter(
            (check) => check
        ).length;

        if (checks === 5) return 'strong';
        if (checks >= 3) return 'medium';
        return 'weak';
    }
}
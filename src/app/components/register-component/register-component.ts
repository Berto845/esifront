import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { RegisterService } from '../../services/register-service/register-service';
import { ValidatorService } from '../../services/validator-service/validator.service';

@Component({
  selector: 'app-register-component',
  templateUrl: './register-component.html',
  styleUrl: './register-component.css',
})
export class RegisterComponent {
  passwordStrength = signal<'weak' | 'medium' | 'strong'>('weak');
  strengthText = signal('Débil');
  passwordMismatch = signal(false);
  showPassword = signal(false);
  passwordMatchText = signal('');
  confirmPasswordTouched = signal(false);
  registerError = signal('');
  registerSuccess = signal('');
  isSubmitting = signal(false);

  private currentPassword = '';
  private currentConfirmPassword = '';

  constructor(
    private registerService: RegisterService,
    private validatorService: ValidatorService,
    private router: Router
  ) {}

  onSubmit(
    event: Event,
    nombre: string,
    apellidos: string,
    email: string,
    password: string,
    confirmPassword: string
  ): void {
    event.preventDefault();

    const nombreError = this.validatorService.validateNombre(nombre);
    if (nombreError) {
      this.registerError.set(nombreError);
      return;
    }

    const apellidosError = this.validatorService.validateApellidos(apellidos);
    if (apellidosError) {
      this.registerError.set(apellidosError);
      return;
    }

    const emailError = this.validatorService.validateEmail(email);
    if (emailError) {
      this.registerError.set(emailError);
      return;
    }

    const passwordError = this.validatorService.validatePassword(password);
    if (passwordError) {
      this.registerError.set(passwordError);
      return;
    }

    this.currentPassword = password;
    this.currentConfirmPassword = confirmPassword;
    this.confirmPasswordTouched.set(true);
    this.updatePasswordValidation();

    if (!this.isFormValid()) {
      this.registerError.set('Revisa la contraseña y su confirmacion.');
      return;
    }

    this.registerError.set('');
    this.registerSuccess.set('');
    this.isSubmitting.set(true);

    this.registerService
      .register({ nombre, apellidos, email, password })
      .subscribe({
        next: (response) => {
          this.isSubmitting.set(false);

          if (typeof response === 'string' && response.trim().toLowerCase().includes('failed')) {
            this.registerError.set('Error en el registro');
            return;
          }

          this.registerSuccess.set('Cuenta creada correctamente. Redirigiendo a login...');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.registerError.set(err.error?.message || err.error || 'Error en el registro');
        },
      });
  }

  checkPasswordStrength(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.currentPassword = input.value;
    this.updatePasswordValidation();
  }

  checkPasswordMatch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.currentConfirmPassword = input.value;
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

  isFormValid(): boolean {
    return (
      this.currentPassword.length >= 8 &&
      this.passwordStrength() === 'strong' &&
      this.currentPassword === this.currentConfirmPassword &&
      this.currentConfirmPassword.length > 0
    );
  }
}

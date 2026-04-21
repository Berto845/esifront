import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-register-component',
  templateUrl: './register-component.html',
  styleUrl: './register-component.css',
})
export class RegisterComponent {
  passwordStrength = signal<'weak' | 'medium' | 'strong'>('weak');
  strengthText = signal('Débil');
  passwordMismatch = signal(false);
  passwordMatchText = signal('');
  confirmPasswordTouched = signal(false);

  private currentPassword = '';
  private currentConfirmPassword = '';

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

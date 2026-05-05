import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RecuperarPasswordService } from '../../services/recuperar-password-service/recuperar-password.service';

@Component({
    selector: 'app-recuperar-password',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './recuperar-password.component.html',
    styleUrl: './recuperar-password.component.css'
})
export class RecuperarPasswordComponent {
    email: string = '';
    message: string = '';

    constructor(private recuperarPasswordService: RecuperarPasswordService) {}

    onSubmit() {
        if (!this.email) {
            this.message = 'Por favor, introduzca un correo electrónico.';
            return;
        }

        // Send request
        this.recuperarPasswordService.requestPasswordReset(this.email).subscribe({
            next: () => {
                this.message = 'Se ha enviado un enlace de recuperación a tu correo.';
            },
            error: () => {
                this.message = 'Se ha enviado un enlace de recuperación a tu correo.';
            }
        });
    }
}
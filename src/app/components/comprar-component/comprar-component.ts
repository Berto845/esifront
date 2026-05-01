import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { loadStripe, Stripe, StripeElements, StripeCardElement } from '@stripe/stripe-js';
import { ComprarService } from '../../services/comprar-service';

@Component({
  selector: 'app-comprar-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './comprar-component.html',
  styleUrl: './comprar-component.css',
})
export class ComprarComponent implements OnInit {
  private comprarService = inject(ComprarService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  
  // Stripe
  private stripe: Stripe | null = null;
  private elements: StripeElements | null = null;
  private cardElement: StripeCardElement | null = null;
  
  // Estado
  clientSecret: string = '';
  isProcessing = false;
  errorMessage = '';
  successMessage = '';
  
  // Datos del pago
  centimos: number = 0; // recibirlo desde la reserva
  idReserva: number = 0; // recibirlo desde la reserva
  correoDestino = '';

  async ngOnInit() {
    this.centimos = await this.comprarService.getPrecio();
    this.cdr.detectChanges();
    // Inicializar Stripe con la public key
    //Public-key ALberto:pk_test_51T58SrF5OGmeXtm1GIEK4tCMJWPKEInlLGm5O7jLElKwk8KAfmxMpWdYutJAnPG9hvMUsUN6rsnl2UsTfhpgs7AG00f6fWN2tr
    //Public-key Javi:pk_test_51RaIgO2LOA8q9cPGirYeXV058sFMJN9OFV67FgRfbs496IxJyJMRkB9nL3XaAD9xBI3xPWebTJ88U4jMyLnK2oqj00B6ovDuvz
    this.stripe = await loadStripe('pk_test_51T58SrF5OGmeXtm1GIEK4tCMJWPKEInlLGm5O7jLElKwk8KAfmxMpWdYutJAnPG9hvMUsUN6rsnl2UsTfhpgs7AG00f6fWN2tr');
    
    if (this.stripe) {
      // Crear elementos de Stripe
      this.elements = this.stripe.elements();
      this.cardElement = this.elements.create('card', {
        style: {
          base: {
            fontSize: '16px',
            color: '#32325d',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            '::placeholder': {
              color: '#aab7c4'
            }
          },
          invalid: {
            color: '#fa755a',
            iconColor: '#fa755a'
          }
        }
      });
      
      // Montar el elemento de tarjeta en el HTML
      setTimeout(() => {
        this.cardElement?.mount('#card-element');
      }, 0);
    }
  }

  async prepararYPagar() {
    if (!this.stripe || !this.cardElement) {
      this.errorMessage = 'Stripe no está inicializado';
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      // 1. Llamar al backend para preparar el pago
      this.clientSecret = await this.comprarService.prepararPago(this.centimos, this.idReserva);
      
      // 2. Confirmar el pago con Stripe en el frontend
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(
        this.clientSecret,
        {
          payment_method: {
            card: this.cardElement,
          }
        }
      );

      if (error) {
        this.errorMessage = error.message || 'Error al procesar el pago';
      } else if (paymentIntent?.status === 'succeeded') {
        // 3. Confirmar el pago en el backend
        await this.comprarService.confirmarPago(this.correoDestino);
        this.successMessage = '¡Pago completado con éxito!';
        this.cdr.detectChanges();
        setTimeout(() => this.router.navigate(['/']), 1500);
      }
    } catch (error: any) {
      this.errorMessage = error.message || 'Error al preparar el pago';
    } finally {
      this.isProcessing = false;
      this.cdr.detectChanges();
    }
  }
}
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ValidatorService {

  validatePassword(password: string): string | null {
    if (!password || password.trim() === '') {
      return "La contraseña no puede estar vacía";
    }
    if (password.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres";
    }
    if (password.length > 256) {
      return "La contraseña no puede superar los 256 caracteres";
    }
    if (!/.*\d.*/.test(password)) {
      return "La contraseña debe contener al menos un numero";
    }
    if (!/.*[A-Z].*/.test(password)) {
      return "La contraseña debe contener al menos una letra mayúscula";
    }
    if (!/.*[a-z].*/.test(password)) {
      return "La contraseña debe contener al menos una letra minúscula";
    }
    if (!/.*[^a-zA-Z0-9].*/.test(password)) {
      return "La contraseña debe contener al menos un símbolo especial";
    }
    return null;
  }

  validateNombre(nombre: string): string | null {
    if (!nombre || nombre.trim() === '') {
      return "El nombre no puede estar vacío";
    }
    if (nombre.length > 32) {
      return "El nombre no puede superar los 32 caracteres";
    }
    return null;
  }

  validateApellidos(apellidos: string): string | null {
    if (!apellidos || apellidos.trim() === '') {
      return "Los apellidos no pueden estar vacíos";
    }
    if (apellidos.length > 64) {
      return "Los apellidos no pueden superar los 64 caracteres";
    }
    return null;
  }

  validateEmail(email: string): string | null {
    if (!email || email.trim() === '') {
      return "El email no puede estar vacío";
    }
    if (email.length > 256) {
      return "El email no puede superar los 256 caracteres";
    }
    // Opcional: regex para email si el backend lo implementa en otro lado, aunque el backend no lo tiene
    return null;
  }

}
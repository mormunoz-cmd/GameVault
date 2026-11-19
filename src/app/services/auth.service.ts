import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly SESSION_KEY = 'usuarioLogueado';

  iniciarSesion(usuario: string): void {
    const limpio = (usuario ?? '').trim();
    if (limpio) {
      localStorage.setItem(this.SESSION_KEY, limpio);
    }
  }

  obtenerUsuario(): string | null {
    const valor = localStorage.getItem(this.SESSION_KEY);
    return valor && valor.trim().length > 0 ? valor.trim() : null;
  }

  estaAutenticado(): boolean {
    return this.obtenerUsuario() !== null;
  }

  cerrarSesion(): void {
    localStorage.removeItem(this.SESSION_KEY);
  }
}
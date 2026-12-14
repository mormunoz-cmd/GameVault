import { Injectable } from '@angular/core';
import { DbTask } from './db-task';
import { SesionData } from '../models/sesion-data.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly SESSION_KEY = 'usuarioLogueado';

  constructor(private dbTask: DbTask) {}

  async hashCredencial(valor: string | number): Promise<string> {
    const texto = String(valor ?? '');
    const encoder = new TextEncoder();
    const data = encoder.encode(texto);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  iniciarSesion(usuario: string): void {
    const limpio = (usuario ?? '').trim();
    if (limpio) {
      localStorage.setItem(this.SESSION_KEY, limpio);
      void this.dbTask.saveStorage(this.SESSION_KEY, limpio);
    }
  }

  async autenticarConDb(usuario: string, password: number | string): Promise<SesionData | null> {
    const passwordHash = await this.hashCredencial(password);
    const sesion = await this.dbTask.validateUser(usuario, passwordHash);
    if (sesion) {
      this.iniciarSesion(sesion.user_name);
    }
    return sesion;
  }

  async registrarEnDb(usuario: string, password: number | string): Promise<SesionData> {
    const passwordHash = await this.hashCredencial(password);
    const sesion = await this.dbTask.registerSession(usuario, passwordHash);
    this.iniciarSesion(sesion.user_name);
    return sesion;
  }

  obtenerUsuario(): string | null {
    const valor = localStorage.getItem(this.SESSION_KEY);
    return valor && valor.trim().length > 0 ? valor.trim() : null;
  }

  estaAutenticado(): boolean {
    return this.obtenerUsuario() !== null;
  }

  async cerrarSesion(): Promise<void> {
    localStorage.removeItem(this.SESSION_KEY);
    await this.dbTask.logoutSession();
  }
}
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { DbTask } from '../services/db-task';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: false,
})
export class PerfilPage implements OnInit {
  usuario = {
    username: 'morga123',
    rol: 'Analista programador',
    juegosGuardados: 3,
    estado: 'Activo',
  };

  constructor(
    private authService: AuthService,
    private dbTask: DbTask,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.dbTask.initDatabase();
    const sesionActiva = await this.dbTask.getActiveSession();
    const nombreActivo = sesionActiva?.user_name ?? this.authService.obtenerUsuario();
    if (nombreActivo) {
      this.usuario.username = nombreActivo;
    }
  }

  async cerrarSesion() {
    await this.authService.cerrarSesion();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
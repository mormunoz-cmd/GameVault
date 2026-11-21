import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { DbTask } from '../services/db-task';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  segmentoSeleccionado: string = 'datos';
  usuario: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private dbTask: DbTask
  ) {}

  async ngOnInit() {
    const stateUser =
      this.router.getCurrentNavigation()?.extras?.state?.['user'] ??
      window.history.state?.user;

    const usuarioGuardado = this.authService.obtenerUsuario();

    if (stateUser && String(stateUser).trim()) {
      const limpio = String(stateUser).trim();
      this.authService.iniciarSesion(limpio);
      this.usuario = limpio;
    } else if (usuarioGuardado) {
      this.usuario = usuarioGuardado;
    } else {
      const sesionActiva = await this.dbTask.getActiveSession();
      if (sesionActiva?.user_name) {
        this.authService.iniciarSesion(sesionActiva.user_name);
        this.usuario = sesionActiva.user_name;
      }
    }
  }

  segmentChanged(event: any) {
    if (event?.detail?.value) {
      this.segmentoSeleccionado = event.detail.value;
    }
  }

  async cerrarSesion() {
    this.authService.cerrarSesion();
    await this.dbTask.logoutSession();
    await this.router.navigate(['/login'], { replaceUrl: true });
  }
}
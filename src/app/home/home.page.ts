import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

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
    private authService: AuthService
  ) {}

  ngOnInit() {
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
    }
  }

  segmentChanged(event: any) {
    if (event?.detail?.value) {
      this.segmentoSeleccionado = event.detail.value;
    }
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
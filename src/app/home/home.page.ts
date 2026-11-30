import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Geolocation } from '@capacitor/geolocation';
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

  latitud: number | null = null;
  longitud: number | null = null;
  precision: number | null = null;
  mapaUrl: SafeResourceUrl | null = null;
  googleMapsUrl: string = '';
  cargandoUbicacion: boolean = false;
  errorUbicacion: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private dbTask: DbTask,
    private sanitizer: DomSanitizer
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

  async obtenerUbicacion() {
    this.cargandoUbicacion = true;
    this.errorUbicacion = '';

    try {
      try {
        await Geolocation.requestPermissions();
      } catch {
        // En web requestPermissions() puede no aplicar; getCurrentPosition solicita permiso directo.
      }

      const posicion = await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 60000,
      });

      this.latitud = posicion.coords.latitude;
      this.longitud = posicion.coords.longitude;
      this.precision = Math.round(posicion.coords.accuracy);

      const delta = 0.008;
      const bbox = `${this.longitud - delta}%2C${this.latitud - delta}%2C${this.longitud + delta}%2C${this.latitud + delta}`;
      const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${this.latitud}%2C${this.longitud}`;

      this.mapaUrl = this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
      this.googleMapsUrl = `https://www.google.com/maps?q=${this.latitud},${this.longitud}`;
    } catch (err: any) {
      this.errorUbicacion =
        err?.message ||
        'No se pudo obtener la ubicación. Activa la ubicación en Windows/Chrome y permite el acceso.';
    } finally {
      this.cargandoUbicacion = false;
    }
  }

  async cerrarSesion() {
    this.authService.cerrarSesion();
    await this.dbTask.logoutSession();
    await this.router.navigate(['/login'], { replaceUrl: true });
  }
}
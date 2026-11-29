import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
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

  fotoPerfil: string | null = null;
  cargandoFoto = false;
  errorCamara = '';
  readonly CameraSource = CameraSource;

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

  async tomarFoto(origen: CameraSource = CameraSource.Camera) {
    this.cargandoFoto = true;
    this.errorCamara = '';

    try {
      const imagen = await Camera.getPhoto({
        quality: 85,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: origen,
      });

      this.fotoPerfil = imagen.dataUrl ?? null;
    } catch (err: any) {
      const mensaje = err?.message || '';
      if (!mensaje.toLowerCase().includes('cancel')) {
        this.errorCamara =
          mensaje || 'No se pudo acceder a la cámara o galería. Revisa los permisos.';
      }
    } finally {
      this.cargandoFoto = false;
    }
  }

  quitarFoto() {
    this.fotoPerfil = null;
    this.errorCamara = '';
  }

  async cerrarSesion() {
    await this.authService.cerrarSesion();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
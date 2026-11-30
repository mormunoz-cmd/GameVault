import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-mis-datos',
  templateUrl: './mis-datos.component.html',
  styleUrls: ['./mis-datos.component.scss'],
  standalone: false,
})
export class MisDatosComponent implements OnInit {
  usuarioRecibido: string = '';
  avatarUrl: string = localStorage.getItem('gamevault_avatar_perfil') || 'assets/miss-pearl.png';
  nombre: string = '';
  apellido: string = '';
  nivelEducacion: string = '';
  fechaNacimiento: string = '';

  constructor(private alertController: AlertController) {}

  ngOnInit() {
    this.usuarioRecibido = localStorage.getItem('usuarioLogueado') || 'Usuario';
    this.avatarUrl = localStorage.getItem('gamevault_avatar_perfil') || 'assets/miss-pearl.png';
  }

  limpiarCampos() {
    this.nombre = '';
    this.apellido = '';
    this.nivelEducacion = '';
    this.fechaNacimiento = '';
  }

  async mostrarInformacion() {
    const alert = await this.alertController.create({
      header: 'Información del Usuario',
      message: `Nombre: ${this.nombre} ${this.apellido}\nNivel Educación: ${this.nivelEducacion}\nFecha de Nacimiento: ${this.fechaNacimiento}`,
      buttons: ['Aceptar']
    });
    await alert.present();
  }
}
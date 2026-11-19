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
  nombre: string = '';
  apellido: string = '';
  nivelEducacion: string = '';
  fechaNacimiento: string = '';

  constructor(private alertController: AlertController) {}

  ngOnInit() {
    // Recuperamos el nombre del usuario logueado desde el localStorage
    this.usuarioRecibido = localStorage.getItem('usuarioLogueado') || 'Usuario';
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
  }}
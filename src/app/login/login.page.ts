import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { CustomValidators } from '../validators/custom-validators';
import { AuthService } from '../services/auth.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  usuario: string = '';
  password: string = '';

  constructor(
    private router: Router,
    private alertController: AlertController,
    private authService: AuthService
  ) {}

  ngOnInit() {}

  async validarLogin() {
    const usuarioLimpio = CustomValidators.normalizar(this.usuario);
    const passwordLimpia = CustomValidators.normalizar(this.password);

    if (CustomValidators.estaVacioOSoloEspacios(this.usuario)) {
      await this.presentAlert(
        'Campo Obligatorio',
        'Debes ingresar un nombre de usuario sin dejarlo en blanco.'
      );
      return;
    }

    if (!CustomValidators.esUsuarioValido(usuarioLimpio, 3, 8)) {
      await this.presentAlert(
        'Error de Usuario',
        'El usuario debe ser alfanumérico (sin espacios ni símbolos) y tener entre 3 y 8 caracteres.'
      );
      return;
    }

    if (CustomValidators.estaVacioOSoloEspacios(this.password)) {
      await this.presentAlert(
        'Campo Obligatorio',
        'Debes ingresar tu contraseña numérica de 4 dígitos.'
      );
      return;
    }

    if (!CustomValidators.esPasswordValida(passwordLimpia, 4)) {
      await this.presentAlert(
        'Error de Contraseña',
        'La contraseña debe contener exactamente 4 dígitos numéricos.'
      );
      return;
    }

    this.usuario = usuarioLimpio;
    this.password = passwordLimpia;
    localStorage.setItem('usuarioLogueado', usuarioLimpio);
    this.authService.iniciarSesion(usuarioLimpio)
    
    const navigationExtras: NavigationExtras = {
      state: { user: usuarioLimpio },
    };

    this.router.navigate(['/home'], navigationExtras);
  }

  async presentAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['Aceptar'],
    });
    await alert.present();
  }
}
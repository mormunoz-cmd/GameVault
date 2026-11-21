import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { CustomValidators } from '../validators/custom-validators';
import { AuthService } from '../services/auth.service';
import { DbTask } from '../services/db-task';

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
    private authService: AuthService,
    private dbTask: DbTask
  ) {}

  async ngOnInit() {
    await this.dbTask.initDatabase();
  }

  private async validarCampos(): Promise<{ usuarioLimpio: string; passwordLimpia: string } | null> {
    const usuarioLimpio = CustomValidators.normalizar(this.usuario);
    const passwordLimpia = CustomValidators.normalizar(this.password);

    if (CustomValidators.estaVacioOSoloEspacios(this.usuario)) {
      await this.presentAlert(
        'Campo Obligatorio',
        'Debes ingresar un nombre de usuario sin dejarlo en blanco.'
      );
      return null;
    }

    if (!CustomValidators.esUsuarioValido(usuarioLimpio, 3, 8)) {
      await this.presentAlert(
        'Error de Usuario',
        'El usuario debe ser alfanumérico (sin espacios ni símbolos) y tener entre 3 y 8 caracteres.'
      );
      return null;
    }

    if (CustomValidators.estaVacioOSoloEspacios(this.password)) {
      await this.presentAlert(
        'Campo Obligatorio',
        'Debes ingresar tu contraseña numérica de 4 dígitos.'
      );
      return null;
    }

    if (!CustomValidators.esPasswordValida(passwordLimpia, 4)) {
      await this.presentAlert(
        'Error de Contraseña',
        'La contraseña debe contener exactamente 4 dígitos numéricos.'
      );
      return null;
    }

    return { usuarioLimpio, passwordLimpia };
  }

  async validarLogin() {
    const datos = await this.validarCampos();
    if (!datos) {
      return;
    }

    const { usuarioLimpio, passwordLimpia } = datos;
    await this.dbTask.initDatabase();

    const usuarioRegistrado = await this.dbTask.validateUser(
      usuarioLimpio,
      Number(passwordLimpia)
    );

    if (!usuarioRegistrado) {
      await this.presentAlert(
        'Debes estar registrado',
        'Este usuario o contraseña no está registrado. Primero regístrate con el botón "Registrarse" para poder ingresar.'
      );
      return;
    }

    this.authService.iniciarSesion(usuarioRegistrado.user_name);
    this.usuario = usuarioLimpio;
    this.password = passwordLimpia;

    const navigationExtras: NavigationExtras = {
      state: { user: usuarioLimpio },
      replaceUrl: true,
    };

    await this.router.navigate(['/home'], navigationExtras);
  }

  async registrarUsuario() {
    const datos = await this.validarCampos();
    if (!datos) {
      return;
    }

    const { usuarioLimpio, passwordLimpia } = datos;
    await this.dbTask.initDatabase();

    await this.authService.registrarEnDb(usuarioLimpio, Number(passwordLimpia));
    this.usuario = usuarioLimpio;
    this.password = passwordLimpia;

    const navigationExtras: NavigationExtras = {
      state: { user: usuarioLimpio },
      replaceUrl: true,
    };

    await this.router.navigate(['/home'], navigationExtras);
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
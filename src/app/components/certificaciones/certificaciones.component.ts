import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-certificaciones',
  templateUrl: './certificaciones.component.html',
  styleUrls: ['./certificaciones.component.scss'],
  standalone: false,
})
export class CertificacionesComponent implements OnInit {
  nombreCertificado: string = '';
  fechaObtencion: string = '';
  tieneVencimiento: boolean = false;
  fechaVencimiento: string = '';

  constructor(private alertController: AlertController) {}

  ngOnInit() {}

  async guardarCertificado() {
    const alert = await this.alertController.create({
      header: 'Éxito',
      message: `Certificado "${this.nombreCertificado}" registrado con éxito.`,
      buttons: ['Aceptar']
    });
    await alert.present();
  }
}

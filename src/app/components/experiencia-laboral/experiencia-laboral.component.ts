import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-experiencia-laboral',
  templateUrl: './experiencia-laboral.component.html',
  styleUrls: ['./experiencia-laboral.component.scss'],
  standalone: false,
})
export class ExperienciaLaboralComponent implements OnInit {
  empresa: string = '';
  anioInicio: number | null = null;
  trabajaActualment: boolean = false;
  anioTermino: number | null = null;
  cargo: string = '';

  constructor(private alertController: AlertController) {}

  ngOnInit() {}

  async guardarExperiencia() {
    const alert = await this.alertController.create({
      header: 'Éxito',
      message: `Experiencia en ${this.empresa} guardada correctamente.`,
      buttons: ['Aceptar']
    });
    await alert.present();
  }
}
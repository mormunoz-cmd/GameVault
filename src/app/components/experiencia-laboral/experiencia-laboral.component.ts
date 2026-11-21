import { Component } from '@angular/core';

@Component({
  selector: 'app-experiencia-laboral',
  templateUrl: './experiencia-laboral.component.html',
  styleUrls: ['./experiencia-laboral.component.scss'],
  standalone: false,
})
export class ExperienciaLaboralComponent {
  empresa: string = '';
  cargo: string = '';
  trabajaActualmente: boolean = false;
  fechaTermino: string = '';

  constructor() {}
}
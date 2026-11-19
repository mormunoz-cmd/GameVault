import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-cabecera',
  templateUrl: './cabecera.component.html',
  styleUrls: ['./cabecera.component.scss'],
  standalone: false,
})
export class CabeceraComponent {
  @Input() titulo: string = 'GameVault';
  @Input() mostrarVolver: boolean = false;
  @Input() mostrarPerfil: boolean = false;
  @Output() volver = new EventEmitter<void>();

  onVolver() {
    this.volver.emit();
  }
}
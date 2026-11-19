import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-valoracion',
  templateUrl: './valoracion.component.html',
  styleUrls: ['./valoracion.component.scss'],
  standalone: false,
})
export class ValoracionComponent {
  @Input() puntuacion: number = 5;
  @Input() interactiva: boolean = false;
  @Output() puntuacionChange = new EventEmitter<number>();

  estrellas: number[] = [1, 2, 3, 4, 5];

  seleccionar(valor: number, event?: Event) {
    if (!this.interactiva) return;
    if (event) {
      event.stopPropagation();
    }
    this.puntuacion = valor;
    this.puntuacionChange.emit(valor);
  }
}
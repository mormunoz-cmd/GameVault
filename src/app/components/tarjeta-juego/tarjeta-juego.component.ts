import { Component, ElementRef, EventEmitter, Input, Output } from '@angular/core';
import { AnimationService } from '../../services/animation.service';

@Component({
  selector: 'app-tarjeta-juego',
  templateUrl: './tarjeta-juego.component.html',
  styleUrls: ['./tarjeta-juego.component.scss'],
  standalone: false,
})
export class TarjetaJuegoComponent {
  @Input() juego: any;
  @Output() verDetalle = new EventEmitter<any>();

  imagenFallback: string = 'assets/icon/favicon.png';

  constructor(
    private el: ElementRef,
    private animationService: AnimationService
  ) {}

  async onSeleccionar() {
    await this.animationService.animarPulsacion(this.el.nativeElement);
    this.verDetalle.emit(this.juego);
  }

  onErrorImagen(event: any) {
    if (event?.target && event.target.src !== this.imagenFallback) {
      event.target.src = this.imagenFallback;
    }
  }
}
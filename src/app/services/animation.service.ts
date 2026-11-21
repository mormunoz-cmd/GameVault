import { Injectable } from '@angular/core';
import { AnimationController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})
export class AnimationService {
  private animandoEntrada = false;

  constructor(private animationCtrl: AnimationController) {}

  async animarEntradaEscalonada(elementos: HTMLElement[]): Promise<void> {
    if (!elementos || elementos.length === 0 || this.animandoEntrada) return;

    this.animandoEntrada = true;
    try {
      const animaciones = elementos.map((el, index) =>
        this.animationCtrl
          .create()
          .addElement(el)
          .duration(360)
          .delay(index * 80)
          .easing('cubic-bezier(0.22, 1, 0.36, 1)')
          .fromTo('opacity', '0.2', '1')
          .fromTo('transform', 'translateY(14px)', 'translateY(0px)')
      );

      await Promise.all(animaciones.map((anim) => anim.play()));
    } finally {
      this.animandoEntrada = false;
    }
  }

  async animarPulsacion(elemento: HTMLElement): Promise<void> {
    if (!elemento) return;

    const animacion = this.animationCtrl
      .create()
      .addElement(elemento)
      .duration(180)
      .easing('ease-out')
      .keyframes([
        { offset: 0, transform: 'scale(1)' },
        { offset: 0.5, transform: 'scale(0.96)' },
        { offset: 1, transform: 'scale(1)' },
      ]);

    await animacion.play();
  }
}
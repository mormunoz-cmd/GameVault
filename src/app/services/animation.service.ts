import { Injectable } from '@angular/core';
import { AnimationController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})
export class AnimationService {
  constructor(private animationCtrl: AnimationController) {}

  async animarEntradaEscalonada(elementos: HTMLElement[]): Promise<void> {
    if (!elementos || elementos.length === 0) return;

    const animaciones = elementos.map((el, index) =>
      this.animationCtrl
        .create()
        .addElement(el)
        .duration(380)
        .delay(index * 90)
        .easing('cubic-bezier(0.22, 1, 0.36, 1)')
        .fromTo('opacity', '0', '1')
        .fromTo('transform', 'translateY(18px)', 'translateY(0px)')
    );

    await Promise.all(animaciones.map((anim) => anim.play()));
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
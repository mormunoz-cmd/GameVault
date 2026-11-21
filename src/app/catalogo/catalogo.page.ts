import { Component, ElementRef, OnInit, QueryList, ViewChildren } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { AnimationService } from '../services/animation.service';

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  standalone: false,
})
export class CatalogoPage implements OnInit {
  @ViewChildren('tarjetaItem', { read: ElementRef })
  tarjetas!: QueryList<ElementRef>;

  juegos = [
    {
      id: 1,
      titulo: 'Honkai: Star Rail',
      plataforma: 'PC / Móvil',
      descripcion: 'RPG táctico de exploración espacial y combate por turnos.',
      valoracion: 4.5,
      imagen:
        'https://prod.assets.earlygamecdn.com/images/Honkai-Star-Rail-Main-Banner.jpeg?transform=article3x_webp',
    },
    {
      id: 2,
      titulo: 'Uma Musume: Pretty Derby',
      plataforma: 'PC / Móvil',
      descripcion:
        'Simulación de entrenamiento de chicas caballo con mecánicas de estrategia.',
      valoracion: 5.0,
      imagen:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVlk4sSaN--R_aAWzNfbXpExWIxW7HNtMHTW_3U9BCt8lf7TfJH0EHMzzL&s=10',
    },
    {
      id: 3,
      titulo: 'Yu-Gi-Oh! Duel Links',
      plataforma: 'Switch / PC / Móvil',
      descripcion:
        'Juego de cartas coleccionables con variados métodos de invocación y estrategias.',
      valoracion: 4.0,
      imagen:
        'https://static.wikia.nocookie.net/yugiohenespanol/images/4/42/Yu-Gi-Oh%21_Duel_Links.jpg/revision/latest?cb=20200517123024&path-prefix=es',
    },
  ];

  constructor(
    private router: Router,
    private animationService: AnimationService
  ) {}

  ngOnInit() {}

  ionViewDidEnter() {
    const elementos = this.tarjetas.map((ref) => ref.nativeElement);
    this.animationService.animarEntradaEscalonada(elementos);
  }

  verDetalle(juego: any) {
    const navigationExtras: NavigationExtras = {
      state: { juegoSeleccionado: juego },
    };
    this.router.navigate(['/detalle'], navigationExtras);
  }
}
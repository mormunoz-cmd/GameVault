import { Component, ElementRef, OnInit, QueryList, ViewChildren } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { finalize } from 'rxjs';
import { AnimationService } from '../services/animation.service';
import { ApiRestService, PostItem } from '../services/api-rest';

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

  posts: PostItem[] = [];
  nuevoTitulo = '';
  nuevoCuerpo = '';
  errorApi = '';
  cargandoApi = false;
  usandoRespaldoLocal = false;

  constructor(
    private router: Router,
    private animationService: AnimationService,
    private apiRest: ApiRestService
  ) {}

  ngOnInit() {
    this.cargarPosts();
  }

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

  cargarPosts(): void {
    this.cargandoApi = true;
    this.errorApi = '';
    this.usandoRespaldoLocal = false;

    this.apiRest
      .getPosts()
      .pipe(finalize(() => (this.cargandoApi = false)))
      .subscribe({
        next: (data) => {
          this.posts = data;
          this.apiRest.guardarPostsEnCache(data);
        },
        error: (err) => {
          const respaldo = this.apiRest.obtenerPostsDesdeCache();

          if (respaldo.length > 0) {
            this.posts = respaldo;
            this.usandoRespaldoLocal = true;
            this.errorApi = `API no disponible (${err.message}). Mostrando datos guardados en persistencia local.`;
          } else {
            this.errorApi = err.message || 'No se pudieron cargar los datos de la API.';
          }
        },
      });
  }

  agregarPost(): void {
    const titulo = this.nuevoTitulo.trim();
    const body = this.nuevoCuerpo.trim();

    if (!titulo || !body) {
      this.errorApi = 'Completa el título y el contenido antes de guardar.';
      return;
    }

    this.errorApi = '';
    this.cargandoApi = true;

    this.apiRest
      .createPost({ title: titulo, body })
      .pipe(finalize(() => (this.cargandoApi = false)))
      .subscribe({
        next: (creado) => {
          this.posts = [...this.posts, creado];
          this.apiRest.guardarPostsEnCache(this.posts);
          this.nuevoTitulo = '';
          this.nuevoCuerpo = '';
        },
        error: (err) => {
          this.errorApi = err.message || 'No se pudo crear el registro en la API.';
        },
      });
  }

  eliminarPost(id?: string | number): void {
    if (id === undefined || id === null) {
      return;
    }

    this.errorApi = '';
    this.cargandoApi = true;

    this.apiRest
      .deletePost(id)
      .pipe(finalize(() => (this.cargandoApi = false)))
      .subscribe({
        next: () => {
          this.posts = this.posts.filter((p) => p.id !== id);
          this.apiRest.guardarPostsEnCache(this.posts);
        },
        error: (err) => {
          this.errorApi = err.message || 'No se pudo eliminar el registro.';
        },
      });
  }
}
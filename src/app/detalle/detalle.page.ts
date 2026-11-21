import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

export interface Juego {
  id: number;
  titulo: string;
  plataforma: string;
  descripcion: string;
  valoracion: number;
  imagen: string;
}

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrls: ['./detalle.page.scss'],
  standalone: false,
})
export class DetallePage implements OnInit {
  juego: Juego | null = null;

  constructor(private router: Router) {}

  ngOnInit() {
    const state =
      this.router.getCurrentNavigation()?.extras?.state ?? history.state;
    this.juego = state?.['juegoSeleccionado'] ?? null;
  }

  volverAlCatalogo() {
    this.router.navigate(['/catalogo']);
  }
}
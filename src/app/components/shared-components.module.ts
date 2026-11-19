import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { CabeceraComponent } from './cabecera/cabecera.component';
import { TarjetaJuegoComponent } from './tarjeta-juego/tarjeta-juego.component';
import { ValoracionComponent } from './valoracion/valoracion.component';

@NgModule({
  declarations: [
    CabeceraComponent,
    TarjetaJuegoComponent,
    ValoracionComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
  ],
  exports: [
    CabeceraComponent,
    TarjetaJuegoComponent,
    ValoracionComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedComponentsModule {}
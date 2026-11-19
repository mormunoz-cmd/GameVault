export class CustomValidators {
  static estaVacioOSoloEspacios(valor: string | null | undefined): boolean {
    return !valor || valor.toString().trim().length === 0;
  }

  static esUsuarioValido(
    valor: string | null | undefined,
    min: number = 3,
    max: number = 8
  ): boolean {
    const limpio = (valor ?? '').toString().trim();
    if (!limpio) return false;
    const regex = new RegExp(`^[a-zA-Z0-9]{${min},${max}}$`);
    return regex.test(limpio);
  }

  static esPasswordValida(
    valor: string | null | undefined,
    longitud: number = 4
  ): boolean {
    const limpia = (valor ?? '').toString().trim();
    if (!limpia) return false;
    const regex = new RegExp(`^\\d{${longitud}}$`);
    return regex.test(limpia);
  }

  static normalizar(valor: string | null | undefined): string {
    return (valor ?? '').toString().trim();
  }
}
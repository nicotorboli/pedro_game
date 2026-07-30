import type { Palo } from './palo';

export const SOTA = 10;
export const CABALLO = 11;
export const REY = 12;

/** Los diez números de cada palo: as a 7, sota, caballo y rey. No hay 8 ni 9. */
export const NUMEROS = [1, 2, 3, 4, 5, 6, 7, SOTA, CABALLO, REY] as const;

export type Numero = (typeof NUMEROS)[number];

/** Una carta de la baraja. Es un valor: se crea y no cambia nunca más. */
export class Carta {
  constructor(
    readonly numero: Numero,
    readonly palo: Palo,
  ) {}

  /**
   * Los puntos que suma esta carta al final de la ronda.
   *
   * Todas valen su número; la sota de oro es la única excepción y vale 0.
   * Por eso el valor se pregunta acá y no se calcula donde se necesite: si la
   * excepción se replica en dos lugares, tarde o temprano uno se olvida.
   */
  get valor(): number {
    if (this.esSotaDeOro) return 0;

    return this.numero;
  }

  get esSotaDeOro(): boolean {
    return this.numero === SOTA && this.palo === 'oro';
  }

  esIgualA(otraCarta: Carta): boolean {
    return this.numero === otraCarta.numero && this.palo === otraCarta.palo;
  }

  toString(): string {
    return `${this.numero} de ${this.palo}`;
  }
}

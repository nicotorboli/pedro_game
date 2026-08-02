import type { Azar } from './azar';
import { Carta, NUMEROS } from './carta';
import { PALOS } from './palo';

/**
 * Las 48 cartas de la baraja española.
 *
 * Es inmutable: mezclar no reordena esta baraja, devuelve otra. Así una
 * baraja nunca cambia debajo de quien la esté leyendo, que es la clase de bug
 * más difícil de encontrar cuando haya varios jugadores mirando el mismo
 * estado.
 */
export class Baraja {
  private constructor(readonly cartas: readonly Carta[]) {}

  /** Las 48 cartas en orden, sin mezclar: los doce números de cada palo. */
  static completa(): Baraja {
    const cartas = PALOS.flatMap((palo) => NUMEROS.map((numero) => new Carta(numero, palo)));

    return new Baraja(cartas);
  }

  /** Una baraja con estas cartas, en este orden. Para armar mazos parciales. */
  static desde(cartas: readonly Carta[]): Baraja {
    return new Baraja(cartas);
  }

  get cantidad(): number {
    return this.cartas.length;
  }

  /** La suma de todas las cartas. En la baraja completa da 302, y eso se testea. */
  get valorTotal(): number {
    return this.cartas.reduce((suma, carta) => suma + carta.valor, 0);
  }

  /** Devuelve una baraja nueva con las mismas cartas en otro orden (Fisher-Yates). */
  mezclada(azar: Azar): Baraja {
    const cartasMezcladas = [...this.cartas];

    for (let posicion = cartasMezcladas.length - 1; posicion > 0; posicion--) {
      intercambiar(cartasMezcladas, posicion, Math.floor(azar() * (posicion + 1)));
    }

    return new Baraja(cartasMezcladas);
  }

  /**
   * Saca `cantidad` cartas de arriba.
   *
   * Devuelve las que salieron y la baraja que quedó, en vez de mutar: la de
   * antes le sigue sirviendo a quien la tuviera. El que reparte se queda con
   * el `resto` y sigue tomando de ahí.
   */
  tomar(cantidad: number): TomaDeCartas {
    if (cantidad < 0) {
      throw new RangeError(`No se pueden tomar ${cantidad} cartas`);
    }
    if (cantidad > this.cantidad) {
      throw new RangeError(`Se piden ${cantidad} cartas y la baraja tiene ${this.cantidad}`);
    }

    return {
      tomadas: this.cartas.slice(0, cantidad),
      resto: new Baraja(this.cartas.slice(cantidad)),
    };
  }
}

function intercambiar(cartas: Carta[], unaPosicion: number, otraPosicion: number): void {
  const unaCarta = cartas[unaPosicion];
  const otraCarta = cartas[otraPosicion];
  if (unaCarta === undefined || otraCarta === undefined) {
    throw new RangeError(`No se puede intercambiar ${unaPosicion} con ${otraPosicion}: fuera de la baraja`);
  }

  cartas[unaPosicion] = otraCarta;
  cartas[otraPosicion] = unaCarta;
}

/** Lo que deja un `tomar()`: las cartas que salieron y la baraja que quedó. */
export type TomaDeCartas = {
  readonly tomadas: readonly Carta[];
  readonly resto: Baraja;
};

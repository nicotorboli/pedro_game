import type { Azar } from './azar';
import { Carta, NUMEROS } from './carta';
import { PALOS } from './palo';

/**
 * Las 40 cartas de la baraja española.
 *
 * Es inmutable: mezclar no reordena esta baraja, devuelve otra. Así una
 * baraja nunca cambia debajo de quien la esté leyendo, que es la clase de bug
 * más difícil de encontrar cuando haya varios jugadores mirando el mismo
 * estado.
 */
export class Baraja {
  private constructor(readonly cartas: readonly Carta[]) {}

  /** Las 40 cartas en orden, sin mezclar: los diez números de cada palo. */
  static completa(): Baraja {
    const cartas = PALOS.flatMap((palo) => NUMEROS.map((numero) => new Carta(numero, palo)));

    return new Baraja(cartas);
  }

  get cantidad(): number {
    return this.cartas.length;
  }

  /** La suma de todas las cartas. En la baraja completa da 234, y eso se testea. */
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

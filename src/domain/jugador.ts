import type { Carta } from './carta';

/**
 * Un jugador de la ronda: su identidad, sus cartas, y cuáles de ellas conoce.
 *
 * El conocimiento es un dato aparte de la mano y no se deduce de ella: dos
 * jugadores pueden tener las mismas cartas y saber cosas distintas sobre
 * ellas. Se guarda por *posición* y no por carta, porque de eso se trata el
 * juego — sabés que en el lugar 2 tenés un 3 de copa, y si esa posición se
 * intercambia dejás de saberlo aunque la carta siga en la mesa.
 */
export class Jugador {
  constructor(
    readonly id: JugadorId,
    readonly mano: readonly Carta[],
    readonly posicionesConocidas: ReadonlySet<number>,
  ) {}

  get cantidadDeCartas(): number {
    return this.mano.length;
  }

  conoce(posicion: number): boolean {
    return this.posicionesConocidas.has(posicion);
  }
}

/**
 * Identifica al jugador dentro de la partida.
 *
 * Es el mismo id que va a viajar dentro de cada Acción, así que el dominio
 * puede atribuir una jugada sin preguntar de qué teclado, red o bot salió.
 */
export type JugadorId = number;

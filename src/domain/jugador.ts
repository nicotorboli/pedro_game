import type { Carta } from './carta';

/**
 * Un jugador de la ronda: su identidad y las cartas que tiene en la mesa.
 *
 * Todavía no guarda qué cartas *conoce*. Eso entra en el paso 4 y es un dato
 * aparte de la mano: dos jugadores pueden tener las mismas cartas y saber
 * cosas distintas sobre ellas.
 */
export class Jugador {
  constructor(
    readonly id: JugadorId,
    readonly mano: readonly Carta[],
  ) {}

  get cantidadDeCartas(): number {
    return this.mano.length;
  }
}

/**
 * Identifica al jugador dentro de la partida.
 *
 * Es el mismo id que va a viajar dentro de cada Acción, así que el dominio
 * puede atribuir una jugada sin preguntar de qué teclado, red o bot salió.
 */
export type JugadorId = number;

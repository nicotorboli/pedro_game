import type { Carta } from './carta';
import type { GameState } from './game_state';
import type { Jugador, JugadorId } from './jugador';

/**
 * La mesa como la ve **un** jugador: con las cartas que no le corresponde
 * saber ya borradas.
 *
 * No es una forma más cómoda del `GameState`, es una forma más *pobre*, y ese
 * es el punto. Quien recibe una vista no puede filtrar las cartas ajenas ni
 * queriendo, porque no las tiene: no alcanza con que el renderer decida
 * dibujar un dorso, la carta no viaja.
 *
 * De acá salen tres cosas que llegan después:
 * - el renderer dibuja esto y no el estado (paso 4),
 * - el bot recibe esto y por eso no puede hacer trampa (paso 17),
 * - el servidor le manda esto a cada cliente, no el estado (paso 18).
 */
export class VistaDeLaMesa {
  private constructor(
    readonly jugadorQueMira: JugadorId,
    readonly manos: readonly ManoVisible[],
    readonly cartasEnElMazo: number,
    readonly cartaDeArribaDelPozo: Carta | undefined,
  ) {}

  static para(gameState: GameState, jugadorQueMira: JugadorId): VistaDeLaMesa {
    const manos = gameState.jugadores.map((jugador) => censurarLaMano(jugador, jugadorQueMira));

    return new VistaDeLaMesa(
      jugadorQueMira,
      manos,
      gameState.mazo.cantidad,
      gameState.cartaDeArribaDelPozo,
    );
  }
}

/**
 * Reemplaza por `undefined` toda carta que este jugador no pueda saber.
 *
 * Las de los demás se tapan siempre, sin preguntar qué conocen ellos: que el
 * rival sepa una carta suya no te la muestra a vos.
 */
function censurarLaMano(jugador: Jugador, jugadorQueMira: JugadorId): ManoVisible {
  const esSuPropiaMano = jugador.id === jugadorQueMira;

  const cartas = jugador.mano.map((carta, posicion) =>
    esSuPropiaMano && jugador.conoce(posicion) ? carta : undefined,
  );

  return { jugadorId: jugador.id, cartas };
}

/** Una mano tal como se ve desde afuera: cada posición, con carta o tapada. */
export type ManoVisible = {
  readonly jugadorId: JugadorId;
  readonly cartas: readonly CartaVisible[];
};

/** La carta si el que mira la conoce; `undefined` si está tapada. */
export type CartaVisible = Carta | undefined;

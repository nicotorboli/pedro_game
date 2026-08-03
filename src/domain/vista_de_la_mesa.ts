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
    readonly turnoDe: JugadorId,
    readonly manos: readonly ManoVisible[],
    readonly cartasEnElMazo: number,
    readonly cartaDeArribaDelPozo: Carta | undefined,
    readonly hayCartaRobada: boolean,
    readonly cartaRobada: CartaVisible,
  ) {}

  static para(gameState: GameState, jugadorQueMira: JugadorId): VistaDeLaMesa {
    const manos = gameState.jugadores.map((jugador) => censurarLaMano(jugador, jugadorQueMira));

    return new VistaDeLaMesa(
      jugadorQueMira,
      gameState.turnoDe,
      manos,
      gameState.mazo.cantidad,
      gameState.cartaDeArribaDelPozo,
      gameState.cartaRobada !== undefined,
      censurarLaCartaRobada(gameState, jugadorQueMira),
    );
  }

  get esElTurnoDelQueMira(): boolean {
    return this.turnoDe === this.jugadorQueMira;
  }
}

/**
 * La carta robada la ve solo quien la robó.
 *
 * Es la mitad que le falta al paso: robar del pozo te muestra la carta antes
 * —está en `cartaDeArribaDelPozo`, a la vista de todos—, y robar del mazo no,
 * porque del mazo la vista solo publica **cuántas** cartas quedan. Que después
 * de robarla la veas es correcto; que la vea el rival, no.
 *
 * Por eso `hayCartaRobada` va aparte: que alguien tenga una carta en la mano
 * es público (se ve que robó), *cuál* es no lo es. Mismo criterio que el mazo,
 * donde se publica la cantidad y no las cartas. Sin esa distinción, el
 * renderer no puede diferenciar "no robó nada" de "robó algo que no puedo ver".
 */
function censurarLaCartaRobada(gameState: GameState, jugadorQueMira: JugadorId): CartaVisible {
  if (gameState.turnoDe !== jugadorQueMira) return undefined;

  return gameState.cartaRobada;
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

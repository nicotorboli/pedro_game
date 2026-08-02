import type { Baraja } from './baraja';
import type { Carta } from './carta';
import { Jugador } from './jugador';

/** Se da vuelta una sola carta para iniciar el pozo de descarte. */
const CARTAS_QUE_ARRANCAN_EL_POZO = 1;

/**
 * El estado completo de una ronda: quiénes juegan, qué tiene cada uno y las
 * dos pilas de la mesa.
 *
 * Guarda una colección de jugadores desde el día 1, aunque hoy sean dos. Pasar
 * de `jugador` a `jugadores` cuando ya hay reglas escritas encima toca todo;
 * hacerlo de entrada no cuesta nada.
 *
 * Es inmutable, como `Baraja`: cada jugada va a devolver un estado nuevo. Así
 * el estado nunca cambia debajo de quien lo esté dibujando.
 */
export class GameState {
  private constructor(
    readonly jugadores: readonly Jugador[],
    readonly mazo: Baraja,
    readonly pozo: readonly Carta[],
  ) {}

  /**
   * El reparto inicial: tantas cartas a cada jugador, el resto al mazo central,
   * y la primera de arriba dada vuelta para arrancar el pozo.
   *
   * Cada jugador arranca conociendo las primeras `cartasQueSeMira` de su mano.
   * Cuáles mira es una elección del jugador que todavía no existe; hasta que
   * exista, que sean siempre las mismas posiciones no cambia nada del juego.
   */
  static repartir(baraja: Baraja, reparto: Reparto): GameState {
    const { cantidadDeJugadores, cartasPorJugador, cartasQueSeMiran } = reparto;

    if (cantidadDeJugadores < 1) {
      throw new RangeError(`No se puede repartir para ${cantidadDeJugadores} jugadores`);
    }
    if (cartasQueSeMiran > cartasPorJugador) {
      throw new RangeError(
        `No se pueden mirar ${cartasQueSeMiran} cartas de una mano de ${cartasPorJugador}`,
      );
    }

    const cartasNecesarias = cantidadDeJugadores * cartasPorJugador + CARTAS_QUE_ARRANCAN_EL_POZO;
    if (baraja.cantidad < cartasNecesarias) {
      throw new RangeError(
        `El reparto necesita ${cartasNecesarias} cartas y la baraja tiene ${baraja.cantidad}`,
      );
    }

    const manos = repartirLasManos(baraja, reparto);
    const { tomadas: pozo, resto: mazo } = manos.resto.tomar(CARTAS_QUE_ARRANCAN_EL_POZO);

    return new GameState(manos.jugadores, mazo, pozo);
  }

  /** La única carta del pozo que se ve, y la única con la que se puede jugar. */
  get cartaDeArribaDelPozo(): Carta | undefined {
    return this.pozo[this.pozo.length - 1];
  }
}

/**
 * Reparte de a un jugador por vez, pasando el resto de la baraja al siguiente.
 *
 * Ese encadenado es lo que garantiza que no haya cartas repetidas: nadie
 * vuelve a leer la baraja original, cada uno toma de lo que dejó el anterior.
 */
function repartirLasManos(baraja: Baraja, reparto: Reparto): ManosRepartidas {
  const posicionesConocidas = primerasPosiciones(reparto.cartasQueSeMiran);
  const jugadores: Jugador[] = [];
  let resto = baraja;

  for (let id = 0; id < reparto.cantidadDeJugadores; id++) {
    const toma = resto.tomar(reparto.cartasPorJugador);

    jugadores.push(new Jugador(id, toma.tomadas, posicionesConocidas));
    resto = toma.resto;
  }

  return { jugadores, resto };
}

function primerasPosiciones(cuantas: number): ReadonlySet<number> {
  return new Set(Array.from({ length: cuantas }, (_, posicion) => posicion));
}

/** Las medidas del reparto. Vienen de `config/`, el dominio no las decide. */
export type Reparto = {
  readonly cantidadDeJugadores: number;
  readonly cartasPorJugador: number;
  readonly cartasQueSeMiran: number;
};

type ManosRepartidas = {
  readonly jugadores: readonly Jugador[];
  readonly resto: Baraja;
};

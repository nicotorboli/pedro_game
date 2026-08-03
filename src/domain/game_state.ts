import { type Accion, DESCARTAR, ROBAR_DEL_MAZO, ROBAR_DEL_POZO } from '../actions/accion';
import type { JugadorId } from '../actions/jugador_id';
import type { Baraja } from './baraja';
import type { Carta } from './carta';
import { JugadaInvalida } from './jugada_invalida';
import { Jugador } from './jugador';

/** Se da vuelta una sola carta para iniciar el pozo de descarte. */
const CARTAS_QUE_ARRANCAN_EL_POZO = 1;

/** Arranca el primero de la lista. Quién arranca cada ronda es cosa del paso 11. */
const PRIMER_TURNO: JugadorId = 0;

/**
 * El estado completo de una ronda: quiénes juegan, qué tiene cada uno, las dos
 * pilas de la mesa, de quién es el turno y qué carta tiene en la mano el que
 * está jugando.
 *
 * Guarda una colección de jugadores desde el día 1, aunque hoy sean dos. Pasar
 * de `jugador` a `jugadores` cuando ya hay reglas escritas encima toca todo;
 * hacerlo de entrada no cuesta nada.
 *
 * Es inmutable, como `Baraja`: cada jugada devuelve un estado nuevo. Así el
 * estado nunca cambia debajo de quien lo esté dibujando.
 */
export class GameState {
  private constructor(
    readonly jugadores: readonly Jugador[],
    readonly mazo: Baraja,
    readonly pozo: readonly Carta[],
    readonly turnoDe: JugadorId,
    readonly cartaRobada: Carta | undefined,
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

    return new GameState(manos.jugadores, mazo, pozo, PRIMER_TURNO, undefined);
  }

  /** La única carta del pozo que se ve, y la única con la que se puede jugar. */
  get cartaDeArribaDelPozo(): Carta | undefined {
    return this.pozo[this.pozo.length - 1];
  }

  /**
   * Aplica una Acción y devuelve el estado que queda.
   *
   * Es el único camino por el que el estado avanza. No pregunta de dónde vino
   * la Acción —teclado, red o bot dan lo mismo—, solo si las reglas la
   * permiten ahora. Si no, lanza `JugadaInvalida` y no cambia nada.
   */
  aplicar(accion: Accion): GameState {
    if (accion.jugadorId !== this.turnoDe) {
      throw new JugadaInvalida(
        `Es el turno de ${this.turnoDe} y jugó ${accion.jugadorId}`,
      );
    }

    switch (accion.tipo) {
      case ROBAR_DEL_MAZO:
        return this.robarDelMazo();
      case ROBAR_DEL_POZO:
        return this.robarDelPozo();
      case DESCARTAR:
        return this.descartar();
      default:
        return noHayComoJugar(accion.tipo);
    }
  }

  /** A ciegas: la carta se ve recién cuando ya está en la mano. */
  private robarDelMazo(): GameState {
    this.exigirNoHaberRobado();

    const cartaRobada = this.mazo.cartas[0];
    if (cartaRobada === undefined) {
      throw new JugadaInvalida('El mazo central está vacío');
    }

    return new GameState(
      this.jugadores,
      this.mazo.tomar(1).resto,
      this.pozo,
      this.turnoDe,
      cartaRobada,
    );
  }

  /** La de arriba del pozo, que estaba a la vista antes de tomarla. */
  private robarDelPozo(): GameState {
    this.exigirNoHaberRobado();

    const cartaRobada = this.cartaDeArribaDelPozo;
    if (cartaRobada === undefined) {
      throw new JugadaInvalida('El pozo está vacío');
    }

    return new GameState(
      this.jugadores,
      this.mazo,
      this.pozo.slice(0, -1),
      this.turnoDe,
      cartaRobada,
    );
  }

  /** La carta robada va al pozo boca arriba y el turno pasa. */
  private descartar(): GameState {
    if (this.cartaRobada === undefined) {
      throw new JugadaInvalida('No hay ninguna carta robada para descartar');
    }

    return new GameState(
      this.jugadores,
      this.mazo,
      [...this.pozo, this.cartaRobada],
      this.siguienteTurno,
      undefined,
    );
  }

  private exigirNoHaberRobado(): void {
    if (this.cartaRobada !== undefined) {
      throw new JugadaInvalida(`Ya robó ${this.cartaRobada}: le toca descartar`);
    }
  }

  private get siguienteTurno(): JugadorId {
    return (this.turnoDe + 1) % this.jugadores.length;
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

/**
 * Guardia de exhaustividad: el parámetro es `never`, así que si mañana entra
 * un `TipoDeAccion` nuevo y nadie lo maneja arriba, **esto no compila**. El
 * compilador avisa en el paso 6 en vez de que aparezca un bug en pantalla.
 *
 * Y si llega un tipo inventado en tiempo de ejecución lanza `TypeError`, que
 * no es `JugadaInvalida` y por lo tanto `step` no lo esconde: es un bug de
 * programación y tiene que hacerse ver.
 */
function noHayComoJugar(tipoInesperado: never): never {
  throw new TypeError(`Tipo de Acción desconocido: ${String(tipoInesperado)}`);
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

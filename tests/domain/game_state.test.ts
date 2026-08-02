import { describe, expect, it } from 'vitest';
import { Baraja } from '../../src/domain/baraja';
import type { Carta } from '../../src/domain/carta';
import { GameState, type Reparto } from '../../src/domain/game_state';

const CARTAS_DE_LA_BARAJA = 48;
const JUGADORES = 2;
const CARTAS_POR_JUGADOR = 4;
const CARTAS_QUE_SE_MIRAN = 2;

const REPARTO: Reparto = {
  cantidadDeJugadores: JUGADORES,
  cartasPorJugador: CARTAS_POR_JUGADOR,
  cartasQueSeMiran: CARTAS_QUE_SE_MIRAN,
};

describe('GameState.repartir', () => {
  it('test_repartir_le_da_cuatro_cartas_a_cada_jugador', () => {
    const gameState = repartirUnaRonda();

    expect(gameState.jugadores).toHaveLength(JUGADORES);
    for (const jugador of gameState.jugadores) {
      expect(jugador.cantidadDeCartas).toBe(CARTAS_POR_JUGADOR);
    }
  });

  it('test_repartir_numera_a_los_jugadores_desde_cero', () => {
    const gameState = repartirUnaRonda();

    expect(gameState.jugadores.map((jugador) => jugador.id)).toEqual([0, 1]);
  });

  it('test_repartir_no_reparte_cartas_repetidas', () => {
    const gameState = repartirUnaRonda();

    const repartidas = nombresDe(todasLasCartas(gameState));

    expect(new Set(repartidas).size).toBe(repartidas.length);
  });

  it('test_repartir_no_pierde_ninguna_carta_de_la_baraja', () => {
    const gameState = repartirUnaRonda();

    expect(todasLasCartas(gameState)).toHaveLength(CARTAS_DE_LA_BARAJA);
  });

  it('test_repartir_da_vuelta_una_carta_para_el_pozo', () => {
    const gameState = repartirUnaRonda();

    expect(gameState.pozo).toHaveLength(1);
    expect(gameState.cartaDeArribaDelPozo).toBe(gameState.pozo[0]);
  });

  it('test_el_mazo_se_queda_con_lo_que_sobro', () => {
    const gameState = repartirUnaRonda();

    expect(gameState.mazo.cantidad).toBe(CARTAS_DE_LA_BARAJA - JUGADORES * CARTAS_POR_JUGADOR - 1);
  });

  it('test_las_cartas_repartidas_salen_de_arriba_de_la_baraja', () => {
    const baraja = Baraja.completa();

    const gameState = GameState.repartir(baraja, REPARTO);

    const primerJugador = gameState.jugadores[0];
    expect(nombresDe(primerJugador?.mano ?? [])).toEqual(
      nombresDe(baraja.cartas.slice(0, CARTAS_POR_JUGADOR)),
    );
  });

  it('test_cada_jugador_arranca_conociendo_dos_de_sus_cuatro_cartas', () => {
    const gameState = repartirUnaRonda();

    for (const jugador of gameState.jugadores) {
      expect(jugador.posicionesConocidas.size).toBe(CARTAS_QUE_SE_MIRAN);
      expect(jugador.conoce(0)).toBe(true);
      expect(jugador.conoce(1)).toBe(true);
      expect(jugador.conoce(2)).toBe(false);
      expect(jugador.conoce(3)).toBe(false);
    }
  });

  it('test_repartir_falla_si_la_baraja_no_alcanza', () => {
    const barajaCorta = Baraja.desde(Baraja.completa().cartas.slice(0, 5));

    expect(() => GameState.repartir(barajaCorta, REPARTO)).toThrow(RangeError);
  });

  it('test_repartir_sin_jugadores_falla', () => {
    expect(() => GameState.repartir(Baraja.completa(), { ...REPARTO, cantidadDeJugadores: 0 })).toThrow(
      RangeError,
    );
  });

  it('test_no_se_pueden_mirar_mas_cartas_de_las_que_se_reparten', () => {
    expect(() => GameState.repartir(Baraja.completa(), { ...REPARTO, cartasQueSeMiran: 5 })).toThrow(
      RangeError,
    );
  });
});

function repartirUnaRonda(): GameState {
  return GameState.repartir(Baraja.completa(), REPARTO);
}

/** Todo lo que quedó en juego: las manos, el mazo y el pozo. */
function todasLasCartas(gameState: GameState): readonly Carta[] {
  return [
    ...gameState.jugadores.flatMap((jugador) => [...jugador.mano]),
    ...gameState.mazo.cartas,
    ...gameState.pozo,
  ];
}

function nombresDe(cartas: readonly Carta[]): string[] {
  return cartas.map((carta) => carta.toString());
}

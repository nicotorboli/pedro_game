import { describe, expect, it } from 'vitest';
import { Baraja } from '../../src/domain/baraja';
import { GameState, type Reparto } from '../../src/domain/game_state';
import type { JugadorId } from '../../src/domain/jugador';
import { type CartaVisible, VistaDeLaMesa } from '../../src/domain/vista_de_la_mesa';

const YO = 0;
const EL_RIVAL = 1;

const REPARTO: Reparto = {
  cantidadDeJugadores: 2,
  cartasPorJugador: 4,
  cartasQueSeMiran: 2,
};

describe('VistaDeLaMesa', () => {
  it('test_veo_las_dos_cartas_mias_que_conozco', () => {
    const vista = mirarLaMesaComo(YO);

    expect(manoDe(vista, YO).slice(0, 2).every((carta) => carta !== undefined)).toBe(true);
  });

  it('test_no_veo_las_dos_cartas_mias_que_no_conozco', () => {
    const vista = mirarLaMesaComo(YO);

    expect(manoDe(vista, YO).slice(2)).toEqual([undefined, undefined]);
  });

  it('test_el_estado_del_rival_no_expone_sus_cartas_a_mi_vista', () => {
    const vista = mirarLaMesaComo(YO);

    expect(manoDe(vista, EL_RIVAL)).toEqual([undefined, undefined, undefined, undefined]);
  });

  /**
   * El test que importa de verdad: no alcanza con que la vista *devuelva*
   * `undefined`, la carta no puede estar escondida en ningún lado del objeto.
   * Si un día alguien guarda el `Jugador` entero adentro de la vista, el
   * servidor se la mandaría al cliente y cualquiera la lee abriendo la consola.
   */
  it('test_la_vista_serializada_no_contiene_ninguna_carta_del_rival', () => {
    const gameState = repartirUnaRonda();
    const vista = VistaDeLaMesa.para(gameState, YO);

    const serializada = JSON.stringify(vista);
    const cartasDelRival = gameState.jugadores[EL_RIVAL]?.mano ?? [];
    const cartaMiaQueConozco = gameState.jugadores[YO]?.mano[0];

    // Ancla: si el formato serializado no fuera este, el `not.toContain` de
    // abajo pasaría siempre sin probar nada.
    expect(cartaMiaQueConozco).toBeDefined();
    expect(serializada).toContain(comoSeSerializa(cartaMiaQueConozco));

    expect(cartasDelRival).toHaveLength(REPARTO.cartasPorJugador);
    for (const carta of cartasDelRival) {
      expect(serializada).not.toContain(comoSeSerializa(carta));
    }
  });

  it('test_lo_que_el_rival_conoce_no_me_lo_muestra_a_mi', () => {
    const vistaDelRival = mirarLaMesaComo(EL_RIVAL);

    expect(manoDe(vistaDelRival, EL_RIVAL).slice(0, 2).every((c) => c !== undefined)).toBe(true);
    expect(manoDe(vistaDelRival, YO)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it('test_la_vista_muestra_la_carta_de_arriba_del_pozo', () => {
    const gameState = repartirUnaRonda();

    const vista = VistaDeLaMesa.para(gameState, YO);

    expect(vista.cartaDeArribaDelPozo).toBe(gameState.cartaDeArribaDelPozo);
  });

  it('test_la_vista_muestra_cuantas_cartas_quedan_en_el_mazo_pero_no_cuales', () => {
    const gameState = repartirUnaRonda();

    const vista = VistaDeLaMesa.para(gameState, YO);

    expect(vista.cartasEnElMazo).toBe(gameState.mazo.cantidad);
    expect(JSON.stringify(vista)).not.toContain('mazo');
  });
});

function repartirUnaRonda(): GameState {
  return GameState.repartir(Baraja.completa(), REPARTO);
}

function mirarLaMesaComo(jugadorQueMira: JugadorId): VistaDeLaMesa {
  return VistaDeLaMesa.para(repartirUnaRonda(), jugadorQueMira);
}

function manoDe(vista: VistaDeLaMesa, jugadorId: JugadorId): readonly CartaVisible[] {
  return vista.manos.find((mano) => mano.jugadorId === jugadorId)?.cartas ?? [];
}

function comoSeSerializa(carta: CartaVisible): string {
  return JSON.stringify(carta);
}

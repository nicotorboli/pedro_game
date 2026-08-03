import { describe, expect, it } from 'vitest';
import { DESCARTAR, ROBAR_DEL_MAZO, ROBAR_DEL_POZO } from '../../src/actions/accion';
import { Baraja } from '../../src/domain/baraja';
import { GameState, type Reparto } from '../../src/domain/game_state';
import { JugadaInvalida } from '../../src/domain/jugada_invalida';
import { VistaDeLaMesa } from '../../src/domain/vista_de_la_mesa';

const YO = 0;
const EL_RIVAL = 1;

const REPARTO: Reparto = {
  cantidadDeJugadores: 2,
  cartasPorJugador: 4,
  cartasQueSeMiran: 2,
};

describe('El turno', () => {
  it('test_la_ronda_arranca_con_el_turno_del_primer_jugador_y_sin_carta_robada', () => {
    const gameState = repartirUnaRonda();

    expect(gameState.turnoDe).toBe(YO);
    expect(gameState.cartaRobada).toBeUndefined();
  });

  it('test_robar_del_mazo_saca_la_carta_de_arriba_del_mazo', () => {
    const antes = repartirUnaRonda();

    const despues = antes.aplicar({ jugadorId: YO, tipo: ROBAR_DEL_MAZO });

    expect(despues.cartaRobada).toBe(antes.mazo.cartas[0]);
    expect(despues.mazo.cantidad).toBe(antes.mazo.cantidad - 1);
  });

  it('test_robar_del_pozo_saca_la_carta_de_arriba_del_pozo', () => {
    const antes = repartirUnaRonda();

    const despues = antes.aplicar({ jugadorId: YO, tipo: ROBAR_DEL_POZO });

    expect(despues.cartaRobada).toBe(antes.cartaDeArribaDelPozo);
    expect(despues.pozo).toHaveLength(antes.pozo.length - 1);
  });

  it('test_descartar_deja_la_carta_robada_arriba_del_pozo', () => {
    const conCartaRobada = repartirUnaRonda().aplicar({ jugadorId: YO, tipo: ROBAR_DEL_MAZO });

    const despues = conCartaRobada.aplicar({ jugadorId: YO, tipo: DESCARTAR });

    expect(despues.cartaDeArribaDelPozo).toBe(conCartaRobada.cartaRobada);
    expect(despues.cartaRobada).toBeUndefined();
  });

  it('test_descartar_pasa_el_turno_y_vuelve_al_primero_despues_del_ultimo', () => {
    const unaVuelta = jugarUnTurnoCompleto(jugarUnTurnoCompleto(repartirUnaRonda(), YO), EL_RIVAL);

    expect(unaVuelta.turnoDe).toBe(YO);
  });

  it('test_no_se_puede_robar_dos_veces_en_el_mismo_turno', () => {
    const conCartaRobada = repartirUnaRonda().aplicar({ jugadorId: YO, tipo: ROBAR_DEL_MAZO });

    expect(() => conCartaRobada.aplicar({ jugadorId: YO, tipo: ROBAR_DEL_POZO })).toThrow(
      JugadaInvalida,
    );
  });

  it('test_no_se_puede_descartar_sin_haber_robado', () => {
    expect(() => repartirUnaRonda().aplicar({ jugadorId: YO, tipo: DESCARTAR })).toThrow(
      JugadaInvalida,
    );
  });

  it('test_no_se_puede_jugar_fuera_de_turno', () => {
    expect(() => repartirUnaRonda().aplicar({ jugadorId: EL_RIVAL, tipo: ROBAR_DEL_MAZO })).toThrow(
      JugadaInvalida,
    );
  });

  it('test_una_jugada_invalida_no_modifica_el_estado', () => {
    const antes = repartirUnaRonda();

    expect(() => antes.aplicar({ jugadorId: YO, tipo: DESCARTAR })).toThrow(JugadaInvalida);
    expect(antes.turnoDe).toBe(YO);
    expect(antes.cartaRobada).toBeUndefined();
  });
});

/** El criterio de verificación que pide el paso 5, palabra por palabra. */
describe('Qué se ve antes de robar', () => {
  it('test_del_pozo_se_ve_la_carta_antes_de_robarla', () => {
    const gameState = repartirUnaRonda();

    const vista = VistaDeLaMesa.para(gameState, YO);

    expect(vista.cartaDeArribaDelPozo).toBe(gameState.cartaDeArribaDelPozo);
  });

  it('test_del_mazo_no_se_ve_nada_antes_de_robar_solo_cuantas_quedan', () => {
    const gameState = repartirUnaRonda();

    const vista = VistaDeLaMesa.para(gameState, YO);
    const serializada = JSON.stringify(vista);

    expect(vista.cartasEnElMazo).toBe(gameState.mazo.cantidad);
    for (const carta of gameState.mazo.cartas) {
      expect(serializada).not.toContain(JSON.stringify(carta));
    }
  });

  it('test_la_carta_que_robe_la_veo_yo', () => {
    const conCartaRobada = repartirUnaRonda().aplicar({ jugadorId: YO, tipo: ROBAR_DEL_MAZO });

    const vista = VistaDeLaMesa.para(conCartaRobada, YO);

    expect(vista.cartaRobada).toBe(conCartaRobada.cartaRobada);
  });

  it('test_la_carta_que_robo_el_rival_no_la_veo', () => {
    const conCartaRobada = repartirUnaRonda().aplicar({ jugadorId: YO, tipo: ROBAR_DEL_MAZO });

    const vistaDelRival = VistaDeLaMesa.para(conCartaRobada, EL_RIVAL);

    expect(vistaDelRival.cartaRobada).toBeUndefined();
    expect(JSON.stringify(vistaDelRival)).not.toContain(
      JSON.stringify(conCartaRobada.cartaRobada),
    );
  });
});

function repartirUnaRonda(): GameState {
  return GameState.repartir(Baraja.completa(), REPARTO);
}

function jugarUnTurnoCompleto(gameState: GameState, jugadorId: number): GameState {
  return gameState
    .aplicar({ jugadorId, tipo: ROBAR_DEL_MAZO })
    .aplicar({ jugadorId, tipo: DESCARTAR });
}

import { describe, expect, it } from 'vitest';
import {
  type Accion,
  DESCARTAR,
  ROBAR_DEL_MAZO,
  ROBAR_DEL_POZO,
} from '../../src/actions/accion';
import { Baraja } from '../../src/domain/baraja';
import { GameState, type Reparto } from '../../src/domain/game_state';
import { step } from '../../src/engine/step';

const YO = 0;
const EL_RIVAL = 1;

const REPARTO: Reparto = {
  cantidadDeJugadores: 2,
  cartasPorJugador: 4,
  cartasQueSeMiran: 2,
};

describe('step', () => {
  it('test_sin_acciones_el_estado_no_cambia', () => {
    const antes = repartirUnaRonda();

    expect(step(antes, [])).toBe(antes);
  });

  it('test_robar_y_descartar_pasa_el_turno_al_otro_jugador', () => {
    const despues = step(repartirUnaRonda(), [
      { jugadorId: YO, tipo: ROBAR_DEL_MAZO },
      { jugadorId: YO, tipo: DESCARTAR },
    ]);

    expect(despues.turnoDe).toBe(EL_RIVAL);
    expect(despues.cartaRobada).toBeUndefined();
  });

  it('test_una_jugada_fuera_de_turno_se_ignora_y_el_juego_sigue', () => {
    const antes = repartirUnaRonda();

    const despues = step(antes, [{ jugadorId: EL_RIVAL, tipo: ROBAR_DEL_MAZO }]);

    expect(despues).toBe(antes);
  });

  it('test_una_jugada_invalida_no_frena_a_las_que_vienen_despues', () => {
    const despues = step(repartirUnaRonda(), [
      { jugadorId: YO, tipo: DESCARTAR },
      { jugadorId: YO, tipo: ROBAR_DEL_MAZO },
    ]);

    expect(despues.cartaRobada).toBeDefined();
  });

  it('test_las_acciones_se_aplican_en_orden', () => {
    const antes = repartirUnaRonda();
    const cartaDelPozo = antes.cartaDeArribaDelPozo;

    const despues = step(antes, [
      { jugadorId: YO, tipo: ROBAR_DEL_POZO },
      { jugadorId: YO, tipo: DESCARTAR },
    ]);

    // Robó la del pozo y la devolvió: el pozo quedó igual y el turno pasó.
    expect(despues.cartaDeArribaDelPozo).toBe(cartaDelPozo);
    expect(despues.turnoDe).toBe(EL_RIVAL);
  });

  /**
   * `JugadaInvalida` se ignora, cualquier otro error explota. Si `step`
   * atrapara `Error` a secas, un bug de programación se tragaría en silencio
   * y el juego seguiría corriendo mal.
   */
  it('test_un_error_que_no_es_jugada_invalida_se_propaga', () => {
    const gameState = repartirUnaRonda();
    const accionRota = { jugadorId: YO, tipo: 'inventada' } as unknown as Accion;

    expect(() => step(gameState, [accionRota])).toThrow(TypeError);
  });
});

function repartirUnaRonda(): GameState {
  return GameState.repartir(Baraja.completa(), REPARTO);
}

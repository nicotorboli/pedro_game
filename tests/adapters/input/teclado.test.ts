import { describe, expect, it } from 'vitest';
import { DESCARTAR, ROBAR_DEL_MAZO, ROBAR_DEL_POZO } from '../../../src/actions/accion';
import { type MapeoDeTeclas, Teclado } from '../../../src/adapters/input/teclado';

const CONTROLES_DEL_JUGADOR_1: MapeoDeTeclas = {
  m: ROBAR_DEL_MAZO,
  p: ROBAR_DEL_POZO,
  d: DESCARTAR,
};

const CONTROLES_DEL_JUGADOR_2: MapeoDeTeclas = {
  q: ROBAR_DEL_MAZO,
  w: ROBAR_DEL_POZO,
  e: DESCARTAR,
};

describe('Teclado', () => {
  it('test_una_tecla_mapeada_produce_la_accion_de_su_jugador', () => {
    const teclado = unTecladoParaDosJugadores();

    teclado.registrar('m');

    expect(teclado.drenar()).toEqual([{ jugadorId: 0, tipo: ROBAR_DEL_MAZO }]);
  });

  /** El multijugador local entero: otro set de teclas, otro jugador. */
  it('test_el_segundo_set_de_teclas_produce_acciones_del_jugador_2', () => {
    const teclado = unTecladoParaDosJugadores();

    teclado.registrar('q');

    expect(teclado.drenar()).toEqual([{ jugadorId: 1, tipo: ROBAR_DEL_MAZO }]);
  });

  it('test_una_tecla_sin_mapear_no_produce_nada', () => {
    const teclado = unTecladoParaDosJugadores();

    teclado.registrar('z');

    expect(teclado.drenar()).toEqual([]);
  });

  it('test_las_mayusculas_valen_igual', () => {
    const teclado = unTecladoParaDosJugadores();

    teclado.registrar('M');

    expect(teclado.drenar()).toEqual([{ jugadorId: 0, tipo: ROBAR_DEL_MAZO }]);
  });

  it('test_drenar_devuelve_las_teclas_en_el_orden_en_que_se_apretaron', () => {
    const teclado = unTecladoParaDosJugadores();

    teclado.registrar('m');
    teclado.registrar('d');

    expect(teclado.drenar().map((accion) => accion.tipo)).toEqual([ROBAR_DEL_MAZO, DESCARTAR]);
  });

  /**
   * Si no vaciara, la misma tecla se aplicaría en todos los frames siguientes
   * y un solo toque robaría el mazo entero.
   */
  it('test_drenar_vacia_la_cola', () => {
    const teclado = unTecladoParaDosJugadores();
    teclado.registrar('m');

    teclado.drenar();

    expect(teclado.drenar()).toEqual([]);
  });
});

function unTecladoParaDosJugadores(): Teclado {
  return new Teclado([CONTROLES_DEL_JUGADOR_1, CONTROLES_DEL_JUGADOR_2]);
}

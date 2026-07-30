import { describe, expect, it } from 'vitest';
import { CABALLO, Carta, REY, SOTA } from '../../src/domain/carta';

describe('Carta', () => {
  it('test_sota_de_oro_vale_cero', () => {
    expect(new Carta(SOTA, 'oro').valor).toBe(0);
  });

  it('test_sota_de_los_otros_palos_vale_diez', () => {
    expect(new Carta(SOTA, 'copa').valor).toBe(10);
    expect(new Carta(SOTA, 'espada').valor).toBe(10);
    expect(new Carta(SOTA, 'basto').valor).toBe(10);
  });

  it('test_as_vale_uno', () => {
    expect(new Carta(1, 'espada').valor).toBe(1);
  });

  it('test_carta_numerica_vale_su_numero', () => {
    expect(new Carta(7, 'basto').valor).toBe(7);
  });

  it('test_caballo_vale_once_y_rey_vale_doce', () => {
    expect(new Carta(CABALLO, 'oro').valor).toBe(11);
    expect(new Carta(REY, 'oro').valor).toBe(12);
  });

  it('test_solo_la_sota_de_oro_es_la_excepcion', () => {
    expect(new Carta(SOTA, 'oro').esSotaDeOro).toBe(true);
    expect(new Carta(SOTA, 'copa').esSotaDeOro).toBe(false);
    expect(new Carta(REY, 'oro').esSotaDeOro).toBe(false);
  });

  it('test_dos_cartas_son_iguales_si_coinciden_numero_y_palo', () => {
    expect(new Carta(5, 'copa').esIgualA(new Carta(5, 'copa'))).toBe(true);
    expect(new Carta(5, 'copa').esIgualA(new Carta(5, 'oro'))).toBe(false);
    expect(new Carta(5, 'copa').esIgualA(new Carta(6, 'copa'))).toBe(false);
  });
});

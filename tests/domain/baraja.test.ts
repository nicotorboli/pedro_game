import { describe, expect, it } from 'vitest';
import type { Azar } from '../../src/domain/azar';
import { Baraja } from '../../src/domain/baraja';
import type { Carta } from '../../src/domain/carta';
import { PALOS } from '../../src/domain/palo';

const CARTAS_DE_LA_BARAJA = 48;

/** 78 por palo × 4 = 312, menos 10 porque la sota de oro vale 0. */
const VALOR_TOTAL_DE_LA_BARAJA = 302;

describe('Baraja', () => {
  it('test_baraja_tiene_48_cartas', () => {
    expect(Baraja.completa().cantidad).toBe(CARTAS_DE_LA_BARAJA);
  });

  it('test_baraja_no_tiene_cartas_repetidas', () => {
    const nombres = nombresDe(Baraja.completa().cartas);

    expect(new Set(nombres).size).toBe(CARTAS_DE_LA_BARAJA);
  });

  it('test_baraja_tiene_doce_cartas_por_palo', () => {
    const cartas = Baraja.completa().cartas;

    for (const palo of PALOS) {
      expect(cartas.filter((carta) => carta.palo === palo)).toHaveLength(12);
    }
  });

  it('test_baraja_incluye_el_ocho_y_el_nueve_de_cada_palo', () => {
    const cartas = Baraja.completa().cartas;

    for (const palo of PALOS) {
      expect(cartas.filter((carta) => carta.numero === 8 && carta.palo === palo)).toHaveLength(1);
      expect(cartas.filter((carta) => carta.numero === 9 && carta.palo === palo)).toHaveLength(1);
    }
  });

  it('test_valor_total_de_la_baraja_es_302', () => {
    expect(Baraja.completa().valorTotal).toBe(VALOR_TOTAL_DE_LA_BARAJA);
  });

  it('test_mezclar_no_pierde_ni_duplica_cartas', () => {
    const mezclada = Baraja.completa().mezclada(azarConSemilla(7));

    expect(mezclada.cantidad).toBe(CARTAS_DE_LA_BARAJA);
    expect(nombresDe(mezclada.cartas).sort()).toEqual(nombresDe(Baraja.completa().cartas).sort());
  });

  it('test_mezclar_conserva_el_valor_total', () => {
    expect(Baraja.completa().mezclada(azarConSemilla(7)).valorTotal).toBe(VALOR_TOTAL_DE_LA_BARAJA);
  });

  it('test_mezclar_no_modifica_la_baraja_original', () => {
    const original = Baraja.completa();

    original.mezclada(azarConSemilla(7));

    expect(nombresDe(original.cartas)).toEqual(nombresDe(Baraja.completa().cartas));
  });

  it('test_mezclar_con_la_misma_semilla_da_el_mismo_orden', () => {
    const unaMezcla = Baraja.completa().mezclada(azarConSemilla(42));
    const otraMezcla = Baraja.completa().mezclada(azarConSemilla(42));

    expect(nombresDe(unaMezcla.cartas)).toEqual(nombresDe(otraMezcla.cartas));
  });

  it('test_mezclar_con_semillas_distintas_da_ordenes_distintos', () => {
    const unaMezcla = Baraja.completa().mezclada(azarConSemilla(1));
    const otraMezcla = Baraja.completa().mezclada(azarConSemilla(2));

    expect(nombresDe(unaMezcla.cartas)).not.toEqual(nombresDe(otraMezcla.cartas));
  });

  it('test_mezclar_cambia_el_orden_original', () => {
    const mezclada = Baraja.completa().mezclada(azarConSemilla(42));

    expect(nombresDe(mezclada.cartas)).not.toEqual(nombresDe(Baraja.completa().cartas));
  });

  it('test_tomar_saca_las_cartas_de_arriba', () => {
    const baraja = Baraja.completa();

    const toma = baraja.tomar(3);

    expect(nombresDe(toma.tomadas)).toEqual(nombresDe(baraja.cartas.slice(0, 3)));
  });

  it('test_tomar_deja_el_resto_sin_las_tomadas', () => {
    const toma = Baraja.completa().tomar(3);

    expect(toma.resto.cantidad).toBe(CARTAS_DE_LA_BARAJA - 3);
    expect(nombresDe(toma.resto.cartas)).not.toContain(nombresDe(toma.tomadas)[0]);
  });

  it('test_tomar_no_modifica_la_baraja_original', () => {
    const original = Baraja.completa();

    original.tomar(10);

    expect(original.cantidad).toBe(CARTAS_DE_LA_BARAJA);
  });

  it('test_tomar_mas_cartas_de_las_que_hay_falla', () => {
    expect(() => Baraja.completa().tomar(CARTAS_DE_LA_BARAJA + 1)).toThrow(RangeError);
  });
});

/**
 * Azar determinista para los tests: la misma semilla da siempre la misma
 * secuencia, así "mezclar" deja de ser impredecible y se puede afirmar sobre él.
 */
function azarConSemilla(semilla: number): Azar {
  let estado = semilla;

  return () => {
    estado = (estado * 1664525 + 1013904223) % 2 ** 32;
    return estado / 2 ** 32;
  };
}

function nombresDe(cartas: readonly Carta[]): string[] {
  return cartas.map((carta) => carta.toString());
}

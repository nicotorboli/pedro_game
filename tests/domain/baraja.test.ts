import { describe, expect, it } from 'vitest';
import type { Azar } from '../../src/domain/azar';
import { Baraja } from '../../src/domain/baraja';
import type { Carta } from '../../src/domain/carta';
import { PALOS } from '../../src/domain/palo';

describe('Baraja', () => {
  it('test_baraja_tiene_40_cartas', () => {
    expect(Baraja.completa().cantidad).toBe(40);
  });

  it('test_baraja_no_tiene_cartas_repetidas', () => {
    const nombres = nombresDe(Baraja.completa().cartas);

    expect(new Set(nombres).size).toBe(40);
  });

  it('test_baraja_tiene_diez_cartas_por_palo', () => {
    const cartas = Baraja.completa().cartas;

    for (const palo of PALOS) {
      expect(cartas.filter((carta) => carta.palo === palo)).toHaveLength(10);
    }
  });

  it('test_valor_total_de_la_baraja_es_234', () => {
    expect(Baraja.completa().valorTotal).toBe(234);
  });

  it('test_mezclar_no_pierde_ni_duplica_cartas', () => {
    const mezclada = Baraja.completa().mezclada(azarConSemilla(7));

    expect(mezclada.cantidad).toBe(40);
    expect(nombresDe(mezclada.cartas).sort()).toEqual(nombresDe(Baraja.completa().cartas).sort());
  });

  it('test_mezclar_conserva_el_valor_total', () => {
    expect(Baraja.completa().mezclada(azarConSemilla(7)).valorTotal).toBe(234);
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

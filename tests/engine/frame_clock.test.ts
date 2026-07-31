import { describe, expect, it } from 'vitest';
import { FrameClock } from '../../src/engine/frame_clock';

const DELTA_T_MAXIMO_SEGUNDOS = 0.1;
const FRAMES_PARA_PROMEDIAR_FPS = 30;
const MS_POR_FRAME_A_60_FPS = 1000 / 60;

describe('FrameClock', () => {
  it('test_primer_frame_tiene_delta_t_cero', () => {
    expect(unFrameClock().avanzar(1000).deltaT).toBe(0);
  });

  it('test_primer_frame_tiene_fps_cero_y_no_infinito', () => {
    expect(unFrameClock().avanzar(1000).fps).toBe(0);
  });

  it('test_delta_t_es_la_diferencia_en_segundos', () => {
    const frameClock = unFrameClock();
    frameClock.avanzar(1000);

    expect(frameClock.avanzar(1016).deltaT).toBeCloseTo(0.016);
  });

  it('test_delta_t_se_topea_si_la_pestania_estuvo_en_segundo_plano', () => {
    const frameClock = unFrameClock();
    frameClock.avanzar(0);

    expect(frameClock.avanzar(5000).deltaT).toBe(DELTA_T_MAXIMO_SEGUNDOS);
  });

  it('test_delta_t_nunca_es_negativo_si_el_reloj_va_para_atras', () => {
    const frameClock = unFrameClock();
    frameClock.avanzar(1000);

    expect(frameClock.avanzar(900).deltaT).toBe(0);
  });

  it('test_fps_a_ritmo_de_60_frames_por_segundo_da_60', () => {
    const tick = correrFramesParejos(unFrameClock(), 10, MS_POR_FRAME_A_60_FPS);

    expect(tick.fps).toBeCloseTo(60, 1);
  });

  it('test_fps_a_ritmo_de_30_frames_por_segundo_da_30', () => {
    const tick = correrFramesParejos(unFrameClock(), 10, 1000 / 30);

    expect(tick.fps).toBeCloseTo(30, 1);
  });

  it('test_fps_olvida_los_frames_viejos_fuera_de_la_ventana', () => {
    const frameClock = unFrameClock();
    const msDeLosFramesLentos = FRAMES_PARA_PROMEDIAR_FPS * 50;

    correrFramesParejos(frameClock, FRAMES_PARA_PROMEDIAR_FPS, 50);
    const tick = correrFramesParejos(
      frameClock,
      FRAMES_PARA_PROMEDIAR_FPS,
      MS_POR_FRAME_A_60_FPS,
      msDeLosFramesLentos,
    );

    expect(tick.fps).toBeCloseTo(60, 1);
  });
});

function unFrameClock(): FrameClock {
  return new FrameClock(DELTA_T_MAXIMO_SEGUNDOS, FRAMES_PARA_PROMEDIAR_FPS);
}

/** Simula `cantidadDeFrames` frames seguidos y devuelve la medición del último. */
function correrFramesParejos(frameClock: FrameClock, cantidadDeFrames: number, msPorFrame: number, desdeMs = 0) {
  let ultimoTick = frameClock.avanzar(desdeMs);

  for (let frame = 1; frame <= cantidadDeFrames; frame++) {
    ultimoTick = frameClock.avanzar(desdeMs + frame * msPorFrame);
  }

  return ultimoTick;
}

import { describe, expect, it } from 'vitest';
import { FrameClock } from '../../src/engine/frame_clock';
import { GameLoop, type PlanificadorDeFrames } from '../../src/engine/game_loop';

describe('GameLoop', () => {
  it('test_no_pide_frames_hasta_que_lo_arrancan', () => {
    const planificadorDeFramesFalso = new PlanificadorDeFramesFalso();
    unGameLoop(planificadorDeFramesFalso, []);

    expect(planificadorDeFramesFalso.cantidadDeFramesPendientes).toBe(0);
  });

  it('test_arrancar_pide_el_primer_frame', () => {
    const planificadorDeFramesFalso = new PlanificadorDeFramesFalso();
    unGameLoop(planificadorDeFramesFalso, []).arrancar();

    expect(planificadorDeFramesFalso.cantidadDeFramesPendientes).toBe(1);
  });

  it('test_cada_frame_encadena_el_siguiente', () => {
    const planificadorDeFramesFalso = new PlanificadorDeFramesFalso();
    unGameLoop(planificadorDeFramesFalso, []).arrancar();

    planificadorDeFramesFalso.dispararUnFrame(16);

    expect(planificadorDeFramesFalso.cantidadDeFramesPendientes).toBe(1);
  });

  it('test_cada_frame_avisa_el_delta_t_medido', () => {
    const planificadorDeFramesFalso = new PlanificadorDeFramesFalso();
    const ticksRecibidos: number[] = [];
    unGameLoop(planificadorDeFramesFalso, ticksRecibidos).arrancar();

    planificadorDeFramesFalso.dispararUnFrame(0);
    planificadorDeFramesFalso.dispararUnFrame(16);

    expect(ticksRecibidos).toEqual([0, 0.016]);
  });

  it('test_detener_corta_la_cadena_de_frames', () => {
    const planificadorDeFramesFalso = new PlanificadorDeFramesFalso();
    const gameLoop = unGameLoop(planificadorDeFramesFalso, []);
    gameLoop.arrancar();

    gameLoop.detener();
    planificadorDeFramesFalso.dispararUnFrame(16);

    expect(planificadorDeFramesFalso.cantidadDeFramesPendientes).toBe(0);
  });

  it('test_arrancar_dos_veces_no_duplica_la_cadena', () => {
    const planificadorDeFramesFalso = new PlanificadorDeFramesFalso();
    const gameLoop = unGameLoop(planificadorDeFramesFalso, []);

    gameLoop.arrancar();
    gameLoop.arrancar();

    expect(planificadorDeFramesFalso.cantidadDeFramesPendientes).toBe(1);
  });
});

function unGameLoop(planificadorDeFramesFalso: PlanificadorDeFramesFalso, ticksRecibidos: number[]): GameLoop {
  return new GameLoop(new FrameClock(0.1, 30), planificadorDeFramesFalso.planificar, (tick) =>
    ticksRecibidos.push(tick.deltaT),
  );
}

/**
 * Reemplaza a `requestAnimationFrame` en los tests: en vez de esperar al
 * navegador, guarda el frame pendiente y lo dispara cuando el test lo pide.
 */
class PlanificadorDeFramesFalso {
  private readonly framesPendientes: ((tiempoActualMs: number) => void)[] = [];

  readonly planificar: PlanificadorDeFrames = (alLlegarElFrame) => {
    this.framesPendientes.push(alLlegarElFrame);
  };

  get cantidadDeFramesPendientes(): number {
    return this.framesPendientes.length;
  }

  dispararUnFrame(tiempoActualMs: number): void {
    const proximoFrame = this.framesPendientes.shift();
    if (proximoFrame === undefined) throw new Error('No había ningún frame pendiente');

    proximoFrame(tiempoActualMs);
  }
}

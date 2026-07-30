import type { FrameClock, Tick } from './frame_clock';

/**
 * Quién avisa cuándo dibujar el próximo frame.
 *
 * En el navegador es `requestAnimationFrame`, pero el loop no lo nombra: lo
 * recibe inyectado. Así `engine/` no depende de una API del navegador y el
 * test puede pasarle un planificador falso que dispara frames a mano.
 */
export type PlanificadorDeFrames = (alLlegarElFrame: (tiempoActualMs: number) => void) => void;

/**
 * El game loop: pide frames, mide el tiempo y avisa qué pasó.
 *
 * No dibuja ni sabe qué se dibuja. Solo entrega un `Tick` a quien lo escuche.
 */
export class GameLoop {
  private corriendo = false;

  constructor(
    private readonly frameClock: FrameClock,
    private readonly planificadorDeFrames: PlanificadorDeFrames,
    private readonly alTick: (tick: Tick) => void,
  ) {}

  arrancar(): void {
    if (this.corriendo) return;

    this.corriendo = true;
    this.pedirProximoFrame();
  }

  detener(): void {
    this.corriendo = false;
  }

  private pedirProximoFrame(): void {
    this.planificadorDeFrames((tiempoActualMs) => this.correrUnFrame(tiempoActualMs));
  }

  private correrUnFrame(tiempoActualMs: number): void {
    if (!this.corriendo) return;

    this.alTick(this.frameClock.avanzar(tiempoActualMs));
    this.pedirProximoFrame();
  }
}

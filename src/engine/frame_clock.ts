/** Lo que mide el reloj en cada frame: cuánto tiempo pasó y a qué ritmo vamos. */
export type Tick = {
  /** Segundos transcurridos desde el frame anterior. */
  readonly deltaT: number;
  /** Frames por segundo, promediados sobre los últimos frames. */
  readonly fps: number;
};

/**
 * Calcula el delta t y los FPS a partir de marcas de tiempo.
 *
 * No conoce `requestAnimationFrame` ni el canvas: recibe un número y devuelve
 * datos. Por eso se puede testear pasándole timestamps a mano, sin abrir una
 * ventana ni esperar frames reales.
 */
export class FrameClock {
  private tiempoDelFrameAnteriorMs: number | null = null;
  private readonly muestrasDeDeltaT: number[] = [];

  constructor(
    private readonly deltaTMaximoSegundos: number,
    private readonly framesParaPromediarFps: number,
  ) {}

  /** Registra que llegó un frame en `tiempoActualMs` y devuelve la medición. */
  avanzar(tiempoActualMs: number): Tick {
    const deltaT = this.calcularDeltaT(tiempoActualMs);

    this.tiempoDelFrameAnteriorMs = tiempoActualMs;
    this.registrarMuestra(deltaT);

    return { deltaT, fps: this.calcularFps() };
  }

  /** El primer frame no tiene contra qué medir: su delta t es 0. */
  private calcularDeltaT(tiempoActualMs: number): number {
    if (this.tiempoDelFrameAnteriorMs === null) return 0;

    const segundosTranscurridos = (tiempoActualMs - this.tiempoDelFrameAnteriorMs) / 1000;
    if (segundosTranscurridos < 0) return 0;

    return Math.min(segundosTranscurridos, this.deltaTMaximoSegundos);
  }

  private registrarMuestra(deltaT: number): void {
    if (deltaT <= 0) return;

    this.muestrasDeDeltaT.push(deltaT);
    if (this.muestrasDeDeltaT.length > this.framesParaPromediarFps) {
      this.muestrasDeDeltaT.shift();
    }
  }

  /** FPS de la ventana = cuántos frames entraron dividido el tiempo que tardaron. */
  private calcularFps(): number {
    if (this.muestrasDeDeltaT.length === 0) return 0;

    const segundosDeLaVentana = this.muestrasDeDeltaT.reduce((suma, deltaT) => suma + deltaT, 0);
    return this.muestrasDeDeltaT.length / segundosDeLaVentana;
  }
}

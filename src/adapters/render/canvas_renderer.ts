export type EstiloDeDiagnostico = {
  readonly color: string;
  readonly fuente: string;
  readonly margen: number;
  readonly altoDeLinea: number;
};

/**
 * Todo lo que sabe de Canvas vive acá dentro.
 *
 * Recibe `fps` y `deltaT` sueltos y no el `Tick` de `engine/` a propósito: por
 * las reglas de dependencia, `adapters/` puede leer `domain/` y `actions/`,
 * pero no `engine/`. Cambiar la biblioteca de dibujo tiene que ser reescribir
 * este archivo y ninguno más.
 */
export class CanvasRenderer {
  constructor(
    private readonly context: CanvasRenderingContext2D,
    private readonly colorDeFondo: string,
    private readonly estiloDeDiagnostico: EstiloDeDiagnostico,
  ) {}

  limpiar(): void {
    const { width, height } = this.context.canvas;

    this.context.fillStyle = this.colorDeFondo;
    this.context.fillRect(0, 0, width, height);
  }

  dibujarDiagnostico(fps: number, deltaT: number): void {
    const { color, fuente, margen, altoDeLinea } = this.estiloDeDiagnostico;

    this.context.fillStyle = color;
    this.context.font = fuente;
    this.context.textBaseline = 'top';

    this.context.fillText(`FPS      ${fps.toFixed(1)}`, margen, margen);
    this.context.fillText(`delta t  ${(deltaT * 1000).toFixed(2)} ms`, margen, margen + altoDeLinea);
  }
}

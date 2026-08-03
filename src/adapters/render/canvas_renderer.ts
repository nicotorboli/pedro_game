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
    private readonly estiloDelMensaje: EstiloDelMensaje,
  ) {}

  limpiar(): void {
    const { width, height } = this.context.canvas;

    this.context.fillStyle = this.colorDeFondo;
    this.context.fillRect(0, 0, width, height);
  }

  /** Un renglón de texto centrado arriba: de quién es el turno y qué teclas usar. */
  dibujarMensaje(texto: string): void {
    const { color, fuente, margen } = this.estiloDelMensaje;

    this.context.fillStyle = color;
    this.context.font = fuente;
    this.context.textAlign = 'center';
    this.context.textBaseline = 'top';

    this.context.fillText(texto, this.context.canvas.width / 2, margen);
  }

  dibujarDiagnostico(fps: number, deltaT: number): void {
    const { color, fuente, margen, altoDeLinea } = this.estiloDeDiagnostico;

    this.context.fillStyle = color;
    this.context.font = fuente;
    this.context.textAlign = 'left';
    this.context.textBaseline = 'top';

    this.context.fillText(`FPS      ${fps.toFixed(1)}`, margen, margen);
    this.context.fillText(`delta t  ${(deltaT * 1000).toFixed(2)} ms`, margen, margen + altoDeLinea);
  }
}

export type EstiloDeDiagnostico = {
  readonly color: string;
  readonly fuente: string;
  readonly margen: number;
  readonly altoDeLinea: number;
};

export type EstiloDelMensaje = {
  readonly color: string;
  readonly fuente: string;
  readonly margen: number;
};

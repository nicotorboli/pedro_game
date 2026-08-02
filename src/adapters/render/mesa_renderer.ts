import type { CartaVisible, ManoVisible, VistaDeLaMesa } from '../../domain/vista_de_la_mesa';
import type { CartaRenderer } from './carta_renderer';

/** Cuántas cartas hay en la fila del centro: el mazo y el pozo. */
const PILAS_DEL_CENTRO = 2;

/**
 * Acomoda la mesa en tres filas: la mano del rival arriba, el mazo y el pozo
 * en el centro, y la mano propia abajo.
 *
 * Recibe una `VistaDeLaMesa` y no el `GameState`: las cartas que el jugador no
 * conoce llegan como `undefined`, así que dibujar un dorso no es una decisión
 * de este archivo, es la única opción que tiene. No puede filtrar mal lo que
 * nunca recibió.
 *
 * No dibuja cartas: se las pide a `CartaRenderer`. Acá vive el dónde, allá
 * el cómo.
 */
export class MesaRenderer {
  constructor(
    private readonly cartaRenderer: CartaRenderer,
    private readonly disposicionDeLaMesa: DisposicionDeLaMesa,
  ) {}

  dibujar(vista: VistaDeLaMesa, anchoDeLaPantalla: number, altoDeLaPantalla: number): void {
    const { separacionDelBorde } = this.disposicionDeLaMesa;

    const filaDeArriba = separacionDelBorde;
    const filaDelCentro = (altoDeLaPantalla - this.cartaRenderer.alto) / 2;
    const filaDeAbajo = altoDeLaPantalla - this.cartaRenderer.alto - separacionDelBorde;

    for (const mano of vista.manos) {
      const esLaPropia = mano.jugadorId === vista.jugadorQueMira;

      this.dibujarMano(mano, anchoDeLaPantalla, esLaPropia ? filaDeAbajo : filaDeArriba);
    }

    this.dibujarPilasDelCentro(vista, anchoDeLaPantalla, filaDelCentro);
  }

  /** Una mano centrada: cada posición boca arriba si vino carta, tapada si no. */
  private dibujarMano(mano: ManoVisible, anchoDeLaPantalla: number, y: number): void {
    const izquierda = this.izquierdaDeLaFila(mano.cartas.length, anchoDeLaPantalla);

    mano.cartas.forEach((carta, posicion) => {
      this.dibujarCartaVisible(carta, izquierda + posicion * this.paso, y);
    });
  }

  private dibujarCartaVisible(carta: CartaVisible, x: number, y: number): void {
    if (carta === undefined) {
      this.cartaRenderer.dibujarDorso(x, y);
      return;
    }

    this.cartaRenderer.dibujarFrente(carta, x, y);
  }

  /** El mazo central boca abajo y, al lado, la carta de arriba del pozo. */
  private dibujarPilasDelCentro(
    vista: VistaDeLaMesa,
    anchoDeLaPantalla: number,
    y: number,
  ): void {
    const izquierda = this.izquierdaDeLaFila(PILAS_DEL_CENTRO, anchoDeLaPantalla);

    if (vista.cartasEnElMazo > 0) {
      this.cartaRenderer.dibujarDorso(izquierda, y);
    }

    const cartaDelPozo = vista.cartaDeArribaDelPozo;
    if (cartaDelPozo === undefined) return;

    this.cartaRenderer.dibujarFrente(cartaDelPozo, izquierda + this.paso, y);
  }

  private izquierdaDeLaFila(cantidadDeCartas: number, anchoDeLaPantalla: number): number {
    const separaciones = (cantidadDeCartas - 1) * this.disposicionDeLaMesa.separacionEntreCartas;
    const anchoDeLaFila = cantidadDeCartas * this.cartaRenderer.ancho + separaciones;

    return (anchoDeLaPantalla - anchoDeLaFila) / 2;
  }

  /** De dónde a dónde va una carta hasta la siguiente de la misma fila. */
  private get paso(): number {
    return this.cartaRenderer.ancho + this.disposicionDeLaMesa.separacionEntreCartas;
  }
}

export type DisposicionDeLaMesa = {
  readonly separacionEntreCartas: number;
  readonly separacionDelBorde: number;
};

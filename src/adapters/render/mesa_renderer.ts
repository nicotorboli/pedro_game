import type { CartaVisible, ManoVisible, VistaDeLaMesa } from '../../domain/vista_de_la_mesa';
import type { CartaRenderer } from './carta_renderer';

/**
 * Lugares de la fila del centro: el mazo, el pozo y la carta robada.
 *
 * Son tres siempre, aunque todavía no se haya robado nada. Si la fila creciera
 * al robar, el mazo y el pozo se correrían de lugar en el medio del turno.
 */
const LUGARES_DEL_CENTRO = 3;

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

  /** El mazo boca abajo, la carta de arriba del pozo, y la robada si hay. */
  private dibujarPilasDelCentro(
    vista: VistaDeLaMesa,
    anchoDeLaPantalla: number,
    y: number,
  ): void {
    const izquierda = this.izquierdaDeLaFila(LUGARES_DEL_CENTRO, anchoDeLaPantalla);

    this.dibujarPila(vista.cartasEnElMazo > 0, undefined, izquierda, y);
    this.dibujarPila(
      vista.cartaDeArribaDelPozo !== undefined,
      vista.cartaDeArribaDelPozo,
      izquierda + this.paso,
      y,
    );
    this.dibujarPila(vista.hayCartaRobada, vista.cartaRobada, izquierda + this.paso * 2, y);
  }

  /**
   * Un lugar del centro, con sus tres estados posibles.
   *
   * En una mano, `undefined` quiere decir "carta tapada". Acá no alcanza con
   * eso: hay que distinguir el lugar que está vacío del que tiene una carta
   * que no puedo ver. Por eso `hayCarta` viene aparte de la carta.
   */
  private dibujarPila(hayCarta: boolean, carta: CartaVisible, x: number, y: number): void {
    if (!hayCarta) {
      this.cartaRenderer.dibujarLugarVacio(x, y);
      return;
    }

    this.dibujarCartaVisible(carta, x, y);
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

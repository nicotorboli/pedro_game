import type { GameState } from '../../domain/game_state';
import type { Jugador } from '../../domain/jugador';
import type { CartaRenderer } from './carta_renderer';

/** Cuántas cartas hay en la fila del centro: el mazo y el pozo. */
const PILAS_DEL_CENTRO = 2;

/**
 * Acomoda la mesa en tres filas: la mano del rival arriba, el mazo y el pozo
 * en el centro, y la mano propia abajo.
 *
 * Todas las cartas de las manos van boca abajo, incluida la propia. El modelo
 * de conocimiento —qué carta conoce cada jugador— entra en el paso 4; mostrar
 * las cuatro ahora sería dibujar algo que después hay que tapar.
 *
 * No dibuja cartas: se las pide a `CartaRenderer`. Acá vive el dónde, allá
 * el cómo.
 */
export class MesaRenderer {
  constructor(
    private readonly cartaRenderer: CartaRenderer,
    private readonly disposicionDeLaMesa: DisposicionDeLaMesa,
  ) {}

  dibujar(gameState: GameState, anchoDeLaPantalla: number, altoDeLaPantalla: number): void {
    const { separacionDelBorde } = this.disposicionDeLaMesa;

    const filaDeArriba = separacionDelBorde;
    const filaDelCentro = (altoDeLaPantalla - this.cartaRenderer.alto) / 2;
    const filaDeAbajo = altoDeLaPantalla - this.cartaRenderer.alto - separacionDelBorde;

    gameState.jugadores.forEach((jugador, posicion) => {
      this.dibujarMano(jugador, anchoDeLaPantalla, posicion === 0 ? filaDeAbajo : filaDeArriba);
    });

    this.dibujarPilasDelCentro(gameState, anchoDeLaPantalla, filaDelCentro);
  }

  /** Una mano, toda boca abajo, centrada horizontalmente. */
  private dibujarMano(jugador: Jugador, anchoDeLaPantalla: number, y: number): void {
    const izquierda = this.izquierdaDeLaFila(jugador.cantidadDeCartas, anchoDeLaPantalla);

    for (let posicion = 0; posicion < jugador.cantidadDeCartas; posicion++) {
      this.cartaRenderer.dibujarDorso(izquierda + posicion * this.paso, y);
    }
  }

  /** El mazo central boca abajo y, al lado, la carta de arriba del pozo. */
  private dibujarPilasDelCentro(gameState: GameState, anchoDeLaPantalla: number, y: number): void {
    const izquierda = this.izquierdaDeLaFila(PILAS_DEL_CENTRO, anchoDeLaPantalla);

    this.cartaRenderer.dibujarDorso(izquierda, y);

    const cartaDelPozo = gameState.cartaDeArribaDelPozo;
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

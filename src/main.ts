import { CanvasRenderer } from './adapters/render/canvas_renderer';
import { CartaRenderer } from './adapters/render/carta_renderer';
import {
  CARTA,
  DELTA_T_MAXIMO_SEGUNDOS,
  ESTILO_DE_DIAGNOSTICO,
  FRAMES_PARA_PROMEDIAR_FPS,
  MESA,
  PANTALLA,
} from './config/constantes';
import { Carta, REY, SOTA } from './domain/carta';
import { FrameClock } from './engine/frame_clock';
import { GameLoop } from './engine/game_loop';

/**
 * Una carta de cada palo, con números de uno y dos dígitos, para mirar el arte
 * placeholder. Es andamio del paso 2: se va cuando la mesa se dibuje desde el
 * `GameState` (paso 3).
 */
const CARTAS_DE_MUESTRA = [
  new Carta(1, 'oro'),
  new Carta(7, 'copa'),
  new Carta(SOTA, 'espada'),
  new Carta(REY, 'basto'),
];

/** El pegamento: arma las piezas, las conecta y arranca. Nada más. */

function arrancarElJuego(): void {
  const context = obtenerContextoDelCanvas('pantalla');

  const canvasRenderer = new CanvasRenderer(context, PANTALLA.colorDeFondo, ESTILO_DE_DIAGNOSTICO);
  const cartaRenderer = new CartaRenderer(context, CARTA);
  const frameClock = new FrameClock(DELTA_T_MAXIMO_SEGUNDOS, FRAMES_PARA_PROMEDIAR_FPS);

  const gameLoop = new GameLoop(frameClock, (alLlegarElFrame) => requestAnimationFrame(alLlegarElFrame), (tick) => {
    canvasRenderer.limpiar();
    dibujarLaMuestra(cartaRenderer, context.canvas.width, context.canvas.height);
    canvasRenderer.dibujarDiagnostico(tick.fps, tick.deltaT);
  });

  gameLoop.arrancar();
}

function obtenerContextoDelCanvas(idDelCanvas: string): CanvasRenderingContext2D {
  const canvas = document.getElementById(idDelCanvas);
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error(`No hay un <canvas> con id "${idDelCanvas}" en el HTML`);
  }

  const context = canvas.getContext('2d');
  if (context === null) {
    throw new Error('El navegador no devolvió un contexto 2D');
  }

  return context;
}

/** Una fila centrada con las cartas de muestra y, al final, el dorso. */
function dibujarLaMuestra(
  cartaRenderer: CartaRenderer,
  anchoDeLaPantalla: number,
  altoDeLaPantalla: number,
): void {
  const paso = CARTA.ancho + MESA.separacionEntreCartas;
  const cantidad = CARTAS_DE_MUESTRA.length + 1;
  const anchoDeLaFila = cantidad * CARTA.ancho + (cantidad - 1) * MESA.separacionEntreCartas;

  const izquierda = (anchoDeLaPantalla - anchoDeLaFila) / 2;
  const arriba = (altoDeLaPantalla - CARTA.alto) / 2;

  CARTAS_DE_MUESTRA.forEach((carta, posicion) => {
    cartaRenderer.dibujarFrente(carta, izquierda + posicion * paso, arriba);
  });

  cartaRenderer.dibujarDorso(izquierda + CARTAS_DE_MUESTRA.length * paso, arriba);
}

arrancarElJuego();

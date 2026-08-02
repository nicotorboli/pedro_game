import { CanvasRenderer } from './adapters/render/canvas_renderer';
import { CartaRenderer } from './adapters/render/carta_renderer';
import { MesaRenderer } from './adapters/render/mesa_renderer';
import {
  CARTA,
  DELTA_T_MAXIMO_SEGUNDOS,
  ESTILO_DE_DIAGNOSTICO,
  FRAMES_PARA_PROMEDIAR_FPS,
  JUGADOR_PROPIO,
  MESA,
  PANTALLA,
  REPARTO,
} from './config/constantes';
import { Baraja } from './domain/baraja';
import { GameState } from './domain/game_state';
import { VistaDeLaMesa } from './domain/vista_de_la_mesa';
import { FrameClock } from './engine/frame_clock';
import { GameLoop } from './engine/game_loop';

/** El pegamento: arma las piezas, las conecta y arranca. Nada más. */

function arrancarElJuego(): void {
  const context = obtenerContextoDelCanvas('pantalla');

  const canvasRenderer = new CanvasRenderer(context, PANTALLA.colorDeFondo, ESTILO_DE_DIAGNOSTICO);
  const mesaRenderer = new MesaRenderer(new CartaRenderer(context, CARTA), MESA);
  const frameClock = new FrameClock(DELTA_T_MAXIMO_SEGUNDOS, FRAMES_PARA_PROMEDIAR_FPS);

  const vistaDeLaMesa = VistaDeLaMesa.para(repartirLaRonda(), JUGADOR_PROPIO);

  const gameLoop = new GameLoop(frameClock, (alLlegarElFrame) => requestAnimationFrame(alLlegarElFrame), (tick) => {
    canvasRenderer.limpiar();
    mesaRenderer.dibujar(vistaDeLaMesa, context.canvas.width, context.canvas.height);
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

/**
 * `Math.random` entra acá y en ningún otro lado: el dominio recibe el azar
 * inyectado para que un test pueda pasarle una secuencia fija.
 */
function repartirLaRonda(): GameState {
  const baraja = Baraja.completa().mezclada(Math.random);

  return GameState.repartir(baraja, REPARTO);
}

arrancarElJuego();

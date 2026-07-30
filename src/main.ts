import { CanvasRenderer } from './adapters/render/canvas_renderer';
import {
  DELTA_T_MAXIMO_SEGUNDOS,
  ESTILO_DE_DIAGNOSTICO,
  FRAMES_PARA_PROMEDIAR_FPS,
  PANTALLA,
} from './config/constantes';
import { FrameClock } from './engine/frame_clock';
import { GameLoop } from './engine/game_loop';

/** El pegamento: arma las piezas, las conecta y arranca. Nada más. */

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

function arrancarElJuego(): void {
  const canvasRenderer = new CanvasRenderer(
    obtenerContextoDelCanvas('pantalla'),
    PANTALLA.colorDeFondo,
    ESTILO_DE_DIAGNOSTICO,
  );
  const frameClock = new FrameClock(DELTA_T_MAXIMO_SEGUNDOS, FRAMES_PARA_PROMEDIAR_FPS);

  const gameLoop = new GameLoop(frameClock, (alLlegarElFrame) => requestAnimationFrame(alLlegarElFrame), (tick) => {
    canvasRenderer.limpiar();
    canvasRenderer.dibujarDiagnostico(tick.fps, tick.deltaT);
  });

  gameLoop.arrancar();
}

arrancarElJuego();

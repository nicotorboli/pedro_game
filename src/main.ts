import { Teclado } from './adapters/input/teclado';
import { CanvasRenderer } from './adapters/render/canvas_renderer';
import { CartaRenderer } from './adapters/render/carta_renderer';
import { MesaRenderer } from './adapters/render/mesa_renderer';
import {
  CARTA,
  CONTROLES_POR_JUGADOR,
  DELTA_T_MAXIMO_SEGUNDOS,
  ESTILO_DEL_MENSAJE,
  ESTILO_DE_DIAGNOSTICO,
  FRAMES_PARA_PROMEDIAR_FPS,
  MESA,
  PANTALLA,
  REPARTO,
} from './config/constantes';
import { Baraja } from './domain/baraja';
import { GameState } from './domain/game_state';
import { VistaDeLaMesa } from './domain/vista_de_la_mesa';
import { FrameClock } from './engine/frame_clock';
import { GameLoop } from './engine/game_loop';
import { step } from './engine/step';

/** El pegamento: arma las piezas, las conecta y arranca. Nada más. */

function arrancarElJuego(): void {
  const context = obtenerContextoDelCanvas('pantalla');

  const canvasRenderer = new CanvasRenderer(
    context,
    PANTALLA.colorDeFondo,
    ESTILO_DE_DIAGNOSTICO,
    ESTILO_DEL_MENSAJE,
  );
  const mesaRenderer = new MesaRenderer(new CartaRenderer(context, CARTA), MESA);
  const frameClock = new FrameClock(DELTA_T_MAXIMO_SEGUNDOS, FRAMES_PARA_PROMEDIAR_FPS);

  const teclado = new Teclado(CONTROLES_POR_JUGADOR.map((controles) => controles.teclas));
  window.addEventListener('keydown', (evento) => teclado.registrar(evento.key));

  let gameState = repartirLaRonda();

  const gameLoop = new GameLoop(frameClock, (alLlegarElFrame) => requestAnimationFrame(alLlegarElFrame), (tick) => {
    gameState = step(gameState, teclado.drenar());

    // La vista se arma para el que tiene el turno: es multijugador local, así
    // que quien está mirando la pantalla es el que juega. Cuando pasa el turno,
    // las manos se dan vuelta solas y eso es el aviso de que cambió.
    const vistaDeLaMesa = VistaDeLaMesa.para(gameState, gameState.turnoDe);

    canvasRenderer.limpiar();
    mesaRenderer.dibujar(vistaDeLaMesa, context.canvas.width, context.canvas.height);
    canvasRenderer.dibujarMensaje(mensajeDelTurno(gameState.turnoDe));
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

function mensajeDelTurno(turnoDe: number): string {
  const ayuda = CONTROLES_POR_JUGADOR[turnoDe]?.ayuda ?? '';

  return `Turno del jugador ${turnoDe + 1}    ${ayuda}`;
}

arrancarElJuego();

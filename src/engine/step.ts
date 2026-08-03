import type { Accion } from '../actions/accion';
import type { GameState } from '../domain/game_state';
import { JugadaInvalida } from '../domain/jugada_invalida';

/**
 * Avanza la partida un frame: aplica las Acciones que llegaron, en orden, y
 * devuelve el estado resultante.
 *
 * Es la función que `arquitectura.md` viene prometiendo desde el paso 0.
 * Recibe datos y devuelve datos: no sabe de teclado, pantalla ni red, y por
 * eso el servidor y los clientes van a poder correr exactamente esta misma
 * función sobre el mismo estado.
 *
 * Todavía no recibe el delta t porque nada de lo que hace depende del tiempo.
 * Entra en el paso 14, con las animaciones.
 */
export function step(gameState: GameState, acciones: readonly Accion[]): GameState {
  return acciones.reduce(aplicarSiLasReglasLaPermiten, gameState);
}

/**
 * Una Acción que las reglas no permiten se descarta y la partida sigue.
 *
 * Acá está la razón de que `JugadaInvalida` sea una clase propia: apretar una
 * tecla fuera de turno no puede tirar el juego abajo, pero un `TypeError` sí
 * tiene que explotar y hacerse ver. Atrapar `Error` a secas escondería el
 * segundo junto con el primero.
 */
function aplicarSiLasReglasLaPermiten(gameState: GameState, accion: Accion): GameState {
  try {
    return gameState.aplicar(accion);
  } catch (error) {
    if (error instanceof JugadaInvalida) return gameState;

    throw error;
  }
}

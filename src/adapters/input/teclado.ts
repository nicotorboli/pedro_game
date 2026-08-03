import type { Accion, TipoDeAccion } from '../../actions/accion';

/**
 * Traduce teclas a Acciones. Es lo único del proyecto que sabe qué tecla hace qué.
 *
 * Recibe **un mapeo por jugador**, y la posición en la lista es el `JugadorId`.
 * Eso es multijugador local entero: un segundo set de teclas en el mismo
 * teclado produce Acciones del jugador 2, y el dominio no se entera de nada.
 *
 * No toca el DOM. `main` engancha el `keydown` y le pasa la tecla, igual que
 * le pasa `requestAnimationFrame` al `GameLoop`. Por eso el test le manda
 * teclas a mano, sin navegador.
 */
export class Teclado {
  private readonly accionesDelFrame: Accion[] = [];

  constructor(private readonly mapeosPorJugador: readonly MapeoDeTeclas[]) {}

  /** Anota la tecla si alguien la tiene asignada. Las demás se ignoran. */
  registrar(tecla: string): void {
    const teclaNormalizada = tecla.toLowerCase();

    this.mapeosPorJugador.forEach((mapeo, jugadorId) => {
      const tipo = mapeo[teclaNormalizada];
      if (tipo === undefined) return;

      this.accionesDelFrame.push({ jugadorId, tipo });
    });
  }

  /**
   * Devuelve lo que se apretó desde la última vez y vacía la cola.
   *
   * Vaciar es parte del contrato: las teclas llegan cuando el navegador
   * quiere, y el juego las consume una vez por frame. Si no se vaciara, la
   * misma tecla se aplicaría en todos los frames siguientes.
   */
  drenar(): readonly Accion[] {
    return this.accionesDelFrame.splice(0, this.accionesDelFrame.length);
  }
}

/** Qué Acción produce cada tecla, para un jugador. */
export type MapeoDeTeclas = Readonly<Record<string, TipoDeAccion | undefined>>;

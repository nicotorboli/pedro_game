import type { JugadorId } from './jugador_id';

export const ROBAR_DEL_MAZO = 'robar_del_mazo';
export const ROBAR_DEL_POZO = 'robar_del_pozo';
export const DESCARTAR = 'descartar';

/** Todo lo que un jugador puede pedir hoy. Crece con cada paso del plan. */
export const TIPOS_DE_ACCION = [ROBAR_DEL_MAZO, ROBAR_DEL_POZO, DESCARTAR] as const;

export type TipoDeAccion = (typeof TIPOS_DE_ACCION)[number];

/**
 * Una intención de un jugador, ya traducida a vocabulario del juego.
 *
 * El núcleo recibe Acciones y **nunca pregunta de dónde vinieron**. Por eso
 * `Accion(1, ROBAR_DEL_MAZO)` es la misma cosa para el juego venga de la tecla
 * M, de un segundo set de teclas en el mismo teclado (multijugador local), de
 * un mensaje de red o de un bot. Agregar cualquiera de esas fuentes no toca
 * ninguna regla.
 */
export type Accion = {
  readonly jugadorId: JugadorId;
  readonly tipo: TipoDeAccion;
};

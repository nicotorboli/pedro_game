/**
 * Identifica al jugador dentro de la partida.
 *
 * Vive en `actions/` y no en `domain/` por las reglas de dependencia: una
 * Acción tiene que decir de quién es, y `actions/` es la capa más profunda —
 * no puede importar `domain/`. Así que el id del jugador es vocabulario
 * compartido, y `domain/` lo importa desde acá.
 *
 * Que sea el mismo tipo en los dos lados es justamente el punto: el dominio
 * puede atribuir una jugada sin preguntar de qué teclado, red o bot salió.
 */
export type JugadorId = number;

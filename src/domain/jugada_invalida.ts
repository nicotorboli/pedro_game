/**
 * Una Acción que las reglas no permiten en este momento: robar dos veces,
 * descartar sin haber robado, jugar fuera de turno.
 *
 * Es un error del dominio y no de programación: quien la recibe decide qué
 * hacer. En un test se afirma que se lanzó; en el game loop se ignora y el
 * juego sigue, porque una tecla apretada a destiempo no puede tirar la
 * partida abajo. Por eso es una clase propia y no un `Error` pelado: quien
 * atrapa quiere atrapar *esto* y no cualquier cosa.
 */
export class JugadaInvalida extends Error {
  constructor(motivo: string) {
    super(motivo);
    this.name = 'JugadaInvalida';
  }
}

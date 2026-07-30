/**
 * Una fuente de azar: devuelve un número en el intervalo [0, 1).
 *
 * El dominio nunca llama a `Math.random()` por su cuenta. El azar entra
 * inyectado, por la misma razón que `GameLoop` recibe su planificador de
 * frames: una regla que decide sola no se puede testear. Con el azar como
 * parámetro, el test le pasa una secuencia fija y puede afirmar exactamente
 * cómo quedó la baraja.
 *
 * De regalo, esto es lo que va a permitir que servidor y clientes mezclen
 * igual a partir de la misma semilla cuando exista el multijugador online.
 */
export type Azar = () => number;

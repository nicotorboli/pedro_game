/**
 * Constantes de configuración. Ninguna capa las importa por su cuenta:
 * `main` las lee y se las inyecta a quien las necesita.
 */

/**
 * Tope del delta t, en segundos.
 *
 * Si la pestaña queda en segundo plano, el navegador deja de pedir frames y al
 * volver llega un salto enorme. Sin tope, ese salto se propaga a la lógica y
 * las cosas se teletransportan. Preferimos que el juego vaya "en cámara lenta"
 * un instante antes que dar un salto imposible.
 */
export const DELTA_T_MAXIMO_SEGUNDOS = 0.1;

/**
 * Cuántos frames se promedian para mostrar los FPS.
 *
 * Con el delta t de un solo frame el número tiembla y no se puede leer;
 * promediando media segundo queda estable sin dejar de reaccionar.
 */
export const FRAMES_PARA_PROMEDIAR_FPS = 30;

export const PANTALLA = {
  colorDeFondo: '#000000',
} as const;

export const ESTILO_DE_DIAGNOSTICO = {
  color: '#00ff88',
  fuente: '16px monospace',
  margen: 16,
  altoDeLinea: 22,
} as const;

/**
 * El arte placeholder de la baraja: medidas y colores, nada de formas.
 *
 * Las formas viven en `adapters/render/carta_renderer.ts`. Acá están los
 * números que se van a querer tocar mirando la pantalla.
 */
export const CARTA = {
  ancho: 120,
  alto: 180,
  radioDeEsquina: 10,
  grosorDelBorde: 2,
  margen: 12,
  fuenteDelNumero: 'bold 26px serif',
  colorDelFrente: '#f4ecd8',
  colorDelBorde: '#2b2b2b',
  colorDelDorso: '#8b1a1a',
  colorDelDibujoDelDorso: '#f4ecd8',
  coloresPorPalo: {
    oro: '#c8991b',
    copa: '#b03030',
    espada: '#2f5c9e',
    basto: '#4a7c3f',
  },
} as const;

export const MESA = {
  separacionEntreCartas: 24,
} as const;

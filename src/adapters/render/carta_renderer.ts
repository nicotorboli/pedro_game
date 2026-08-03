import type { Carta } from '../../domain/carta';
import type { Palo } from '../../domain/palo';

/** Qué tan grande es el símbolo del palo respecto del ancho de la carta. */
const PROPORCION_DEL_SIMBOLO = 0.22;

/**
 * Arte placeholder de la baraja: un rectángulo, el número y una forma por palo,
 * todo dibujado con primitivas de Canvas.
 *
 * Recibe la posición en píxeles y no sabe dónde va cada carta en la mesa: el
 * acomodo lo decide quien lo llama. Cuando en el paso 13 entren los sprites
 * reales, cambiar el arte tiene que ser reescribir este archivo y ninguno más.
 */
export class CartaRenderer {
  constructor(
    private readonly context: CanvasRenderingContext2D,
    private readonly estiloDeCarta: EstiloDeCarta,
  ) {}

  /** Cuánto ocupa una carta. Lo pregunta quien acomoda la mesa. */
  get ancho(): number {
    return this.estiloDeCarta.ancho;
  }

  get alto(): number {
    return this.estiloDeCarta.alto;
  }

  dibujarFrente(carta: Carta, x: number, y: number): void {
    const colorDelPalo = this.estiloDeCarta.coloresPorPalo[carta.palo];

    this.dibujarMarco(x, y, this.estiloDeCarta.colorDelFrente);
    this.dibujarNumero(carta.numero, x, y, colorDelPalo);
    this.dibujarSimboloDelPalo(carta.palo, x, y, colorDelPalo);
  }

  dibujarDorso(x: number, y: number): void {
    this.dibujarMarco(x, y, this.estiloDeCarta.colorDelDorso);
    this.dibujarTramaDelDorso(x, y);
  }

  /**
   * El contorno de un lugar de la mesa que existe pero está vacío.
   *
   * Sin esto, un hueco en la fila del centro se lee como un error de dibujo en
   * vez de como "acá va a ir la carta que robes".
   */
  dibujarLugarVacio(x: number, y: number): void {
    const { ancho, alto, radioDeEsquina, grosorDelBorde, colorDelLugarVacio } = this.estiloDeCarta;

    this.context.save();

    this.context.beginPath();
    this.context.roundRect(x, y, ancho, alto, radioDeEsquina);
    this.context.setLineDash([8, 6]);
    this.context.lineWidth = grosorDelBorde;
    this.context.strokeStyle = colorDelLugarVacio;
    this.context.stroke();

    this.context.restore();
  }

  private dibujarMarco(x: number, y: number, colorDeRelleno: string): void {
    const { ancho, alto, radioDeEsquina, grosorDelBorde, colorDelBorde } = this.estiloDeCarta;

    this.context.beginPath();
    this.context.roundRect(x, y, ancho, alto, radioDeEsquina);

    this.context.fillStyle = colorDeRelleno;
    this.context.fill();

    this.context.lineWidth = grosorDelBorde;
    this.context.strokeStyle = colorDelBorde;
    this.context.stroke();
  }

  private dibujarNumero(numero: number, x: number, y: number, color: string): void {
    const { margen, fuenteDelNumero } = this.estiloDeCarta;

    this.context.fillStyle = color;
    this.context.font = fuenteDelNumero;
    this.context.textAlign = 'left';
    this.context.textBaseline = 'top';
    this.context.fillText(String(numero), x + margen, y + margen);
  }

  private dibujarSimboloDelPalo(palo: Palo, x: number, y: number, color: string): void {
    const centroX = x + this.estiloDeCarta.ancho / 2;
    const centroY = y + this.estiloDeCarta.alto / 2;
    const radio = this.estiloDeCarta.ancho * PROPORCION_DEL_SIMBOLO;

    this.context.fillStyle = color;

    switch (palo) {
      case 'oro':
        return this.dibujarOro(centroX, centroY, radio);
      case 'copa':
        return this.dibujarCopa(centroX, centroY, radio);
      case 'espada':
        return this.dibujarEspada(centroX, centroY, radio);
      case 'basto':
        return this.dibujarBasto(centroX, centroY, radio);
    }
  }

  /** Una moneda: círculo lleno con un anillo del color de la carta adentro. */
  private dibujarOro(centroX: number, centroY: number, radio: number): void {
    this.context.beginPath();
    this.context.arc(centroX, centroY, radio, 0, Math.PI * 2);
    this.context.fill();

    this.context.beginPath();
    this.context.arc(centroX, centroY, radio * 0.55, 0, Math.PI * 2);
    this.context.strokeStyle = this.estiloDeCarta.colorDelFrente;
    this.context.lineWidth = radio * 0.18;
    this.context.stroke();
  }

  /** Un cáliz: boca ancha que se cierra hacia abajo, más tallo y pie. */
  private dibujarCopa(centroX: number, centroY: number, radio: number): void {
    this.context.beginPath();
    this.context.moveTo(centroX - radio, centroY - radio);
    this.context.lineTo(centroX + radio, centroY - radio);
    this.context.lineTo(centroX + radio * 0.35, centroY + radio * 0.15);
    this.context.lineTo(centroX - radio * 0.35, centroY + radio * 0.15);
    this.context.closePath();
    this.context.fill();

    this.context.fillRect(centroX - radio * 0.12, centroY + radio * 0.15, radio * 0.24, radio * 0.6);
    this.context.fillRect(centroX - radio * 0.7, centroY + radio * 0.75, radio * 1.4, radio * 0.22);
  }

  /**
   * Una hoja larga y angosta, con guarda corta y empuñadura.
   *
   * La guarda es deliberadamente más angosta que la hoja larga: si se acercan
   * de tamaño, la espada se lee como una cruz y se confunde con el basto.
   */
  private dibujarEspada(centroX: number, centroY: number, radio: number): void {
    const anchoDeLaHoja = radio * 0.2;
    const alturaDeLaGuarda = centroY + radio * 0.5;

    this.context.beginPath();
    this.context.moveTo(centroX, centroY - radio * 1.5);
    this.context.lineTo(centroX + anchoDeLaHoja, centroY - radio * 1.05);
    this.context.lineTo(centroX + anchoDeLaHoja, alturaDeLaGuarda);
    this.context.lineTo(centroX - anchoDeLaHoja, alturaDeLaGuarda);
    this.context.lineTo(centroX - anchoDeLaHoja, centroY - radio * 1.05);
    this.context.closePath();
    this.context.fill();

    this.context.fillRect(centroX - radio * 0.5, alturaDeLaGuarda, radio, radio * 0.18);
    this.context.fillRect(centroX - radio * 0.13, alturaDeLaGuarda, radio * 0.26, radio * 0.85);
  }

  /**
   * Un garrote: tronco que se ensancha hacia arriba, con dos muñones cortados.
   *
   * El ensanchamiento es lo que lo hace leerse como garrote. Con un tronco de
   * ancho parejo, los muñones parecen los brazos de una cruz.
   */
  private dibujarBasto(centroX: number, centroY: number, radio: number): void {
    this.context.save();
    this.context.translate(centroX, centroY);
    this.context.rotate(-Math.PI / 9);

    this.context.beginPath();
    this.context.moveTo(-radio * 0.42, -radio * 1.25);
    this.context.lineTo(radio * 0.42, -radio * 1.25);
    this.context.lineTo(radio * 0.16, radio * 1.3);
    this.context.lineTo(-radio * 0.16, radio * 1.3);
    this.context.closePath();
    this.context.fill();

    this.dibujarMunonDelBasto(-radio * 0.34, -radio * 0.45, -radio * 0.95, -radio * 0.85, radio);
    this.dibujarMunonDelBasto(radio * 0.3, radio * 0.1, radio * 0.9, -radio * 0.35, radio);

    this.context.restore();
  }

  /** Un muñón del garrote: un trazo grueso desde el tronco hacia afuera. */
  private dibujarMunonDelBasto(
    desdeX: number,
    desdeY: number,
    hastaX: number,
    hastaY: number,
    radio: number,
  ): void {
    this.context.beginPath();
    this.context.moveTo(desdeX, desdeY);
    this.context.lineTo(hastaX, hastaY);

    this.context.strokeStyle = this.context.fillStyle;
    this.context.lineWidth = radio * 0.3;
    this.context.lineCap = 'round';
    this.context.stroke();
    this.context.lineCap = 'butt';
  }

  /**
   * La trama de rombos del dorso.
   *
   * Se recorta al rectángulo interior antes de dibujar: así las diagonales se
   * cortan solas contra el margen y no hace falta calcular dónde termina cada una.
   */
  private dibujarTramaDelDorso(x: number, y: number): void {
    const { ancho, alto, margen, colorDelDibujoDelDorso, grosorDelBorde } = this.estiloDeCarta;

    this.context.save();

    this.context.beginPath();
    this.context.rect(x + margen, y + margen, ancho - margen * 2, alto - margen * 2);
    this.context.clip();

    this.context.strokeStyle = colorDelDibujoDelDorso;
    this.context.lineWidth = grosorDelBorde;
    this.context.beginPath();
    for (let desplazamiento = -alto; desplazamiento < ancho + alto; desplazamiento += margen) {
      this.context.moveTo(x + desplazamiento, y);
      this.context.lineTo(x + desplazamiento + alto, y + alto);
      this.context.moveTo(x + desplazamiento, y + alto);
      this.context.lineTo(x + desplazamiento + alto, y);
    }
    this.context.stroke();

    this.context.restore();
  }
}

export type EstiloDeCarta = {
  readonly ancho: number;
  readonly alto: number;
  readonly radioDeEsquina: number;
  readonly grosorDelBorde: number;
  readonly margen: number;
  readonly fuenteDelNumero: string;
  readonly colorDelFrente: string;
  readonly colorDelBorde: string;
  readonly colorDelDorso: string;
  readonly colorDelDibujoDelDorso: string;
  readonly colorDelLugarVacio: string;
  readonly coloresPorPalo: Readonly<Record<Palo, string>>;
};

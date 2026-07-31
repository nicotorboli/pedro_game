# Código fuente

Las capas y sus reglas de dependencia están en [docs/arquitectura.md](../docs/arquitectura.md).

| Carpeta | Responsabilidad |
| --- | --- |
| `domain/` | Estado, entidades y reglas. Cero I/O. No importa ninguna otra capa. |
| `actions/` | El vocabulario de Acciones. |
| `engine/` | Game loop, Delta T, máquina de estados. |
| `adapters/input/` | Teclado y mouse → Acción. |
| `adapters/render/` | Estado → pantalla. Aísla Canvas. |
| `adapters/audio/` | Eventos del juego → sonido. |
| `config/` | Constantes y datos. |
| `main.ts` | El pegamento: arma las piezas y arranca. |

Las carpetas vacías esperan a su paso del [plan](../docs/plan_implementacion.md).

## Convenciones

- **Todo archivo se lee de arriba hacia abajo, de lo general a lo particular.** Primero lo que el archivo *es* (la clase o la función principal), después los detalles que lo sostienen: helpers y tipos auxiliares. Quien abre el archivo entiende de qué se trata en las primeras líneas y sigue leyendo solo si necesita el detalle. En los tests, lo mismo: primero el `describe` con los casos, los helpers al final.
- **Las constantes son la excepción: van arriba de todo**, apenas debajo de los imports. Se buscan y se ajustan, no se leen de corrido.
- Un archivo por clase principal, y el nombre del archivo la nombra: `frame_clock.ts` → `FrameClock`.
- Las dependencias entran **inyectadas por constructor**, no importadas desde adentro. Por eso `CanvasRenderer` recibe su contexto y su estilo, y `GameLoop` recibe quién le da los frames: es lo que permite testear el loop sin navegador.

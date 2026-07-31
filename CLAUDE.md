# Convenciones de pedro_game

Complementan las convenciones generales. Acá van solo las propias de este proyecto.

## Orden dentro de cada archivo: top-down, sin excepciones

**Todo archivo se lee de arriba hacia abajo, de lo general a lo particular.**

Arriba va lo que el archivo *es*: la clase o la función principal. Abajo van los detalles que la sostienen, en el orden en que se los usa:

1. Imports
2. **Constantes del módulo** — única excepción a la regla, van arriba de todo
3. La clase o función principal
4. Los helpers que llama, cada uno debajo de quien lo usa
5. Tipos auxiliares
6. En `main.ts`, la invocación final

**Las constantes son la excepción y van arriba**, junto con el tipo que derive de ellas si lo hay. Se buscan y se ajustan, no se leen como parte del relato del archivo; tenerlas siempre en el mismo lugar vale más que la coherencia con el resto de la regla. Ejemplo: `src/domain/carta.ts` abre con `SOTA`, `NUMEROS` y `Numero`, y después viene `Carta`.

Ejemplos en el repo: `src/main.ts` (`arrancarElJuego` arriba, `obtenerContextoDelCanvas` abajo), `src/engine/game_loop.ts` (`GameLoop` arriba, el tipo `PlanificadorDeFrames` abajo).

**En los tests, igual:** las constantes arriba, después el `describe` con los casos, y los helpers al final. Quien abre el test quiere ver qué se verifica, no cómo se arma el andamio.

Funciona en TypeScript porque las declaraciones de funciones se izan, los tipos se borran en compilación y los cuerpos de clases y de `it()` se evalúan después de cargar el módulo.

## Arquitectura

Las capas y las reglas de dependencia están en [docs/arquitectura.md](docs/arquitectura.md).
La regla que manda: **`domain/` no importa ninguna otra capa**, y todo apunta hacia adentro.

## Cómo se avanza

Un paso del [plan de implementación](docs/plan_implementacion.md) = un objetivo = un commit,
con typecheck y tests verdes antes de pasar al siguiente.

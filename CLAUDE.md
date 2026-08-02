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

Ese documento describe el **diseño** y casi no cambia. Lo que existe hoy está en el
[UML del código](docs/uml.md): paquetes, clases y la secuencia de un frame.

## El UML se actualiza con el código, en el mismo commit

Si un paso **agrega una clase, cambia una firma pública o crea un import entre paquetes**,
hay que tocar **los dos** archivos del UML antes de commitear:

- `docs/uml.md` — los tres diagramas mermaid, que es lo que se lee en GitHub.
- `docs/uml.drawio` — las tres páginas equivalentes. Validar que siga siendo XML válido.

**Son dos archivos que dicen lo mismo, así que se desincronizan solos.** Y como `uml.md`
describe el código y no el diseño, uno que quedó viejo deja de ser confiable: no sirve ni
para leer el proyecto ni para entregar.

Si el paso solo cambió el cuerpo de un método, no hay nada que tocar.

**Ojo con no duplicar:** el grafo de dependencias de `arquitectura.md` significa "puede
importar a" (regla) y el de paquetes de `uml.md` significa "importa a, hoy" (hecho). No son
el mismo dato y no se copian entre sí; las flechas del segundo tienen que ser siempre un
subconjunto de las del primero.

## Cómo se avanza

Un paso del [plan de implementación](docs/plan_implementacion.md) = un objetivo = un commit,
con typecheck y tests verdes antes de pasar al siguiente.

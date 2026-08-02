# Arquitectura de Pedro

Cómo se organiza el código: qué capas hay, qué puede depender de qué, y por qué.

Este documento describe el **diseño**: lo que el código *debe* cumplir, y casi no cambia. Lo que
existe hoy —qué paquetes, qué clases, qué importa a qué de verdad— está en el
[UML del código](uml.md), que se actualiza con cada paso.

## Estado de las decisiones
- **Decidido:** la división en capas y las reglas de dependencia de este documento. No dependen del motor.
- **Decidido:** multijugador **local** en el alcance inicial; **online** queda como migración aditiva posterior (ver [Camino a multijugador online](#camino-a-multijugador-online)).
- **Decidido:** **TypeScript + Canvas 2D** como lenguaje y motor (ver [decisión de motor](decision_motor.md)). Define las extensiones de archivo y el contenido de `adapters/`, no la estructura: si la cátedra asigna otro motor, esta división de capas no cambia.

---

## La regla central: el núcleo es puro

Toda la lógica del juego se reduce a una función:

```
step(estado_actual, acciones, delta_t) -> estado_nuevo
```

Recibe datos y devuelve datos. **No sabe de teclado, pantalla, sonido ni red.**

### Por qué

1. **Habilita el multijugador online.** El servidor y los clientes corren el *mismo* núcleo sobre el mismo estado. Un servidor no tiene pantalla: si la lógica dibuja adentro, no se puede correr ahí y el multijugador exige reescribir todo.
2. **Hace los tests posibles.** Las reglas, el puntaje y las transiciones se testean pasando datos, sin abrir una ventana ni simular un teclado (Fase 8).
3. **Aísla el Delta T.** El tiempo entra como parámetro, no como una consulta al motor desde el medio de la lógica (Fase 3).

### Cómo se verifica que no se pudrió

**Si podés jugar una partida entera desde un test, sin abrir ventana, la arquitectura está sana.** Si para testear una regla necesitás inicializar la biblioteca gráfica, algo se filtró a `domain/` y hay que sacarlo.

---

## La abstracción clave: la Acción

El input **nunca** entra a la lógica como "se apretó la tecla W". Entra como un dato del dominio:

```
Accion(jugador_id, tipo)     ej.: Accion(1, MOVER_ARRIBA)
```

El núcleo recibe una lista de Acciones por frame y **no pregunta de dónde vino ninguna**. Gracias a eso, todos estos son la misma cosa para el juego:

| Fuente | Qué produce |
| --- | --- |
| Teclado del jugador 1 | `Accion(1, ...)` |
| Segundo set de teclas, mismo teclado | `Accion(2, ...)` → **multijugador local** |
| Un mensaje que llegó por la red | `Accion(2, ...)` → **multijugador online** |
| Un bot | `Accion(2, ...)` → **IA, Unidad 5** |

**Por eso agregar multijugador o IA no es un cambio de arquitectura: es una fuente de Acciones más.** Es la razón por la que este documento se puede escribir antes de elegir el motor.

### Consecuencia de diseño, desde el día 1

`GameState` guarda una **colección** de jugadores, no un jugador suelto, aunque al principio haya uno solo. Cambiar `jugador` por `jugadores` cuando ya hay reglas escritas encima toca todo; hacerlo de entrada no cuesta nada.

---

## Las capas

Traducción de las capas de las convenciones generales al dominio de un videojuego. No se inventan capas nuevas.

| Capa general | Acá | Responsabilidad |
| --- | --- | --- |
| Dominio | `domain/` | Estado, entidades, reglas, victoria y derrota. **Cero I/O.** |
| DTO (borde) | `net/dto/` | Forma serializada que viaja por la red. *Solo cuando exista online.* |
| Integración | `adapters/` | Todo lo externo: biblioteca gráfica, teclado, audio, sockets. |
| Service | `engine/` | Game loop, Delta T, máquina de estados del juego, orquestación. |
| Controller | `main` | El pegamento: arma las piezas y arranca. |

### Estructura de carpetas

```
src/
├── domain/          reglas y estado. No importa nada de las otras capas.
├── actions/         el vocabulario de Acciones.
├── engine/          game loop, Delta T, máquina de estados.
├── adapters/
│   ├── input/       teclado/gamepad -> Accion
│   ├── render/      GameState -> pantalla (aísla la biblioteca gráfica)
│   └── audio/       eventos del juego -> sonido
├── config/          constantes y datos (velocidades, tamaños, mapeo de teclas)
└── main             pegamento y punto de entrada

tests/
├── domain/          el grueso de los tests vive acá
└── engine/
```

`tests/` espeja `src/`. Las capas `domain/` y `engine/` deberían quedar cubiertas casi por completo; `adapters/` casi no se testea automáticamente (se prueba jugando).

---

## Reglas de dependencia

La flecha significa "**puede** importar a" — es un permiso, no una descripción. Qué importa a qué
hoy está en el [diagrama de paquetes](uml.md#paquetes-dónde-vive-cada-cosa), y sus flechas tienen
que ser siempre un subconjunto de estas.

```mermaid
graph TD
    main --> engine
    main --> adapters
    main --> config
    main --> domain
    engine --> domain
    engine --> actions
    adapters --> domain
    adapters --> actions
    domain --> actions
```

Leído como reglas:

- **`domain/` no importa ninguna otra capa.** Es el fondo de la pila. Si necesita algo de arriba, la responsabilidad está mal ubicada.
- **`main` importa `domain/` porque es quien construye.** Es el *composition root*: alguien tiene que crear la baraja inicial y el `GameState` para inyectárselos al resto, y ese alguien es el pegamento. Construir objetos de dominio no es lo mismo que tener reglas: en `main` no va ni una.
- **`adapters/` puede leer `domain/`** (el renderer necesita saber qué dibujar), pero **`domain/` nunca importa `adapters/`**. La dependencia va en un solo sentido.
- **Nadie importa `main`.**
- Si dos archivos se importan mutuamente, hay una responsabilidad mal ubicada — no se resuelve con un import diferido.

**El chequeo rápido:** buscar el nombre de la biblioteca gráfica dentro de `domain/` y `engine/`. Si aparece, se rompió la regla.

---

## Camino a multijugador online

Migración aditiva, sin big bang. Cuando llegue el momento:

**Se agrega:**
```
src/
├── net/
│   ├── dto/         forma serializada del estado y las acciones
│   ├── server       autoridad del estado: corre el núcleo y lo difunde
│   └── client       envía Acciones, recibe estado
```

**No se toca:** `domain/`, `actions/` ni `engine/`. Ese es el criterio de éxito de esta arquitectura — si al sumar red hay que abrir el dominio, el núcleo no era puro.

Notas para ese momento:
- El **DTO de red nunca es la clase de dominio**, aunque los campos coincidan. El dominio es la verdad; el DTO es una forma derivada para el borde.
- El **servidor es la autoridad** del estado. El cliente manda Acciones, no estados: si el cliente pudiera imponer estado, cualquiera hace trampa.
- La latencia y las desconexiones son problemas de `net/`, no del dominio.

---

## Relación con el plan y la materia

| Este documento | Plan | Programa |
| --- | --- | --- |
| Capas y estructura | Fase 2 | Unidad 1 · TP n° 3 |
| Núcleo puro y Delta T | Fase 3 | Unidad 1 |
| Acciones y máquina de estados | Fase 4 | Unidad 2 · TPs n° 4, 5, 6 |
| `adapters/render` y `adapters/audio` | Fase 5 | Unidad 3 |
| Testear `domain/` sin ventana | Fase 8 | Requisitos no funcionales |
| `net/` | — | Unidad 6 |

# UML del código

Cómo se ve el código que existe **hoy**: qué paquetes hay, qué clases viven adentro, y en qué
orden colaboran durante un frame.

Las capas y las reglas de dependencia están en [arquitectura.md](arquitectura.md) — ese documento
describe el **diseño**, que casi no cambia. Este describe el **código**, y se actualiza cuando el
código cambia.

Son tres diagramas, y cada uno contesta una pregunta que los otros dos no pueden:

| Diagrama | Contesta |
| --- | --- |
| [Paquetes](#paquetes-dónde-vive-cada-cosa) | ¿Dónde vive cada cosa y qué depende de qué? |
| [Clases](#clases-qué-hay-adentro-de-cada-paquete) | ¿Qué hay adentro de cada paquete? |
| [Secuencia](#secuencia-cómo-pasa-un-frame) | ¿En qué orden se hablan mientras el juego corre? |

El de clases muestra *quién conoce a quién*, pero no *cuándo*: mirando las cajas no se ve que cada
frame el loop le pregunta al reloj **antes** de avisarle al renderer. Esa pregunta solo la contesta
el de secuencia. Por eso están los tres y ninguno repite al otro.

## Los mismos diagramas, editables

[`uml.drawio`](uml.drawio) tiene las tres páginas en draw.io, con más detalle visual (capas
pintadas por color, notas al margen). Se abre en [app.diagrams.net](https://app.diagrams.net),
en la app de escritorio o con la extensión *Draw.io Integration* de VS Code.

**Cuál mantener:** el mermaid de este archivo es la versión que se lee en GitHub sin abrir nada, y
la que conviene tocar en un cambio chico. El `.drawio` es para cuando querés acomodar el dibujo a
mano o exportarlo para una entrega. Como son dos archivos que dicen lo mismo, **se desincronizan
solos**: si cambiás uno, cambiá el otro en el mismo commit. Si alguna vez molesta, draw.io importa
mermaid directo (*Arrange → Insert → Advanced → Mermaid*), así que se puede regenerar el `.drawio`
desde el mermaid en vez de editarlo a mano.

---

## Paquetes: dónde vive cada cosa

Cada caja es una carpeta de `src/`. Cada flecha es un `import` que **existe hoy** en el código.

```mermaid
graph TD
    main["<b>main.ts</b><br/>arrancarElJuego"]
    engine["<b>engine/</b><br/>FrameClock · GameLoop"]
    render["<b>adapters/render/</b><br/>CanvasRenderer · CartaRenderer<br/>MesaRenderer"]
    config["<b>config/</b><br/>constantes"]
    domain["<b>domain/</b><br/>Carta · Baraja · Palo · Azar<br/>Jugador · GameState"]

    actions["<b>actions/</b><br/><i>vacío</i>"]
    input["<b>adapters/input/</b><br/><i>vacío</i>"]
    audio["<b>adapters/audio/</b><br/><i>vacío</i>"]

    main --> engine
    main --> render
    main --> config
    main --> domain
    render --> domain

    classDef vacio stroke-dasharray:6 4,color:#888,fill:none
    class actions,input,audio vacio
```

### Qué se lee acá

**A `domain/` le entran flechas y no le sale ninguna.** `MesaRenderer` lee el `GameState` para saber
qué hay en la mesa, `CartaRenderer` lee `Carta` y `Palo` para saber qué forma dibujar, y `main`
reparte la ronda. Ninguna de las tres cosas es una grieta: la dependencia va en un solo sentido,
hacia adentro. La grieta sería una flecha saliendo de `domain/`, y esa es la que hay que mirar en
cada paso.

**`domain/` ya manda lo que se ve.** Desde el paso 3 la pantalla no dibuja datos inventados: dibuja
el `GameState`. Ese es el momento en que la arquitectura empieza a pagar — `Math.random` entra una
sola vez, en `main`, y las reglas del reparto se testean sin abrir una ventana.

**Todas las flechas salen de `main.ts`, salvo una.** `adapters/render/` → `domain/` es la excepción,
y es la que la regla permite: el que dibuja necesita saber qué está dibujando. Lo que sigue sin
pasar es `engine/` ↔ `adapters/`: no se conocen, se encuentran arriba, en el pegamento.

**Tres carpetas vacías.** `actions/` espera al paso 5 (el vocabulario de Acciones), `adapters/input/`
al 5 también, `adapters/audio/` al 15. Están creadas de entrada para que cada archivo nuevo tenga
adónde ir sin discutir dónde va.

### Este grafo no es el de arquitectura.md

Se parecen, y es a propósito que sean dos:

| | [arquitectura.md](arquitectura.md#reglas-de-dependencia) | Acá |
| --- | --- | --- |
| La flecha significa | **puede** importar a | **importa** a, hoy |
| Qué es | una regla, normativa | un hecho, descriptivo |
| Cuándo cambia | casi nunca | en cada paso |

**Las flechas de acá siempre tienen que ser un subconjunto de las de allá.** Si aparece una que la
regla no permite, se rompió la arquitectura. Que falten, en cambio, es normal: significa que
todavía no llegamos a ese paso. Comparar los dos grafos es la forma más rápida de ver cuánto del
diseño está construido.

---

## Clases: qué hay adentro de cada paquete

```mermaid
classDiagram
    direction LR

    class Carta {
        +Numero numero
        +Palo palo
        +number valor
        +boolean esSotaDeOro
        +esIgualA(Carta) boolean
        +toString() string
    }

    class Baraja {
        +readonly Carta[] cartas
        +completa()$ Baraja
        +desde(Carta[])$ Baraja
        +number cantidad
        +number valorTotal
        +mezclada(Azar) Baraja
        +tomar(number) TomaDeCartas
    }

    class TomaDeCartas {
        <<type>>
        +readonly Carta[] tomadas
        +Baraja resto
    }

    class Jugador {
        +JugadorId id
        +readonly Carta[] mano
        +number cantidadDeCartas
    }

    class GameState {
        +readonly Jugador[] jugadores
        +Baraja mazo
        +readonly Carta[] pozo
        +repartir(Baraja, jugadores, cartasPorJugador)$ GameState
        +Carta cartaDeArribaDelPozo
    }

    class Azar {
        <<type>>
        () number
    }

    class Palo {
        <<type>>
        oro | copa | espada | basto
    }

    class Numero {
        <<type>>
        1..9 | SOTA | CABALLO | REY
    }

    class FrameClock {
        -number tiempoDelFrameAnteriorMs
        -number[] muestrasDeDeltaT
        +avanzar(number) Tick
    }

    class Tick {
        <<type>>
        +number deltaT
        +number fps
    }

    class GameLoop {
        -boolean corriendo
        +arrancar() void
        +detener() void
    }

    class PlanificadorDeFrames {
        <<type>>
        (alLlegarElFrame) void
    }

    class CanvasRenderer {
        -CanvasRenderingContext2D context
        +limpiar() void
        +dibujarDiagnostico(fps, deltaT) void
    }

    class CartaRenderer {
        -CanvasRenderingContext2D context
        -EstiloDeCarta estiloDeCarta
        +dibujarFrente(Carta, x, y) void
        +dibujarDorso(x, y) void
    }

    class EstiloDeCarta {
        <<type>>
        medidas · colores · fuente
    }

    class MesaRenderer {
        -CartaRenderer cartaRenderer
        -DisposicionDeLaMesa disposicionDeLaMesa
        +dibujar(GameState, ancho, alto) void
    }

    class main {
        <<entrypoint>>
        arrancarElJuego() void
    }

    Baraja o-- "48" Carta : contiene
    Baraja ..> Azar : recibe para mezclar
    Baraja ..> TomaDeCartas : devuelve
    Carta ..> Palo
    Carta ..> Numero

    GameState o-- "2..4" Jugador : quiénes juegan
    GameState --> Baraja : el mazo central
    GameState o-- Carta : el pozo
    Jugador o-- "4" Carta : la mano

    GameLoop --> FrameClock : le pide la medición
    GameLoop ..> PlanificadorDeFrames : recibe inyectado
    FrameClock ..> Tick : devuelve

    MesaRenderer --> CartaRenderer : le pide cada carta
    MesaRenderer ..> GameState : lee qué hay en la mesa
    CartaRenderer ..> Carta : lee qué dibujar
    CartaRenderer ..> Palo : elige la forma
    CartaRenderer ..> EstiloDeCarta : recibe inyectado

    main ..> GameLoop : arma
    main ..> FrameClock : arma
    main ..> CanvasRenderer : arma
    main ..> MesaRenderer : arma
    main ..> CartaRenderer : arma
    main ..> Baraja : mezcla
    main ..> GameState : reparte la ronda
```

### Cómo leer el diagrama

- **Rombo (`o--`)**: `Baraja` *contiene* cartas. Es composición: las cartas son parte de la baraja.
- **Flecha llena (`-->`)**: `GameLoop` *tiene* un `FrameClock` como colaborador permanente.
- **Flecha punteada (`..>`)**: dependencia de paso — lo recibe por parámetro o lo usa una vez.
- **`$`**: método estático. `Baraja.completa()` se llama sin tener una baraja.
- **`<<type>>`**: no es una clase, es un tipo de TypeScript. Se borra al compilar; existe solo para
  que el compilador y quien lee sepan qué forma tiene el dato.

### Lo que el diagrama muestra sin decirlo

**Nadie construye a nadie salvo `main`.** Todas las flechas "arma" salen del mismo lugar. Cada clase
recibe sus dependencias por constructor, así que en un test se le puede pasar otra cosa.

**`CartaRenderer` sí conoce `Carta`, `CanvasRenderer` no conoce `Tick`.** No es una inconsistencia,
son las dos mitades de la misma regla: `adapters/` puede leer `domain/`, pero no `engine/`. Por eso
`CartaRenderer` recibe la `Carta` entera y `CanvasRenderer` recibe `fps` y `deltaT` como números
sueltos, aunque `main` los saque de un `Tick`.

**`CanvasRenderer` y `MesaRenderer` no se conocen.** `main` obtiene el contexto del canvas una vez y
se lo pasa a los dos. Ninguno llama al otro: el orden en que se dibuja —fondo, mesa, diagnóstico— lo
decide `main`.

**`MesaRenderer` es el único que usa a `CartaRenderer`, y es la única flecha llena de `adapters/`.**
Uno sabe *dónde* va cada carta y el otro *cómo* se dibuja. Por eso `MesaRenderer` le pregunta el
`ancho` y el `alto`, en vez de que las medidas se copien en dos lados: la carta es la que sabe
cuánto mide.

**`GameState` es el único con rombo hacia dos lados.** Contiene a los jugadores y al pozo
(composición: son parte del estado), pero al mazo lo *tiene* con flecha llena, porque una `Baraja`
existe por su cuenta — la de `main` es la misma clase antes de repartir.

---

## Secuencia: cómo pasa un frame

El navegador avisa que llegó un frame, `GameLoop` le pregunta al `FrameClock` cuánto tiempo pasó,
y le entrega esa medición a quien esté escuchando. Hoy el que escucha es la función que `main`
armó, y lo único que hace es dibujar.

```mermaid
sequenceDiagram
    participant Navegador as requestAnimationFrame
    participant Loop as GameLoop
    participant Clock as FrameClock
    participant AlTick as alTick (la arma main)
    participant Canvas as CanvasRenderer
    participant Mesa as MesaRenderer
    participant Cartas as CartaRenderer

    Loop->>Navegador: pedirProximoFrame()
    Navegador-->>Loop: llegó el frame (tiempoActualMs)
    Loop->>Clock: avanzar(tiempoActualMs)
    Clock-->>Loop: Tick { deltaT, fps }
    Loop->>AlTick: alTick(tick)
    AlTick->>Canvas: limpiar()
    AlTick->>Mesa: dibujar(gameState, ancho, alto)
    Mesa->>Cartas: dibujarDorso(x, y) ×9
    Mesa->>Cartas: dibujarFrente(cartaDelPozo, x, y)
    AlTick->>Canvas: dibujarDiagnostico(fps, deltaT)
    Loop->>Navegador: pedirProximoFrame()
```

El lazo se cierra solo: cada frame pide el siguiente. `detener()` corta la cadena.

**`alTick` no es una clase**, es la función que `main` arma y le inyecta al loop. La puse como
participante porque es donde se decide el orden de dibujo: fondo, mesa, diagnóstico. Ese orden
importa —el diagnóstico se dibuja último para que quede encima— y no vive en ningún renderer.

**El `gameState` se reparte una sola vez, antes de arrancar el loop.** No aparece en el diagrama
porque no pasa nada con él durante el frame: se dibuja y nada más. Cuando existan las jugadas
(paso 5), acá va a aparecer el `step(estado, acciones, deltaT)` que devuelve el estado siguiente.

**Lo importante es lo que *no* aparece:** `GameLoop` no nombra a `requestAnimationFrame` ni al
canvas. Recibe un `PlanificadorDeFrames` y una función `alTick`, y quién los llena lo decide `main`.
Por eso el test le pasa un planificador falso, dispara frames a mano y verifica el loop sin abrir
un navegador.

Las nueve cartas boca abajo son las dos manos más el mazo. En el paso 4, cuando entre el modelo de
conocimiento, dos de las de abajo pasan a dibujarse con `dibujarFrente`.

---

## Cuándo se actualiza este documento

Cuando un paso del [plan de implementación](plan_implementacion.md) agrega una clase, cambia una
firma pública o crea un `import` entre paquetes que antes no existía. Si el paso solo cambió el
cuerpo de un método, acá no hay nada que tocar.

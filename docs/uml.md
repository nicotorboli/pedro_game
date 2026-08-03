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
    engine["<b>engine/</b><br/>FrameClock · GameLoop · step"]
    render["<b>adapters/render/</b><br/>CanvasRenderer · CartaRenderer<br/>MesaRenderer"]
    input["<b>adapters/input/</b><br/>Teclado"]
    config["<b>config/</b><br/>constantes"]
    domain["<b>domain/</b><br/>Carta · Baraja · Palo · Azar · Jugador<br/>GameState · VistaDeLaMesa · JugadaInvalida"]
    actions["<b>actions/</b><br/>Accion · JugadorId"]

    audio["<b>adapters/audio/</b><br/><i>vacío</i>"]

    main --> engine
    main --> render
    main --> input
    main --> config
    main --> domain
    engine --> domain
    engine --> actions
    render --> domain
    input --> actions
    domain --> actions

    classDef vacio stroke-dasharray:6 4,color:#888,fill:none
    class audio vacio
```

### Qué se lee acá

**A `domain/` le entran flechas y no le sale ninguna.** `MesaRenderer` lee la `VistaDeLaMesa`,
`CartaRenderer` lee `Carta` y `Palo` para saber qué forma dibujar, y `main` reparte la ronda.
Ninguna de las tres cosas es una grieta: la dependencia va en un solo sentido, hacia adentro. La
grieta sería una flecha saliendo de `domain/`, y esa es la que hay que mirar en cada paso.

**`domain/` ya manda lo que se ve, y decide cuánto se ve.** Desde el paso 3 la pantalla dibuja el
estado en vez de datos inventados; desde el paso 4 dibuja una **vista censurada** de ese estado. El
renderer no recibe el `GameState`, así que no puede filtrar mal lo que nunca le llegó.

**`actions/` es el fondo de la pila, más abajo que `domain/`.** Le apuntan `domain/`, `engine/` y
`adapters/input/`, y no le sale ninguna flecha. Tuvo una consecuencia concreta: `JugadorId` tuvo que
mudarse de `domain/` a `actions/`, porque una Acción tiene que decir de quién es y `actions/` no
puede importar `domain/`. Es vocabulario compartido, y su lugar es abajo de todo.

**`engine/` y `adapters/` siguen sin conocerse.** El `step` está en `engine/` y el `Teclado` en
`adapters/input/`; se encuentran arriba, en `main`, que le pasa al primero lo que produce el
segundo. Ninguno de los dos nombra al otro.

**Queda una sola carpeta vacía**, `adapters/audio/`, que espera al paso 15.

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
        +ReadonlySet~number~ posicionesConocidas
        +number cantidadDeCartas
        +conoce(posicion) boolean
    }

    class GameState {
        +readonly Jugador[] jugadores
        +Baraja mazo
        +readonly Carta[] pozo
        +JugadorId turnoDe
        +Carta cartaRobada
        +repartir(Baraja, Reparto)$ GameState
        +Carta cartaDeArribaDelPozo
        +aplicar(Accion) GameState
    }

    class Accion {
        <<type>>
        +JugadorId jugadorId
        +TipoDeAccion tipo
    }

    class TipoDeAccion {
        <<type>>
        robar_del_mazo | robar_del_pozo
        descartar
    }

    class JugadaInvalida {
        <<error>>
        las reglas no la permiten ahora
    }

    class Reparto {
        <<type>>
        cantidadDeJugadores · cartasPorJugador
        cartasQueSeMiran
    }

    class VistaDeLaMesa {
        +JugadorId jugadorQueMira
        +JugadorId turnoDe
        +readonly ManoVisible[] manos
        +number cartasEnElMazo
        +Carta cartaDeArribaDelPozo
        +boolean hayCartaRobada
        +CartaVisible cartaRobada
        +para(GameState, JugadorId)$ VistaDeLaMesa
    }

    class ManoVisible {
        <<type>>
        +JugadorId jugadorId
        +readonly CartaVisible[] cartas
    }

    class CartaVisible {
        <<type>>
        Carta | undefined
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

    class step {
        <<function>>
        step(GameState, Accion[]) GameState
    }

    class Teclado {
        -MapeoDeTeclas[] mapeosPorJugador
        -Accion[] accionesDelFrame
        +registrar(tecla) void
        +drenar() readonly Accion[]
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
        +dibujar(VistaDeLaMesa, ancho, alto) void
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
    GameState ..> Reparto : recibe las medidas
    Jugador o-- "4" Carta : la mano

    GameState ..> Accion : la aplica si las reglas la permiten
    GameState ..> JugadaInvalida : lanza si no
    Accion ..> TipoDeAccion

    VistaDeLaMesa ..> GameState : censura
    VistaDeLaMesa o-- ManoVisible : una por jugador
    ManoVisible o-- CartaVisible : una por posición

    step ..> GameState : lo hace avanzar
    step ..> JugadaInvalida : la ignora, el resto explota
    Teclado ..> Accion : traduce teclas a

    GameLoop --> FrameClock : le pide la medición
    GameLoop ..> PlanificadorDeFrames : recibe inyectado
    FrameClock ..> Tick : devuelve

    MesaRenderer --> CartaRenderer : le pide cada carta
    MesaRenderer ..> VistaDeLaMesa : lee lo que se puede ver
    CartaRenderer ..> Carta : lee qué dibujar
    CartaRenderer ..> Palo : elige la forma
    CartaRenderer ..> EstiloDeCarta : recibe inyectado

    main ..> GameLoop : arma
    main ..> FrameClock : arma
    main ..> CanvasRenderer : arma
    main ..> MesaRenderer : arma
    main ..> CartaRenderer : arma
    main ..> Teclado : arma y le engancha el keydown
    main ..> Baraja : mezcla
    main ..> GameState : reparte la ronda
    main ..> step : lo llama cada frame
    main ..> VistaDeLaMesa : la arma para el del turno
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

**`MesaRenderer` no tiene ninguna flecha hacia `GameState`, y eso es el paso 4 entero.** La única
que sale hacia el estado es la de `VistaDeLaMesa`, que lo *censura*. El renderer recibe
`CartaVisible`, que es `Carta | undefined`: cuando una carta está tapada, el `undefined` no es una
marca que haya que respetar, es que la carta no está. Dibujar el dorso deja de ser una regla a
cumplir y pasa a ser la única opción disponible.

Esa misma flecha es la que después alimenta al bot (paso 17, recibe la vista y por eso no puede
hacer trampa) y al servidor (paso 18, manda la vista y no el estado). El DTO de red va a derivar de
`VistaDeLaMesa`, no de `GameState`.

**`Teclado` y `step` no se conocen, y ninguno de los dos conoce al otro extremo.** `Teclado` produce
`Accion` y no sabe qué hace el juego con ellas; `step` consume `Accion` y no sabe de dónde salieron.
Se tocan solo a través del tipo `Accion`, que vive más abajo que los dos. Por eso agregar un bot o
la red no es un cambio de arquitectura: es otra cosa que produce `Accion`.

**`JugadaInvalida` tiene dos flechas y ese es el punto.** `GameState` la lanza; `step` la atrapa
—solo a ella— y sigue. Una tecla apretada fuera de turno no puede tirar la partida abajo, pero un
`TypeError` sí tiene que explotar. Si `step` atrapara `Error` a secas, escondería el segundo junto
con el primero.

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
    participant Teclas as Teclado
    participant Step as step
    participant Vista as VistaDeLaMesa
    participant Mesa as MesaRenderer

    Loop->>Navegador: pedirProximoFrame()
    Navegador-->>Loop: llegó el frame (tiempoActualMs)
    Loop->>Clock: avanzar(tiempoActualMs)
    Clock-->>Loop: Tick { deltaT, fps }
    Loop->>AlTick: alTick(tick)
    AlTick->>Teclas: drenar()
    Teclas-->>AlTick: [Accion, …] (y queda vacío)
    AlTick->>Step: step(gameState, acciones)
    Step-->>AlTick: gameState nuevo
    AlTick->>Vista: para(gameState, gameState.turnoDe)
    Vista-->>AlTick: la mesa ya censurada
    AlTick->>Mesa: dibujar(vista, ancho, alto)
    Loop->>Navegador: pedirProximoFrame()
```

El lazo se cierra solo: cada frame pide el siguiente. `detener()` corta la cadena.

**`alTick` no es una clase**, es la función que `main` arma y le inyecta al loop. La puse como
participante porque es donde se decide el orden de dibujo: fondo, mesa, diagnóstico. Ese orden
importa —el diagnóstico se dibuja último para que quede encima— y no vive en ningún renderer.

**Ahora el frame tiene las tres partes de siempre: entrada, lógica, salida.** `drenar()` junta lo
que pidió el jugador, `step` lo convierte en un estado nuevo, y recién ahí se dibuja. El estado se
reparte una sola vez, al arrancar; de ahí en más cada frame lo reemplaza por el siguiente.

**`drenar()` devuelve y vacía en la misma llamada.** No es un detalle: las teclas llegan cuando el
navegador quiere y el juego las consume una vez por frame. Si la cola no se vaciara, un solo toque
de `M` se aplicaría en todos los frames siguientes y robaría el mazo entero en un segundo.

**La vista se rearma en cada frame, para el jugador del turno.** Por eso al descartar las manos se
dan vuelta solas: no hay código de presentación que lo maneje, es el censurado haciendo su trabajo
sobre un `jugadorQueMira` distinto.

Todavía falta el `deltaT` en la firma de `step`: nada de lo que hace depende del tiempo hasta las
animaciones del paso 14. Agregarlo ahora sería un parámetro sin usar — el compilador, con
`noUnusedParameters`, no lo dejaría pasar.

**Lo importante es lo que *no* aparece:** `GameLoop` no nombra a `requestAnimationFrame` ni al
canvas. Recibe un `PlanificadorDeFrames` y una función `alTick`, y quién los llena lo decide `main`.
Por eso el test le pasa un planificador falso, dispara frames a mano y verifica el loop sin abrir
un navegador.

Se ven tres cartas: las dos que el jugador conoce de su mano y la de arriba del pozo — más la que
haya robado, si robó. El resto sale por `dibujarDorso`, y las del rival ni siquiera llegaron al
renderer.

---

## Cuándo se actualiza este documento

Cuando un paso del [plan de implementación](plan_implementacion.md) agrega una clase, cambia una
firma pública o crea un `import` entre paquetes que antes no existía. Si el paso solo cambió el
cuerpo de un método, acá no hay nada que tocar.

# Decisión de motor y tecnología

Entregable de la Fase 2 del [plan inicial](plan_inicial.md) y del **TP n° 3**, que pide "asegurar el motor de videojuego a implementar" y reconocer su interfaz e implementación.

## ⚠️ Verificar antes de escribir código

El programa de la materia habla del **"motor asignado"** (TP n° 7: *"se testean en el motor asignado"*). Eso sugiere que **la cátedra define el motor, no el alumno**. Antes de invertir en esta decisión, confirmar con Julieta Lombardelli si hay un motor obligatorio.

Si lo hay, gana el de la cátedra sin discusión: la [arquitectura](arquitectura.md) está pensada justamente para que el motor sea reemplazable — vive entero en `adapters/`, y el dominio no lo conoce.

Segundo punto a confirmar: **que un juego de cartas sea aceptable como proyecto final** (ver [Riesgos](#riesgos-de-elegir-un-juego-de-cartas)).

---

## Decisión

**TypeScript + Canvas 2D en el navegador**, sin framework de juego. Vite para desarrollo y build, Vitest para tests.

## Por qué

### Lo que este juego SÍ necesita

Pedro es **por turnos, sin física y sin tiempo real**. Lo que de verdad pide es:

| Necesidad real | Por qué el navegador |
| --- | --- |
| Dibujar cartas (imágenes) y detectar clicks | Es exactamente para lo que sirve Canvas |
| Interfaz clara con mucha información | HTML/CSS alrededor del canvas, gratis |
| **Multijugador online después** | **El motivo más fuerte: el mismo código de dominio corre en el servidor (Node) y en el cliente.** Se escribe una vez |
| Que otros lo prueben (testeo subjetivo, Fase 8) | Se comparte un link. No instalan nada |
| Que la cátedra lo corrija | Abre el link y juega |

Ese punto del multijugador es decisivo. Elegiste "local ahora, online después": con web, migrar es agregar WebSockets y **reusar** `domain/` tal cual. Con cualquier otra opción, el servidor hay que escribirlo en un lenguaje distinto o resolver sockets a mano — y ahí la lógica de reglas termina duplicada en dos lados, que es la peor forma de tener bugs.

### Lo que necesita el bot rival (Unidad 5)

Un bot bueno en Pedro no usa redes neuronales: **simula**. Inventa versiones plausibles de lo que no ve, juega cada una hasta el final y elige la acción que salió mejor en promedio (Monte Carlo). Eso significa ejecutar el `step()` de `domain/` miles de veces por turno.

Que el bot esté en el mismo lenguaje que las reglas no es comodidad, es correctitud: **el bot importa `domain/` y lo llama en un loop**. En dos lenguajes habría que reescribir las reglas para el simulador, y dos implementaciones de las mismas reglas se desincronizan — arreglás un bug en una y la otra sigue mintiendo.

La performance no es problema: Pedro es por turnos, y miles de simulaciones de una mano de 4 cartas en JS son decenas de milisegundos. Sería otra discusión en un juego de tiempo real.

**La dificultad se regula con información, no con cómputo.** Los tres niveles usan el mismo algoritmo de decisión; lo único que cambia es cuánto recuerda el bot:

| Nivel | Qué sabe |
| --- | --- |
| **Fácil** | Sus 2 cartas iniciales, y las va olvidando con el tiempo |
| **Medio** | El modelo de conocimiento tal cual, sin olvido |
| **Difícil** | Además cuenta el pozo y deduce del rival: si levantó un 2 del pozo, tiene un 2 y sabe en qué posición |

El bot **nunca** recibe más estado que un humano. Uno que espía no es difícil, es tramposo, y además invalida la prueba del modelo de conocimiento (Paso 17).

Si alguna vez quisieras entrenar una red con aprendizaje por refuerzo, Python sería el rey — pero el flujo normal ahí es entrenar offline y exportar los pesos a JSON para que TypeScript haga solo la inferencia. El juego sigue siendo TypeScript.

### Por qué sin framework de juego

El programa evalúa **game loop, Delta T y backbuffering** (Unidad 1 y 3). Un framework te los resuelve y te esconde justo lo que la materia quiere que entiendas. Escribiendo el loop a mano con `requestAnimationFrame` y calculando el Delta T vos, el TP demuestra el concepto en lugar de delegarlo. Para un juego de cartas el costo de hacerlo a mano es bajísimo.

## Opciones descartadas

| Opción | Por qué no |
| --- | --- |
| **Python + pygame** | La alternativa más seria, y la más simple para aprender. Se cae por el multijugador: el servidor habría que armarlo con sockets a mano, y distribuirlo exige que el otro instale Python y dependencias. Para un juego de acción lo elegiría; para cartas + online, no. |
| **Godot** | Motor completo para lo que este juego no usa: física, colisiones, escenas 2D/3D. Impone su estructura de nodos, que pelea contra mantener el dominio puro — que es justo lo que la materia evalúa. |
| **Unity** | Todo lo anterior, más pesado, y con licencia y curva de aprendizaje que no se justifican acá. |
| **Solo HTML/CSS/DOM, sin canvas** | Sería lo más simple para cartas, pero no hay game loop ni Delta T ni sprites propiamente dichos, y el TP se queda sin la mitad de los conceptos de las Unidades 1 y 3. |

## Costo honesto de esta decisión

Tus convenciones están escritas en Python (`*_service.py`, `MetadataService`). En TypeScript se traducen bien —tipos explícitos, capas, DTOs con factory, todo aplica igual— pero **vas a estar aprendiendo el lenguaje además del juego**. Si preferís pelear una sola batalla por vez, pygame es una elección defendible y la arquitectura no cambia; lo único que perdés es el camino cómodo al multijugador online.

## Riesgos de elegir un juego de cartas

Independiente del motor, y conviene saberlo ahora:

- **Unidad 4 (física y colisiones)** no aparece naturalmente. Se cubre igual, y de forma legítima: las **animaciones de cartas** que viajan del mazo a la mano son MRU con Delta T, y **detectar sobre qué carta hiciste click es un bounding box**. Pero hay que hacerlo a propósito, no sale solo.
- **Unidad 5 (IA)** se cubre con un **bot rival**: decidir si conviene cambiar una carta desconocida es un problema de decisión bajo incertidumbre, y encaja con el comportamiento estocástico del programa.
- **Unidad 6** queda cubierta de sobra con el multijugador en red.

Ambas cosas están contempladas como pasos en [plan_implementacion.md](plan_implementacion.md).

## Y para los juegos que vengan después

Esta decisión se toma para Pedro, pero pensando en que no sea el único juego:

**Lo que TypeScript cubre bien:** todo lo 2D — cartas, puzzles, tablero, roguelikes, plataformas. Cuando Canvas a mano quede chico, el ecosistema ya es TypeScript: **Phaser** para 2D con física y tilemaps, **PixiJS** para render pesado, **Three.js** o **Babylon.js** para 3D en navegador. Entran como una capa dentro de `adapters/render/` sin tocar el dominio. Y la distribución por link no la gana nadie.

**Dónde va a convenir cambiar:** para 3D en serio, o para publicar en consola o mobile nativo, la industria está en **Godot** o **Unity** (C#) y Unreal (C++). Ese salto es normal y esperable; no es un fracaso de esta decisión.

**Lo que se transfiere no es el lenguaje, es la arquitectura.** Game loop, Delta T, Acciones como vocabulario del dominio, núcleo puro, máquina de estados: eso se escribe igual en Godot, Unity o pygame, y es lo que la materia evalúa. El lenguaje se aprende en semanas; esos conceptos son los que llevan años.

**TypeScript → C# es un salto corto.** Ambos son tipados estáticos, de familia C, con clases, interfaces y genéricos. Aprender TypeScript ahora es preparación concreta para Unity o Godot más adelante — bastante más que si arrancaras por Python.

## Stack concreto

| Herramienta | Para qué | Por qué esa |
| --- | --- | --- |
| **TypeScript** | Lenguaje | Tipos explícitos en parámetros y retornos, como pide la convención. En un juego de información oculta, el compilador te avisa si mezclás "carta" con "carta conocida". |
| **Vite** | Dev server y build | Cero configuración, recarga instantánea. Ves el cambio al toque, que es como querés trabajar. |
| **Canvas 2D** | Dibujo | Nativo del navegador, sin dependencias. |
| **Vitest** | Tests | Corre los tests de `domain/` sin navegador ni ventana. |

Ninguna dependencia de juego. `domain/`, `actions/` y `engine/` van a ser **TypeScript puro**, sin un solo import de biblioteca.

# Requisitos del juego Pedro

## Descripción general

**Pedro** es un juego de cartas por turnos con **información oculta**, para 2 a 4 jugadores, con baraja española de 48 cartas. Cada jugador tiene 4 cartas boca abajo y **conoce solo 2 de las suyas**. Gana quien termine con la menor suma de puntos.

Pertenece a la familia de juegos tipo *Cabo* / *Golf*. La tensión del juego no está en la habilidad motriz sino en la **memoria y el riesgo**: cambiás una carta que no conocés apostando a que la nueva sea más baja, y tratás de recordar qué carta tiene cada uno.

- **Género:** cartas, por turnos, información oculta.
- **Jugadores:** 2 a 4 (arranca en 2).
- **Objetivo del jugador:** terminar la ronda con la suma más baja, y el juego con el acumulado más bajo.
- **Plataforma objetivo:** ver [decision_motor.md](decision_motor.md).

---

## Reglas

### Valores de las cartas

Baraja española de 48 cartas (oro, copa, espada, basto), sin comodines. **Se juega con la versión que incluye el 8 y el 9**, así que cada palo tiene doce cartas.

| Carta | Valor |
| --- | --- |
| As a 9 | Su número (as = 1) |
| Sota (10) | 10 |
| Caballo (11) | 11 |
| Rey (12) | 12 |
| **Sota de oro** | **0** (excepción) |

> **Invariante para tests:** la suma de valores de la baraja completa es **302** (78 por palo × 4 = 312, menos 10 por la sota de oro). Sirve como test de que la baraja se construye bien.

### Preparación

1. Se reparten **4 cartas boca abajo** a cada jugador: es su mazo personal.
2. Cada jugador mira **solo 2 de sus 4 cartas**. Las otras 2 no las conoce ni él.
3. Con el resto se arma el **mazo central**.
4. Se da vuelta la primera carta: inicia el **pozo de descarte** (boca arriba).

### El turno

El jugador en turno:

1. **Roba una carta**, eligiendo entre:
   - la de arriba del **pozo de descarte** (la ve antes de tomarla), o
   - la de arriba del **mazo central** (no la ve hasta robarla).
2. **Decide**:
   - **intercambiarla** por una de sus 4 cartas — incluso una que no conoce, y **sin ver** cuál está tirando —, o
   - **descartarla** directamente.
3. La carta descartada queda boca arriba y disponible antes de pasar el turno.
4. Si nadie la toma, el turno pasa al siguiente jugador.

### Descarte por coincidencia

**En cualquier momento, no hace falta que sea tu turno.**

Si la carta de arriba del pozo tiene **el mismo número** que una carta de tu mazo, podés tirar esa carta tuya para sacártela de encima.

- **Si acertás:** te descartás de esa carta. Menos cartas = menos puntos.
- **Si fallás:** penalización — sumás una carta extra a tu mazo.

Es la única mecánica de **reflejos** del juego, y la única que rompe el orden de turnos.

### Cartas especiales

| Carta | Efecto |
| --- | --- |
| **11 · Caballo** | Robás, sin ver, una carta del mazo de cualquier otro jugador. |
| **12 · Rey** | Mirás una de tus propias cartas que no conocías. |

### Corte (fin de ronda)

En su turno, en lugar de jugar normalmente, un jugador puede **cortar**:

- Se revelan las cartas de todos y se suman los puntos.
- **Gana la ronda quien tenga la suma más baja**, haya cortado o no.
- **No hay penalización** para quien corta y no gana.

### Reposición del mazo central

Cuando el mazo central se queda sin cartas: se toman todas las del pozo **menos la última** (que sigue boca arriba en juego), se mezclan y forman el nuevo mazo.

### Fin del juego

Se juega por rondas sucesivas. Los puntos de cada ronda se suman al acumulado. Se define un **puntaje límite**; cuando un jugador lo alcanza o supera, el juego termina. **Gana el acumulado más bajo.**

---

## Decisiones abiertas

Las reglas dejan estos puntos sin definir. **Anoto el valor por defecto que voy a implementar** para no frenar el desarrollo; si alguno no es como se juega en tu mesa, se cambia (están todos aislados en la capa de dominio).

| # | Punto ambiguo | Default que implemento |
| --- | --- | --- |
| 1 | ¿Cuándo se dispara el efecto del 11 y del 12? | Solo al robarla **del mazo central**; se activa y después se descarta. Tomarla del pozo no activa nada. |
| 2 | Con el 11, ¿la carta robada al rival se suma a mi mazo (quedo con 5)? | **Intercambio ciego 1 a 1**: le doy una mía y me llevo una suya. Mantiene los conteos parejos. |
| 3 | Si dos jugadores tiran a la vez en el descarte por coincidencia | Gana el primero en registrar la acción. El segundo, si su carta ya no coincide, **falla y recibe penalización**. |
| 4 | Al fallar, ¿de dónde sale la carta de penalización? | Del **mazo central**, boca abajo. La carta que tiraste **vuelve a tu mazo**. |
| 5 | "Disponible para que la agarre cualquiera antes de pasar turno" | Lo interpreto como **el descarte por coincidencia**, no como un mecanismo aparte de robar fuera de turno. |
| 6 | ¿Se puede cortar en la primera vuelta? | **No.** Cortar se habilita recién cuando todos jugaron al menos un turno. |
| 7 | Empate en la suma más baja | **Empatan**: los dos ganan la ronda. |
| 8 | Puntaje límite del juego | **100**, configurable en `config/`. |

---

## Modelado: el estado incluye el conocimiento

Un detalle que define la arquitectura y es fácil pasar por alto:

**El estado del juego no es solo "qué carta tiene cada jugador", sino también "qué sabe cada jugador".** Un jugador conoce 2 cartas al inicio, aprende una más con el Rey, aprende la que roba del pozo (la vio), y *pierde* conocimiento cuando le roban con el Caballo.

Consecuencias:

- El dominio modela explícitamente **qué cartas conoce cada jugador**. Sin eso no se puede dibujar bien la pantalla ni programar un bot.
- **Para multijugador online**, el servidor **nunca** manda el estado completo a un cliente: manda una vista censurada, donde las cartas que ese jugador no conoce vienen ocultas. Si mandara todo, cualquiera lee las cartas ajenas abriendo la consola del navegador.
- Eso es exactamente la regla de que **el DTO es una forma derivada para el borde, no el modelo de dominio**: acá el DTO no solo cambia de forma, además *esconde* información según a quién se la manda.

---

## Requisitos funcionales

- [ ] Repartir 4 cartas a cada jugador y dejar que cada uno mire 2.
- [ ] Robar del mazo central o del pozo de descarte.
- [ ] Intercambiar la carta robada por una propia, o descartarla.
- [ ] Descarte por coincidencia, con penalización si falla.
- [ ] Efecto del Caballo (11) y del Rey (12).
- [ ] Cortar, revelar y calcular la suma de cada jugador.
- [ ] Reponer el mazo central con el pozo cuando se agota.
- [ ] Rondas sucesivas con puntaje acumulado y fin de juego por límite.
- [ ] Multijugador local (2 a 4 jugadores en el mismo dispositivo).
- [ ] Mostrar al jugador solo la información que le corresponde.

## Requisitos no funcionales

- [ ] Reglas testeables sin abrir una ventana (ver [arquitectura.md](arquitectura.md)).
- [ ] Núcleo del juego independiente de la biblioteca gráfica.
- [ ] Se ejecuta con un solo comando, documentado en el README.
- [ ] Documentado el porqué de las decisiones, no solo el qué.

## Alcance mínimo jugable

Una ronda completa, 2 jugadores locales, con: repartir, mirar 2, robar, intercambiar o descartar, cortar y ver quién ganó. **Sin** cartas especiales, **sin** descarte por coincidencia y **sin** puntaje acumulado.

Todo lo demás se suma encima, en el orden de [plan_implementacion.md](plan_implementacion.md).

## Fuera de alcance por ahora

- Multijugador online (queda preparado, ver [arquitectura.md](arquitectura.md)).
- Bots / IA.
- Persistencia de partidas y estadísticas históricas.

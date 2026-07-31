# Plan de implementación de Pedro

Los pasos concretos para construir el juego. Refina las fases de [plan_inicial.md](plan_inicial.md) con las reglas ya definidas en [requisitos_juego.md](requisitos_juego.md).

## Cómo se trabaja

**Un paso = un objetivo = un commit.** Cada paso termina con algo que se puede **ver o correr**, verificado antes de pasar al siguiente. Ningún paso deja el juego roto.

Cada paso de abajo dice:
- **Ves:** qué aparece en pantalla al terminarlo.
- **Verifica:** cómo sabés que está bien.

## Hitos

| Hito | Paso | Qué significa |
| --- | --- | --- |
| 🎯 **Alcance mínimo jugable** | 7 | Una ronda completa de punta a punta, 2 jugadores |
| 🎯 **Reglas completas** | 11 | Todas las reglas del juego implementadas |
| 🎯 **Juego presentable** | 16 | Con arte, sonido y pulido |
| 🎯 **Cubre toda la materia** | 18 | Con IA y multijugador online |

---

# Parte 1 · Que funcione

## Paso 0 · Esqueleto y game loop
Proyecto con Vite + TypeScript + Vitest. Estructura de carpetas de [arquitectura.md](arquitectura.md). Game loop a mano con `requestAnimationFrame` y **cálculo del Delta T**.

- **Ves:** una pantalla en negro con los FPS y el delta t dibujados en pantalla.
- **Verifica:** el delta t se mantiene estable; los FPS no se disparan.
- *Unidad 1 · TP n° 3*

## Paso 1 · La baraja
Dominio puro, sin nada en pantalla: `Carta`, `Palo`, valores, la excepción de la sota de oro, construir las 48 cartas, mezclar.

- **Ves:** tests verdes (todavía nada en pantalla — es el único paso así).
- **Verifica:** `test_sota_de_oro_vale_cero`, `test_baraja_tiene_48_cartas`, `test_valor_total_de_la_baraja_es_302`.
- *Empieza el núcleo puro*

## Paso 2 · La primera carta en pantalla 🎨
Dibujar una carta con **arte placeholder**: un rectángulo con el número y el palo hechos con formas. Y el dorso.

- **Ves:** una carta y un dorso en pantalla.
- **Verifica:** se distingue el frente del dorso de un vistazo.
- *Acá arranca el arte*

## Paso 3 · Repartir
`GameState` con 2 jugadores, 4 cartas cada uno, mazo central y pozo. Dibujar la mesa completa con placeholders.

- **Ves:** una mesa de juego: tus 4 cartas, las 4 del rival, el mazo y el pozo.
- **Verifica:** al repartir, las cartas salen del mazo y no se repiten.

## Paso 4 · Mirar 2 cartas
El modelo de **conocimiento** del jugador: qué cartas conoce cada uno.

- **Ves:** 2 de tus cartas boca arriba, 2 con el dorso. Las del rival, todas con dorso.
- **Verifica:** un test que confirma que el estado del rival **no** expone sus cartas a tu vista.

## Paso 5 · Robar y descartar
El turno mínimo: robás del mazo o del pozo, y descartás. Sin intercambio todavía.

- **Ves:** podés robar y tirar; el pozo cambia; el turno pasa al otro jugador.
- **Verifica:** robar del pozo te muestra la carta antes; del mazo, no.

## Paso 6 · Intercambiar
Cambiar la carta robada por una propia, sin ver cuál estás tirando.

- **Ves:** elegís una de tus 4 posiciones y la carta se cambia.
- **Verifica:** la carta que sale va al pozo; tu conocimiento de esa posición se actualiza.

## Paso 7 · Cortar 🎯
Cortar, revelar todo, sumar y decidir quién ganó la ronda.

- **Ves:** **una ronda completa de punta a punta.** Es el primer momento en que Pedro es un juego jugable.
- **Verifica:** las sumas dan bien; gana la más baja aunque no haya cortado.
- *Hito: alcance mínimo jugable*

---

# Parte 2 · Que esté completo

## Paso 8 · Reponer el mazo
Cuando el mazo central se agota, se rebaraja el pozo (menos la última carta).

- **Ves:** partidas largas que ya no se traban.
- **Verifica:** no se pierden ni duplican cartas al rebarajar (la suma total sigue siendo consistente).

## Paso 9 · Descarte por coincidencia
La mecánica de reflejos, fuera de turno, con penalización si fallás.

- **Ves:** podés tirar una carta cuando coincide el número, en cualquier momento.
- **Verifica:** acertar te saca la carta; fallar te suma una del mazo y te devuelve la tuya.

## Paso 10 · Cartas especiales
Caballo (11) y Rey (12), según las decisiones abiertas de [requisitos_juego.md](requisitos_juego.md).

- **Ves:** al robar un Rey podés espiar una carta tuya; con el Caballo, intercambiás a ciegas con un rival.
- **Verifica:** el efecto se dispara solo robando del mazo central, no del pozo.

## Paso 11 · Rondas y puntaje acumulado 🎯
Rondas sucesivas, acumulado por jugador, límite de 100 y fin de juego.

- **Ves:** **el juego completo**, de la primera ronda hasta que alguien llega al límite.
- **Verifica:** el acumulado suma bien entre rondas; el juego termina cuando corresponde.
- *Hito: reglas completas*

## Paso 12 · 3 y 4 jugadores
Generalizar la mesa y el reparto.

- **Ves:** partidas de hasta 4.
- **Verifica:** los tests de reglas pasan igual con 2, 3 y 4.

---

# Parte 3 · Que se vea y se escuche

## Paso 13 · Arte de la baraja 🎨
Reemplazar los placeholders por sprites reales de la baraja española: los 48 frentes y el dorso.

- **Ves:** el juego con cartas de verdad.
- **Verifica:** se leen bien en el tamaño real de la mesa.
- *Unidad 3 · TP n° 7*

## Paso 14 · Animaciones 🎨
Las cartas **viajan** entre el mazo, la mano y el pozo, con movimiento atado al **Delta T** (MRU), no a los frames. Detección de clicks por **bounding box**.

- **Ves:** el juego deja de ser instantáneo y se siente físico.
- **Verifica:** la animación dura lo mismo con FPS distintos.
- *Unidad 4 · TP n° 7*

## Paso 15 · Sonido 🔊
Efectos disparados por **eventos del juego**: repartir, robar, descartar, coincidencia acertada, fallada, corte, fin de ronda.

- **Ves (escuchás):** el juego responde con sonido a cada acción.
- **Verifica:** el sonido lo dispara el evento del dominio, no el código de dibujo.
- *Unidad 3 · TP n° 8*

## Paso 16 · Pulido 🎯
Pantalla de inicio, pantalla de fin de ronda con el detalle de puntos, pantalla de fin de juego, y feedback claro de a quién le toca.

- **Ves:** un juego terminado, no un prototipo.
- **Verifica:** alguien que nunca lo jugó entiende qué hacer sin que le expliques.
- *Hito: juego presentable · Unidad 2, TPs n° 4 y 5*

---

# Parte 4 · Extras que cubren la materia

## Paso 17 · Bot rival 🤖
Un jugador automático: decidir si cambiar una carta desconocida es una decisión bajo incertidumbre.

- **Ves:** podés jugar solo contra la máquina.
- **Verifica:** el bot no hace trampa — recibe **la misma vista censurada** que un jugador humano. Es la prueba de fuego del modelo de conocimiento.
- *Unidad 5*

## Paso 18 · Multijugador online 🌐
Se agrega `net/`. **No se toca `domain/`, `actions/` ni `engine/`.**

- **Ves:** jugás con alguien en otra computadora.
- **Verifica:** el servidor manda a cada cliente **solo lo que ese jugador puede saber**.
- *Unidad 6*

---

## Sobre el arte y el sonido

Querés ver el arte y el sonido crecer de a poco, así que van en **dos tiempos**:

1. **Placeholder desde el paso 2.** Formas simples, legibles, hechas con código. Sirven para jugar y para que veas algo en pantalla desde el principio.
2. **Arte real desde el paso 13**, cuando las mecánicas ya no se mueven.

**Por qué no el arte lindo desde el principio:** hasta el paso 12, la mesa cambia de forma en casi cada paso (entran cartas especiales, más jugadores, animaciones). El arte hecho antes se tira. Los placeholders no duelen cuando se tiran.

**Si querés adelantarlo igual**, se puede: el arte vive entero en `adapters/render/` y cambiarlo no toca ni una regla. El costo es rehacerlo, no romper nada. Decime y lo movemos.

## Mapa con la materia

| Parte | Pasos | Unidades | TPs |
| --- | --- | --- | --- |
| 1 · Que funcione | 0 – 7 | 1, 2 | 3 |
| 2 · Que esté completo | 8 – 12 | 2 | 4, 5, 6 |
| 3 · Que se vea y escuche | 13 – 16 | 3, 4 | 7, 8, 9 |
| 4 · Extras | 17 – 18 | 5, 6 | 10 |

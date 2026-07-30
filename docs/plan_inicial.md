# Plan inicial para construir Pedro

## Objetivo
Crear el videojuego Pedro desde cero con una estructura ordenada, documentación básica y buenas prácticas de programación, cubriendo los conceptos que evalúa la materia (ver [programa_materia.md](programa_materia.md)).

## Estado actual
- Repositorio creado, con `docs/`, `src/` y `tests/`.
- Programa de la materia y bibliografía documentados.
- **Pendiente para arrancar:** la idea del juego y la elección del motor. Todo lo demás de este plan ya está definido y no depende de esas dos cosas.

## Cómo se arranca cuando llegue la idea
Dos decisiones desbloquean el resto, en este orden:

1. **La idea del juego** → se completa [requisitos_juego.md](requisitos_juego.md) (Fase 1). Sin esto no se elige bien el motor: un juego de plataformas 2D, uno por turnos y uno de puzzle no piden lo mismo.
2. **El motor / tecnología** → se decide en la Fase 2, ya sabiendo qué necesita el juego. El TP n° 3 de la materia pide "asegurar el motor a implementar", así que la decisión se documenta con su justificación.

Recién después se toca código.

## Principios de trabajo
- **Un paso, un objetivo, funcionando antes de seguir.** El cambio más chico que deje algo ejecutable, verificado, antes de pasar al siguiente.
- **Un paso, un commit** chico, con un mensaje que cuente una sola historia.
- Separar lógica del juego · presentación · datos y configuración, y no mezclarlas.
- Modelar con objetos según el game design: dominio, comportamiento con polimorfismo, flujo interactivo con estados (Unidad 2).
- Documentar el **por qué** de cada decisión, no solo el qué.

---

## Fase 1: definir la idea del juego
**Bloqueada: espera la idea.** Cubre TP n° 1 y n° 2 (concepto y género).

1. Escribir una descripción breve del juego: qué hace el jugador y por qué es divertido.
2. Definir el objetivo principal del jugador.
3. Identificar género, mecánicas principales y reglas.
4. Definir condiciones de victoria y derrota.
5. Definir la plataforma objetivo: PC, web o móvil.
6. Recortar el alcance a una versión mínima jugable, y anotar aparte lo que queda para después.

### Entregable
[requisitos_juego.md](requisitos_juego.md) completo: nombre, idea general, objetivo, reglas, mecánicas, condiciones de fin y alcance mínimo. Es el documento que se consulta durante todo el desarrollo.

---

## Fase 2: elegir el motor y armar la arquitectura base
Cubre Unidad 1 y TP n° 3.

1. Elegir motor/tecnología según lo que pida el juego, y anotar por qué se descartaron las otras opciones.
2. Instalarlo y dejar andando un "hola mundo" que abra una ventana.
3. Escribir la guía de ejecución en el README: cómo instalar dependencias y cómo correr el juego.
4. Definir los componentes del juego a partir del game design: jugador, escenario, controles, estados, puntuación.
5. Definir la estructura de carpetas dentro de `src/` según esos componentes.

### Entregable
Proyecto que se ejecuta con un comando y abre una ventana vacía. Decisión de motor documentada.

---

## Fase 3: game loop y movimiento
Cubre Unidad 1 (game loop, Delta T) y Unidad 2 (captura de I/O).

1. Implementar el ciclo principal: entrada → actualización → dibujado.
2. Usar **Delta T** para que la velocidad no dependa de los FPS de la máquina.
3. Capturar y mapear el input a acciones del juego (no leer teclas sueltas desde la lógica).
4. Mover al personaje en pantalla con ese input.

### Entregable
Un personaje que se mueve, a la misma velocidad en cualquier máquina.

---

## Fase 4: máquinas de estado y eventos
Cubre Unidad 2 y TPs n° 4, 5 y 6.

1. Diagramar los estados del juego (inicio, jugando, pausa, fin) y sus transiciones.
2. Implementar esa máquina de estados; que agregar un estado nuevo no obligue a tocar los existentes.
3. Modelar el comportamiento de las entidades con polimorfismo, no con cadenas de `if` por tipo.
4. Implementar el sistema de eventos del juego (colisión, puntaje, muerte, fin de nivel).
5. Manejar errores con excepciones específicas, no con un catch genérico.
6. Agregar niveles o progresión, si el juego los tiene.

### Entregable
Juego navegable de punta a punta: pantalla inicial → partida → fin → volver a empezar.

---

## Fase 5: gráficos y sonido
Cubre Unidad 3 y TPs n° 7 y 8.

1. Reemplazar las formas de prueba por sprites.
2. Animar por cuadros, con la animación atada al Delta T y no a la cantidad de frames.
3. Aislar el uso de la biblioteca gráfica detrás de una capa propia, para que la lógica no dependa de ella.
4. Agregar sonido: efectos disparados por eventos del juego, y música de fondo si corresponde.

### Entregable
Juego con identidad visual y sonora propia, y la lógica todavía independiente de la biblioteca gráfica.

---

## Fase 6: física y colisiones
Cubre Unidad 4.

1. Representar posición y velocidad con vectores.
2. Implementar movimiento y aceleración (MRU y variantes que pida el juego).
3. Detectar colisiones con **bounding boxes**; usar pixel perfect solo donde se note la diferencia.
4. Corregir colisiones: definir si el enfoque es preventivo o correctivo, y por qué.
5. Optimizar solo si aparece un problema medible de rendimiento.

### Entregable
Colisiones que se sienten justas, sin atravesar paredes ni trabarse.

---

## Fase 7: inteligencia artificial (si el juego la necesita)
Cubre Unidad 5. Opcional según el género.

1. Definir qué decide la máquina: enemigos, NPCs, generación de contenido.
2. Si hay que perseguir o navegar el escenario: pathfinding con A* o Dijkstra.
3. Si hay variedad o azar: números aleatorios con la distribución adecuada, no siempre uniforme.
4. Ajustar la dificultad probando, no en el papel.

### Entregable
Oponentes o comportamientos automáticos que hacen el juego más interesante.

---

## Fase 8: calidad y pruebas
Cubre los requisitos no funcionales.

1. Testear la lógica pura del juego: reglas, puntaje, transiciones de estado, colisiones.
2. Un test, un comportamiento, y el nombre dice cuál.
3. Los tests en `tests/` espejando la estructura de `src/`.
4. Reorganizar el código que se volvió confuso.
5. Testeo subjetivo: que otras personas lo jueguen y anotar dónde se traban o se aburren.

### Entregable
Suite de tests en verde sobre las reglas centrales, y una ronda de feedback de jugadores aplicada.

---

## Fase 9: documento de juego y entrega
Cubre TP n° 10 y el cierre del proyecto.

1. Escribir el documento de diseño del juego: guión, mecánicas, dinámicas y estética (marco MDA).
2. Revisar que el repo se entienda solo: README, cómo correrlo, cómo está organizado.
3. Registrar los recursos usados (sprites, sonidos, tutoriales) con su licencia o autoría.
4. Preparar una explicación breve del juego para presentarlo.
5. Listar las mejoras futuras que quedaron afuera del alcance.

### Entregable
Proyecto entregable: juego jugable, documentado y presentable.

---

## Mapa de fases y unidades de la materia
| Fase | Unidad del programa | TPs |
| --- | --- | --- |
| 1 · Idea del juego | Contenidos de game design | 1, 2 |
| 2 · Motor y arquitectura | Unidad 1 | 3 |
| 3 · Game loop y movimiento | Unidades 1 y 2 | 3 |
| 4 · Estados y eventos | Unidad 2 | 4, 5, 6 |
| 5 · Gráficos y sonido | Unidad 3 | 7, 8, 9 |
| 6 · Física y colisiones | Unidad 4 | — |
| 7 · Inteligencia artificial | Unidad 5 | — |
| 8 · Calidad y pruebas | Requisitos no funcionales | — |
| 9 · Documento y entrega | Cierre | 10 |

La Unidad 6 (redes, multijugador, 3D, pagos) queda fuera del alcance mínimo; entra en mejoras futuras si el juego lo pide.

## Bibliografía
Bibliografía de la materia Introducción al Desarrollo de Videojuegos (programa completo en [programa_materia.md](programa_materia.md)).

### Obligatoria
- Juan Pablo Bettini. *Programación de Videojuegos*. Editorial Gradi, 2007.

### De consulta
- Mat Buckland. *Programming Game AI by Example*. Jones & Bartlett, 2004.

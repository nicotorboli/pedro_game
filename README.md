# pedro_game

**Pedro** es un juego de cartas por turnos con información oculta, para 2 a 4 jugadores, con baraja española de 48 cartas. Cada jugador tiene 4 cartas y conoce solo 2 de las suyas. Gana quien termine con la menor suma de puntos.

Proyecto de la materia Introducción al Desarrollo de Videojuegos (UNQ).

## Documentación

| Documento | Qué responde |
| --- | --- |
| [Requisitos del juego](docs/requisitos_juego.md) | Las reglas completas de Pedro |
| [Plan de implementación](docs/plan_implementacion.md) | Los pasos concretos para construirlo |
| [Arquitectura](docs/arquitectura.md) | Cómo se organiza el código y por qué |
| [Decisión de motor](docs/decision_motor.md) | Con qué tecnología se hace y por qué esa |
| [Plan inicial](docs/plan_inicial.md) | Las fases del proyecto y su relación con la materia |
| [Programa de la materia](docs/programa_materia.md) | Unidades, TPs y bibliografía |

## Estado

**Paso 1 terminado**: el game loop mide el Delta T y la baraja de 48 cartas existe y se mezcla. El próximo es el Paso 2 (la primera carta en pantalla) del [plan de implementación](docs/plan_implementacion.md).

## Estructura

- [docs/](docs/) documentación y planificación
- [src/](src/) código del juego
- [tests/](tests/) pruebas, espejando la estructura de `src/`

## Cómo ejecutarlo

Requiere [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install      # la primera vez
npm run dev      # abre el juego en el navegador
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm test` | Corre los tests una vez |
| `npm run test:watch` | Los corre y se queda mirando los cambios |
| `npm run typecheck` | Verifica los tipos sin generar archivos |
| `npm run build` | Typecheck + build de producción en `dist/` |

## Tecnología

TypeScript + Canvas 2D, sin framework de juego — el game loop y el Delta T están escritos a mano porque son justo lo que la materia evalúa. Vite para desarrollo, Vitest para tests. El porqué completo está en [decisión de motor](docs/decision_motor.md).

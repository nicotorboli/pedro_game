# pedro_game

**Pedro** is a turn-based, hidden-information card game (2–4 players, 48-card Spanish deck).
Each player holds 4 cards and knows only 2 of their own; lowest point total wins.
Coursework for *Introducción al Desarrollo de Videojuegos* (UNQ).

TypeScript + Canvas 2D, **no game framework** — the game loop and Delta T are hand-written
because that is exactly what the course grades. Vite for dev, Vitest for tests.
Full rationale in [docs/decision_motor.md](docs/decision_motor.md).

## Setup

Requires Node.js 20+.

```bash
npm install
npm run dev        # opens the game in the browser
```

| Command | What |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm test` | Vitest once |
| `npm run test:watch` | Vitest watch |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | typecheck + production build into `dist/` |

**Green before the next step: `npm run typecheck` and `npm test` must pass.**

## How work advances

One step of [docs/plan_implementacion.md](docs/plan_implementacion.md) = one goal = one small
commit, typecheck and tests green before the next. Don't pull logic forward from later steps.

## Architecture

The **design** (layers, dependency rules) is in [docs/arquitectura.md](docs/arquitectura.md)
and barely changes. What exists **today** (packages, classes, one-frame sequence) is the code
UML in [docs/uml.md](docs/uml.md).

The rule that rules them all: **`src/domain/` imports no other layer**; everything points inward.

| Folder | What |
| --- | --- |
| `src/domain/` | Game rules, entities and state (`Carta`, `Baraja`, `Jugador`, `GameState`, `VistaDeLaMesa`), pure |
| `src/engine/` | Game loop, frame clock, `step` |
| `src/adapters/` | `render/` `input/` `audio/` — everything that talks to the browser or the DOM |
| `src/actions/` | Player actions (`Accion`, `JugadorId`) |
| `src/config/` | Module constants (`constantes.ts`) |

## Keep the UML in sync with the code, in the same commit

If a step **adds a class, changes a public signature, or creates an import between packages**,
update **both** UML files before committing:

- `docs/uml.md` — the three mermaid diagrams (this is what renders on GitHub).
- `docs/uml.drawio` — the three equivalent pages; check it stays valid XML.

They say the same thing in two files, so they drift on their own. And because `uml.md`
describes the *code* (not the design), a stale one stops being trustworthy — useless both for
reading the project and for handing it in. If the step only changed a method body, there is
nothing to touch.

Don't duplicate data: the dependency graph in `arquitectura.md` means "may import" (rule);
the package graph in `uml.md` means "imports today" (fact). The second must always be a
subset of the first.

## File order inside every file: top-down, no exceptions

A file reads top to bottom, general to specific:

1. Imports
2. **Module constants** — the one exception, always at the very top (with any type derived from them)
3. The main class or function
4. The helpers it calls, each below its caller
5. Auxiliary types
6. In `main.ts`, the final invocation

Constants are the exception because you *search and tune* them, you don't read them as part of
the file's story. Example: `src/domain/carta.ts` opens with `SOTA`, `NUMEROS`, `Numero`, then
`Carta`. `src/engine/game_loop.ts`: `GameLoop` on top, the `PlanificadorDeFrames` type below.

**Same in tests:** constants first, then the `describe` with the cases, helpers last.
Whoever opens the test wants to see what is verified, not the scaffolding.

Works in TS because function declarations hoist, types erase at compile time, and class /
`it()` bodies run after the module loads.

## Conventions

Spanish for names, comments, and domain vocabulary (`Carta`, `Baraja`, `SOTA`, `mezclar`,
`repartir`) — match what is already there. Everything else follows the general code
conventions; only the project-specific rules live in this file.

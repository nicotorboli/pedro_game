# Pruebas

Corren con Vitest, sin navegador ni ventana: `npm test`.

La estructura espeja la de [`src/`](../src). `domain/` y `engine/` van cubiertas casi por completo; `adapters/` casi no se testea automáticamente — se prueba jugando.

Un test, un comportamiento, y el nombre lo dice: `test_delta_t_se_topea_si_la_pestania_estuvo_en_segundo_plano`. Cuando falla, el nombre ya explica qué se rompió.

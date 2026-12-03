# SDD ledger — plan: C:\Users\usuario\.config\herdr-app\docs\2026-12-02-termlink-plan.md
Setup: Ruling: sin git (carpeta de config de herdr) — sin worktree ni commits; copias de seguridad en scratchpad — coste si mal: deshacer a mano desde las copias.
Pre-flight: T3 consume enCurso/stepAddr/withMonitor de T2 (mismas firmas); T4 consume enCurso/ago (T2) y showMonitor/monitorAddr (T3). Sin conflictos.
Task 1: Ruling: claude config ya no existe y ~/.claude.json lo reescriben las sesiones abiertas — el tema dark-ansi lo pone el usuario con /theme — coste si mal: Claude Code sigue con colores RGB hasta que lo haga.
Task 1: Ruling: ámbar muted #c9862a no llegaba a 7:1 — subido a #d08c30 (7.19), ansi8 #d8963c — coste: ámbar algo más claro.
Task 1: complete (tests: python mods/termlink/test/contrast.py themes/termlink.json themes/termlink-ambar.json → OK; status sin errores; captura t1.png)
Task 2: complete (tests: node --test "test/*.test.mjs" → 5/5 pass). Ruling: structuredClone → JSON clone por si el motor de herdr no lo trae — coste nulo.
Task 3: Ruling: monitor a 560 px dejaba el panel principal en ~290 px — tamaño weight 1 (mitad), min 320, divisor ajustable — coste: si se prefiere fijo, cambiar a px.
Task 3: Ruling: 'si la terminal monitorizada termina' = desaparece de agents() y terminals(); si el agente solo acaba (HECHO/inactivo) el monitor se queda en ella — saltar al terminar una tarea sería brusco — coste: hay que pulsar ► o X a mano.
Task 3: Ruling: [IR] además cierra el monitor — tras ir, la misma terminal salía dos veces — coste: un clic para reabrir. Cabecera reordenada ([◄][►] nombre recortable, estado, [IR] [X]) porque a media anchura se cortaban los botones.
Task 3: complete (herdr check monitor/header/tree/pane/cmd → passed; node --test → 5/5; en vivo: t7 en monitor, [IR] enfoca su panel, status sin errores)
Task 4: Ruling: quitado el prefijo 'MONITOR ::' de la cabecera — a media anchura recortaba el nombre del agente — coste: el monitor no lleva rótulo propio.
Task 4: Ruling: añadido agentName() a live.js (con prueba) para no repetir el nombre en monitor y lista — coste nulo.
Task 4: complete (node --test → 6/6; herdr check tree/monitor passed; en vivo: EN CURSO (2), fila del monitor invertida, riel sin errores)
Task 5: complete (contrast OK; node --test 6/6; herdr check 5/5 roles; capturas verde y ámbar; status sin errores; AGENTS.local.md actualizado)
Final review: revisor independiente (opus). Listo con un arreglo.
Final: fixed ◄ ► y el salto por terminal muerta podían enseñar la terminal que ya tienes delante — test "monitorable quita la terminal que ya tienes delante…" RED→GREEN, suite 7/7.
Final: Ruling: [IR] con terminal que ya no es agente — probado en vivo: agent.focus t12 (no agente) enfoca su panel — no es fallo — coste nulo.
Final: Ruling: estado corto [TRAB] en el monitor en vez de {long:true} — a media anchura el largo se comía el nombre — coste: menos texto.
Final: minor (deferred): orden por seq hace que ◄ ► cambien de orden cuando cambia un estado.
Final: minor (deferred): el tiempo se reinicia al pasar de trabajando a bloqueado.
Final: minor (deferred): si herdr se cierra con el monitor abierto, al abrir muestra la dirección guardada aunque ya sea otra terminal.
Final: minor (deferred): posible reintento cada 50 ms si layout.set fallase sin cambiar el layout.
Posterior: terminales a IBM Plex Mono 17 px (400/600) a petición del usuario — negrita sintética de PxPlus ilegible.
Posterior: Plex Mono bajada a 14 px — a 17 el usuario perdía el hilo y lo veía grande.

## 2026-12-03 — arreglos aplazados y "recién terminados"

- ◄ ► recorren en el orden fijo de herdr (`ronda`); la lista EN CURSO ya no ordena por `seq`.
- El tiempo no se reinicia al pasar de trabajando a bloqueado (`nextSince`); terminar sí lo reinicia.
- Al arrancar herdr (o recargar el mod) el monitor empieza cerrado (`closeMonitorOnBoot`, en init de la barra).
- EN CURSO incluye los terminados (`done`) en color secundario, hasta que los miras y herdr los pasa a `idle`.
  Verlos en el monitor cuenta como mirarlos.
- Sigue pendiente: posible reintento cada 50 ms si `layout.set` falla con el monitor en una terminal ya cerrada.
- Teclas del monitor y contador BLOQUEADOS pulsable (ver AGENTS.local.md). Probado con `herdr-app do termlink.*`.
- FIJADOS: terminales fijadas (terminal.pin) siempre a la vista; Ctrl+Shift+A y [*] en el monitor. Sin probar en la app (no se cambió el layout del usuario).

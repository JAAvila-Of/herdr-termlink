# TermLink: legibilidad y monitor — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que la salida de la IA se lea sin esfuerzo en TermLink y añadir la lista EN CURSO + un monitor en vivo de otra terminal.

**Architecture:** Cambios de datos (temas, layout, ajustes) para la legibilidad. La lógica nueva y pura (qué agentes están en curso, recorrerlos, insertar el monitor en el árbol del layout) va en `mods/termlink/live.js`, sin imports, probada con `node --test`. Los roles de vista (`tree`, nuevo `monitor`) solo la usan.

**Tech Stack:** herdr-app mods (gpui-kit, `herdr`), JSON de layout/tema, Node 24 (`node:test`) y Python 3 para las pruebas.

**Spec:** `C:\Users\usuario\.config\herdr-app\docs\2026-12-02-termlink-legibilidad-y-monitor.md`

Rutas relativas a `C:\Users\usuario\.config\herdr-app\`. `H` = `/c/Users/usuario/AppData/Local/Programs/herdr-app/herdr-app.exe`.
No es un repo git: no hay commits. Copias previas en el scratchpad de la sesión (`termlink.json.bak`, `theme-termlink.json.bak`, `settings.json.bak`).

## Global Constraints

- No tocar los avisos globales de terminado/bloqueado de `settings.json` (`sounds`).
- No cambiar VT323 ni la cabecera; nada de texto en miniatura.
- Contrastes contra el fondo del tema: texto principal ≥ 10:1, `muted` ≥ 7:1, `ansi8` ≥ 7:1, `dim` ≥ 4.5:1, `border` ≥ 3:1. Rojo y amarillo se mantienen.
- Textos de interfaz en español, mayúsculas en rótulos como el resto del mod (`> EN CURSO`).

## Review Focus

- Sin agentes en curso: la sección dice `sin actividad` y el monitor no se abre vacío.
- La terminal monitorizada termina o desaparece de `agents()`: el monitor pasa a la siguiente en curso o se oculta (no queda un bloque muerto).
- Monitorizar la terminal que ya tienes delante: se permite, pero ◄ ► la saltan si hay otras.
- Riel (barra < 160 px): EN CURSO no se dibuja y nada se rompe.
- Variante ámbar (`termlink-ambar`) cumple los mismos contrastes.

---

### Task 1: Legibilidad de las terminales

**Files:**
- Modify: `themes/termlink.json`, `themes/termlink-ambar.json`, `layouts/termlink.json`, `settings.json`
- Create: `mods/termlink/test/contrast.py`
- Global de Claude Code: `claude config set -g theme dark-ansi`

**Interfaces:** Produces: los nombres de color del tema no cambian (`foreground`, `muted`, `dim`, `border`, `ansi`), solo sus valores.

- [ ] **Step 1: Prueba de contraste.** `contrast.py <tema.json>…` calcula el contraste WCAG de cada color contra `background` y falla (exit 1) si no se cumplen los mínimos de Global Constraints (`foreground`, `colors.terminal_foreground` ≥ 10; `colors.muted`, `ansi[8]` ≥ 7; `colors.dim` ≥ 4.5; `colors.border` ≥ 3). Imprime cada fallo.
- [ ] **Step 2:** `python mods/termlink/test/contrast.py themes/termlink.json themes/termlink-ambar.json` → FAIL (dim 3.68, border 3.01, ansi8 5.61 en verde).
- [ ] **Step 3: Verde.** `foreground`/`terminal_foreground`/`cursor`/`accent`/`solid`/`working`/`done` = `#5ff08c`; `ansi[2]` = `#4cf582`; `muted`/`input` = `#46c873`; `ansi[8]` = `#2fbf62`; `dim`/`idle`/`unknown` = `#239a4c`; `border` = `#1f8a45`. **Ámbar:** `muted` `#c9862a` (se queda), `dim`/`idle`/`unknown` = `#a8742e`, `border` = `#9a6a28`, `ansi[8]` = el primer tono ámbar ≥ 7:1 (p. ej. `#d8963c`, comprobar con la prueba). Resto igual.
- [ ] **Step 4:** la prueba del Step 2 → PASS.
- [ ] **Step 5: Fondo liso detrás de las terminales.** En `layouts/termlink.json` quitar `background` (scanlines) de `screen` y ponerlo en `header` y `sidebar` (`{ "image": "mods/termlink/img/scanlines.png", "fit": "cover" }`). `settings.json`: añadir `"minimum_contrast": 4.5` sin tocar lo demás. Ejecutar `claude config set -g theme dark-ansi` (si el comando no existe, poner `"theme": "dark-ansi"` en `~/.claude.json` con un script que lea/escriba el JSON entero).
- [ ] **Step 6: Verificar en vivo.** `$H do layout.switch --name termlink`; `$H status` → `"errors": []`; `$H shot` y mirar la captura: texto de Claude sin lila ni bloques grises, sin barrido detrás del texto. Abrir una sesión nueva de Claude Code para comprobar el tema (las abiertas no lo recargan).

### Task 2: Lógica pura del monitor (`live.js`)

**Files:**
- Create: `mods/termlink/live.js` (sin imports)
- Test: `mods/termlink/test/live.test.mjs`

**Interfaces — Produces:**
- `enCurso(agents: AgentInfo[]): AgentInfo[]` — los de `status` `"working"` o `"blocked"`, bloqueados primero, luego por `seq` descendente.
- `stepAddr(list: AgentInfo[], current: string|null, dir: 1|-1): string|null` — dirección siguiente/anterior con vuelta; `current` ausente → la primera; lista vacía → `null`.
- `ago(ms: number): string` — `<60 s` → `"ahora"`, minutos → `"3m"`, horas → `"1h"`.
- `withMonitor(tree: object, address: string|null): object` — copia del árbol con el nodo `monitor-term` mostrando `{ terminal: address }` y el nodo `monitor` visible (`hidden: false`); con `address` null, `monitor` oculto (`hidden: true`) y `monitor-term` sin tocar. Nunca muta la entrada.

- [ ] **Step 1: Pruebas** (`node:test`, `assert`):
  - `enCurso` con `[idle t1, working t2 seq 5, blocked t3 seq 1, working t4 seq 9, done t5]` → direcciones `["t3","t4","t2"]`.
  - `stepAddr(l,"t4",1)` → `"t2"`; `stepAddr(l,"t2",1)` → `"t3"` (vuelta); `stepAddr(l,"t3",-1)` → `"t2"`; `stepAddr(l,"zz",1)` → `"t3"`; `stepAddr([],"t1",1)` → `null`.
  - `ago(30e3)` → `"ahora"`, `ago(125e3)` → `"2m"`, `ago(3.7e6)` → `"1h"`.
  - `withMonitor(tree,"t7")`: `monitor.hidden === false`, `monitor-term.content` deep-equal `{terminal:"t7"}`, y el `tree` original sigue igual (deep-equal a un `structuredClone` previo). `withMonitor(tree,null)`: `monitor.hidden === true`.
- [ ] **Step 2:** `node --test mods/termlink/test/` → FAIL (módulo no existe).
- [ ] **Step 3:** implementar `live.js`.
- [ ] **Step 4:** `node --test mods/termlink/test/` → PASS.

### Task 3: Rol `monitor` y nodo en el layout

**Files:**
- Create: `mods/termlink/monitor.js`
- Modify: `mods/termlink/main.js` (añadir `monitor: Monitor` a `ROLES`), `mods/termlink/kit.js`, `layouts/termlink.json`

**Interfaces:**
- Consumes: `enCurso`, `stepAddr`, `withMonitor` (Task 2).
- Produces en `kit.js`: `monitorAddr(): string|null` (lee `monitor-term.content.terminal` si `monitor` no está oculto, si no `null`) y `showMonitor(address: string|null): void` (`run("layout.set", { layout: withMonitor(layout(), address) })`).

- [ ] **Step 1: Nodo en el layout.** En `work-body`, entre `main` y `panel`: `{ "id": "monitor", "type": "column", "hidden": true, "size": { "px": 560 }, "min": 320, "max": 1000, "border": { "width": 1, "color": "border" }, "children": [ { "id": "monitor-head", "type": "block", "size": { "px": 26 }, "content": { "mod": "termlink", "props": { "role": "monitor" } } }, { "id": "monitor-term", "type": "block", "content": { "terminal": "t1" } } ] }`. Antes, comprobar con `layout.set` qué hace un bloque con una dirección inexistente; si da error en `status`, usar como inicial la de un agente real y que `showMonitor` la sustituya.
- [ ] **Step 2: `monitor.js`.** Cabecera con la misma letra que `pane.js` (`root(…, 19)`): `[◄]  espacio · programa  [ESTADO]  [►]   ─────   [IR] [X]`. ◄/► → `showMonitor(stepAddr(enCurso(agents()), monitorAddr(), ∓1))`; IR → `run("agent.focus", { terminal })`; X → `showMonitor(null)`. Si la dirección mostrada ya no está en `agents()` o dejó de estar en curso más de un render: pasar a `stepAddr(…, 1)` o, si no queda ninguna, `showMonitor(null)`. Rótulo de estado con `statusTag(status, { long: true })`.
- [ ] **Step 3: Comprobar.** `herdr-app check` con la copia por rol (como en la sesión anterior: copiar el mod a `<scratchpad>/chk/termlink-monitor`, fijar `const pr = { role: "monitor" }` en `main.js` de la copia) → sin errores. Para los demás roles, igual.
- [ ] **Step 4: En vivo.** `$H do layout.switch --name termlink`; desde una prueba temporal (`$H do layout.set` con `withMonitor` aplicado a mano, o el Task 4 ya hecho) mostrar una terminal real; `$H shot` → la cabecera y la terminal se ven, `status` sin errores; X lo oculta.

### Task 4: Sección EN CURSO en la barra lateral

**Files:**
- Modify: `mods/termlink/tree.js`

**Interfaces:** Consumes: `enCurso`, `ago` (Task 2); `showMonitor`, `monitorAddr` (Task 3).

- [ ] **Step 1:** En `Tree`, mantener `this.since: Map<address, ms>` (momento en que se vio entrar en working/blocked; se actualiza en `track`).
- [ ] **Step 2:** `enCursoView()`: rótulo `> EN CURSO` en `c.mid`; una fila por agente de `enCurso(agents())`: `space_name · (pane_name ?? program.key ?? app)`, `statusTag`, y `ago(now - since)` en `c.dim`. Altura de fila `RH`, texto truncado. La fila de `monitorAddr()` va invertida (fondo `c.fg`, texto `c.inv`). Clic → `sound("tick"); showMonitor(a.address)`; clic en la fila ya monitorizada → `showMonitor(null)`. Sin agentes: `sin actividad` en `c.dim`. Máximo 6 filas visibles, el resto con scroll.
- [ ] **Step 3:** Colocarla en `render` entre el árbol y la línea decorativa. En riel no se dibuja.
- [ ] **Step 4:** el `ago` necesita refresco: `cx.timer.after(30000, …)` que vuelva a programarse solo mientras haya agentes en curso y la ventana esté visible (`visible()`).
- [ ] **Step 5: Verificar.** `herdr check` del rol `tree`; en vivo: lanzar un agente que trabaje, captura con EN CURSO mostrándolo; clic → monitor abierto con su terminal; ◄ ► recorren; riel (`$H do layout.resize --id sidebar --px 58`) sin errores; volver a 300 px.

### Task 5: Cierre

**Files:** Modify: `AGENTS.local.md`

- [ ] **Step 1:** Repetir Task 1 Step 2 y `node --test`, `herdr check` de los cinco roles, `status` sin errores, capturas en verde y en ámbar (`$H do layout.set` con `theme: "termlink-ambar"` y vuelta).
- [ ] **Step 2:** Actualizar la sección TermLink de `AGENTS.local.md`: paleta nueva y su prueba, barrido solo en cabecera/barra, `minimum_contrast` 4.5 y tema `dark-ansi` de Claude Code (globales), el rol `monitor`, `live.js` + pruebas, y que `layout.set` reescribe `termlink.json` al cambiar de terminal.

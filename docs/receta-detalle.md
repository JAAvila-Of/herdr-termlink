# Termlink Protocol: detalle de la receta

Lo que `RECIPE.md` resume en «Lo que se mueve», «De qué está hecho» y
«Cuidado con», entero. Va aparte porque la galería de herdr descarta las
recetas de más de 64 KB.

## Lo que se mueve

- **Arranque.** El rótulo se teclea a una letra cada 28 ms. A los 1,25 s, las
  filas del árbol aparecen una tras otra, con un fundido de 160 ms escalonado
  35 ms por fila. Si el monitor se quedó abierto en la sesión anterior, empieza
  cerrado.
- **Barra de selección.** Se desliza hasta la fila nueva en 160 ms
  (`ease-out`).
- **Flujo de datos.** Cada fotograma corre la línea un paso a la izquierda y
  cambia hasta dos caracteres. Sin nadie trabajando, se queda quieto en color
  apagado. Con agentes trabajando, avanza en color secundario a un paso cada
  220 ms con uno, 170 con dos, 120 con tres, 70 con cuatro y 50 con cinco o más.
  Con algún bloqueado, se pone rojo y parpadea entre 35 % y 100 % cada 900 ms,
  y si además nadie trabaja avanza a 260 ms.
- **REGISTRO.** Al empezar, `sesión iniciada` en color apagado. Después,
  `conectado` (color secundario) cuando aparece un agente, `trabajando`
  (secundario), `ACCESO DENEGADO.` (rojo; si es la última línea, parpadea),
  `HECHO.` (encendido) y `desconectado` (apagado). Cada línea entra con un
  fundido de 450 ms.
- **Tiempos de EN CURSO.** Se refrescan cada 30 s mientras la ventana está a la
  vista. Pasar de trabajando a bloqueado no reinicia la cuenta, pero terminar
  sí. Tras recargar, todos dicen `ahora`.
- **Hora.** La de la cabecera cambia con el minuto. La fecha de la línea de
  comando se revisa cada 15 minutos.
- **Línea de comando.** Lo que dicen los agentes va primero (ver abajo); entre
  medias, transmisiones inventadas. La primera ráfaga llega entre 2,5 y 5,5 s después de
  arrancar. Cada línea se teclea como un teletipo (de 6 a 40 ms por letra, y de
  60 a 150 ms tras `. , : · … »`) con un rastro de basura (`#$%&*+=?/\<>@!░▒▓`)
  delante del cursor. Después se queda a la vista y se borra hacia atrás a
  tirones (de 2 a 5 letras cada 8 a 18 ms). Los pasos intermedios se leen de
  1,1 a 1,8 s y los finales de 2,6 a 4 s (barras, barridos y volcados, de 2,4
  a 4 s tras su último fotograma; los misteriosos, de 3,6 a 6 s). Una ráfaga
  tiene de 1 a 6 líneas, y con más agentes trabajando lleva otra secuencia
  detrás más a menudo (30 % más 10 % por agente, hasta 3). Entre ráfagas hay
  un silencio que sigue la carga: con 3 o más trabajando, de 0,8 a 3 s (el
  40 %, ninguno); con alguno, de 1,5 a 6 s (uno de cada cuatro sin silencio);
  sin nadie trabajando, de 3 a 9 s,
  en el que el texto de reposo sufre fallos de señal: de 1 a 3 letras cambiadas
  por basura durante 50 a 140 ms. El cursor se queda fijo mientras algo se
  escribe, se anima o se borra, y parpadea (1060 ms) en reposo o mientras se lee.
  - Transmisiones normales: búsqueda de canales (`BUSCANDO CANALES…`,
    `CH 07 · SIN PORTADORA`, `CANAL 07 ABIERTO · 2400 BAUDIOS`), paquetes
    (`RX PAQUETE #0412 · 256 B · CRC 0x3F2A OK`, con número siempre creciente),
    sondeos a terminales reales (`SONDEO t3 · proyecto · título…`,
    `ACK t3 · 42 ms · TRABAJANDO 5 MIN`), inventario (`INVENTARIO · 3 PROYECTOS ·
    4 AGENTES · 2 TRABAJANDO`), señal débil, mensajes cifrados que a veces
    nombran a un agente real, barras de progreso `▰▱` que avanzan a trompicones
    (el 12 % falla y acaba en rojo), barridos de frecuencia, volcados
    hexadecimales, autodiagnóstico y retransmisiones a un proyecto real.
  - Transmisiones con datos que sirven (un clic en ellas lleva al agente):
    `SEÑAL PERSISTENTE ▸ proyecto · tarea · 12 MIN ESPERANDO RESPUESTA` en rojo
    cuando alguien lleva 5 min o más bloqueado (peso 4); los subagentes que
    herdr ve en cada terminal (`records` de `terminals()`), `SUBPROCESO A602 ▸
    proyecto · tarea…` y `«Task 7 implementer» · TRABAJANDO` (peso 3); y la
    carga, `TRÁFICO ALTO · 4 ENLACES ACTIVOS · PRIORIDAD ALTA` con 3 o más
    trabajando o `CANALES EN CALMA · 3 NODOS A LA ESPERA` con todos quietos.
  - Mensajes misteriosos: van siempre solos en su ráfaga. Pesan 2 de 37 de día y
    8 de 43 entre las 00:00 y las 06:00. Empiezan con un origen dudoso
    (`TRANSMISIÓN ENTRANTE · ORIGEN DESCONOCIDO`), traen un cuerpo como
    `«NO ESTÁS SOLO EN ESTE CANAL»`, `«SON LAS 03:12. ¿POR QUÉ SIGUES
    DESPIERTO?»`, `«HAY ALGO MÁS EN PROYECTO»` o `«CUENTO 5 AGENTES. DEBERÍAN SER
    4.»` (o una estación de números que dicta cifras una a una y acaba en
    `… REPITO`) y se cierran con `…SILENCIO EN TODOS LOS CANALES` o algo
    parecido. Mientras se leen, el texto tiembla: cada 0,25 a 0,9 s cambian
    letras durante 60 a 170 ms. Nunca se repite dos veces seguidas el mismo.
  - El misterio pesa 2 más si nadie trabaja, y a veces sabe cuánto lleva un
    agente abierto (`«t9 LLEVA 3 H EN LÍNEA. NO HA DORMIDO»`, a partir de 2 h,
    con `created_ms` de `terminals()`). Uno de cada cuatro es la **Estación 7**,
    una emisión por entregas que cuenta una historia en 6 partes, una cada vez
    y en orden (`ESTACIÓN 7 · EMISIÓN POR ENTREGAS · PARTE 2/6`, la parte y
    `CONTINUARÁ · MISMA FRECUENCIA`); al acabar, vuelve a empezar.
  - Nodos: abrir o cerrar una terminal sale como `NUEVO NODO t23 EN
    TIENDA-WEB · ENLAZADO` o `NODO t12 DESCONECTADO` (3 s), por delante del
    tráfico, como lo real.
  - Eventos reales: cuando un agente termina o se bloquea, se corta lo que
    hubiera y se anuncia al momento. `ENTRANTE ▸ proyecto · título · HECHO.` en
    color encendido se queda 4 s; `ALERTA ▸ proyecto · título · ESPERA
    RESPUESTA` en rojo, parpadeando mientras está a la vista, se queda 5 s.
    Empezar a trabajar no se anuncia.
  - Lo que dicen los agentes: el mensaje que cada uno reporta a herdr
    (`report.msg` de `terminals()`, el mismo que enseña `hc get`), que
    mientras trabaja suele ser lo que está haciendo (`Leyendo src/app.ts`) y
    al terminar, su última pregunta. Sale como `proyecto · tarea › mensaje`
    (la etiqueta de `agentEntry`), en color encendido si trabaja, rojo (sin
    parpadeo) si está bloqueado y secundario si ya no trabaja; en una línea y
    160 caracteres como mucho. Cuando un agente dice algo nuevo, corta la
    transmisión inventada que hubiera (lo que quedaba de su ráfaga se pierde)
    y sale enseguida; si se está escribiendo otro mensaje real, va detrás. En
    cola, uno por agente y 4 como mucho. Se lee 5 s y vuelve el tráfico. Los
    agentes cambian de mensaje con cada paso, y enseñarlos todos taparía las
    transmisiones: sale uno cada 20 s como mucho, y el mismo agente cada 45 s;
    lo que dijo entre medias se lo salta y sale lo último
    (`chatter.js:dueActivity`). Los avisos de terminar o bloquearse no esperan.
    Al arrancar, o al entrar y salir de la demo, sale solo lo último del agente
    más relevante, no todo de golpe; al cambiar de mundo se tira lo real del
    otro (cola, historial), para que la demo no enseñe nada de verdad.
  - **Ratón encima:** la línea no pasa a la siguiente. Lo que se está
    escribiendo o animando termina, y se queda a la vista hasta que el ratón
    se va; lo que llegue mientras (también lo real) espera en la cola. Sale una
    ventanita con el historial: `ÚLTIMOS MENSAJES` y las 6 últimas cosas
    reales (lo que dijeron los agentes, los avisos, los nodos), con su hora y la
    más nueva arriba.
  - **Clic:** si la línea enseña algo de un agente (lo que dice, su aviso, un
    recordatorio de bloqueo o un subproceso), lleva a su panel como Ctrl+Shift+R
    (`kit.js:goToAgent`); si no, abre la línea para escribir.
  - Con la ventana oculta no corre nada: se comprueba de nuevo cada 3 s.
  - **Mientras no estabas**: cuando la ventana pierde el foco
    (`window().active`), se apunta la hora y el estado de cada agente. Al
    recuperarlo, si pasaron 2 min o más y algo terminó o alguien espera, sale
    al momento `MIENTRAS NO ESTABAS (12 MIN) · proyecto · título TERMINÓ ·
    2 TE ESPERAN` (con uno, su nombre; con varios, cuántos) durante 9 s, en
    rojo si alguien espera (parpadeando, salvo en modo calma) o encendido si
    no. Sin nada que contar, no sale.

## De qué está hecho

```
layouts/termlink-protocol.json      el árbol de nodos, la letra y los temas
layouts/termlink-protocol.svg       vista previa del selector de layouts ("preview"), con la paleta verde
themes/termlink-protocol.json       tema oscuro (verde)
themes/termlink-protocol-claro.json tema claro (tinta sobre papel)
themes/termlink-protocol-ambar.json variante ámbar
keys.json                  sección layout:termlink-protocol
preview.png                captura en oscuro (modo demo)
preview-claro.png          captura en claro (modo demo)
mods/termlink-protocol/             un solo mod con roles
  mod.json                 { "place": "none", "title": "Termlink Protocol" }
  main.js  kit.js  world.js  header.js  tree.js  monitor.js  pane.js  tile.js  cmd.js
  casilla.js  aviso.js  slot.js  formas.js  placemenu.js  ayuda.js
  dir.js  live.js  chatter.js  demo.js  mosaic.js   (lógica pura, con tests)
  fonts/  img/  sounds/  test/
tools/sync.mjs             instala en herdr copiando
tools/capturas.mjs         rehace preview.png y preview-claro.png
tools/demo/agente.mjs, shell.mjs   terminales de ejemplo para las capturas
```

**Árbol del layout** (raíz: `background: "background"`,
`theme: { "light": "termlink-protocol-claro", "dark": "termlink-protocol" }`,
`font: "IBM Plex Mono"`, `font_size` 14, `font_weight` 400,
`font_weight_bold` 600, `ui_font: "VT323"`, `terminal_padding` [10, 8],
`terminal_opacity` 0, `titlebar: "none"`, `traffic_lights` [14, 18],
`preview: "layouts/termlink-protocol.svg"`):

```
root (column)
└─ screen (column, resizable: false)
   ├─ header   block 58px  mod termlink-protocol {role: header}   fondo scanlines (cover), window_drag
   ├─ body (row)
   │  ├─ sidebar (column) 300px, min 58, max 520, fondo scanlines (cover)
   │  │  └─ tree  block  mod termlink-protocol {role: tree}
   │  └─ work-body (row) padding [16, 12], gap 12
   │     ├─ main     block {tab: "active", pane: {...}}
   │     ├─ monitor (column) weight 1, min 320, hidden, borde 1 border
   │     │  ├─ monitor-head  block 26px  mod termlink-protocol {role: monitor}
   │     │  └─ monitor-term  block {terminal: "<dirección>"}
   │     └─ panel (column) 368px, min 280, max 900, hidden, borde 1 border
   │        └─ panel-body (stack, active: files)
   │           ├─ files    block  mod files    (de Herdr)
   │           └─ changes  block  mod changes  (de Herdr)
   └─ cmd      block 32px  mod termlink-protocol {role: cmd}
```

Con el mosaico abierto, el mod inserta con `layout.set` un nodo más en
`work-body`, justo después de `main` (que pasa a `hidden`), y oculta `monitor`.
El nodo es plano, sin envoltorio por casilla:

```
mosaic (row) weight 1, gap 12, padding 12
├─ mosaic-c0 (column)
│  ├─ mosaic-h0  block 26px, borde 1 border  mod termlink-protocol {role: tile, terminal: "t3"}
│  ├─ mosaic-b0  block, borde 1 border, focus {border: 2 accent}  {terminal: "t3"}
│  ├─ mosaic-s1  row 12px, sin hijos (separador)
│  ├─ mosaic-h1 …
│  └─ mosaic-b1 …
├─ mosaic-c1 …
└─ mosaic-c2 …
```

Cerrarlo quita el nodo y quita `hidden` a `main`. Como el nodo lo añade el
mod, el mosaico funciona también con una copia del layout instalada antes de
que existiera. Las direcciones abiertas se leen del propio layout (los
bloques `mosaic-bN`, por orden de N).

Marco de los paneles de `main`: `header: { content: { mod: "termlink-protocol", props:
{ role: "pane" } }, reveal: "always", height: 26, position: "top" }`,
`background: "#00000000"`, `border: { width: 1, color: "border" }`,
`focus: { width: 2, color: "accent" }`, `veil: 0.35`, `radius: 0`, `gap: 12`,
`lone: true`.

**El mod.** `main.js` elige el rol por `props().role`. La cabecera de panel
recibe `{ pane, terminal }` sin `role`, así que, si hay `pane`, el rol es
`pane`. Una copia que llega sin `role` pero con `title` y `overlay` es un aviso
(el layout lleva `"toast": "termlink-protocol"`): rol `aviso`, ver «Avisos».
Con un rol desconocido dibuja
`termlink-protocol: rol desconocido "…"`.

- `world.js`: lo que el mod sabe de Herdr. Exporta `spaces`, `panes`, `agents`
  y `focused`, que con la demo activa salen de `demo.js` y si no, de `herdr`.
  También `demoOn`, `toggleDemo` (valor compartido `termlink-protocol.demo`), `demo()`
  (el mundo de ejemplo, recalculado como mucho una vez por segundo) y
  `paneView(p)`. Los roles importan esas cuatro funciones de aquí, nunca de
  `herdr`. `pane.js` es la excepción: lee los paneles reales y los pasa por
  `paneView`.
- `kit.js`: colores con nombres de fósforo (`C()`), `light()` (tema claro por
  luminancia), `paper(el)` (velo `background` + `d9` con tema claro), raíz común
  en VT323 (`root(el, size)`), `statusTag`, sonidos, `narrow()` (barra de menos
  de 160 px), `toggleRail()`, `togglePanel()`, `monitorAddr()`, `showMonitor()`,
  `stepMonitor()`, `goToMonitored()`, `monitorCommand()` (despacho de
  `termlink-protocol.*`, incluidas `demo` y `mosaico`), `tip(texto, acción)`, `pin()` y
  el mosaico: `mosaicOpen()`, `toggleMosaic()`, `openMosaic()` (también el
  `[↻]`), `dropFromMosaic(dir)` y `goFromMosaic(dir)`. `showMonitor(dir)`
  quita el mosaico en el mismo `layout.set` cuando abre el monitor.
- `header.js`: rol `header`. Su raíz pasa por `paper()` y calcula el margen
  izquierdo de macOS con `window()` (`platform`, `titlebar`, `fullscreen`),
  `layout().traffic_lights` y `settings().zoom`.
- `tree.js`: rol `tree`, con el DIRECTORIO, FIJADOS, EN CURSO, el flujo, el
  REGISTRO y el riel. Su raíz pasa por `paper()` también en el riel. En `init`
  escucha `nextCommand()` para las teclas `termlink-protocol.*` y llama a
  `onBoot`, que cierra el monitor y recupera el mosaico al arrancar. Cada orden va en `try/catch`. Al cambiar
  `demoOn()`, reinicia el REGISTRO.
- `monitor.js`: rol `monitor`, la cabecera del monitor.
- `pane.js`: rol `pane`, la cabecera de cada panel con sus cuatro botones.
- `casilla.js`: rol `casilla`, en qué casilla del mosaico va una terminal.
- `aviso.js`: rol `aviso`, los avisos de Herdr y de `notify()`.
- `tile.js`: rol `tile`, la cabecera de una casilla del mosaico. Recibe
  `props().terminal`, y si esa terminal ya no está en `agents()` ni en
  `terminals()`, la quita una sola vez.
- `cmd.js`: rol `cmd`, la línea de comando y su máquina de estados (teclear,
  fotogramas, mantener, borrar, reposo). Su `InputState` se dibuja siempre
  (sin ancho mientras no escribes) porque solo un `Input` dibujado puede
  recibir el foco; `kit.js:openPrompt` lo enfoca desde la tecla y su evento
  `focus` abre la línea.
- Lógica pura sin imports de Herdr, probada con `node --test`:
  - `dir.js`: `paneEntry`, `agentEntry`, `paneHead`, `spaceRows`, `foldedStatus`,
    `spaceStatus` y `streamPace`.
  - `live.js`: `enCurso`, `fijados`, `ronda`, `pinTarget`, `nextSince`,
    `stepAddr`, `ago`, `withMonitor`, `agentName`, `monitorable`, `openTarget`,
    `toggleTarget`, `rowClick`, `keyLabel` (`ctrl-shift-m` → `Ctrl+Shift+M`,
    `left` → `←`), `keyFor` (la tecla de una acción, primero la de
    `layout:termlink-protocol` y después la `global`) y `deadMonitorStep` (`0` →
    `"next"`, `1` → `"close"`, después `null`).
  - `chatter.js`: `rng` (mulberry32), `burst`, `STATION`, `latestActivity`,
    `dueActivity`, `activityLine`, `eventLine`, `awayLine`, `nodeLines`,
    `historyText`, `reveal`, `typeDelay`, `pauseAfter(r, trabajando)`, `glitch`
    y `noiseFrames`.
  - `mosaic.js`: `MOSAIC_MAX` (6), `mosaicAgents` (`{ list, extra }`),
    `gridCols` (1→[1], 2→[1,1], 3→[1,1,1], 4→[2,2], 5→[2,2,1], 6→[2,2,2]),
    `withMosaic(layout, dirs)`, `mosaicAddrs(layout)`, `placeInSlot(m, i, dir)`
    (poner una terminal en una casilla desde la barra lateral) y `depth(valor)`
    (los niveles de anidación, contados como los cuenta Herdr).
  - `place.js`: lo de COLOCAR y además `fingerprints`, `matchScene`,
    `restoreMosaic` y `unparkMosaic` (el mosaico guardado, de vuelta).
  - `prompt.js`: `VERBS`, `norm`, `targets` (un objetivo por proyecto y por
    terminal), `findTargets` y `choices(texto, { targets, scenes })`
    (`{ text, hint, complete, run? }`).
  - `demo.js`: `demoWorld(now)` (`{ spaces, panes, agents, focused, log }`, con
    la misma forma que los datos de Herdr; direcciones `d1`…`d9`, ids
    `demo-s1`…) y `demoPane(world, nombre)`. Los logos son los de Herdr
    (`icons/claude.svg`, `codex.svg`, `pi.svg`, `shell.svg`).
- `test/`: `dir.test.mjs`, `live.test.mjs`, `chatter.test.mjs`,
  `demo.test.mjs`, `mosaic.test.mjs`, `place.test.mjs` y `prompt.test.mjs`
  (134 pruebas). Uno de ellos carga
  `layouts/termlink-protocol.json`, abre el mosaico con 6 casillas y exige
  `depth({ layout }) <= 16`. `contrast.py <tema.json>…` exige, contra el
  fondo, texto ≥ 10:1, `muted` y `ansi[8]` ≥ 7:1, `dim` ≥ 4.5:1 y
  `border` ≥ 3:1. Los tres temas lo cumplen.

**Funciones de `herdr` que usa:** `theme`, `settings`, `playSound`,
`checking`, `layout`, `shared`/`setShared` (claves `termlink-protocol.sidebar` y
`termlink-protocol.demo`), `run`, `agents`, `panes`, `spaces`, `terminals`, `focused`,
`window`, `home`, `keys`, `props`, `notify`, `openOverlay`, `closeOverlay` y
`nextCommand`. Del kit gráfico: `div`, `image`, `svg`, `h_flex` y `v_flex`, y
las animaciones nativas `.frames()`, `.loop()` y `.transition()`.

**Órdenes que lanza:** `space.select`, `tab.select`, `pane.focus` (`{pane}` y
`{terminal}`), `pane.split` (`direction: right | down`, con `argv` para un
agente), `pane.swap`, `terminal.open`, `terminal.park`, `terminal.keep`, `pane.zoom`,
`pane.close`, `agent.focus`, `terminal.pin`, `layout.set`, `layout.resize`,
`layout.show`, `layout.hide`, `layout.select`, `app.palette`,
`window.minimize`, `window.maximize` y `window.close`. Abre como emergente el mod
`new-menu` de Herdr (`kind: "popup"`, 250×512).

**Programas, red y archivos:** el mod no usa ninguno. No usa `exec` ni `hc`, no
sale a la red y no lee archivos fuera de su carpeta. Las herramientas de
`tools/` sí: `sync.mjs` escribe en la carpeta de Herdr (el mod, los temas,
`keys.json` y, si falta, el layout; si ya está, solo le lleva `options` y
`toast` del repo). `capturas.mjs` ejecuta `herdr-app`
(`do`, `ls`, `status` y `shot`), lanza `node tools/demo/*.mjs` en terminales
nuevas y toca durante unos segundos `layouts/termlink-protocol.json` y `settings.json`
de Herdr.

**Capturas (`node tools/capturas.mjs`).** Usa la ventana abierta durante unos
segundos y hace esto:
1. Instala el repo con `sync.mjs` y escribe el layout del repo. Su
   `"toast": "termlink-protocol"` manda los avisos a `aviso.js`, que con la demo
   activa cierra los de Herdr: no sale ningún aviso tuyo en las fotos.
2. Hace `layout.switch`.
3. Crea un espacio temporal `tienda-web`, en una carpeta temporal, con la
   pestaña `api`. Su panel izquierdo ejecuta `tools/demo/agente.mjs` y se
   renombra `claude`; el panel derecho, dividido, ejecuta `tools/demo/shell.mjs`
   y se renombra `pwsh`. Las dos imprimen una sesión inventada (un arreglo del
   carrito y `npm test` con 128 pruebas en verde) y la vuelven a dibujar cada
   2 s.
4. Lanza `termlink-protocol.demo`.
5. Escribe `appearance: "dark"` y `"light"` en `settings.json` y hace
   `herdr-app shot` a `preview.png` y `preview-claro.png` (1718×1391 en este
   equipo).
6. Pase lo que pase, al final devuelve `settings.json`, apaga la demo, cierra
   el espacio, vuelve al proyecto que estaba activo, restaura el layout
   instalado y el layout anterior, y borra la carpeta temporal.

**Arte:**
- `img/scanlines.png`: 1920×1200 RGBA. Alterna 2 px transparentes y 2 px de
  negro al 10 % de opacidad (alfa 26), con un viñeteado negro que llega a
  alfa 176 en las esquinas. Se pone con `fit: "cover"` en `header` y `sidebar`.
  Es la misma imagen en los dos modos: el layout no puede cambiarla según la
  apariencia, y por eso el modo claro la tapa con `paper()`.
- `fonts/`: `VT323-Regular.ttf` y IBM Plex Mono (`Regular`, `Medium`,
  `SemiBold` y `Bold`), las dos con licencia OFL (`OFL-VT323.txt`,
  `OFL-IBMPlexMono.txt`). Herdr carga solo los `.ttf` de la carpeta `fonts/`
  de un mod.
- `sounds/`: `boot.mp3` (0,25 s), `tick.mp3` (0,03 s) y `key.mp3` (0,015 s),
  pitidos cortos generados con ffmpeg.
- `layouts/termlink-protocol.svg`: esquema de 320×200 con la paleta verde actual
  (`#5ff08c`, `#46c873`, `#239a4c`).

## Cuidado con

- **Herdr borra del layout el bloque de una terminal que se cierra.** Un bloque
  `{ "terminal": "t5" }` desaparece del layout en cuanto esa terminal termina
  (probado con `hc run --bg` y `hc kill`); `layout.set` con una dirección que
  no existe, en cambio, lo deja. Le pasaba a `monitor-term`: cerrada la
  terminal que vigilaba, el monitor se abría para siempre como una columna
  vacía. `live.js:withMonitor` vuelve a poner el bloque tras `monitor-head` si
  falta, y `mosaic.js:mosaicState` cuenta las casillas por su cabecera
  (`mosaic-h`, un bloque de mod que no se borra): la que perdió su bloque de
  terminal queda como hueco en vez de deshacer la forma.

- **`layout.set` reescribe la copia instalada de `layouts/termlink-protocol.json`.**
  Abrir, cambiar o cerrar el monitor o el mosaico hace un `layout.set` con todo
  el árbol (`withMonitor` cambia `monitor.hidden` y
  `monitor-term.content.terminal`; `withMosaic` pone o quita el nodo `mosaic` y
  cambia `main.hidden`).
  Herdr vuelve a escribir el archivo con su orden de claves, guarda también lo
  que la persona ha arrastrado (por ejemplo, el ancho de la barra) y deja los
  números en coma flotante de 32 bits (`veil: 0.35` se vuelve
  `0.3499999940395355`). El archivo del repo está limpio, pero `monitor-term`
  aún guarda la última dirección enseñada (`"t5"`), que en otra máquina no
  existe; por eso el monitor empieza oculto y se cierra al arrancar.
  `tools/sync.mjs` solo copia el layout si falta, salvo con `--layout`.
- **Se instala copiando, no enlazando.** Herdr no sigue enlaces (junction o
  symlink) al vigilar sus mods: si `mods/termlink-protocol` es un enlace, guardar no
  recarga el mod. `node tools/sync.mjs` copia el mod, los temas y los atajos
  (añade las teclas que falten y avisa de las ocupadas sin tocarlas), y
  `--watch` sigue copiando cada cambio.
- **Las fuentes van dentro del mod**, en `fonts/`, con su licencia OFL. IBM
  Plex Mono sustituyó a PxPlus IBM VGA, que no tiene negrita real (Herdr la
  sintetizaba y se emborronaba) y solo es nítida a 16 o 32 px. Los 17 px
  resultaron grandes, y por eso quedó en 14.
- **El modo claro no cambia la imagen de barrido**, que es negra y estropearía
  el papel. La cubre el velo de `paper()`, y hay que aplicarlo en todas las
  raíces que tienen esa imagen debajo: la cabecera, el árbol y también el riel.
  `light()` decide por la luminancia del fondo, no por el nombre del tema.
- **Los roles leen el mundo de `world.js`, nunca de `herdr`.** Un `spaces`,
  `panes`, `agents` o `focused` importado de `herdr` enseñaría proyectos reales
  con la demo activa. `pane.js` es la excepción a propósito: las terminales del
  centro son reales.
- **La demo es para mirar, no para usarla.** Sus ids (`demo-s2`, `d3`…) no existen
  en Herdr, así que con la demo activa los clics de la barra, del riel, de
  FIJADOS/EN CURSO y del contador BLOQUEADOS no hacen nada (`go()` en `tree.js`,
  `demoOn()` en `header.js`), y las teclas `termlink-protocol.*` tampoco, salvo `demo` y
  `mosaico` (que avisa) (`monitorCommand` en `kit.js`). `termlink-protocol.demo` se guarda en un valor compartido,
  pero `onBoot` apaga la demo al arrancar: no sobrevive a un
  reinicio. No tiene tecla.
- **Medidores con `▰▱`.** En VT323, `▁▂▃` salen con huecos.
- **Animaciones nativas, no temporizadores.** Las etiquetas, los parpadeos, el
  flujo y los glifos del riel usan `.frames()`, `.loop()` y `.transition()`.
  Los fotogramas del flujo salen de una semilla fija (`rng(11)`) para que
  redibujar la barra no reinicie la animación. Su `id` incluye el ritmo
  (`stream-220`, `stream-stop`) para que la animación sí se reinicie cuando el
  ritmo cambia. Solo el tecleo del rótulo y la línea de comando usan
  temporizadores, y la línea de comando se para con la ventana oculta.
- **`checking()`**: durante `herdr-app check` no se teclea nada, no suena nada,
  no se escuchan teclas, no se leen las teclas para los avisos y el rótulo
  sale entero.
- **Herdr rechaza argumentos de más de 16 niveles de anidación** en las órdenes
  que lanza un mod, y `layout.set` lleva el layout entero dentro de
  `{ layout: … }`. El layout del repo mide 15 niveles sin mosaico y 16 con 6
  casillas, justo en el límite. Por eso el mosaico es plano (una fila de
  columnas con cabecera y terminal seguidas, separadas por filas vacías) y no
  lleva un envoltorio por casilla. `test/mosaic.test.mjs` lo mide con `depth()`
  sobre el layout real: cualquier anidación nueva en el layout hará fallar ese
  test.
- **`herdr-app do layout.set` no tiene ese límite.** Una prueba por la línea de
  comandos puede funcionar y fallar después desde el mod, así que hay que
  probar desde el mod o con el test.
- **Las teclas las escucha la copia `tree`.** `nextCommand()` está en `tree.js`.
  Un layout derivado sin el rol `tree` se queda sin `termlink-protocol.*`, y también
  sin `termlink-protocol.demo`. El bucle envuelve cada orden en `try/catch` y anota el
  fallo con `console.log`: antes, una excepción (como la de una orden
  rechazada) mataba el bucle y todas las teclas `termlink-protocol.*` dejaban de
  responder hasta recargar el mod.
- **El mosaico enseña las mismas terminales que sus paneles.** Como en el
  monitor, cada una se redimensiona a su casilla mientras está ahí.
- **Una terminal en el monitor comparte tamaño con su panel.** Mientras se ve en
  el monitor, se redimensiona al ancho del monitor, y al volver a su panel
  recupera el suyo.
- **EN CURSO cuenta desde que el mod vio el cambio**, no desde `since`.
  Recargar pone todos los tiempos a `ahora`. En la demo, en cambio, cuentan
  desde el `since` de ejemplo.
- **`capturas.mjs` usa tu ventana de verdad.** Durante unos segundos cambia de
  layout, crea y cierra un espacio, y escribe `settings.json`. Lo restaura todo
  aunque algo falle, pero no conviene tocar la ventana mientras corre.
- **Límites:** REGISTRO, 5 líneas; EN CURSO, 6 filas a la vista; FIJADOS, 4;
  cada contador de la cabecera, 4 celdas más `+N`; riel, 58 px (el `min` de la
  barra); una ráfaga, 6 líneas como mucho; lo que dicen los agentes, 4 en cola.
- **Fuera del layout:** para que el texto de Claude Code se lea sobre el
  fósforo, hay que elegir en Claude Code su tema oscuro de solo colores ANSI
  (`/theme`). En este equipo, además, `settings.json` lleva
  `minimum_contrast: 4.5`. Ninguna de las dos cosas la pone el layout.

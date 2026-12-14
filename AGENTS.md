# herdr-termlink: notas de desarrollo

Layout propio para [herdr](https://herdr.dev): una terminal de fósforo verde retro.
Este repo es la fuente de verdad; la carpeta de herdr (`~/.config/herdr-app`)
solo recibe copias.

## Estructura

Igual que la carpeta de herdr, que es lo que pide la tienda herdr.dev/layouts:

- `layouts/termlink.json` (+ `termlink.svg`, vista previa que enseña herdr)
- `themes/termlink.json` (verde) y `themes/termlink-ambar.json` (ámbar)
- `mods/termlink/`: un mod con roles (`header`, `tree`, `monitor`, `pane`, `cmd`)
  - `fonts/`: VT323 (interfaz) e IBM Plex Mono (terminales), ambas OFL.
  - `sounds/`: pitidos propios generados con ffmpeg (boot, tick, key).
  - `img/scanlines.png`: líneas de barrido + viñeteado, fondo de `header` y `sidebar`.
- `keys.json`: los atajos de la sección `layout:termlink`.
- `RECIPE.md` y `preview.png`: lo que pide la tienda para publicar.
- `tools/sync.mjs`: instala y sincroniza con herdr.

## Cómo se trabaja

```sh
node tools/sync.mjs --watch
```

Copia el mod, los temas y los atajos a herdr y sigue copiando cada archivo que
guardes; herdr recarga al momento. **No uses un enlace (junction/symlink)** en
`mods/termlink`: está probado que herdr no recarga a través de él.

`layouts/termlink.json` solo se copia si falta (`--layout` para forzarlo): herdr
reescribe su copia mientras se usa (ancho de la barra, terminal del monitor,
tema elegido con el selector). Un cambio al layout del repo hay que llevarlo a
mano o con `--layout`, que pisa esas preferencias.

Comprobaciones:

```sh
cd mods/termlink && node --test test/dir.test.mjs test/live.test.mjs test/chatter.test.mjs
node --test tools/sync.test.mjs
python mods/termlink/test/contrast.py themes/termlink.json themes/termlink-ambar.json
herdr-app check ~/.config/herdr-app/mods/termlink
herdr-app status        # "errors": [] tras guardar
herdr-app shot x.png    # captura de la ventana
```

Pasa los archivos de test uno a uno: `node --test test/` cuenta mal.

## Decisiones que conviene no deshacer

- Lógica pura (sin imports de herdr) en `dir.js`, `live.js` y `chatter.js`,
  con tests; los roles solo dibujan.
- Toda etiqueta de agente es logo del harness + título (`agentEntry` en `dir.js`):
  `svg(icon)` teñido si `tint`, si no `image(icon)`. Una pestaña sin nombre no
  tiene fila en DIRECTORIO.
- Paleta "fósforo con acentos": casi todo verde, pero rojo y amarillo conservan
  tono para errores, avisos y diffs. `contrast.py` exige texto ≥ 10:1, `muted` y
  `ansi[8]` ≥ 7:1, `dim` ≥ 4.5:1, `border` ≥ 3:1. Verde principal `#5ff08c`.
- Terminales en IBM Plex Mono 14 px (400/600): PxPlus IBM VGA no tiene negrita
  real y solo es nítida a 16/32 px.
- Monitor: nodo `monitor` (oculto, weight 1) con el rol `monitor` y el bloque
  `monitor-term` `{terminal}`. `showMonitor()` en `kit.js` usa `layout.set`, que
  reescribe el layout instalado. Al arrancar empieza cerrado (`closeMonitorOnBoot`).
- Teclas (`keys.json`, sección `layout:termlink` → `termlink.<orden>`, despacho en
  `kit.js:monitorCommand`): Ctrl+Shift+M monitor, Alt+Shift+←/→ anterior/siguiente,
  Ctrl+Shift+I ir al panel, Ctrl+Shift+A fijar o soltar (`terminal.pin`).
- Animaciones con las nativas de herdr (`.frames`, `.loop`): no redibujan la
  barra en cada paso.
- Los textos de la línea de comandos (`chatter.js`) son originales: nada de
  nombres ni frases de juegos u otras obras.
- Archivos con CRLF en su mayoría y `core.autocrlf=false` en este repo: no
  normalizar finales de línea (`sed -i` en Git Bash quita el CRLF).

## Antes de hacerlo público

La tienda (herdr.dev/layouts) lista repos **públicos** con el topic `herdr-layout`,
`RECIPE.md` y `preview.png`. Pendiente antes de publicar:

- Cambiar la cabecera "HERDR INDUSTRIES (TM) TERMLINK PROTOCOL" y el nombre
  "termlink": copian casi literalmente las terminales de Fallout.
- Sustituir `preview.png` (hoy, el esquema `termlink.svg` renderizado) por una
  captura real hecha con espacios de ejemplo, sin proyectos ni conversaciones reales.
- Revisar nombres de proyectos reales en los tests y en el historial (el esquema
  `termlink.svg` llevó uno hasta 2026-12-13); valorar empezar el historial público
  desde cero.

## Commits

Conventional Commits en español, explicando el porqué. Sin ninguna atribución a
asistentes de IA.

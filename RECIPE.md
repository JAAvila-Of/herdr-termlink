# Termlink Protocol

Una terminal de fósforo verde retro. Toda la
interfaz va en letra pixelada VT323, hay líneas de barrido en la cabecera y en
la barra lateral, y al arrancar el rótulo «HERDR INDUSTRIES (TM) TERMLINK
PROTOCOL» se teclea solo. A la izquierda, un DIRECTORIO en árbol (proyecto ›
pestaña › terminal) con el logo y el estado de cada agente, las listas FIJADOS
y EN CURSO, un flujo de datos animado y un REGISTRO de eventos. En el centro,
las terminales en marcos rectos con una cabecera de texto. A la derecha, un
monitor que se abre a voluntad y enseña en vivo la terminal de otro agente; y
un MOSAICO que cambia el centro por una cuadrícula con hasta seis agentes a la
vez. Abajo,
una línea de comando que va escribiendo, como un teletipo, lo que está haciendo
cada agente y, entre medias, transmisiones inventadas y, de vez en cuando,
alguna misteriosa. Sigue el modo claro u oscuro del sistema: fósforo
verde sobre negro en oscuro, tinta verde sobre papel en claro. Todo está en
español, hay una variante ámbar del tema y un modo demo con proyectos
inventados para enseñarlo sin datos reales.

![Termlink Protocol](preview.png)

![Termlink Protocol en modo claro](preview-claro.png)

**Al añadirlo desde la galería**, además del layout y de `mods/termlink-protocol/`,
copia `themes/termlink-protocol*.json` a `themes/` (sin ellos no hay verde: el
layout cae en los temas de herdr), `layouts/termlink-protocol.svg` a `layouts/`
(la miniatura de Ajustes) y fusiona la sección `layout:termlink-protocol` de
`keys.json` en el de la persona. El mod no usa la red, no ejecuta programas
(`exec`, `hc`) ni lee archivos fuera de su carpeta.

## Qué se ve

**Aspecto general.** El tema sigue la apariencia del sistema (o el
`appearance` de los ajustes): `termlink-protocol-claro` en claro y `termlink-protocol` en oscuro.
Las terminales no tienen fondo propio (`terminal_opacity` 0, fondo del marco
`#00000000`) y quedan sobre el fondo liso de la ventana (`#020a04` en oscuro,
`#eef4e8` en claro). Las líneas de barrido solo están en la cabecera y en la
barra lateral, nunca detrás del texto de las terminales. Con un tema claro, esas
dos zonas llevan encima un velo del color del papel con alfa `d9` (`#eef4e8d9`,
un 85 %), que deja las rayas apenas insinuadas. La letra de la interfaz
es VT323 a 20 px (con interlineado de 21 px), salvo donde se indica. Las terminales
van en IBM Plex Mono de 14 px, peso 400 y 600 en negrita, con un margen interior
de 10 px en vertical y 8 px en horizontal. No hay barra de título del sistema
(`titlebar: "none"`).

Paleta: `termlink-protocol` en verde, `termlink-protocol-claro` en modo claro y `termlink-protocol-ambar`
en ámbar, que se elige a mano. Los tres temas usan las mismas claves con otros
valores:

| papel | clave del tema | verde | claro | ámbar |
|---|---|---|---|---|
| fondo | `background`, `canvas`, `chrome` | `#020a04` | `#eef4e8` | `#0a0602` |
| texto encendido, trabajando, hecho | `foreground`, `working`, `done` | `#5ff08c` | `#0b3d1c` | `#ffb641` |
| acento (borde del panel con foco) | `accent` | `#5ff08c` | `#0b6b2c` | `#ffb641` |
| texto secundario | `muted`, `input` | `#46c873` | `#1f5c33` | `#d08c30` |
| texto apagado, inactivo | `dim`, `idle`, `unknown` | `#239a4c` | `#3e7550` | `#a8742e` |
| líneas y marcos | `border` | `#1f8a45` | `#5c8c6a` | `#9a6a28` |
| bloqueado | `blocked` | `#ff6b4a` | `#b3261e` | `#ff5a3c` |
| fondo suave (línea de comando, paso del ratón) | `raised` | `#062e14` | `#dbe8d2` | `#2e1d08` |
| selección | `selected`, `selection` | `#0b6b2c` | `#b9d8c0` | `#7a4f15` |
| superficies | `surface` / `popover` | `#031008` / `#041409` | `#e6efdf` / `#f5f9f1` | `#100a03` / `#140d04` |

ANSI verde: `#0a1f10 #ff6b4a #4cf582 #ffd24a #3fd8b0 #c8ff5a #7dffd8 #8fe8a8`
y en brillante `#2fbf62 #ff8a6a #6bff9a #ffe38a #6fe8c8 #dcff8a #a8ffe6 #c8ffd8`.
ANSI ámbar: `#1f1408 #ff5a3c #c8e05a #ffd24a #e0a050 #ff9a5a #ffe2b0 #e0b070`
y `#d8963c #ff7a5c #dcf07a #ffe38a #f0b870 #ffb87a #fff0d0 #ffe8c0`.
ANSI claro: `#0b2414 #b3261e #11692f #7d5200 #0d6363 #556400 #0a6655 #4d6b57`
y `#34553f #c43a2c #167d3e #8f6200 #127272 #647500 #0e7564 #d9e6d6`. Todo es
casi monocromo; solo el rojo y el amarillo conservan su tono, para errores,
avisos y diffs. El texto «invertido» que aparece más abajo es el color de fondo
sobre una barra del color de texto encendido.

De arriba abajo hay tres franjas: la cabecera, el cuerpo y la línea de comando.
No se pueden arrastrar para cambiarles el tamaño.

### 1. Cabecera (58 px)

Lleva el fondo de barrido y arrastra la ventana. Tiene un borde inferior de 1 px
en `border` y un margen lateral de 16 px, y sus grupos van separados por 22 px.
En macOS sin barra de título y fuera de pantalla completa, el margen izquierdo
deja sitio a los botones de la ventana: `(traffic_lights[0] + 64) / zoom` px
(78 px a zoom 1). De izquierda a derecha:

- **Rótulo** en dos líneas. Arriba, `HERDR INDUSTRIES (TM) TERMLINK PROTOCOL`
  en color encendido, con un cursor `█` mientras se escribe. Debajo, a 17 px
  y en color secundario, el subtítulo: vacío mientras se teclea el rótulo,
  después `VAULT LOCAL-01 · ACCESO CONCEDIDO` en color encendido durante 2,2 s
  y, a partir de ahí, `VAULT LOCAL-01 · ENTER COMMAND`. «LOCAL-01» es la máquina
  del proyecto activo en mayúsculas, o `LOCAL-01` si es esta.
- **Iconos en vez de palabras.** Los botones y contadores de la cabecera son
  iconos de pixel de 16×16 (`img/iconos/*.svg`, `fill="currentColor"` y
  `shape-rendering="crispEdges"`, dibujados con `svg()`, que los tiñe con el
  color del texto), para que la cabecera ocupe menos. Su nombre sale en el aviso
  al pasar el ratón, y F1 los lista bajo CABECERA. Los iconos son: `mosaico`
  (cuatro casillas llenas), `formas` (una columna en contorno y dos casillas
  llenas), `archivos` (carpeta), `cambios` (`+` sobre `−`), `bloqueados`
  (triángulo con `!`) y `trabajando` (rayo).
- **`[mosaico]` `[formas]` `[archivos]` `[cambios]`**: cada icono entre
  corchetes de VT323, en color secundario y separados 8 px. `[mosaico]` se ve
  invertido mientras el mosaico está abierto, y con un mosaico guardado lleva
  `◂` dentro (`[mosaico ◂]`). Si el abierto es el automático, sigue `[↻]`.
  De `[archivos]` y `[cambios]`, el que está abierto se ve invertido.
- **Contador de bloqueados**: el icono `bloqueados` y, a su lado, cuatro celdas de 12×13 px
  separadas 2 px dentro de un marco de 1 px en color secundario. Cada agente
  bloqueado enciende una celda (las apagadas quedan al 14 % de opacidad). Si
  hay más de cuatro, se añade `+N` detrás.
- **Contador de trabajando**: igual, con el icono `trabajando`. El aviso de
  cada contador dice su nombre y cuántos son (`Bloqueados: 2`).
- **Hora** `HH:MM`, en color secundario.
- **Botones de ventana** `[_]`, `[■]` (o `[▫]` con la ventana maximizada) y `[X]`,
  en color secundario. Solo aparecen cuando la plataforma pide que el layout
  los dibuje.

### 2. Cuerpo

Es una fila con la barra lateral a la izquierda y la zona de trabajo a la
derecha.

**Barra lateral (300 px; se puede arrastrar entre 58 y 520 px).** Tiene el
fondo de barrido, un borde derecho de 1 px en `border`, 10 px de margen interior
y 10 px entre sus bloques. De arriba abajo:

- `> DIRECTORIO` en color secundario y, a la derecha, el botón `[<]`.
- **El árbol**, con filas de 22 px y desplazamiento vertical:
  - Una fila por proyecto (espacio): una dirección hexadecimal en color
    apagado (`0xF4A0`, `0xF4AC`, `0xF4B8`…, sumando 12 por proyecto), `▼ ` si
    está desplegado o `▶ ` si no, y su nombre. El activo va en color encendido y
    los demás en secundario. Un proyecto plegado lleva al final su estado más
    urgente: `[TRAB...]`, `[BLOQ]` o `[HECHO]` (si está en reposo, nada).
  - De entrada solo está desplegado el proyecto activo; un clic en la fila de
    cualquier proyecto lo despliega o lo pliega, sin seleccionarlo. Una pestaña
    **con nombre** tiene fila propia, `├─ nombre`, sin el número, y sus
    terminales cuelgan de ella con `│  ├─ ` y `│  └─ ` en la última. Si algo de
    la pestaña está bloqueado, lleva al final un `!` rojo que parpadea. Un clic
    en su fila la pliega: queda `├▸ nombre (n)`, con n terminales, y su estado
    más urgente al final en lugar del `!`.
  - Una pestaña **sin nombre** no tiene fila: sus terminales cuelgan
    directamente del proyecto con `├─ `. Entre dos pestañas sin nombre seguidas
    se dibuja una raya tenue de 1 px en `border`, con 24 px de sangría, en una
    fila de 7 px. Las pestañas guardadas (`settled`) no salen.
  - La fila de una terminal lleva el logo del harness a 14 px, el título y, a la
    derecha, la etiqueta de estado. El logo es un glifo de un solo color teñido
    del color de la fila, o la imagen tal cual cuando no es de un color. Se
    quita del título el indicador que le ponen los agentes delante (`✳`, `⠂`…).
    Si la terminal tiene nombre puesto a mano, se usa ese nombre. Sin título,
    o en un shell, se ve el nombre del programa. Sin logo, el texto es
    `programa · título`. Las filas de la pestaña activa van en color encendido
    y el resto en secundario. Las ramas `├─` van en color apagado.
  - Cierra el proyecto la fila `└─ [ + pestaña ]`, en color apagado.
  - **Barra de selección**: un bloque de 22 px en color encendido, a todo el
    ancho, detrás de la terminal con foco. El texto de esa fila se invierte.
    Si ninguna terminal tiene foco, la barra se pone en la fila de la pestaña
    activa si tiene nombre o, si no, en su primera terminal.
- **`> FIJADOS (n)`**: solo aparece si hay alguna terminal fijada. Muestra cuatro
  filas y, si hay más, se desplaza.
- **`> EN CURSO (n)`**: agentes bloqueados, después los que trabajan y después
  los que acaban de terminar, sin repetir los fijados. Muestra seis filas y,
  si hay más, se desplaza. Sin ninguno, dice `sin actividad` en color apagado.
  Cada fila (22 px) de FIJADOS y de EN CURSO lleva el logo, `proyecto · título`,
  la etiqueta de estado y el tiempo en ese estado (`ahora`, `3m`, `1h`) en una
  columna de 40 px en color secundario. Los terminados y los inactivos van en
  color secundario. La fila del agente que está en el monitor va invertida.
- **Flujo de datos**: una línea de 72 caracteres sacados de
  `....$#{}[]<>%!*'";:|/` que corre hacia la izquierda (ver «Cómo se comporta»).
- **`> REGISTRO`** (18 px): los cinco últimos eventos. Cada uno lleva
  `HH:MM`, el logo (13 px), `proyecto · título` recortado si no cabe y el evento
  siempre a la vista.

**Barra lateral estrecha (riel).** Por debajo de 160 px de ancho, la barra se
dibuja como riel: una columna centrada de celdas de 40×22 px. Hay una celda por
proyecto con sus dos primeras letras o cifras en mayúsculas (`··` si no tiene
ninguna) y un indicador de estado. El proyecto activo va invertido. Debajo, una
raya `──` en color apagado y una celda por agente con su indicador (la del
agente con foco va invertida). Abajo del todo, `[>]`.

**Zona de trabajo.** Tiene 16 px de margen arriba y abajo, 12 px a los lados y
12 px entre sus columnas. De izquierda a derecha:

- **Terminales de la pestaña activa.** Marco recto (radio 0) con borde de 1 px
  en `border`, que pasa a 2 px en `accent` (`#5ff08c`; `#0b6b2c` en claro) en
  el panel con foco.
  Hay 12 px entre paneles y los que no tienen foco llevan un velo del 35 %. Hay
  marco aunque la pestaña tenga un solo panel. Cada panel lleva arriba una
  cabecera de 26 px, siempre a la vista, en VT323 de 19 px, que dice lo mismo
  que la casilla del mosaico de esa terminal: el logo de 14 px y
  `proyecto · título` (`dir.js:paneHead`; una shell, `proyecto · powershell`),
  de 560 px como máximo y recortado, con `[ZOOM]` detrás si el panel está
  ampliado. La carpeta y la rama salen al pasar el ratón por el título
  (`~/carpeta :: rama`). Después, una raya de 1 px que ocupa el resto del ancho
  y, al final, la etiqueta de estado corta (`[TRAB...]`, `[BLOQ]`, `[HECHO]`,
  `[--]`). Detrás van los botones `[+]`
  (poner otra terminal a un lado, ver «Cabecera de panel» en «Clics»), `[Z]`
  (ampliar; `[z]` si ya lo está) y `[X]` (cerrar), en color apagado. En el panel con foco se ven
  siempre; en los demás, solo al pasar el ratón. En el panel con foco, la
  cabecera va en color encendido y la raya también, al 60 %. En los demás, el
  texto va en color secundario y la raya en `border`.
- **Mosaico** (no existe hasta que se abre; ocupa el sitio de las terminales).
  Es una cuadrícula de hasta 6 casillas iguales, con 12 px de margen y 12 px
  entre columnas. Hasta 3 casillas van en una columna cada una; 4 van en 2×2;
  5 y 6 van en tres columnas de dos (con 5, la última columna solo tiene una).
  Dentro de una columna, las casillas se separan 12 px. Cada casilla es una
  cabecera de 26 px con borde de 1 px (VT323 de 19 px: logo de 14 px,
  `proyecto · título` recortable, la etiqueta de estado corta, `[IR]` y `[X]`)
  y, debajo, la terminal en vivo con borde de 1 px en `border`, que pasa a 2 px
  en `accent` cuando tiene el foco. La cabecera de la casilla con foco va
  invertida.
- **Monitor** (oculto al empezar). Es una columna con borde de 1 px que se reparte
  el ancho a medias con las terminales (`weight` 1) y no baja de 320 px. Arriba,
  una cabecera de 26 px en VT323 de 19 px con borde inferior:
  `[◄] [►]`, el logo de 14 px, `proyecto · título` recortable, la etiqueta de
  estado corta, `[*]` (en color encendido si la terminal está fijada), `[IR]` y
  `[X]`. Debajo se ve la terminal en vivo, a tamaño normal.
- **Panel de archivos y cambios** (oculto al empezar). Mide 368 px (se puede
  arrastrar entre 280 y 900) y tiene borde de 1 px. Enseña uno de los dos mods
  que trae Herdr, `files` o `changes`.

### 3. Línea de comando (32 px)

Tiene fondo `raised` (`#062e14`), borde superior de 1 px en color encendido y
14 px de margen lateral. De izquierda a derecha:

- `>`.
- El texto: lo que dice un agente (`docs · Guía de instalación › Leyendo
  docs/instalar.md`), un aviso o la transmisión en curso; en reposo,
  `escribe una orden o a dónde ir` en color secundario.
- Un cursor de bloque de 10×18 px en color encendido.
- A la derecha, los recuentos que no son cero: `1 BLOQ` en rojo,
  `· 2 TRAB` y `· 1 HECHO` en color encendido.
- En color apagado, `DD.MM.AAAA · F1 ayuda`. La tecla se lee de `keys()`, la
  de `termlink-protocol.ayuda`; sin tecla, solo la fecha. Las demás están en la
  ayuda: aquí ocupaban media línea.

## Cómo se comporta

### Estados de los agentes

La etiqueta de estado es la misma en todas partes (DIRECTORIO, FIJADOS, EN CURSO,
monitor; las cabeceras de panel usan la palabra larga):

| estado | etiqueta | cómo se ve |
|---|---|---|
| trabajando (`working`) | `[TRAB...]` / `[TRABAJANDO...]` | color encendido; los puntos cuentan `` → `.` → `..` → `...` cada 350 ms |
| bloqueado (`blocked`) | `[BLOQ]` / `[BLOQUEADO]` | rojo, parpadea entre 15 % y 100 % de opacidad cada 900 ms |
| terminado (`done`) | `[HECHO]` | color encendido y fijo. Herdr lo pasa a inactivo cuando lo miras, y verlo en el monitor cuenta como mirarlo |
| inactivo (`idle`) | `[--]` / `[INACTIVO]` | color apagado |

En una fila invertida, la etiqueta toma el color del fondo. En el riel, los
estados son glifos: trabajando `▖▘▝▗` girando cada 220 ms, bloqueado `!` rojo
parpadeando, terminado `✓` e inactivo `·` en color apagado.

Con agentes bloqueados, el contador de bloqueados pone su marco y su icono en
rojo, la palabra parpadea entre 35 % y 100 % y sus celdas entre 20 % y 100 %,
cada 900 ms. Las celdas se encienden y se apagan con un fundido de 450 ms,
escalonado 70 ms entre una y otra.

### Clics

- **Cabecera.** `[mosaico]` abre o cierra el mosaico (ver «Mosaico» más
  abajo), `[formas]` abre junto al puntero el menú DISTRIBUCIÓN, y `[↻]` vuelve a
  montar el automático con quien esté en curso en ese momento. Con un mosaico
  guardado (ver «Mosaico»), el botón lleva `◂` y su aviso dice «Mosaico:
  volver al que dejaste».
  `[archivos]` y `[cambios]` abren ese panel a la derecha, y
  pulsar otra vez el que está abierto lo cierra. El contador de bloqueados, solo
  cuando marca algo, abre en el monitor la primera bloqueada que no tienes
  delante (con el aviso «Ver la bloqueada en el monitor (Ctrl+Shift+M)»).
  La tecla que aparece entre paréntesis en este aviso y en los del monitor se
  lee de `keys()`: primero la de la sección `layout:termlink-protocol`, después la
  `global`, con el formato `Ctrl+Shift+M` o `Alt+Shift+←`. Si la acción no tiene
  tecla, el aviso sale sin paréntesis.
  El de trabajando no se pulsa. Los botones de ventana minimizan, maximizan y cierran.
- **DIRECTORIO.** Los padres solo se pliegan y despliegan: un proyecto o una
  pestaña con nombre no cambian lo que tienes delante (así un clic no deshace
  una pestaña dividida). Solo una terminal abre algo: selecciona su pestaña,
  también de otro proyecto, y enfoca su panel. Con el mosaico abierto, si la
  terminal está en él, solo le da el teclado en su casilla; si no, guarda el
  mosaico, lo quita y va a su panel (`kit.js:goToTarget`). `[ + pestaña ]`, solo bajo el
  proyecto activo porque el menú crea allí, abre el menú de nuevo de Herdr como ventana emergente de
  250×512 px. `[<]` pliega la barra a riel de 58 px y `[>]` la devuelve al ancho
  que tenía (300 px la primera vez).
- **`[mosaico]` en una fila.** Con un mosaico abierto o guardado, al pasar el
  ratón por una terminal del DIRECTORIO, de FIJADOS o de EN CURSO aparece
  el icono del mosaico entre corchetes, de 14 px («Elegir en qué casilla del
  mosaico va»). Abre junto al puntero una
  emergente de 420×250 (rol `casilla`, `casilla.js`): `> ¿EN QUÉ CASILLA?`
  con el nombre de la terminal y el mosaico en miniatura, con sus columnas a
  escala y en cada casilla `[ n ]` y quién la ocupa (`hueco` si nadie, y
  `ya está aquí` invertida si es ella). Un clic la pone en esa casilla
  (`mosaic.js:placeInSlot`): si ya estaba en otra, se cambian; si no, la de
  antes sale del mosaico. Un mosaico automático elegido así pasa a ser a mano
  (si no, al reiniciar se reharía sin ella), y mientras tenga menos de 6
  casillas ofrece `[ + CASILLA ]` para añadirla en una nueva. Si el mosaico
  estaba guardado, vuelve con ella dentro. Abajo, en color apagado, qué pasará:
  «en una ocupada, la de antes sale del mosaico», «se cambia de sitio con la
  que haya» o «el mosaico guardado vuelve con ella». En la demo no aparece.
- **Riel.** Una celda de proyecto lo selecciona y una de agente va a su
  terminal (`goToAgent`, como ATENDER). Cada una tiene un aviso al pasar el ratón con el nombre (y el
  estado del proyecto, p. ej. `web · bloqueado`).
- **FIJADOS y EN CURSO.** Un clic enseña ese agente en el monitor y otro clic
  en la misma fila cierra el monitor. Un doble clic cierra el monitor y va a su
  panel. Al pasar el ratón, la fila se pinta con fondo `raised` y aparece el
  aviso «Ver en el monitor · doble clic: abrir su panel». El doble clic,
  con el mosaico abierto, va como ATENDER: a su casilla o guardando el mosaico.
- **Monitor.** `[◄]` y `[►]` pasan al anterior o al siguiente de la ronda: primero
  los fijados y luego los que están en curso, en el orden de Herdr y dando la
  vuelta. Se salta la terminal que ya tienes delante, salvo que sea la única.
  `[*]` fija o suelta la terminal. `[IR]` cierra el monitor y va a su panel.
  `[X]` cierra el monitor. Si la terminal del monitor desaparece, a los 50 ms
  pasa a la siguiente de la ronda (o se cierra si no queda ninguna). Si eso no
  la cambia, a los 50 ms siguientes lo cierra, y si tampoco se puede, deja de
  intentarlo. Si el agente solo termina, el monitor se queda en él.
- **Cabecera de panel.** Un clic enfoca el panel. `[Z]` lo amplía o lo devuelve
  a la vista dividida (`pane.zoom`) y `[X]` lo cierra, terminando su terminal
  (`pane.close`); sus avisos llevan entre paréntesis la tecla que `keys()`
  tenga para esas órdenes. `[+]` (aviso «Poner otra terminal a un lado: shell,
  agente, otro proyecto o una que ya existe») abre junto al puntero el menú
  **COLOCAR**, una emergente de 360 px de ancho (rol `colocar`):
  - Arriba, `> COLOCAR` y `[←] [→] [↑] [↓]`: el lado elegido va invertido (de
    serie, `[→]`).
  - Filas numeradas: `shell aquí`, `shell en otro proyecto…`, `traer una que
    ya existe…` y, después, `<agente> nuevo` por cada agente instalado
    (`knownAgents()`, con su logo; la última lista se guarda en
    `shared("termlink-protocol.agentes")` para enseñarla al momento la vez siguiente).
  - «shell en otro proyecto…» lista los otros proyectos de la misma máquina,
    con la última carpeta de su ruta en color apagado; «traer una que ya
    existe…» lista las terminales de otras pestañas de la misma máquina,
    agentes primero, como `proyecto · título` con su logo y su estado, y
    `cierra «proyecto»` en rojo si es la única terminal de su proyecto (herdr
    cierra un proyecto que se queda vacío). `[<]` vuelve atrás.
  - Teclado: las flechas eligen el lado, 1-9 elige fila, Intro la primera,
    Retroceso vuelve atrás y Esc cierra.
  - Qué hace: shell, `pane.split {pane, direction}`; agente, lo mismo con
    `argv`; otro proyecto, `pane.focus` y `terminal.open {folder, place}`;
    traer, `terminal.park`, `pane.focus` y `terminal.keep {terminal, place}`.
    Desde un mod, `run()` no espera a que herdr aplique la orden, así que cada
    paso espera a verse el anterior en `panes()`: la terminal que se trae ya
    sin panel, luego el panel de origen con el foco, luego el panel nuevo
    (`place.js:placingStep`). Lo lleva la cabecera del panel de origen, según
    lo pendiente en `shared("termlink-protocol.colocar")`, redibujándose cada segundo
    mientras espera. herdr solo abre a la derecha o abajo: con `[←]` o `[↑]`
    el panel nuevo se intercambia con el de origen al aparecer
    (`pane.swap {pane, target}`). Si un paso no llega en 6 s, se abandona; y
    si la terminal traída se quedó sin panel, va a una pestaña nueva con el
    aviso «No pude ponerla al lado».
  - `herdr-app do termlink-protocol.colocar` (sin tecla) lo abre para el panel con foco.
- **Casilla del mosaico.** Un clic en la cabecera da el teclado a esa terminal
  (`pane.focus {terminal}`), y el aviso dice «Clic: escribir aquí · doble clic:
  ir a su panel». Un doble clic o `[IR]` guarda el mosaico, lo quita y va a
  su panel.
  `[X]` la quita del mosaico, y si no queda ninguna, el mosaico se cierra.
- **Línea de comando.** Un clic en cualquier punto, o Ctrl+Shift+Espacio, le
  da el teclado: lo que hubiera se aparta y queda `>` con lo que escribes y, a la
  derecha, la opción elegida (`Claude · proyecto (1/2)`) y `Tab completa ·
  ↑↓ · Intro · Esc`. Vacía, sugiere `una orden (mosaico, atender, escena…) o a
  dónde ir`; si nada casa, `nada coincide`. Lo escrito es una orden
  (`atender`, `mosaico`, `monitor`, `distribucion`, `colocar`, `fijar`,
  `ajustes` abre Ajustes > Aspecto, `ayuda`, `escena <nombre>`, `ir <algo>`) o,
  si no empieza por ninguna, lo que buscas: proyectos y terminales cuyo nombre
  (`proyecto › pestaña con nombre › terminal`) contenga todas las palabras, sin
  tildes ni mayúsculas. Arriba van las órdenes que empiezan así, luego lo que
  casa al principio de una palabra, y a igualdad, lo bloqueado y lo más corto;
  9 opciones como mucho. Tab completa la elegida; Intro la ejecuta, o la
  completa si espera algo detrás (`escena `); Esc cierra y devuelve el teclado
  al panel de antes, igual que tras una orden. Ir a una terminal la busca en su
  casilla si el mosaico la tiene; si no, guarda el mosaico y lo quita, cierra
  el monitor si la enseña, y va a su panel (`tab.select` + `pane.focus`). Ir a un proyecto es
  `space.select`. La paleta de Herdr sigue en su tecla.

### Teclas (solo con este layout a la vista)

| tecla | orden | qué hace |
|---|---|---|
| Ctrl+Shift+M | `termlink-protocol.monitor` | abre el monitor (en la primera bloqueada que no tienes delante, o en la primera de la ronda) o lo cierra |
| Alt+Shift+← / → | `termlink-protocol.prev` / `termlink-protocol.next` | anterior o siguiente en el monitor; si está cerrado, lo abre |
| Ctrl+Shift+I | `termlink-protocol.ir` | va al panel de la terminal del monitor y lo cierra |
| Ctrl+Shift+A | `termlink-protocol.fijar` | fija o suelta la terminal en la que estás si es un agente; si no, muestra el aviso «Solo se fijan agentes» («Esta terminal no tiene un agente: herdr no la puede fijar.», 3 s) |
| Ctrl+Shift+G | `termlink-protocol.mosaico` | abre o cierra el mosaico |
| Ctrl+Shift+J | `termlink-protocol.colocar` | abre el menú COLOCAR del panel con foco, centrado (`kind: "dialog"`) |
| Ctrl+Shift+Espacio | `termlink-protocol.comando` | da el teclado a la línea de comando (ver «Línea de comando» arriba) |
| F1 | `termlink-protocol.ayuda` | abre la ayuda (ver «Ayuda») |
| Ctrl+Shift+D | `termlink-protocol.distribucion` | abre el menú DISTRIBUCIÓN centrado (ver «Distribuciones y escenas») |
| Ctrl+Shift+R | `termlink-protocol.atender` | va al agente que te espera: los bloqueados primero y luego los terminados sin mirar, cada grupo del que más lleva esperando (`since` de herdr). Desde uno de ellos, pasa al siguiente, con vuelta. Si la terminal está en el mosaico abierto, le da el teclado en su casilla; si no, cierra el mosaico, y el monitor si la enseña, y va a su panel (`agent.focus`). Sin nadie esperando avisa «Nadie te espera»; si solo espera la que tienes delante, «Solo te espera esta» |
| (sin tecla) | `termlink-protocol.demo` | entra o sale del modo demo: `herdr-app do termlink-protocol.demo` |

`Ctrl+Shift+B` (ocultar la barra) y `Ctrl+Shift+L` (cambiar de layout) son de
Herdr.

### Mosaico

Enseña a la vez las terminales de FIJADOS y luego las de EN CURSO, sin repetir
y hasta 6, en el orden de esas listas. Al abrirse oculta las terminales de la
pestaña (`main`) y el monitor. Al cerrarse, vuelven las terminales y el monitor
sigue cerrado.

- Las casillas se fijan al abrir, para que no salten cada vez que un agente
  cambia de estado. `[↻]` las vuelve a calcular.
- Sin nada fijado ni en curso, no se abre y avisa «Nada que enseñar en el
  mosaico» («No hay agentes fijados ni en curso.», 3 s).
- Si hay más de 6, se abre con 6 y avisa «El mosaico enseña 6» («N más no
  caben: fija las que quieras ver siempre.», 3,5 s).
- Con la demo activa no se abre, porque enseñaría terminales reales. Avisa «El
  mosaico enseña terminales reales» («Clic aquí para salir del modo demo y
  usarlo.», 4 s); el clic en el aviso lanza `termlink-protocol.demo`.
- Cuando la terminal de una casilla deja de existir, a los 50 ms sale sola del
  mosaico, y si era la última, el mosaico se cierra.
- **Ir a otra terminal no lo pierde.** Abrir el monitor (con un clic en EN
  CURSO, en BLOQUEADOS o con sus teclas), `[IR]` en una casilla, ATENDER, una
  terminal del DIRECTORIO o de la línea de comando que el mosaico no enseña:
  todo eso quita el mosaico, pero antes lo guarda con la huella de cada casilla
  (`termlink-protocol.mosaico-guardado`). `[mosaico ◂]` (o Ctrl+Shift+G) lo
  devuelve igual: cada casilla con su terminal, o con la que más se le parezca
  si cambió la dirección (`place.js:unparkMosaic`, como una escena); el
  automático se queda con las que encuentre. Si no encuentra ninguna, abre el
  automático de siempre. Cerrar el mosaico con `[mosaico]`, o abrir otro
  (forma, escena, automático), olvida el guardado.
- Al arrancar Herdr con el mosaico abierto, el mosaico se queda, pero sus
  direcciones pueden ser ya otras terminales. Cada vez que el mosaico cambia
  se apunta la huella de cada casilla (proyecto, carpeta, programa y nombre,
  en `termlink-protocol.mosaico`); al arrancar, una distribución busca sus
  terminales por ella como una escena (`place.js:restoreMosaic`) y el
  automático se rehace con quien esté fijado o en curso. Si nada casa, se
  cierra. Las terminales tardan en aparecer al arrancar: se esperan hasta
  unos 6 s, y mientras tanto una casilla sin terminal no se quita sola
  (`kit.js:mosaicSettled`), o el mosaico se vaciaría antes de recuperarlo.
  El monitor sí empieza cerrado.

### Ayuda

F1 abre un diálogo de 640×800 (rol `ayuda`): `TERMLINK · AYUDA` con «Esc cierra»
a la derecha, y las secciones `> AGENTES`, `> VARIAS TERMINALES` y `> HERDR`
(`live.js:HELP`), cada fila con la tecla que `keys()` tenga para esa orden
(columna de 210 px; «sin tecla» en color apagado si no tiene) y qué hace.
Al final, `> CLICS`: proyecto o pestaña, terminal en DIRECTORIO, FIJADOS / EN
CURSO, `[+]`, `[mosaico]` en una fila y casilla del mosaico; antes, CABECERA, con
cada icono de la cabecera y su nombre. Toda orden `termlink-protocol.*` de
`keys.json` tiene que estar en `HELP` (lo comprueba `test/live.test.mjs`).

### Distribuciones y escenas

Formas fijas del mosaico, como las de Windows. El mosaico pasa a ser
`{ cols: [{ w, n }], slots, auto? }`: columnas con su peso y cuántas casillas
apiladas lleva cada una, y qué terminal va en cada casilla (null: hueco). Se
guarda en el propio layout (pesos en `size.weight` de cada `mosaic-cK`, la
casilla y `auto` en las props de su cabecera) y se lee de vuelta con
`mosaicState`. Formas (`SHAPES`, en este orden): `2 columnas`, `66 / 33`,
`3 columnas`, `2×2`, `grande + 2`, `grande + 3` (pesos 3:2) y `3×2`.

- **Menú DISTRIBUCIÓN** (rol `formas`, 470 px de ancho): `> DISTRIBUCIÓN` con la
  pista «clic en una zona: ahí va la terminal que tienes delante», las siete
  formas en miniatura (100×60 px, zonas en color secundario que se encienden al
  pasar el ratón, el nombre debajo) y `> ESCENAS`.
- **Clic en una zona** abre esa forma con la terminal que tienes delante en esa
  zona; las demás quedan como huecos. Abrirla cierra el monitor y reemplaza el
  mosaico que hubiera.
- **Hueco**: su cabecera dice `[ HUECO n ] elige abajo qué terminal va aquí`, y
  debajo, en vez de una terminal, el rol `slot` lista `> ¿QUÉ VA AQUÍ?` con
  todas las terminales de cualquier proyecto que no estén ya en el mosaico,
  agentes primero, como `proyecto · título`, con su estado y, en color apagado,
  la última carpeta de su ruta. Un clic la pone ahí.
- **`[X]` en una casilla**: en el automático, la quita y lo rehace con las que
  quedan; en una distribución, deja el hueco. Sin ninguna terminal, el mosaico
  se cierra.
- **Escenas** (`shared("termlink-protocol.escenas")`): `{ name, cols, slots, who }`. Con el
  mosaico abierto, el menú enseña «guardar el actual como» con un campo y
  `[ GUARDAR ]` (o Intro); el mismo nombre reemplaza. Cada escena es una fila
  con su nombre, su forma en color apagado y `[X]` para borrarla; un clic la
  abre.
- **Tras reiniciar**: las direcciones (`t13`) cambian al reiniciar herdr, o pasan
  a otra terminal. Por eso cada casilla guarda también su huella (`who`:
  proyecto, carpeta, programa y nombre del panel; `place.js:fingerprints`). Al
  abrir, vale la dirección si su terminal aún se parece a la huella; si no, la
  terminal libre más parecida (mismo programa, y carpeta o proyecto iguales;
  `matchScene`); si ninguna, hueco. Una terminal no se repite en dos casillas.
  Las escenas guardadas antes de existir la huella usan la dirección si sigue
  viva. Sin escenas: «aún no hay
  escenas: abre un mosaico y guárdalo aquí».
- Con la demo activa, abrir una forma o una escena solo avisa, como el mosaico.
- Profundidad: cualquier forma, llena o con huecos, cabe en los 16 niveles de
  `layout.set` (`test/mosaic.test.mjs` lo mide con el layout real).

### Avisos

El layout lleva en la raíz `"toast": "termlink-protocol"`: los avisos de Herdr
(un agente que termina o te espera mientras no miras) y los de `notify()` los
dibuja el rol `aviso` (`aviso.js`) en vez del de serie, que sobre el fósforo
no se distinguía del resto. La caja la pone Herdr (unos 370×70 px, apilados
abajo a la derecha; `mod.json` no la cambia).

- Fondo `background`, borde de 1 px y una franja de 4 px a la izquierda del
  color del nivel: `blocked` (rojo) para `error` y `warning`, fósforo para
  `info` y `success`. Al pasar el ratón, fondo `raised`.
- Arriba, una etiqueta corta invertida del mismo color (`ERR`, `!!`, `OK`,
  `>>`; la de `error` y `warning` parpadea, salvo en modo calma), el logo
  si el aviso lo trae, el título en VT323 de 20 px y `[X]`. Debajo, el cuerpo
  a todo lo ancho en 18 px y color secundario. Los dos, en una línea y
  recortados; con `fitHeight`, enteros. El aviso al pasar el ratón dice el
  nivel, el título y el cuerpo completos.
- Un clic ejecuta su acción y lo cierra; si la acción lleva a una terminal
  (`agent.focus` o `pane.focus` con `terminal`), va como ATENDER, sin que el
  mosaico la tape. `[X]` solo lo cierra.
- En la demo, los de Herdr se cierran al momento (dirían nombres de proyectos
  reales), también los que ya estaban a la vista al activarla; los del layout
  (acción `termlink-protocol.*`) sí salen.
- `tools/sync.mjs` lleva `toast` al layout ya instalado, como `options`.

### Modo claro y oscuro

El layout sigue la apariencia del sistema, o el `appearance` (`"light"` o
`"dark"`) de `settings.json`. El cambio se hace en vivo: todo el mod lee los
colores del tema en cada dibujo. El velo de papel sobre las líneas de barrido
se pone o se quita según la luminancia del fondo del tema
(`0,2126·R + 0,7152·G + 0,0722·B > 0,5`), no según su nombre. Así, cualquier
tema claro que se elija a mano también lo lleva.

### Modo demo

`herdr-app do termlink-protocol.demo` lo activa y otra vez lo apaga. El estado se guarda
en el valor compartido `termlink-protocol.demo`, pero la demo se apaga sola al arrancar
Herdr. Con la demo activa, la cabecera, el DIRECTORIO, el riel, FIJADOS, EN
CURSO, el flujo, el REGISTRO, el monitor y la línea de comando enseñan un mundo
inventado en lugar del real. Los clics en las filas del DIRECTORIO, del riel, de
FIJADOS y de EN CURSO y en el contador BLOQUEADOS solo suenan, sin hacer nada,
y el mosaico no se abre (`[ + pestaña ]` sí abre el menú). El mundo inventado
es este:

- `tienda-web` (rama `main`), desplegado. Tiene la pestaña `api` con `claude`
  (Claude Code, «Refactor del carrito», trabajando, 4 min) y `pwsh` (shell,
  `npm test`), y dos pestañas sin nombre: Codex «Migrar tests a vitest»
  (bloqueado, 2 min) y Pi «Revisar PR #42» (hecho, 1 min). Su primera
  terminal tiene el foco.
- `docs` (`guia`): Claude Code «Guía de instalación», trabajando, fijado, 12 min.
- `infra` (`staging`): Codex «Desplegar staging», bloqueado, 6 min.
- `app-movil` (`login`): Pi «Corregir el login», hecho, 9 min.
- `notas`: una shell sola.

Los tiempos cuentan desde el momento en que se mira, y el mundo se recalcula
como mucho una vez por segundo. El REGISTRO se vacía al entrar y al salir de la
demo. Dentro, empieza con su propio registro de ejemplo: `conectado`, `HECHO.`,
dos `ACCESO DENEGADO.` y `trabajando`. Las terminales del centro siguen siendo
las reales. La cabecera de un panel real que se llame como un panel de ejemplo
de la pestaña con foco (`claude`, `pwsh`) toma de este la carpeta
(`~/tienda-web`), la rama y el estado, para que case con la barra lateral.

### Sonidos

Hay tres pitidos propios: `boot` cuando termina de teclearse el rótulo, `tick`
al pulsar filas y botones, y `key` al pulsar la línea de comando. Callan si los
sonidos están desactivados en los ajustes. Los avisos de Herdr de terminado y
bloqueado no se tocan.

### Modo calma

Opción del layout (`options.calma`, un interruptor «Modo calma» en Ajustes >
Aspecto, apagado de serie). Encendido:

- Nada parpadea: `[BLOQ]`, `!`, el indicador BLOQUEADOS, la última línea roja
  del REGISTRO, el aviso rojo de la línea de comando y su cursor quedan fijos.
  El rojo sigue marcando lo bloqueado.
- Los fotogramas se quedan en el primero: `[TRAB]` sin puntos, el `▖` del riel
  y el flujo de datos quietos.
- El rótulo sale entero, sin teclearse ni pitar, y las filas del árbol no
  aparecen escalonadas.
- La línea de comando no tiene ráfagas, fallos de señal ni mensajes
  misteriosos. Lo último que dijo un agente sale entero y se queda a la vista
  hasta que alguno diga otra cosa; los avisos de terminar o bloquearse salen
  enteros y quietos el tiempo de siempre (4 s o 5 s) y luego vuelve lo último
  de los agentes.
- La cabecera y la barra lateral pierden la imagen de barrido: el `set` de la
  opción les pone `"background": "background"`.

Los fundidos cortos de un solo paso (barra de selección, líneas nuevas del
REGISTRO, celdas de los indicadores) se mantienen. Al cambiar la opción, herdr
vuelve a dibujar los roles al momento.

### Lo que se mueve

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

## Listo cuando

- `herdr-app check` pasa con cada rol (`header`, `tree`, `pane`, `cmd`,
  `monitor` y `tile`) y `herdr-app status` no da errores tras `layout.switch
  {"name":"termlink-protocol"}`.
- `cd mods/termlink-protocol && node --test test/dir.test.mjs test/live.test.mjs
  test/chatter.test.mjs test/demo.test.mjs test/mosaic.test.mjs
  test/place.test.mjs test/prompt.test.mjs` pasa las 134 pruebas (de uno en
  uno, porque `node --test test/` cuenta mal). Desde la raíz, `node --test
  tools/sync.test.mjs` pasa las 5. `python mods/termlink-protocol/test/contrast.py
  themes/termlink-protocol.json themes/termlink-protocol-ambar.json themes/termlink-protocol-claro.json`
  dice OK.
- Al cambiar al layout, el rótulo se teclea, suena `boot`, el subtítulo dice
  `ACCESO CONCEDIDO` y luego `ENTER COMMAND`, y las filas del árbol aparecen
  una tras otra.
- Una pestaña sin nombre no tiene fila y sus terminales cuelgan del proyecto.
  Al renombrarla aparece `├─ nombre` con sus terminales debajo.
- Un agente trabajando sale con su logo y `[TRAB...]` animado en el
  DIRECTORIO, en EN CURSO y en la cabecera de su panel, enciende una celda de
  `TRABAJANDO` y acelera el flujo de datos.
- Un agente bloqueado pone `[BLOQ]` rojo parpadeando, el contador `BLOQUEADOS`
  en rojo, el flujo en rojo, `ACCESO DENEGADO.` en el REGISTRO y `ALERTA ▸ …`
  en la línea de comando.
- Un proyecto plegado con un agente trabajando muestra `[TRAB...]` en su fila.
- Un clic en un proyecto que no es el activo lo despliega sin cambiar de
  proyecto, y otro lo pliega; lo mismo con el activo. Un clic en una pestaña con
  nombre la pliega a `├▸ nombre (n)`. Con una pestaña dividida a la vista, esos
  clics no la tocan; un clic en una terminal de otro proyecto va a ella.
- Un clic en una fila de EN CURSO abre el monitor con esa terminal en vivo y
  la fila se invierte; otro clic lo cierra; un doble clic va a su panel.
  `[◄]`, `[►]`, `[IR]`, `[X]`, Ctrl+Shift+M, Alt+Shift+←/→ y Ctrl+Shift+I hacen
  lo descrito, y sus avisos nombran la tecla de `keys.json` (`Ctrl+Shift+M`).
- Al cerrar la terminal que enseña el monitor, este pasa a la siguiente en
  curso o se cierra, y `herdr-app status` no acumula errores.
- Ctrl+Shift+A (o `[*]`) sobre un agente lo pone en FIJADOS aunque esté
  parado, y `[◄]` y `[►]` lo recorren primero. Sobre una shell sale el aviso
  «Solo se fijan agentes».
- `[archivos]` y `[cambios]` abren y cierran el panel derecho, y el botón
  del panel abierto se ve invertido.
- La cabecera del panel con foco enseña `[+] [Z] [X]`, y la de los demás
  solo al pasar el ratón. `[Z]` amplía (y pasa a `[z]`) y `[X]` cierra; sus
  avisos nombran la tecla de `keys.json` cuando la hay.
- `[+]` en la cabecera de un panel abre junto al puntero el menú COLOCAR:
  `[←] [→] [↑] [↓]` (derecha de serie) y las filas «shell aquí», «shell en
  otro proyecto…», «traer una que ya existe…» y un «<agente> nuevo» por agente
  instalado. Con `[←]`, la shell nueva queda a la izquierda del panel, también
  si el foco estaba en otro panel. «Traer»
  lista las terminales de otras pestañas, agentes primero, y marca en rojo
  `cierra «proyecto»` la que es la única de su proyecto; al elegirla, pasa
  junto al panel y su pestaña de antes desaparece si queda vacía.
- Con dos agentes en curso y uno fijado, Ctrl+Shift+G (o `[mosaico]`, que se
  invierte) enseña tres columnas: primero el fijado, sin las terminales de la
  pestaña ni el monitor. Con cuatro, salen en 2×2; con cinco o seis, en tres
  columnas. Con siete o más, se abre con seis y avisa de cuántas no caben.
- En el mosaico, un clic en una cabecera le da el teclado (cabecera invertida
  y borde `accent` de 2 px). El doble clic o `[IR]` cierra el mosaico y va a
  su panel, y `[X]` quita la casilla. Al quitar la última, o al cerrar la
  terminal de la última, el mosaico se cierra y vuelven las terminales.
- `[formas]` (o Ctrl+Shift+D) abre DISTRIBUCIÓN con siete formas en miniatura. Un
  clic en la zona grande de `grande + 2` abre esa forma con la terminal que
  tienes delante en la zona grande y dos huecos que listan las demás
  terminales (las shells, con su carpeta); un clic en una la pone ahí, y si ya
  estaba en otra casilla, se cambian. Guardar el mosaico como «revisión» lo
  añade a ESCENAS; cerrarlo y pulsar la escena lo vuelve a abrir igual, también
  tras reiniciar herdr (cada casilla encuentra su terminal por proyecto,
  carpeta y programa). `[X]` en una escena la borra.
- `[↻]`, solo con el mosaico automático, lo vuelve a montar con quien esté en curso. Abrir el monitor
  con el mosaico abierto lo quita y el botón pasa a `[mosaico ◂]`; pulsarlo
  devuelve el mismo mosaico. Igual con un clic en una terminal del DIRECTORIO
  que no está en el mosaico: se abre a pantalla completa, y `[mosaico ◂]` lo
  devuelve. Si está en el mosaico, solo se enfoca su casilla.
- Con el mosaico abierto, `[mosaico]` en una fila de la barra lateral enseña el
  mosaico en miniatura; un clic en una casilla pone ahí esa terminal.
- Los avisos (un agente que termina, «Nadie te espera») salen con marco y
  etiqueta del color de su nivel (`!!` en rojo y parpadeando para una
  alerta); un clic va a lo que avisa y `[X]` lo cierra. En la demo no sale
  ninguno de Herdr.
- La cabecera de un panel dice lo mismo que su casilla del mosaico: logo,
  `proyecto · título` y estado corto. Sin nada fijado ni en curso, Ctrl+Shift+G
  avisa «Nada que enseñar en el mosaico»; con la demo activa, avisa de que
  enseña terminales reales.
- Al recargar el mod o reiniciar Herdr con una distribución abierta, sigue
  abierta y cada casilla enseña la terminal que tenía, aunque su dirección
  haya cambiado (probado cambiando la dirección por `t999`: vuelve a la suya);
  la casilla cuya terminal ya no existe queda como hueco. Ctrl+Shift+G sigue
  respondiendo después de una orden que haya fallado.
- `[<]` pliega la barra a un riel de 58 px con iniciales e indicadores, y `[>]`
  la devuelve a su ancho.
- Con «Modo calma» encendido en Ajustes > Aspecto, nada parpadea ni se anima,
  la línea de comando se queda en reposo salvo los avisos de agentes, y la
  cabecera y la barra lateral son de un color liso. Al apagarlo vuelve todo,
  también el barrido.
- F1 abre la ayuda con las teclas de tu `keys.json`; Ctrl+Shift+J abre el menú
  COLOCAR centrado para el panel con foco.
- Con la ventana sin foco unos minutos mientras un agente termina, al volver
  la línea de comando dice `MIENTRAS NO ESTABAS (N MIN) · … TERMINÓ`.
- Con tres agentes bloqueados, Ctrl+Shift+R va al que lleva más rato
  bloqueado, luego al siguiente y después vuelve al primero. Con el mosaico
  abierto se mueve entre sus casillas sin cerrarlo; si el monitor enseña el
  agente al que va, se cierra. Sin nadie esperando sale «Nadie te espera». El
  aviso del indicador BLOQUEADOS nombra la tecla.
- Con el ratón encima de la línea, lo que se escribía termina y se queda (sale
  el historial); al quitarlo, sigue. Un clic en un mensaje de agente lleva a
  su panel.
- La línea de comando teclea, anima y borra transmisiones sin parar, y cuando
  un agente dice algo nuevo (en la demo, cada 15 s) lo corta y sale
  `proyecto · tarea › mensaje`; a la derecha solo la fecha y `F1 ayuda`.
  Un clic o Ctrl+Shift+Espacio la abren: `clau` ofrece el proyecto Claude
  con `(1/2)`, Intro va a él, `mosaico` + Intro lo abre y Esc devuelve el
  teclado a la terminal de antes.
- Con `appearance: "light"` en `settings.json` (o el sistema en claro), todo
  pasa a tinta `#0b3d1c` sobre papel `#eef4e8`; la cabecera y la barra lateral,
  también en riel, quedan pálidas, sin rayas negras marcadas. Con `"dark"`
  vuelve al fósforo sobre `#020a04`.
- `herdr-app do termlink-protocol.demo` llena la barra, los contadores, el monitor y la
  línea de comando con `tienda-web`, `docs`, `infra`, `app-movil` y `notas`:
  `tienda-web` desplegado con `api` (`claude`, `pwsh`), los otros plegados con
  `[TRAB...]`, `[BLOQ]` o `[HECHO]`, `Guía de instalación` en FIJADOS, y en el
  REGISTRO el de ejemplo. Los clics en esas filas solo suenan. Otra vez la
  misma orden devuelve los datos reales con el REGISTRO vacío desde
  `sesión iniciada`, y al reiniciar Herdr la demo también se apaga.
- `node tools/capturas.mjs` deja `preview.png` en oscuro y `preview-claro.png`
  en claro, los dos con la demo y sin avisos, y la ventana vuelve a quedar como
  estaba.
- Al cambiar el layout a `theme: "termlink-protocol-ambar"`, todo pasa a ámbar sin
  más cambios.

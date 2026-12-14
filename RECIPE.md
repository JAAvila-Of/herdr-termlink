# TermLink

Una terminal de fósforo verde retro. Toda la
interfaz va en letra pixelada VT323, hay líneas de barrido en la cabecera y en
la barra lateral, y al arrancar el rótulo «HERDR INDUSTRIES (TM) TERMLINK
PROTOCOL» se teclea solo. A la izquierda, un DIRECTORIO en árbol (proyecto ›
pestaña › terminal) con el logo y el estado de cada agente, las listas FIJADOS
y EN CURSO, un flujo de datos animado y un REGISTRO de eventos. En el centro,
las terminales en marcos rectos con una cabecera de texto. A la derecha, un
monitor que se abre a voluntad y enseña en vivo la terminal de otro agente. Abajo,
una línea de comando que no para de recibir transmisiones inventadas y, de vez
en cuando, alguna misteriosa. Sigue el modo claro u oscuro del sistema: fósforo
verde sobre negro en oscuro, tinta verde sobre papel en claro. Todo está en
español, hay una variante ámbar del tema y un modo demo con proyectos
inventados para enseñarlo sin datos reales.

![TermLink](preview.png)

![TermLink en modo claro](preview-claro.png)

## Qué se ve

**Aspecto general.** El tema sigue la apariencia del sistema (o el
`appearance` de los ajustes): `termlink-claro` en claro y `termlink` en oscuro.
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

Paleta: `termlink` en verde, `termlink-claro` en modo claro y `termlink-ambar`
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
- **`[ ARCHIVOS ]` `[ CAMBIOS ]`**, en color secundario. El que está abierto se
  ve invertido.
- **Contador `BLOQUEADOS`**: la palabra y, a su lado, cuatro celdas de 12×13 px
  separadas 2 px dentro de un marco de 1 px en color secundario. Cada agente
  bloqueado enciende una celda (las apagadas quedan al 14 % de opacidad). Si
  hay más de cuatro, se añade `+N` detrás.
- **Contador `TRABAJANDO`**: igual, con los agentes que trabajan.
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
    es el activo o `▶ ` si no, y su nombre. El activo va en color encendido y
    los demás en secundario. Un proyecto plegado lleva al final su estado más
    urgente: `[TRAB...]`, `[BLOQ]` o `[HECHO]` (si está en reposo, nada).
  - Solo se despliega el proyecto activo. Una pestaña **con nombre** tiene
    fila propia, `├─ nombre`, sin el número, y sus terminales cuelgan de ella
    con `│  ├─ ` y `│  └─ ` en la última. Si algo de la pestaña está bloqueado,
    lleva al final un `!` rojo que parpadea.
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
  cabecera de 26 px, siempre a la vista, en VT323 de 19 px:
  `[ programa :: ~/carpeta :: rama ]`, de 560 px como máximo y recortada, con
  `:: ZOOM` al final si el panel está ampliado. Después, una raya de 1 px que
  ocupa el resto del ancho y, al final, el estado en largo (`[TRABAJANDO...]`,
  `[BLOQUEADO]`, `[HECHO]`, `[INACTIVO]`). En el panel con foco, la cabecera va
  en color encendido y la raya también, al 60 %. En los demás, el texto va en
  color secundario y la raya en `border`.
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
- El texto: en reposo, `escribe un comando (ir a, nueva terminal, dividir…)`
  en color secundario; si no, la transmisión en curso.
- Un cursor de bloque de 10×18 px en color encendido.
- A la derecha, los recuentos que no son cero: `1 BLOQ` en rojo,
  `· 2 TRAB` y `· 1 HECHO` en color encendido.
- En color apagado, `DD.MM.AAAA · Ctrl+Shift+P paleta · Ctrl+Shift+L layout`.
  Las dos teclas se leen de `keys()`, las que tengan `app.palette` y
  `layout.switch`. Si una acción no tiene tecla, su trozo no sale.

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

Con agentes bloqueados, el contador `BLOQUEADOS` pone su marco y su palabra en
rojo, la palabra parpadea entre 35 % y 100 % y sus celdas entre 20 % y 100 %,
cada 900 ms. Las celdas se encienden y se apagan con un fundido de 450 ms,
escalonado 70 ms entre una y otra.

### Clics

- **Cabecera.** `[ ARCHIVOS ]` y `[ CAMBIOS ]` abren ese panel a la derecha, y
  pulsar otra vez el que está abierto lo cierra. El contador `BLOQUEADOS`, solo
  cuando marca algo, abre en el monitor la primera bloqueada que no tienes
  delante (con el aviso «Ver la bloqueada en el monitor (Ctrl+Shift+M)»).
  La tecla que aparece entre paréntesis en este aviso y en los del monitor se
  lee de `keys()`: primero la de la sección `layout:termlink`, después la
  `global`, con el formato `Ctrl+Shift+M` o `Alt+Shift+←`. Si la acción no tiene
  tecla, el aviso sale sin paréntesis.
  `TRABAJANDO` no se pulsa. Los botones de ventana minimizan, maximizan y cierran.
- **DIRECTORIO.** Un proyecto se selecciona; una pestaña con nombre se
  selecciona; una terminal selecciona su pestaña y enfoca su panel.
  `[ + pestaña ]` abre el menú de nuevo de Herdr como ventana emergente de
  250×512 px. `[<]` pliega la barra a riel de 58 px y `[>]` la devuelve al ancho
  que tenía (300 px la primera vez).
- **Riel.** Una celda de proyecto lo selecciona y una de agente va a su
  terminal. Cada una tiene un aviso al pasar el ratón con el nombre (y el
  estado del proyecto, p. ej. `web · bloqueado`).
- **FIJADOS y EN CURSO.** Un clic enseña ese agente en el monitor y otro clic
  en la misma fila cierra el monitor. Un doble clic cierra el monitor y va a su
  panel. Al pasar el ratón, la fila se pinta con fondo `raised` y aparece el
  aviso «Ver en el monitor · doble clic: abrir su panel».
- **Monitor.** `[◄]` y `[►]` pasan al anterior o al siguiente de la ronda: primero
  los fijados y luego los que están en curso, en el orden de Herdr y dando la
  vuelta. Se salta la terminal que ya tienes delante, salvo que sea la única.
  `[*]` fija o suelta la terminal. `[IR]` cierra el monitor y va a su panel.
  `[X]` cierra el monitor. Si la terminal del monitor desaparece, a los 50 ms
  pasa a la siguiente de la ronda (o se cierra si no queda ninguna). Si eso no
  la cambia, a los 50 ms siguientes lo cierra, y si tampoco se puede, deja de
  intentarlo. Si el agente solo termina, el monitor se queda en él.
- **Cabecera de panel.** Un clic enfoca el panel. Al pasar el ratón aparecen
  `[Z]` (ampliar; `[z]` si ya está ampliado) y `[X]` (cerrar el panel).
- **Línea de comando.** Un clic en cualquier punto abre la paleta de Herdr. No
  se escribe en ella: el texto de reposo es un adorno.

### Teclas (solo con este layout a la vista)

| tecla | orden | qué hace |
|---|---|---|
| Ctrl+Shift+M | `termlink.monitor` | abre el monitor (en la primera bloqueada que no tienes delante, o en la primera de la ronda) o lo cierra |
| Alt+Shift+← / → | `termlink.prev` / `termlink.next` | anterior o siguiente en el monitor; si está cerrado, lo abre |
| Ctrl+Shift+I | `termlink.ir` | va al panel de la terminal del monitor y lo cierra |
| Ctrl+Shift+A | `termlink.fijar` | fija o suelta la terminal en la que estás si es un agente; si no, muestra el aviso «Solo se fijan agentes» («Esta terminal no tiene un agente: herdr no la puede fijar.», 3 s) |
| (sin tecla) | `termlink.demo` | entra o sale del modo demo: `herdr-app do termlink.demo` |

`Ctrl+Shift+B` (ocultar la barra) y `Ctrl+Shift+L` (cambiar de layout) son de
Herdr.

### Modo claro y oscuro

El layout sigue la apariencia del sistema, o el `appearance` (`"light"` o
`"dark"`) de `settings.json`. El cambio se hace en vivo: todo el mod lee los
colores del tema en cada dibujo. El velo de papel sobre las líneas de barrido
se pone o se quita según la luminancia del fondo del tema
(`0,2126·R + 0,7152·G + 0,0722·B > 0,5`), no según su nombre. Así, cualquier
tema claro que se elija a mano también lo lleva.

### Modo demo

`herdr-app do termlink.demo` lo activa y otra vez lo apaga. El estado se guarda
en el valor compartido `termlink.demo`, que dura entre arranques. Con la demo
activa, la cabecera, el DIRECTORIO, el riel, FIJADOS, EN CURSO, el flujo, el
REGISTRO, el monitor y la línea de comando enseñan un mundo inventado en lugar
del real:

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
- **Línea de comando.** La primera ráfaga llega entre 2,5 y 5,5 s después de
  arrancar. Cada línea se teclea como un teletipo (de 6 a 40 ms por letra, y de
  60 a 150 ms tras `. , : · … »`) con un rastro de basura (`#$%&*+=?/\<>@!░▒▓`)
  delante del cursor. Después se queda a la vista y se borra hacia atrás a
  tirones (de 2 a 5 letras cada 8 a 18 ms). Una ráfaga tiene de 1 a 6 líneas.
  Entre ráfagas hay un silencio de 1,5 a 6 s (uno de cada cuatro sin silencio),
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
  - Mensajes misteriosos: van siempre solos en su ráfaga. Pesan 2 de 37 de día y
    8 de 43 entre las 00:00 y las 06:00. Empiezan con un origen dudoso
    (`TRANSMISIÓN ENTRANTE · ORIGEN DESCONOCIDO`), traen un cuerpo como
    `«NO ESTÁS SOLO EN ESTE CANAL»`, `«SON LAS 03:12. ¿POR QUÉ SIGUES
    DESPIERTO?»`, `«HAY ALGO MÁS EN PROYECTO»` o `«CUENTO 5 AGENTES. DEBERÍAN SER
    4.»` (o una estación de números que dicta cifras una a una y acaba en
    `… REPITO`) y se cierran con `…SILENCIO EN TODOS LOS CANALES` o algo
    parecido. Mientras se leen, el texto tiembla: cada 0,25 a 0,9 s cambian
    letras durante 60 a 170 ms. Nunca se repite dos veces seguidas el mismo.
  - Eventos reales: cuando un agente termina o se bloquea, se corta lo que
    hubiera y se anuncia al momento. `ENTRANTE ▸ proyecto · título · HECHO.` en
    color encendido se queda 4 s; `ALERTA ▸ proyecto · título · ESPERA
    RESPUESTA` en rojo, parpadeando mientras está a la vista, se queda 5 s.
    Empezar a trabajar no se anuncia.
  - Con la ventana oculta no corre nada: se comprueba de nuevo cada 3 s.

## De qué está hecho

```
layouts/termlink.json      el árbol de nodos, la letra y los temas
layouts/termlink.svg       vista previa del selector de layouts ("preview"), con la paleta verde
themes/termlink.json       tema oscuro (verde)
themes/termlink-claro.json tema claro (tinta sobre papel)
themes/termlink-ambar.json variante ámbar
keys.json                  sección layout:termlink
preview.png                captura en oscuro (modo demo)
preview-claro.png          captura en claro (modo demo)
mods/termlink/             un solo mod con roles
  mod.json                 { "place": "none", "title": "TermLink" }
  main.js  kit.js  world.js  header.js  tree.js  monitor.js  pane.js  cmd.js
  dir.js  live.js  chatter.js  demo.js       (lógica pura, con tests)
  fonts/  img/  sounds/  test/
tools/sync.mjs             instala en herdr copiando
tools/capturas.mjs         rehace preview.png y preview-claro.png
tools/demo/agente.mjs, shell.mjs   terminales de ejemplo para las capturas
```

**Árbol del layout** (raíz: `background: "background"`,
`theme: { "light": "termlink-claro", "dark": "termlink" }`,
`font: "IBM Plex Mono"`, `font_size` 14, `font_weight` 400,
`font_weight_bold` 600, `ui_font: "VT323"`, `terminal_padding` [10, 8],
`terminal_opacity` 0, `titlebar: "none"`, `traffic_lights` [14, 18],
`preview: "layouts/termlink.svg"`):

```
root (column)
└─ screen (column, resizable: false)
   ├─ header   block 58px  mod termlink {role: header}   fondo scanlines (cover), window_drag
   ├─ body (row)
   │  ├─ sidebar (column) 300px, min 58, max 520, fondo scanlines (cover)
   │  │  └─ tree  block  mod termlink {role: tree}
   │  └─ work-body (row) padding [16, 12], gap 12
   │     ├─ main     block {tab: "active", pane: {...}}
   │     ├─ monitor (column) weight 1, min 320, hidden, borde 1 border
   │     │  ├─ monitor-head  block 26px  mod termlink {role: monitor}
   │     │  └─ monitor-term  block {terminal: "<dirección>"}
   │     └─ panel (column) 368px, min 280, max 900, hidden, borde 1 border
   │        └─ panel-body (stack, active: files)
   │           ├─ files    block  mod files    (de Herdr)
   │           └─ changes  block  mod changes  (de Herdr)
   └─ cmd      block 32px  mod termlink {role: cmd}
```

Marco de los paneles de `main`: `header: { content: { mod: "termlink", props:
{ role: "pane" } }, reveal: "always", height: 26, position: "top" }`,
`background: "#00000000"`, `border: { width: 1, color: "border" }`,
`focus: { width: 2, color: "accent" }`, `veil: 0.35`, `radius: 0`, `gap: 12`,
`lone: true`.

**El mod.** `main.js` elige el rol por `props().role`. La cabecera de panel
recibe `{ pane, terminal }` sin `role`, así que, si hay `pane`, el rol es
`pane`. Una copia que llega sin `role` pero con `title` y `overlay` es un aviso
de Herdr: eso solo pasa cuando el layout lleva `"toast": "termlink"`, que
únicamente pone `tools/capturas.mjs`. En ese caso cierra el aviso al momento
con `closeOverlay` y no dibuja nada. Con un rol desconocido dibuja
`termlink: rol desconocido "…"`.

- `world.js`: lo que el mod sabe de Herdr. Exporta `spaces`, `panes`, `agents`
  y `focused`, que con la demo activa salen de `demo.js` y si no, de `herdr`.
  También `demoOn`, `toggleDemo` (valor compartido `termlink.demo`), `demo()`
  (el mundo de ejemplo, recalculado como mucho una vez por segundo) y
  `paneView(p)`. Los roles importan esas cuatro funciones de aquí, nunca de
  `herdr`. `pane.js` es la excepción: lee los paneles reales y los pasa por
  `paneView`.
- `kit.js`: colores con nombres de fósforo (`C()`), `light()` (tema claro por
  luminancia), `paper(el)` (velo `background` + `d9` con tema claro), raíz común
  en VT323 (`root(el, size)`), `statusTag`, sonidos, `narrow()` (barra de menos
  de 160 px), `toggleRail()`, `togglePanel()`, `monitorAddr()`, `showMonitor()`,
  `stepMonitor()`, `goToMonitored()`, `monitorCommand()` (despacho de
  `termlink.*`, incluida `demo`), `tip(texto, acción)` y `pin()`.
- `header.js`: rol `header`. Su raíz pasa por `paper()` y calcula el margen
  izquierdo de macOS con `window()` (`platform`, `titlebar`, `fullscreen`),
  `layout().traffic_lights` y `settings().zoom`.
- `tree.js`: rol `tree`, con el DIRECTORIO, FIJADOS, EN CURSO, el flujo, el
  REGISTRO y el riel. Su raíz pasa por `paper()` también en el riel. En `init`
  escucha `nextCommand()` para las teclas `termlink.*` y cierra el monitor al
  arrancar. Al cambiar `demoOn()`, reinicia el REGISTRO.
- `monitor.js`: rol `monitor`, la cabecera del monitor.
- `pane.js`: rol `pane`, la cabecera de cada panel.
- `cmd.js`: rol `cmd`, la línea de comando y su máquina de estados (teclear,
  fotogramas, mantener, borrar, reposo).
- Lógica pura sin imports de Herdr, probada con `node --test`:
  - `dir.js`: `paneEntry`, `agentEntry`, `spaceRows`, `foldedStatus`,
    `spaceStatus` y `streamPace`.
  - `live.js`: `enCurso`, `fijados`, `ronda`, `pinTarget`, `nextSince`,
    `stepAddr`, `ago`, `withMonitor`, `agentName`, `monitorable`, `openTarget`,
    `toggleTarget`, `rowClick`, `keyLabel` (`ctrl-shift-m` → `Ctrl+Shift+M`,
    `left` → `←`), `keyFor` (la tecla de una acción, primero la de
    `layout:termlink` y después la `global`) y `deadMonitorStep` (`0` →
    `"next"`, `1` → `"close"`, después `null`).
  - `chatter.js`: `rng` (mulberry32), `burst`, `eventLine`, `reveal`,
    `typeDelay`, `pauseAfter`, `glitch` y `noiseFrames`.
  - `demo.js`: `demoWorld(now)` (`{ spaces, panes, agents, focused, log }`, con
    la misma forma que los datos de Herdr; direcciones `d1`…`d9`, ids
    `demo-s1`…) y `demoPane(world, nombre)`. Los logos son los de Herdr
    (`icons/claude.svg`, `codex.svg`, `pi.svg`, `shell.svg`).
- `test/`: `dir.test.mjs`, `live.test.mjs`, `chatter.test.mjs` y
  `demo.test.mjs` (57 pruebas). `contrast.py <tema.json>…` exige, contra el
  fondo, texto ≥ 10:1, `muted` y `ansi[8]` ≥ 7:1, `dim` ≥ 4.5:1 y
  `border` ≥ 3:1. Los tres temas lo cumplen.

**Funciones de `herdr` que usa:** `theme`, `settings`, `playSound`,
`checking`, `layout`, `shared`/`setShared` (claves `termlink.sidebar` y
`termlink.demo`), `run`, `agents`, `panes`, `spaces`, `terminals`, `focused`,
`window`, `home`, `keys`, `props`, `notify`, `openOverlay`, `closeOverlay` y
`nextCommand`. Del kit gráfico: `div`, `image`, `svg`, `h_flex` y `v_flex`, y
las animaciones nativas `.frames()`, `.loop()` y `.transition()`.

**Órdenes que lanza:** `space.select`, `tab.select`, `pane.focus`, `pane.zoom`,
`pane.close`, `agent.focus`, `terminal.pin`, `layout.set`, `layout.resize`,
`layout.show`, `layout.hide`, `layout.select`, `app.palette`,
`window.minimize`, `window.maximize` y `window.close`. Abre como emergente el mod
`new-menu` de Herdr (`kind: "popup"`, 250×512).

**Programas, red y archivos:** el mod no usa ninguno. No usa `exec` ni `hc`, no
sale a la red y no lee archivos fuera de su carpeta. Las herramientas de
`tools/` sí: `sync.mjs` escribe en la carpeta de Herdr (el mod, los temas,
`keys.json` y, si falta, el layout). `capturas.mjs` ejecuta `herdr-app`
(`do`, `ls`, `status` y `shot`), lanza `node tools/demo/*.mjs` en terminales
nuevas y toca durante unos segundos `layouts/termlink.json` y `settings.json`
de Herdr.

**Capturas (`node tools/capturas.mjs`).** Usa la ventana abierta durante unos
segundos y hace esto:
1. Instala el repo con `sync.mjs` y escribe el layout del repo con
   `"toast": "termlink"`, para que no salga ningún aviso en las fotos.
2. Hace `layout.switch`.
3. Crea un espacio temporal `tienda-web`, en una carpeta temporal, con la
   pestaña `api`. Su panel izquierdo ejecuta `tools/demo/agente.mjs` y se
   renombra `claude`; el panel derecho, dividido, ejecuta `tools/demo/shell.mjs`
   y se renombra `pwsh`. Las dos imprimen una sesión inventada (un arreglo del
   carrito y `npm test` con 128 pruebas en verde) y la vuelven a dibujar cada
   2 s.
4. Lanza `termlink.demo`.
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
- `layouts/termlink.svg`: esquema de 320×200 con la paleta verde actual
  (`#5ff08c`, `#46c873`, `#239a4c`).

## Cuidado con

- **`layout.set` reescribe la copia instalada de `layouts/termlink.json`.**
  Abrir, cambiar o cerrar el monitor hace un `layout.set` con todo el árbol
  (`withMonitor` cambia `monitor.hidden` y `monitor-term.content.terminal`).
  Herdr vuelve a escribir el archivo con su orden de claves, guarda también lo
  que la persona ha arrastrado (por ejemplo, el ancho de la barra) y deja los
  números en coma flotante de 32 bits (`veil: 0.35` se vuelve
  `0.3499999940395355`). El archivo del repo está limpio, pero `monitor-term`
  aún guarda la última dirección enseñada (`"t5"`), que en otra máquina no
  existe; por eso el monitor empieza oculto y se cierra al arrancar.
  `tools/sync.mjs` solo copia el layout si falta, salvo con `--layout`.
- **Se instala copiando, no enlazando.** Herdr no sigue enlaces (junction o
  symlink) al vigilar sus mods: si `mods/termlink` es un enlace, guardar no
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
  `demoOn()` en `header.js`). `termlink.demo` se guarda en un valor compartido,
  pero `closeMonitorOnBoot` apaga la demo al arrancar: no sobrevive a un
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
- **Las teclas las escucha la copia `tree`.** `nextCommand()` está en `tree.js`.
  Un layout derivado sin el rol `tree` se queda sin `termlink.*`, y también
  sin `termlink.demo`.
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
  barra); una ráfaga, 6 líneas como mucho.
- **Fuera del layout:** para que el texto de Claude Code se lea sobre el
  fósforo, hay que elegir en Claude Code su tema oscuro de solo colores ANSI
  (`/theme`). En este equipo, además, `settings.json` lleva
  `minimum_contrast: 4.5`. Ninguna de las dos cosas la pone el layout.

## Listo cuando

- `herdr-app check` pasa con cada rol (`header`, `tree`, `pane`, `cmd` y
  `monitor`) y `herdr-app status` no da errores tras `layout.switch
  {"name":"termlink"}`.
- `cd mods/termlink && node --test test/dir.test.mjs test/live.test.mjs
  test/chatter.test.mjs test/demo.test.mjs` pasa las 57 pruebas (de uno en uno,
  porque `node --test test/` cuenta mal). Desde la raíz, `node --test
  tools/sync.test.mjs` pasa las 3. `python mods/termlink/test/contrast.py
  themes/termlink.json themes/termlink-ambar.json themes/termlink-claro.json`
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
- Un clic en una fila de EN CURSO abre el monitor con esa terminal en vivo y
  la fila se invierte; otro clic lo cierra; un doble clic va a su panel.
  `[◄]`, `[►]`, `[IR]`, `[X]`, Ctrl+Shift+M, Alt+Shift+←/→ y Ctrl+Shift+I hacen
  lo descrito, y sus avisos nombran la tecla de `keys.json` (`Ctrl+Shift+M`).
- Al cerrar la terminal que enseña el monitor, este pasa a la siguiente en
  curso o se cierra, y `herdr-app status` no acumula errores.
- Ctrl+Shift+A (o `[*]`) sobre un agente lo pone en FIJADOS aunque esté
  parado, y `[◄]` y `[►]` lo recorren primero. Sobre una shell sale el aviso
  «Solo se fijan agentes».
- `[ ARCHIVOS ]` y `[ CAMBIOS ]` abren y cierran el panel derecho, y el botón
  del panel abierto se ve invertido.
- `[<]` pliega la barra a un riel de 58 px con iniciales e indicadores, y `[>]`
  la devuelve a su ancho.
- La línea de comando teclea, anima y borra transmisiones sin parar; muestra a
  la derecha la tecla de la paleta y la de cambiar de layout, y un clic en ella
  abre la paleta.
- Con `appearance: "light"` en `settings.json` (o el sistema en claro), todo
  pasa a tinta `#0b3d1c` sobre papel `#eef4e8`; la cabecera y la barra lateral,
  también en riel, quedan pálidas, sin rayas negras marcadas. Con `"dark"`
  vuelve al fósforo sobre `#020a04`.
- `herdr-app do termlink.demo` llena la barra, los contadores, el monitor y la
  línea de comando con `tienda-web`, `docs`, `infra`, `app-movil` y `notas`:
  `tienda-web` desplegado con `api` (`claude`, `pwsh`), los otros plegados con
  `[TRAB...]`, `[BLOQ]` o `[HECHO]`, `Guía de instalación` en FIJADOS, y en el
  REGISTRO el de ejemplo. Otra vez la misma orden devuelve los datos reales con
  el REGISTRO vacío desde `sesión iniciada`.
- `node tools/capturas.mjs` deja `preview.png` en oscuro y `preview-claro.png`
  en claro, los dos con la demo y sin avisos, y la ventana vuelve a quedar como
  estaba.
- Al cambiar el layout a `theme: "termlink-ambar"`, todo pasa a ámbar sin
  más cambios.

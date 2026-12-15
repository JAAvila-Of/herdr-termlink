# Termlink Protocol para herdr

Layout para [herdr](https://herdr.dev) con aspecto de terminal de fósforo verde:
árbol de proyectos y terminales con el estado de cada agente, monitor dividido
para vigilar una terminal sin dejar la tuya, un mosaico para ver varias a la
vez, contadores de bloqueados y
trabajando en la cabecera, y una línea de comandos que va escribiendo lo que
hace cada agente y, entre medias, capta transmisiones: quién lleva rato
esperando, qué subagentes corren, terminales que se abren y se cierran, y
alguna señal de origen dudoso. Con el ratón encima no pasa a la siguiente y
enseña las últimas; un clic en un mensaje de agente te lleva a él. Sigue la apariencia del sistema: fósforo verde en modo oscuro
y tinta verde sobre papel en modo claro.

![Termlink Protocol en modo oscuro](preview.png)

![Termlink Protocol en modo claro](preview-claro.png)

## Instalar

Desde la galería: dile a tu agente
`Read ~/.config/herdr-app/AGENTS.md, then add this layout: https://github.com/JAAvila-Of/herdr-termlink-protocol/tree/main`.

A mano, con herdr y Node.js:

```sh
gh repo clone JAAvila-Of/herdr-termlink-protocol
cd herdr-termlink-protocol
node tools/sync.mjs
```

Copia a `~/.config/herdr-app` (o a `$HERDR_APP_HOME`) el mod `mods/termlink-protocol`, los
temas y el layout, y añade sus atajos a tu `keys.json` sin cambiar los que ya
uses. Luego cambia de layout con **Ctrl+Shift+L** o:

```sh
herdr-app do layout.switch --name termlink-protocol
```

Para actualizar: `git pull` y otra vez `node tools/sync.mjs`. Tu copia del layout
no se pisa, porque herdr guarda en ella tus preferencias (ancho de la barra,
tema): solo recibe las opciones nuevas de Ajustes > Aspecto.
`node tools/sync.mjs --layout` la reemplaza entera por la del repo.

Para quitarlo, borra `mods/termlink-protocol`, `layouts/termlink-protocol.*` y `themes/termlink-protocol*.json`
de la carpeta de herdr.

## Atajos

| Tecla | Acción |
|---|---|
| Ctrl+Shift+M | abrir o cerrar el monitor (abre la primera bloqueada si hay) |
| Alt+Shift+← / → | terminal anterior / siguiente en el monitor |
| Ctrl+Shift+I | ir al panel de la terminal del monitor |
| Ctrl+Shift+A | fijar o soltar la terminal en la que estás |
| Ctrl+Shift+G | abrir o cerrar el MOSAICO: FIJADOS y EN CURSO a la vez |
| Ctrl+Shift+J | menú para poner otra terminal a un lado (el `[+]` de los paneles) |
| Ctrl+Shift+Espacio | escribir en la línea de abajo (o un clic en ella): una orden (`mosaico`, `atender`, `escena trabajo`…) o a dónde ir (`docs`, `ir tienda pagos`). Tab completa, ↑↓ cambian de opción, Intro ejecuta y Esc vuelve a tu terminal |
| F1 | ayuda: todas las teclas y qué hace cada clic |
| Ctrl+Shift+D | DISTRIBUCIÓN: formas fijas del mosaico y escenas guardadas |
| Ctrl+Shift+R | ir al agente que te espera: el bloqueado que más lleva esperando, luego los terminados sin mirar; pulsa otra vez para el siguiente |

## Cabecera

Los botones y contadores de la cabecera son iconos de pixel, no palabras, para
que ocupe menos: mosaico, distribuciones, archivos, cambios, y los contadores
de bloqueados y de trabajando. Al pasar el ratón sale su nombre, y F1 los
lista todos.

## Avisos

Los avisos de herdr (un agente que termina o te espera) salen con el aspecto
del layout: marco y etiqueta del color del nivel, en rojo y parpadeando si es
una alerta. Un clic te lleva a lo que avisa; `[X]` lo cierra.

## Modo calma

En Ajustes > Aspecto, **Modo calma** quita el movimiento: nada parpadea, los
estados no se animan, la línea de comando deja el tráfico y solo enseña,
enteros y quietos, lo que dicen los agentes y los avisos de los que terminan o
se bloquean, y la cabecera y la barra
lateral pierden las líneas de barrido. Los colores siguen diciendo lo mismo.

## Varias terminales

- Cada panel lleva en su cabecera lo mismo que su casilla del mosaico (logo,
  `proyecto · título` y estado; la carpeta y la rama, al pasar el ratón) y
  `[+]`, `[Z]` (ampliar) y `[X]` (cerrar):
  siempre a la vista en el panel con foco y al pasar el ratón en los demás.
  `[+]` abre un menú para poner otra terminal a cualquier lado (`[←] [→] [↑]
  [↓]`): una shell aquí, un agente nuevo (Claude, Codex…), una shell en otro
  proyecto o una terminal que ya existe en otra pestaña, que se mueve junto a
  esta. Si era la única de su proyecto, el menú avisa: ese proyecto se cerrará.
  Teclado: flechas para el lado, 1-9 para elegir. Para recolocar un panel, arrástralo
  desde su borde superior y suéltalo junto a otro o encima (intercambia).
- El **MOSAICO** (Ctrl+Shift+G o su icono de cuatro casillas en la cabecera) enseña a la vez,
  en casillas iguales, las terminales fijadas y las que están en curso, hasta 6
  y aunque sean de proyectos distintos. Un clic en una casilla y escribes en ella;
  doble clic (o `[IR]`) va a su panel; `[X]` la quita; `[↻]` vuelve a mirar quién
  está en curso.
- **Ir a otra terminal no pierde el mosaico.** Un clic en una terminal de la
  barra lateral que no está en él la abre a pantalla completa y guarda el
  mosaico; su botón, que ahora lleva `◂`, lo devuelve tal cual. Si ya está en el mosaico,
  solo le da el teclado en su casilla. Lo mismo con `[IR]`, el monitor,
  ATENDER o la línea de comando.
- **El icono del mosaico en cada fila de la barra lateral** (al pasar el ratón, con un
  mosaico abierto o guardado): el mosaico en miniatura con quién ocupa cada
  casilla; un clic pone ahí esa terminal.
- **Distribuciones**, como las de Windows: su icono en la cabecera (o
  Ctrl+Shift+D) enseña formas fijas (2 columnas, 66/33, 3 columnas, 2×2, grande
  + 2, grande + 3, 3×2). Un clic en una zona pone ahí la terminal que tienes
  delante; en cada hueco que queda eliges otra de una lista, de cualquier
  proyecto. Las terminales no salen de su pestaña: el mosaico solo las enseña.
  Una distribución montada se guarda con nombre como **escena** y se reabre
  desde el mismo menú, también tras reiniciar: cada casilla vuelve a encontrar
  su terminal por proyecto, carpeta y programa. Si cierras herdr con el
  mosaico abierto, al volver sigue ahí, con cada terminal en su casilla.

## Desarrollar

```sh
node tools/sync.mjs --watch
```

Cada archivo que guardes en el repo llega a herdr y se recarga al momento. Más
detalles en [AGENTS.md](AGENTS.md).

`herdr-app do termlink-protocol.demo` activa o quita el **modo demo**: proyectos y agentes
inventados en lugar de los tuyos, para enseñar el layout sin enseñar tu trabajo.
`node tools/capturas.mjs` lo usa para rehacer `preview.png` y `preview-claro.png`.

## Licencias

Las fuentes VT323 e IBM Plex Mono se distribuyen bajo la SIL Open Font License
(`mods/termlink-protocol/fonts/OFL-*.txt`).

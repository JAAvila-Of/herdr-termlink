# TermLink para herdr

Layout para [herdr](https://herdr.dev) con aspecto de terminal de fósforo verde:
árbol de proyectos y terminales con el estado de cada agente, monitor dividido
para vigilar una terminal sin dejar la tuya, contadores de bloqueados y
trabajando en la cabecera, y una línea de comandos que capta transmisiones
mientras espera. Sigue la apariencia del sistema: fósforo verde en modo oscuro
y tinta verde sobre papel en modo claro.

![TermLink en modo oscuro](preview.png)

![TermLink en modo claro](preview-claro.png)

## Instalar

Necesitas herdr y Node.js.

```sh
gh repo clone JAAvila-Of/herdr-termlink
cd herdr-termlink
node tools/sync.mjs
```

Copia a `~/.config/herdr-app` (o a `$HERDR_APP_HOME`) el mod `mods/termlink`, los
temas y el layout, y añade sus atajos a tu `keys.json` sin cambiar los que ya
uses. Luego cambia de layout con **Ctrl+Shift+L** o:

```sh
herdr-app do layout.switch --name termlink
```

Para actualizar: `git pull` y otra vez `node tools/sync.mjs`. Tu copia del layout
no se pisa, porque herdr guarda en ella tus preferencias (ancho de la barra,
tema); `node tools/sync.mjs --layout` la reemplaza por la del repo.

Para quitarlo, borra `mods/termlink`, `layouts/termlink.*` y `themes/termlink*.json`
de la carpeta de herdr.

## Atajos

| Tecla | Acción |
|---|---|
| Ctrl+Shift+M | abrir o cerrar el monitor (abre la primera bloqueada si hay) |
| Alt+Shift+← / → | terminal anterior / siguiente en el monitor |
| Ctrl+Shift+I | ir al panel de la terminal del monitor |
| Ctrl+Shift+A | fijar o soltar la terminal en la que estás |

## Desarrollar

```sh
node tools/sync.mjs --watch
```

Cada archivo que guardes en el repo llega a herdr y se recarga al momento. Más
detalles en [AGENTS.md](AGENTS.md).

`herdr-app do termlink.demo` activa o quita el **modo demo**: proyectos y agentes
inventados en lugar de los tuyos, para enseñar el layout sin enseñar tu trabajo.
`node tools/capturas.mjs` lo usa para rehacer `preview.png` y `preview-claro.png`.

## Licencias

Las fuentes VT323 e IBM Plex Mono se distribuyen bajo la SIL Open Font License
(`mods/termlink/fonts/OFL-*.txt`).

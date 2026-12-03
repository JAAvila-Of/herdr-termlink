# TermLink: legibilidad en las terminales y sección "en curso"

Fecha: 2026-12-02. Afecta a `layouts/termlink.json`, `themes/termlink*.json`,
`mods/termlink/`, `settings.json` y el tema de Claude Code.

## Por qué

El texto de la IA dentro de las terminales cuesta leerlo: Claude Code pinta con
sus propios colores RGB (lila, gris, bloques grises) sobre el fósforo verde, el
texto secundario es demasiado oscuro, el verde principal deslumbra y las líneas
de barrido pasan por detrás del texto. Además se quiere ver de un vistazo qué
terminales están trabajando y poder seguir una sin perder la que tienes delante.

## Objetivos

1. Leer la salida de la IA sin esfuerzo, manteniendo el aire de fósforo.
2. Lista "EN CURSO" de terminales trabajando o bloqueadas, con salto a ellas.
3. Monitor: panel desplegable que muestra en vivo una terminal de otro sitio.

No objetivos: cambiar la letra de la interfaz (VT323) ni la cabecera; tocar los
avisos globales de terminado/bloqueado.

Anti-objetivo: cualquier cosa que vuelva a meter texto pequeño o en miniatura
(por eso se descartó la opción B, pantallas en miniatura).

## Enfoques considerados

- A) Lista en la barra lateral: barata, solo estado.
- B) Miniaturas en vivo de todas: descartada, el texto en miniatura no se lee.
- C) Monitor de una terminal a tamaño normal, con ◄ ► para cambiar.
- **Elegido: A + C** (propuesta aceptada con "dale").

## Diseño

### Legibilidad (terminales)

- Sin líneas de barrido detrás de las terminales: el fondo `scanlines.png` pasa
  del nodo `screen` a cabecera y barra lateral; la zona de trabajo queda lisa.
- Claude Code con tema oscuro de solo colores ANSI (`theme: "dark-ansi"` en
  `~/.claude.json`). Global para Claude Code, aceptado.
- Paleta: verde principal algo menos saturado; `ansi8` (gris brillante, el texto
  secundario de la IA) sube a ≥ 7:1; `dim`/`border` del tema a ≥ 4.5:1 / 3:1.
  Rojo y amarillo se mantienen. Igual en la variante ámbar.
- `minimum_contrast: 4.5` en `settings.json` (global, aceptado).

### Sección EN CURSO (barra lateral, rol `tree`)

Entre DIRECTORIO y ARCHIVOS/CAMBIOS. Una fila por agente con estado `working` o
`blocked`: `espacio · programa  [TRAB] 2m`. Clic en la fila → abre esa terminal
en el monitor. Sin agentes: "sin actividad". En riel, no se muestra.

### Monitor

- Nuevo nodo `monitor` (columna, oculto por defecto, ~560 px, redimensionable)
  en `work-body`, entre `main` y `panel`: cabecera (rol `monitor` del mod) +
  bloque `{ "terminal": "<dirección>" }`.
- Cabecera: `[◄] espacio · programa [ESTADO] [►]  [IR] [X]`. ◄ ► recorren los
  agentes en curso; IR enfoca su panel real; X oculta el monitor.
- Cambiar de terminal = `layout.set` con la dirección nueva (probado: funciona,
  herdr reescribe el JSON con otro orden de claves, sin efecto).

## Riesgos a comprobar al construir

- Una terminal vista en dos sitios comparte tamaño: en la prueba se vio con el
  ancho de su panel de origen. Comprobar que se lee; si no, aceptar el ajuste.
- `layout.set` en cada cambio de terminal reescribe `termlink.json`.

## Lo que queda a criterio de quien construye

Textos exactos, ancho inicial del monitor, qué pasa si la terminal monitorizada
termina (propuesta: pasar a la siguiente en curso u ocultar).

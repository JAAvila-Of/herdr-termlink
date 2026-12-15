// Termlink Protocol: un layout de terminal de fósforo, todo en un mod con roles.
// El layout da a cada copia props { role }:
//   header  rótulo TERMLINK, contadores de agentes, hora, botones de ventana
//   tree    directorio espacio › pestaña › terminal, registro, riel al plegar
//   pane    cabecera de cada panel (la del marco de paneles)
//   cmd     línea de comando inferior (abre la paleta)
//   monitor cabecera del monitor: otra terminal en vivo, ◄ ► entre las que están en curso
//   tile    cabecera de cada casilla del MOSAICO (el nodo lo pone mosaic.js)
//   colocar menú del [+] de la cabecera de panel (ventana emergente, placemenu.js)
//   slot    hueco de una distribución del MOSAICO: qué terminal va ahí (slot.js)
//   formas  menú DISTRIBUCIÓN: formas fijas y escenas guardadas (formas.js)
//   ayuda   teclas y clics (F1, ayuda.js)
//   casilla en qué casilla del MOSAICO va una terminal, desde [▦] en la barra lateral (casilla.js)
// Y como `"toast"` del layout (solo lo pone tools/capturas.mjs) recibe los avisos
// sin role y los cierra al momento, para que no salgan en las capturas.

import { View, div } from "gpui-kit";
import { props, closeOverlay, checking } from "herdr";
import Header from "./header.js";
import Tree from "./tree.js";
import PaneHead from "./pane.js";
import Cmd from "./cmd.js";
import Monitor from "./monitor.js";
import Tile from "./tile.js";
import PlaceMenu from "./placemenu.js";
import Slot from "./slot.js";
import Formas from "./formas.js";
import Ayuda from "./ayuda.js";
import Casilla from "./casilla.js";

const ROLES = { header: Header, tree: Tree, pane: PaneHead, cmd: Cmd, monitor: Monitor, tile: Tile, colocar: PlaceMenu, slot: Slot, formas: Formas, ayuda: Ayuda, casilla: Casilla };

export default class TermlinkProtocol extends View {
  init(p, cx) {
    const pr = props() ?? p ?? {};
    if (!pr.role && pr.title !== undefined && pr.overlay) {
      this.muted = true;
      if (!checking()) closeOverlay(pr.overlay);
      return;
    }
    // La cabecera de panel recibe { pane, terminal } sin role.
    const role = pr.role ?? (pr.pane ? "pane" : null);
    const R = ROLES[role];
    this.roleName = role;
    this.role = R ? new R() : null;
    this.role?.init?.(pr, cx);
  }

  render(cx) {
    if (this.muted) return div();
    if (!this.role) return div().child(`termlink-protocol: rol desconocido "${props()?.role}"`);
    return this.role.render(cx);
  }
}

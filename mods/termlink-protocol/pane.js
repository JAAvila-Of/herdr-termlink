// Cabecera de cada panel: [ programa :: carpeta :: rama ]──────[ESTADO] [+][Z][X]
// ([+] abre el menú para colocar otra terminal a un lado, placemenu.js; ampliar; cerrar).
// Encendida en el panel con foco, apagada en los demás.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, home } from "herdr";
import { paneView } from "./world.js";
import { C, root, statusTag, short, tip, openPlaceMenu, finishPlacing } from "./kit.js";

export default class PaneHead {
  init() { this.hover = false; }

  render(cx) {
    const c = C();
    const id = props()?.pane;
    finishPlacing(id, cx);
    const p = paneView(panes().find((x) => x.pane === id));
    if (!p) return div();
    const on = p.focused;
    const prog = p.program;
    const name = p.name || (p.mod ? p.title || p.mod : prog?.key || prog?.name || "terminal");
    const parts = [name, short(p.cwd, home()), p.branch].filter(Boolean);
    const col = on ? c.fg : c.mid;
    const btn = (bid, label, text, cmd, args = {}) => div().id(bid).px(2).text_color(c.dim).cursor_pointer()
      .hover((s) => s.text_color(c.fg)).tooltip(text)
      .on_click((_e, cx) => { cx.stop_propagation(); run(cmd, { pane: id, ...args }); }).child(label);

    return root(h_flex().id(`ph-${id}`).size_full().px(8).gap(8).items_center().text_color(col), 19)
      .on_hover((h, cx) => { this.hover = h; cx.notify(); })
      .on_click(() => run("pane.focus", { pane: id }))
      .child(div().flex_none().max_w(560).truncate().child(`[ ${parts.join(" :: ")}${p.zoomed ? " :: ZOOM" : ""} ]`))
      .child(div().flex_1().h(1).bg(on ? c.fg : c.line).opacity(on ? 0.6 : 1))
      .when(Boolean(p.status), (el) => el.child(statusTag(p.status, { long: true, color: p.status === "blocked" ? undefined : col })))
      // Con foco siempre a la vista; en los demás paneles, al pasar el ratón.
      .when(on || this.hover, (el) => el
        .child(div().id(`add-${id}`).px(2).text_color(c.dim).cursor_pointer().hover((s) => s.text_color(c.fg))
          .tooltip("Poner otra terminal a un lado: shell, agente, otro proyecto o una que ya existe")
          .on_click((_e, cx) => { cx.stop_propagation(); openPlaceMenu(id); }).child("[+]"))
        .child(btn(`z-${id}`, p.zoomed ? "[z]" : "[Z]", tip(p.zoomed ? "Volver a la vista dividida" : "Ampliar", "pane.zoom"), "pane.zoom"))
        .child(btn(`x-${id}`, "[X]", tip("Cerrar el panel (termina su terminal)", "pane.close"), "pane.close")));
  }
}

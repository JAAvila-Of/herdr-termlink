// Cabecera de cada panel: [ programa :: carpeta :: rama ]──────[ESTADO] [Z][X].
// Encendida en el panel con foco, apagada en los demás.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, home } from "herdr";
import { paneView } from "./world.js";
import { C, root, statusTag, short } from "./kit.js";

export default class PaneHead {
  init() { this.hover = false; }

  render() {
    const c = C();
    const id = props()?.pane;
    const p = paneView(panes().find((x) => x.pane === id));
    if (!p) return div();
    const on = p.focused;
    const prog = p.program;
    const name = p.name || (p.mod ? p.title || p.mod : prog?.key || prog?.name || "terminal");
    const parts = [name, short(p.cwd, home()), p.branch].filter(Boolean);
    const col = on ? c.fg : c.mid;
    const btn = (bid, label, cmd) => div().id(bid).px(2).text_color(c.dim).cursor_pointer()
      .hover((s) => s.text_color(c.fg))
      .on_click((_e, cx) => { cx.stop_propagation(); run(cmd, { pane: id }); }).child(label);

    return root(h_flex().id(`ph-${id}`).size_full().px(8).gap(8).items_center().text_color(col), 19)
      .on_hover((h, cx) => { this.hover = h; cx.notify(); })
      .on_click(() => run("pane.focus", { pane: id }))
      .child(div().flex_none().max_w(560).truncate().child(`[ ${parts.join(" :: ")}${p.zoomed ? " :: ZOOM" : ""} ]`))
      .child(div().flex_1().h(1).bg(on ? c.fg : c.line).opacity(on ? 0.6 : 1))
      .when(Boolean(p.status), (el) => el.child(statusTag(p.status, { long: true, color: p.status === "blocked" ? undefined : col })))
      .when(this.hover, (el) => el
        .child(btn(`z-${id}`, p.zoomed ? "[z]" : "[Z]", "pane.zoom"))
        .child(btn(`x-${id}`, "[X]", "pane.close")));
  }
}

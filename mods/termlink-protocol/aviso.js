// Los avisos (los de herdr y todo notify()), con el aspecto del layout: el
// layout lo pide con "toast": "termlink-protocol" y main.js manda aquí lo que
// llega sin role. Marco y etiqueta del color del nivel, para que no se pierdan
// sobre el fósforo como el aviso de serie.
//
//   ▌ !! Título                                  [X]
//   ▌ cuerpo, a todo lo ancho
//
// Clic: su acción (si lleva a un agente, como ATENDER: en su casilla del
// mosaico o guardando el mosaico) y se cierra. En la demo solo salen los del
// propio layout: los de herdr dirían nombres de proyectos reales.

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, run, checking } from "herdr";
import { C, root, blink, goToAgent } from "./kit.js";
import { demoOn } from "./world.js";

// La caja la pone herdr (unos 370 px): la etiqueta, corta, deja sitio al título.
const TAG = { error: "ERR", warning: "!!", success: "OK", info: ">>" };
const WHAT = { error: "Fallo", warning: "Alerta", success: "Hecho", info: "Aviso" };

/** Color del nivel: rojo para fallos y alertas, fósforo para lo demás. */
const ink = (c, level) => (level === "error" || level === "warning" ? c.blocked : c.fg);

const ours = (p) => String(p?.action?.name ?? "").startsWith("termlink-protocol.");

export default class Aviso {
  init() { this.closed = false; }

  close() {
    if (this.closed || checking()) return;
    this.closed = true;
    closeOverlay(props().overlay);
  }

  act() {
    const a = props()?.action;
    const to = a?.args?.terminal;
    if (to && (a.name === "agent.focus" || a.name === "pane.focus")) goToAgent(to);
    else if (a?.name) run(a.name, a.args ?? {});
    this.close();
  }

  render(cx) {
    const c = C();
    const p = props() ?? {};
    if (demoOn() && !ours(p)) { cx.timer.after(0, () => this.close()); return div(); }
    const col = ink(c, p.level);
    const one = (v) => (p.fitHeight ? v : String(v ?? "").split("\n", 1)[0]);
    const tag = div().flex_none().px(4).bg(col).text_color(c.inv).child(TAG[p.level] ?? TAG.info);
    return root(h_flex().id("aviso")
      .when(Boolean(p.fitHeight), (el) => el.w_full().min_h(70).flex_none())
      .when(!p.fitHeight, (el) => el.size_full())
      .bg(c.inv).hover((s) => s.bg(c.faint)).border(1).border_color(col).cursor_pointer(), 20)
      .tooltip([WHAT[p.level] ?? WHAT.info, p.title, p.body].filter(Boolean).join("\n"))
      .on_click(() => this.act())
      .child(div().flex_none().w(4).h_full().bg(col))
      // Arriba la etiqueta y el título; debajo, el cuerpo a todo lo ancho.
      .child(v_flex().flex_1().min_w(0).px(10).py(8).gap(4).justify_center()
        .child(h_flex().gap(8).items_center()
          .child(p.level === "error" || p.level === "warning" ? blink(tag, 0.35, 1100) : tag)
          .when(Boolean(p.icon), (el) => el.child(image(p.icon).w(16).h(16).flex_none()))
          .child(div().flex_1().min_w(0).when(!p.fitHeight, (el) => el.truncate()).text_color(c.fg).child(one(p.title)))
          .child(div().id("aviso-x").flex_none().px(2).text_color(c.dim).hover((s) => s.text_color(c.fg)).tooltip("Cerrar")
            .on_click((_e, cx) => { cx.stop_propagation(); this.close(); }).child("[X]")))
        .when(Boolean(p.body), (el) => el.child(div().min_w(0).when(!p.fitHeight, (e) => e.truncate()).text_size(18).text_color(c.mid).child(one(p.body)))));
  }
}

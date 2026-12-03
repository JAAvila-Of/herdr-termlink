// Línea de comando: "> escribe un comando…" con cursor parpadeante. Un clic
// abre la paleta de Herdr. A la derecha, el recuento de agentes y la fecha.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { agents, keys, run } from "herdr";
import { C, root, sound } from "./kit.js";

function paletteKey() {
  const b = keys().find((k) => k.section === "global" && k.action === "app.palette");
  if (!b) return null;
  return b.keys.split("-").map((p) => ({ ctrl: "ctrl", shift: "shift", alt: "alt" }[p.toLowerCase()] ?? p.toUpperCase())).join("-");
}

export default class Cmd {
  init(_props, cx) {
    this.today = new Date();
    cx.timer.every(15 * 60000, (cx) => { this.today = new Date(); cx.notify(); });
  }

  render() {
    const c = C();
    const list = agents();
    const count = (s) => list.filter((a) => a.status === s).length;
    const parts = [
      [count("blocked"), "BLOQ", c.blocked],
      [count("working"), "TRAB", c.fg],
      [count("done"), "HECHO", c.fg],
    ].filter(([n]) => n > 0);
    const d = this.today;
    const date = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
    const key = paletteKey();

    return root(h_flex().id("cmd").size_full().px(14).gap(10).items_center().bg(c.faint).border_t(1).border_color(c.fg).cursor_pointer())
      .on_click(() => { sound("key"); run("app.palette"); })
      .child(div().flex_none().child(">"))
      .child(div().flex_none().text_color(c.mid).child("escribe un comando (ir a, nueva terminal, dividir…)"))
      .child(div().flex_none().w(10).h(18).bg(c.fg).loop("opacity", { from: 0, to: 1, period: 1060, easing: "linear" }))
      .child(div().flex_1())
      .children(parts.map(([n, w, col], i) => div().flex_none().text_color(col).child(`${i ? "· " : ""}${n} ${w}`)))
      .child(div().flex_none().text_color(c.dim).child(`${date}${key ? ` · ${key} paleta` : ""} · ctrl-shift-l layout`));
  }
}

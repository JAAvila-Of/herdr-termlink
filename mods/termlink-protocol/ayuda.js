// Ayuda (rol "ayuda", F1): las teclas de termlink-protocol y las de herdr que más se usan,
// leídas de keys.json (live.js:helpRows), y lo que hace cada clic.

import { div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { keys, checking } from "herdr";
import { ASSETS, C, root } from "./kit.js";
import { helpRows } from "./live.js";

// La cabecera lleva iconos en vez de palabras: aquí van con su nombre.
const CABECERA = [
  ["mosaico", "mosaico", "abrir o cerrar · con ◂, volver al que dejaste"],
  ["formas", "distribuciones", "formas fijas y escenas guardadas"],
  ["archivos", "archivos", "abrir o cerrar el panel de archivos"],
  ["cambios", "cambios", "abrir o cerrar el panel de cambios"],
  ["bloqueados", "bloqueados", "cuántos esperan · clic: al monitor"],
  ["trabajando", "trabajando", "cuántos trabajan"],
];

const CLICS = [
  ["proyecto o pestaña", "plegar o desplegar"],
  ["terminal en DIRECTORIO", "ir a ella (el mosaico se guarda)"],
  ["[mosaico] en una fila", "en qué casilla del mosaico va"],
  ["FIJADOS / EN CURSO", "verla en el monitor · doble clic: ir a su panel"],
  ["[+] en un panel", "poner otra terminal a un lado"],
  ["casilla del mosaico", "escribir en ella · doble clic: ir a su panel"],
  ["línea de abajo  >", "escribir una orden o a dónde ir"],
  ["un aviso", "ir a lo que avisa · [X] lo cierra"],
];

export default class Ayuda {
  render() {
    const c = C();
    const sections = helpRows(checking() ? [] : keys());
    const head = (t) => div().flex_none().mt(6).text_color(c.mid).child(`> ${t}`);
    const row = (k, text) => h_flex().flex_none().h(22).gap(12).items_center()
      .child(div().w(210).flex_none().truncate().text_color(k ? c.fg : c.dim).child(k ?? "sin tecla"))
      .child(div().flex_1().min_w(0).truncate().text_color(c.fg).child(text));
    return root(v_flex().id("ayuda").size_full().p(14).gap(2).bg(c.inv).overflow_y_scrollbar(), 20)
      .child(h_flex().items_center()
        .child(div().flex_1().child("TERMLINK · AYUDA"))
        .child(div().flex_none().text_color(c.dim).child("Esc cierra")))
      .children(sections.flatMap((s) => [head(s.title), ...s.rows.map((r) => row(r.key, r.text))]))
      .child(head("CABECERA"))
      .children(CABECERA.map(([icon, name, text]) => h_flex().flex_none().h(22).gap(12).items_center()
        .child(h_flex().w(210).flex_none().gap(8).items_center().text_color(c.fg)
          .child(svg(`${ASSETS}/img/iconos/${icon}.svg`).size(16).flex_none()).child(name))
        .child(div().flex_1().min_w(0).truncate().text_color(c.fg).child(text))))
      .child(head("CLICS"))
      .children(CLICS.map(([k, t]) => row(k, t)));
  }
}

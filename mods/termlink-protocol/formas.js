// Menú DISTRIBUCIÓN (rol "formas", desde [formas] de la cabecera o Ctrl+Shift+D):
// las formas fijas del mosaico en miniatura, como las de Windows. Un clic en una
// zona abre esa forma con la terminal que tienes delante en esa zona; el resto
// quedan como huecos para elegir (slot.js). Debajo, las ESCENAS guardadas y, con
// el mosaico abierto, un campo para guardar el actual con nombre.

import { div } from "gpui-kit";
import { h_flex, v_flex, InputState, Input } from "gpui-base";
import { props, closeOverlay, layout } from "herdr";
import { C, root, sound, openShape, openScene, saveCurrentScene, deleteScene, scenes } from "./kit.js";
import { SHAPES, shapeName, mosaicState } from "./mosaic.js";

const W = 100, H = 60, G = 3, RH = 24;

export default class Formas {
  init(_pr, cx) {
    this.name = "";
    this.input = InputState.new({ value: "" });
    this.input.on("change", (_e, cx) => { this.name = this.input.value(); cx.notify(); });
    this.input.on("submit", () => this.save());
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  close() { closeOverlay(props().overlay); }

  save() {
    if (!this.name.trim()) return;
    saveCurrentScene(this.name);
    this.close();
  }

  /** Miniatura de una forma: cada zona se pulsa por separado. */
  thumb(s) {
    const c = C();
    const total = s.cols.reduce((a, k) => a + k.w, 0);
    const inner = W - 2 * G - G * (s.cols.length - 1);
    let z = 0;
    const cols = s.cols.map((col, k) => v_flex().w(Math.floor((inner * col.w) / total)).h_full().gap(G)
      .children(Array.from({ length: col.n }, () => {
        const zone = z++;
        return div().id(`z-${s.id}-${zone}`).flex_1().bg(c.mid).cursor_pointer()
          .hover((st) => st.bg(c.fg))
          .on_click(() => { sound("tick"); this.close(); openShape(s.id, zone); });
      })));
    return v_flex().id(`forma-${s.id}`).flex_none().gap(4).items_center()
      .child(h_flex().w(W).h(H).p(G).gap(G).border(1).border_color(c.line).children(cols))
      .child(div().text_color(c.mid).child(s.name));
  }

  render() {
    const c = C();
    const open = mosaicState(layout()) !== null;
    const list = scenes();
    const row = (id, el) => h_flex().id(id).h(RH).px(4).gap(8).items_center().flex_none();
    return root(v_flex().id("formas").size_full().p(10).gap(6).bg(c.inv).track_focus(this.handle), 20)
      .child(h_flex().items_center().gap(8)
        .child(div().flex_none().text_color(c.mid).child("> DISTRIBUCIÓN"))
        .child(div().flex_1().min_w(0).truncate().text_color(c.dim).child("clic en una zona: ahí va la terminal que tienes delante")))
      .child(h_flex().flex_wrap().gap(12).children(SHAPES.map((s) => this.thumb(s))))
      .child(div().h(1).bg(c.line).my(2))
      .child(div().text_color(c.mid).child("> ESCENAS"))
      .child(v_flex().flex_1().min_h(0).overflow_y_scrollbar()
        .children(list.map((s, i) => row(`esc-${i}`)
          .cursor_pointer().text_color(c.fg).hover((st) => st.bg(c.fg).text_color(c.inv))
          .on_click(() => { sound("tick"); this.close(); openScene(s.name); })
          .child(div().flex_1().min_w(0).truncate().child(s.name))
          .child(div().flex_none().text_color(c.dim).child(shapeName(s.cols)))
          .child(div().id(`esc-x-${i}`).flex_none().px(2).text_color(c.dim).hover((st) => st.text_color(c.blocked)).tooltip("Borrar la escena")
            .on_click((_e, cx) => { cx.stop_propagation(); sound("tick"); deleteScene(s.name); cx.notify(); }).child("[X]"))))
        .when(list.length === 0, (el) => el.child(div().px(4).text_color(c.dim).child(open ? "aún no hay escenas: guarda el mosaico abierto" : "aún no hay escenas: abre un mosaico y guárdalo aquí"))))
      .when(open, (el) => el.child(h_flex().flex_none().gap(8).items_center()
        .child(div().flex_none().text_color(c.mid).child("guardar el actual como"))
        .child(Input.new(this.input).flex_1().h(26).px(6).border_1().border_color(c.line).bg(c.inv).text_color(c.fg))
        .child(div().id("esc-save").flex_none().px(4).cursor_pointer().text_color(this.name.trim() ? c.fg : c.dim)
          .hover((st) => st.bg(c.fg).text_color(c.inv))
          .on_click(() => { sound("key"); this.save(); }).child("[ GUARDAR ]"))));
  }
}

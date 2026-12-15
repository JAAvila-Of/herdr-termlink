// En qué casilla del MOSAICO va una terminal (rol "casilla", emergente desde
// [mosaico] en una fila de la barra lateral): el mosaico abierto, o el guardado, en
// miniatura, con quién ocupa cada casilla. Un clic la pone ahí (si ya estaba en
// otra, se cambian de sitio); el guardado vuelve con ella dentro.

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay } from "herdr";
import { C, root, sound, currentOrParked, placeInMosaic, mosaicOpen } from "./kit.js";
import { agents, panes, spaces } from "./world.js";
import { agentEntry, paneHead } from "./dir.js";
import { MOSAIC_MAX } from "./mosaic.js";

/** Cómo se llama la terminal `addr`: como en su casilla (tile.js). */
function label(addr) {
  const a = agents().find((x) => x.address === addr);
  if (a) return agentEntry(a).text;
  const p = panes().find((x) => x.terminal === addr);
  if (!p) return addr;
  return paneHead(p, spaces().find((s) => s.tabs.some((t) => t.id === p.tab))?.name).text;
}

export default class Casilla {
  init(_pr, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  close() { closeOverlay(props().overlay); }

  pick(i) {
    sound("tick");
    this.close();
    placeInMosaic(i, props()?.terminal);
  }

  render() {
    const c = C();
    const me = props()?.terminal;
    const m = currentOrParked();
    const head = root(v_flex().id("casilla").size_full().p(10).gap(8).bg(c.inv).track_focus(this.handle), 20)
      .child(h_flex().gap(8).items_center()
        .child(div().flex_none().text_color(c.mid).child("> ¿EN QUÉ CASILLA?"))
        .child(div().flex_1().min_w(0).truncate().text_color(c.fg).child(me ? label(me) : "")));
    if (!m) return head.child(div().text_color(c.dim).child("no hay mosaico abierto ni guardado"));

    let i = 0;
    const cols = m.cols.map((col, k) => v_flex().id(`cas-c${k}`).h_full().min_w(0).gap(4).flex_basis(0).flex_grow(col.w)
      .children(Array.from({ length: col.n }, () => {
        const n = i++;
        const who = m.slots[n];
        const here = who === me;
        return v_flex().id(`cas-${n}`).flex_1().min_h(0).p(4).border(1).cursor_pointer()
          .border_color(here ? c.fg : c.line).when(here, (el) => el.bg(c.fg))
          .text_color(here ? c.inv : who ? c.fg : c.dim)
          .hover((st) => st.bg(c.fg).text_color(c.inv).border_color(c.fg))
          .on_click(() => this.pick(n))
          .child(div().flex_none().text_color(here ? c.inv : c.mid).child(`[ ${n + 1} ]`))
          .child(div().min_w(0).truncate().child(here ? "ya está aquí" : who ? label(who) : "hueco"));
      })));
    const more = m.auto && m.slots.length < MOSAIC_MAX && !m.slots.includes(me);
    return head
      .child(h_flex().flex_1().min_h(0).gap(4).children(cols))
      .child(h_flex().flex_none().gap(8).items_center()
        .child(div().flex_1().min_w(0).truncate().text_color(c.dim)
          .child(!mosaicOpen() ? "el mosaico guardado vuelve con ella" : m.slots.includes(me) ? "se cambia de sitio con la que haya" : "en una ocupada, la de antes sale del mosaico"))
        .when(more, (el) => el.child(div().id("cas-mas").flex_none().px(4).cursor_pointer().text_color(c.fg)
          .hover((st) => st.bg(c.fg).text_color(c.inv))
          .on_click(() => this.pick(m.slots.length)).child("[ + CASILLA ]"))));
  }
}

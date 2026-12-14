// Hueco de una distribución del MOSAICO (rol "slot", debajo de su cabecera):
// la lista de terminales para elegir qué va aquí, como el asistente de Windows
// al encajar una ventana. Agentes primero; no salen las que ya están en el mosaico.

import { div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, layout, spaces, panes } from "herdr";
import { C, root, sound, statusTag, assignSlot } from "./kit.js";
import { mosaicState } from "./mosaic.js";
import { slotChoices } from "./place.js";

const RH = 24;
const logo = (icon, tint, color) => !icon ? div().w(14).flex_none()
  : tint ? svg(icon).size(14).flex_none().text_color(color) : image(icon).w(14).h(14).flex_none();

export default class Slot {
  render() {
    const c = C();
    const i = props()?.slot ?? 0;
    const taken = (mosaicState(layout())?.slots ?? []).filter(Boolean);
    const list = slotChoices(spaces(), panes(), taken);
    return root(v_flex().id(`slot-${i}`).size_full().p(8).gap(2), 20)
      .child(div().flex_none().text_color(c.mid).child("> ¿QUÉ VA AQUÍ?"))
      .child(v_flex().flex_1().min_h(0).overflow_y_scrollbar()
        .children(list.map((t) => h_flex().id(`slot-${i}-${t.terminal}`).h(RH).px(4).gap(8).items_center().flex_none().cursor_pointer()
          .text_color(c.fg).hover((s) => s.bg(c.fg).text_color(c.inv))
          .on_click(() => { sound("tick"); assignSlot(i, t.terminal); })
          .child(logo(t.icon, t.tint, c.fg))
          .child(div().flex_1().min_w(0).truncate().child(`${t.space} · ${t.text}`))
          .when(Boolean(t.folder), (el) => el.child(div().flex_none().max_w(160).truncate().text_color(c.dim).child(t.folder)))
          .when(Boolean(t.status), (el) => el.child(statusTag(t.status)))))
        .when(list.length === 0, (el) => el.child(div().px(4).text_color(c.dim).child("no quedan terminales fuera del mosaico"))));
  }
}

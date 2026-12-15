// Cabecera: el rótulo TERMLINK que se teclea al arrancar, los botones del
// MOSAICO y de los paneles ARCHIVOS y CAMBIOS, los contadores ▮▯ de agentes
// bloqueados y trabajando, la hora y los botones de ventana. Botones y
// contadores llevan iconos de pixel (img/iconos/) en vez de palabras, por el
// sitio; su nombre sale al pasar el ratón.

import { div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { run, layout, settings, window as appWindow, checking } from "herdr";
import { agents, spaces, demoOn } from "./world.js";
import { ASSETS, C, root, own, sound, blink, calm, showMonitor, togglePanel, panelState, tip, paper, mosaicOpen, mosaicParked, mosaicAuto, toggleMosaic, openMosaic, openShapesMenu } from "./kit.js";
import { openTarget } from "./live.js";

const TITLE = "HERDR INDUSTRIES (TM) TERMLINK PROTOCOL";
const GRANTED = "ACCESO CONCEDIDO";

/** Icono de pixel de 16 px, teñido con el color del texto que lo rodea. */
const icon = (name) => svg(`${ASSETS}/img/iconos/${name}.svg`).size(16).flex_none();

/** [ icono ]: los corchetes en VT323 y el icono en medio. */
const boxed = (name, extra) => h_flex().gap(4).items_center().child("[").child(icon(name)).when(Boolean(extra), (el) => el.child(extra)).child("]");

const hhmm = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export default class Header {
  init(_props, cx) {
    this.now = new Date();
    // Reloj: una vez por minuto, alineado al cambio de minuto.
    const tick = (cx) => { this.now = new Date(); cx.notify(); };
    cx.timer.after(60000 - (Date.now() % 60000) + 50, (cx) => { tick(cx); cx.timer.every(60000, tick); });

    // Arranque: el rótulo se escribe letra a letra (solo estos segundos usan temporizador).
    // En modo calma no se escribe: sale entero desde el principio.
    const still = checking() || calm();
    this.typed = still ? TITLE.length : 0;
    this.sub = still ? "done" : "typing";
    if (!still) {
      const t = cx.timer.every(28, (cx) => {
        this.typed++;
        if (this.typed >= TITLE.length) {
          t.cancel();
          this.sub = "granted";
          sound("boot");
          cx.timer.after(2200, (cx) => { this.sub = "done"; cx.notify(); });
        }
        cx.notify();
      });
    }
  }

  gauge(label, glyph, n, blinks, open) {
    const c = C();
    const cells = [0, 1, 2, 3].map((i) => {
      let cell = div().id(`g-${label}-${i}`).w(12).h(13).bg(c.fg).opacity(i < n ? 1 : 0.14).transition("opacity", { duration: 450, delay: i * 70, easing: "ease-out" });
      if (blinks && i < n) cell = blink(cell, 0.2);
      return cell;
    });
    const alert = blinks && n > 0;
    let name = div().flex_none().child(icon(glyph));
    if (alert) name = blink(name.text_color(c.blocked), 0.35);
    const g = h_flex().id(`gauge-${label}`).flex_none().gap(8).items_center().text_color(c.mid)
      .child(name)
      .child(h_flex().gap(2).p(1).border(1).border_color(alert ? c.blocked : c.mid).children(cells))
      .when(n > 4, (el) => el.child(`+${n - 4}`));
    if (!alert || !open) return g.tooltip(`${label}: ${n}`);
    return own(g.cursor_pointer().tooltip(`${label}: ${n} · ${tip("ver la bloqueada en el monitor", "termlink-protocol.monitor")} · ${tip("ir a la que espera", "termlink-protocol.atender")}`)
      .on_click((_e, cx) => { cx.stop_propagation(); sound("tick"); open(); }));
  }

  /** [mosaico] invertido mientras está abierto, con [↻] para volver a mirar quién
   *  está en curso, y [formas] para elegir una distribución o una escena. */
  mosaicBtn() {
    const c = C();
    const on = mosaicOpen();
    const parked = !on && mosaicParked();
    const b = (id, label, text, act) => own(div().id(id).flex_none().px(2).cursor_pointer()
      .text_color(on && id === "m-toggle" ? c.inv : c.mid).when(on && id === "m-toggle", (el) => el.bg(c.fg))
      .hover((s) => s.text_color(on && id === "m-toggle" ? c.inv : c.fg)).tooltip(text)
      .on_click((_e, cx) => { cx.stop_propagation(); sound("tick"); act(); })).child(label);
    return h_flex().flex_none().gap(4).items_center()
      // Guardado al ir a otra terminal: el botón lo devuelve, y lo dice con ◂.
      .child(b("m-toggle", boxed("mosaico", parked ? "◂" : null), tip(on ? "Mosaico: cerrarlo" : parked ? "Mosaico: volver al que dejaste" : "Mosaico: FIJADOS y EN CURSO a la vez", "termlink-protocol.mosaico"), toggleMosaic))
      .child(b("m-shapes", boxed("formas"), tip("Distribuciones y escenas", "termlink-protocol.distribucion"), () => openShapesMenu()))
      .when(on && mosaicAuto(), (el) => el.child(b("m-refresh", "[↻]", "Volver a mirar quién está en curso", openMosaic)));
  }

  render() {
    const c = C();
    const list = agents();
    const blocked = list.filter((a) => a.status === "blocked").length;
    const working = list.filter((a) => a.status === "working").length;
    const space = spaces().find((s) => s.active);
    const vault = (space?.machine ?? "local-01").toUpperCase();
    const w = appWindow();

    const title = TITLE.slice(0, this.typed) + (this.typed < TITLE.length ? "█" : "");
    const subText = this.sub === "typing" ? "" : this.sub === "granted" ? `VAULT ${vault} · ${GRANTED}` : `VAULT ${vault} · ENTER COMMAND`;
    let sub = div().text_size(17).text_color(c.mid).h(18).whitespace_nowrap().child(subText);
    if (this.sub === "granted") sub = sub.text_color(c.fg);

    // Archivos / Cambios: invertido el que está abierto.
    const open = panelState().open;
    const panelBtn = (id, glyph, name) => own(div().id(`p-${id}`).flex_none().px(2).cursor_pointer().tooltip(open === id ? `${name}: cerrar` : name)
      .text_color(open === id ? c.inv : c.mid).when(open === id, (el) => el.bg(c.fg))
      .hover((s) => s.text_color(open === id ? c.inv : c.fg))
      .on_click((_e, cx) => { cx.stop_propagation(); sound("tick"); togglePanel(id); })).child(boxed(glyph));

    const btn = (id, label, cmd) => own(div().id(id).px(4).text_color(c.mid).cursor_pointer()
      .hover((s) => s.text_color(c.fg)).on_click(() => run(cmd))).child(label);

    // macOS sin barra de título: los botones de la ventana van sobre la cabecera.
    const lay = layout();
    const lights = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen && lay?.traffic_lights
      ? (lay.traffic_lights[0] + 64) / (settings()?.zoom ?? 1) : 16;
    return root(paper(h_flex().size_full().pl(lights).pr(16).gap(22).items_center().border_b(1).border_color(c.line)))
      .child(v_flex().flex_1().min_w(0).overflow_hidden().child(div().whitespace_nowrap().child(title)).child(sub))
      .child(h_flex().flex_none().gap(8).items_center()
        .child(this.mosaicBtn())
        .child(panelBtn("files", "archivos", "Archivos"))
        .child(panelBtn("changes", "cambios", "Cambios")))
      .child(this.gauge("Bloqueados", "bloqueados", blocked, true, () => { const t = openTarget(list); if (t && !demoOn()) showMonitor(t); }))
      .child(this.gauge("Trabajando", "trabajando", working, false))
      .child(div().flex_none().text_color(c.mid).child(hhmm(this.now)))
      .when(Boolean(w?.buttons), (el) => el.child(h_flex().flex_none().gap(4)
        .child(btn("w-min", "[_]", "window.minimize"))
        .child(btn("w-max", w.maximized ? "[▫]" : "[■]", "window.maximize"))
        .child(btn("w-close", "[X]", "window.close"))));
  }
}

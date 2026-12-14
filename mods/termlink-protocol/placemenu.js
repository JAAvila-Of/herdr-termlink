// Menú del botón [+] de la cabecera de panel (rol "colocar", ventana emergente):
// a qué lado ([←] [→] [↑] [↓]) y qué poner: una shell aquí, un agente nuevo, una
// shell en otro proyecto o una terminal que ya existe. Lógica pura en place.js.
//
// Teclado: las flechas eligen el lado, 1-9 elige una fila, Intro la primera,
// Retroceso vuelve atrás; Esc cierra (herdr).

import { div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { panes, spaces, run, props, closeOverlay, knownAgents, shared, setShared, checking } from "herdr";
import { C, root, sound, statusTag, PLACING } from "./kit.js";
import { SIDES, ARROW, sidePlan, nextSide, bringable, otherProjects } from "./place.js";

const AGENTS = "termlink-protocol.agentes"; // los agentes instalados de cada máquina, la última vez
const RH = 24;

const logo = (icon, tint, color) => !icon ? div().w(14).flex_none()
  : tint ? svg(icon).size(14).flex_none().text_color(color) : image(icon).w(14).h(14).flex_none();

export default class PlaceMenu {
  init(pr, cx) {
    this.from = pr.pane;
    this.side = pr.side ?? "right";
    this.view = "main"; // "main" | "proyecto" | "traer"
    const here = this.home();
    this.where = here?.machine ?? "";
    this.agents = shared(AGENTS)?.[this.where] ?? [];
    this.handle = cx.focus_handle();
    this.handle.focus();
    if (!checking()) cx.spawn(async (cx) => {
      try {
        this.agents = await knownAgents({ on: here?.machine ?? null });
        setShared(AGENTS, { ...shared(AGENTS), [this.where]: this.agents });
      } catch { this.failed = true; }
      cx.notify();
    });
  }

  home() {
    const p = panes().find((x) => x.pane === this.from);
    return p ? spaces().find((s) => s.tabs.some((t) => t.id === p.tab)) : null;
  }

  /** Pone lo elegido al lado elegido. Solo lanza la primera orden: las demás
   *  esperan a que herdr aplique cada una, y las da la cabecera de este panel
   *  (kit.js:finishPlacing, place.js:placingStep), porque esta ventana se cierra. */
  place(what) {
    const from = this.from;
    const p = panes().find((x) => x.pane === from);
    closeOverlay(props().overlay);
    if (!p) return;
    const { place, swap } = sidePlan(this.side);
    const base = { from, tab: p.tab, before: panes().filter((x) => x.tab === p.tab).map((x) => x.pane), swap, place, at: Date.now() };
    if (what.kind === "shell" || what.kind === "agent") {
      // pane.split lleva el panel explícito: no depende del foco.
      if (swap) setShared(PLACING, { ...base, step: "place" });
      run("pane.split", { pane: from, direction: place, ...(what.argv ? { argv: what.argv } : {}) });
    } else if (what.kind === "folder") {
      setShared(PLACING, { ...base, step: "open", folder: what.folder });
      run("pane.focus", { pane: from });
    } else if (what.kind === "bring") {
      // Se le quita su panel (sigue viva); el resto, cuando ya no lo tenga.
      setShared(PLACING, { ...base, step: "park", terminal: what.terminal });
      run("terminal.park", { terminal: what.terminal });
    }
  }

  /** Filas de la vista actual: { id, label, icon?, tint?, hint?, warn?, status?, act }. */
  rows() {
    if (this.view === "proyecto") {
      return otherProjects(spaces(), panes(), this.from).map((s) => ({
        id: `pr-${s.id}`, label: s.name, hint: s.folder ? s.folder.replace(/\\/g, "/").split("/").pop() : "",
        act: () => this.place({ kind: "folder", folder: s.folder }),
      }));
    }
    if (this.view === "traer") {
      return bringable(spaces(), panes(), this.from).map((t) => ({
        id: `tr-${t.terminal}`, label: `${t.space} · ${t.text}`, icon: t.icon, tint: t.tint, status: t.status, hint: t.folder,
        warn: t.closes ? `cierra «${t.closes}»` : null,
        act: () => this.place({ kind: "bring", terminal: t.terminal }),
      }));
    }
    const installed = this.agents.filter((a) => a.installed);
    // Lo fijo primero, para que su número no cambie con los agentes instalados.
    return [
      { id: "shell", label: "shell aquí", act: () => this.place({ kind: "shell" }) },
      { id: "to-proyecto", label: "shell en otro proyecto…", act: (cx) => { this.view = "proyecto"; cx.notify(); } },
      { id: "to-traer", label: "traer una que ya existe…", act: (cx) => { this.view = "traer"; cx.notify(); } },
      ...installed.map((a) => ({ id: `ag-${a.key}`, label: `${a.name} nuevo`, icon: a.icon, tint: a.tint, act: () => this.place({ kind: "agent", argv: a.run }) })),
    ];
  }

  render(cx) {
    const c = C();
    const rows = this.rows();
    const sideBtn = (s) => {
      const on = s === this.side;
      return div().id(`side-${s}`).px(4).cursor_pointer().text_color(on ? c.inv : c.mid).when(on, (el) => el.bg(c.fg))
        .hover((st) => (on ? st : st.text_color(c.fg)))
        .on_click((_e, cx) => { sound("tick"); this.side = s; cx.notify(); }).child(`[${ARROW[s]}]`);
    };
    const title = { main: "COLOCAR", proyecto: "SHELL EN OTRO PROYECTO", traer: "TRAER UNA TERMINAL" }[this.view];
    const head = this.view === "main"
      ? h_flex().gap(6).items_center().child(div().flex_1().text_color(c.mid).child(`> ${title}`)).children(SIDES.map(sideBtn))
      : h_flex().gap(6).items_center()
        .child(div().id("back").cursor_pointer().text_color(c.mid).hover((s) => s.text_color(c.fg))
          .on_click((_e, cx) => { sound("tick"); this.view = "main"; cx.notify(); }).child("[<]"))
        .child(div().flex_1().truncate().text_color(c.mid).child(`${title} ${ARROW[this.side]}`));
    const empty = this.view === "proyecto" ? "no hay otros proyectos" : this.view === "traer" ? "no hay terminales en otras pestañas" : null;

    return root(v_flex().id("colocar").size_full().p(8).gap(4).bg(c.inv), 20)
      .track_focus(this.handle)
      .on_key_down((e, cx) => {
        if (e.modifiers?.control || e.modifiers?.platform || e.modifiers?.alt) return;
        const k = e.key;
        if (this.view === "main" && nextSide(this.side, k) !== this.side) { this.side = nextSide(this.side, k); cx.notify(); return; }
        if (k === "backspace" && this.view !== "main") { this.view = "main"; cx.notify(); return; }
        const r = k === "enter" ? rows[0] : /^[1-9]$/.test(k) ? rows[Number(k) - 1] : null;
        if (r) { sound("key"); r.act(cx); }
      })
      .child(head)
      .child(div().h(1).bg(c.line).my(2))
      .child(v_flex().flex_1().min_h(0).overflow_y_scrollbar()
        .children(rows.map((r, i) => h_flex().id(r.id).h(RH).px(4).gap(8).items_center().flex_none().cursor_pointer().text_color(c.fg)
          .hover((s) => s.bg(c.fg).text_color(c.inv))
          .on_click((_e, cx) => { sound("key"); r.act(cx); })
          .child(div().flex_none().w(12).text_color(c.dim).child(i < 9 ? String(i + 1) : ""))
          .when(Boolean(r.icon), (el) => el.child(logo(r.icon, r.tint, c.fg)))
          .child(div().flex_1().min_w(0).truncate().child(r.label))
          .when(Boolean(r.status), (el) => el.child(statusTag(r.status)))
          .when(Boolean(r.warn), (el) => el.child(div().flex_none().text_color(c.blocked).child(r.warn)))
          .when(Boolean(r.hint), (el) => el.child(div().flex_none().text_color(c.dim).child(r.hint)))))
        .when(Boolean(empty) && rows.length === 0, (el) => el.child(div().px(4).text_color(c.dim).child(empty)))
        .when(this.view === "main" && this.failed, (el) => el.child(div().px(4).text_color(c.dim).child("no pude ver qué agentes hay"))));
  }
}

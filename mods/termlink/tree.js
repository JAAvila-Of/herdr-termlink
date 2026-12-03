// Barra lateral: el DIRECTORIO (espacio › pestaña › terminal) con la barra de
// selección que se desliza, el REGISTRO de eventos de agentes y, cuando la
// barra es estrecha, el riel de iniciales y estados. Entre el árbol y los
// botones, FIJADOS (terminal.pin, siempre a la vista aunque estén paradas) y
// EN CURSO (trabajando, bloqueados o recién terminados); un clic los abre en el
// monitor (otra vez, lo cierra).

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, panes, agents, focused, run, home, openOverlay, checking, nextCommand } from "herdr";
import { C, root, statusTag, sound, hex, narrow, toggleRail, togglePanel, panelState, visible, monitorAddr, showMonitor, closeMonitorOnBoot, monitorCommand } from "./kit.js";
import { enCurso, fijados, nextSince, ago, agentName } from "./live.js";

const RH = 22;        // alto de fila del árbol
const LOG_MAX = 5;
const LIVE_ROWS = 6;  // filas visibles de EN CURSO; el resto con scroll
const PIN_ROWS = 4;   // filas visibles de FIJADOS

const two = (n) => String(n).padStart(2, "0");
const hhmm = (d) => `${two(d.getHours())}:${two(d.getMinutes())}`;

function paneLabel(p) {
  const prog = p.program;
  const base = p.name || prog?.key || prog?.name || "terminal";
  const title = (p.title ?? "").replace(/^[^\p{L}\p{N}~/\\.]+/u, "").trim();
  if (p.name || !title || prog?.shell || title === prog?.name) return base;
  return `${base} · ${title}`;
}

function agentLabel(a) {
  return `${a.pane_name || a.program?.key || a.app || "agente"}·${a.tab_name}`;
}

export default class Tree {
  init(_props, cx) {
    this.revealed = checking();
    this.prev = null;       // address -> status, para el registro
    this.since = new Map(); // address -> ms desde que está en curso o terminó
    this.ticking = false;
    this.log = [];
    this.seq = 0;
    if (!this.revealed) cx.timer.after(1250, (cx) => { this.revealed = true; cx.notify(); });
    closeMonitorOnBoot(cx);
    // Teclas del monitor (keys.json, layout:termlink). Solo escucha esta copia.
    if (!checking()) cx.spawn(async () => { for (;;) monitorCommand(await nextCommand()); });
  }

  // ---- registro de eventos

  track(cx) {
    const now = new Map(agents().map((a) => [a.address, a]));
    this.since = nextSince(this.since, this.prev, [...now.values()], Date.now());
    if (!this.prev) {
      this.prev = new Map([...now].map(([k, a]) => [k, a.status]));
      this.push(cx, "sesión iniciada", "dim");
      return;
    }
    for (const [addr, a] of now) {
      const before = this.prev.get(addr);
      if (before === a.status) continue;
      const who = agentLabel(a);
      if (before === undefined) this.push(cx, `${who} conectado`, "mid");
      else if (a.status === "blocked") this.push(cx, `${who} ACCESO DENEGADO.`, "blocked");
      else if (a.status === "done") this.push(cx, `${who} HECHO.`, "fg");
      else if (a.status === "working" && before !== "working") this.push(cx, `${who} trabajando`, "mid");
    }
    for (const addr of this.prev.keys()) if (!now.has(addr)) this.push(cx, `${addr} desconectado`, "dim");
    this.prev = new Map([...now].map(([k, a]) => [k, a.status]));
  }

  push(cx, text, tone) {
    this.log.push({ id: ++this.seq, at: hhmm(new Date()), text, tone, shown: checking() });
    if (this.log.length > LOG_MAX) this.log.splice(0, this.log.length - LOG_MAX);
    try {
      cx?.timer?.after(40, (cx) => { for (const e of this.log) e.shown = true; cx.notify(); });
    } catch { for (const e of this.log) e.shown = true; }
  }

  // ---- filas del árbol

  rows() {
    const out = [];
    const all = panes();
    const foc = focused();
    let sel = -1;
    spaces().forEach((s, i) => {
      out.push({
        key: `s-${s.id}`, addr: hex(i), branch: s.active ? "▼ " : "▶ ", label: s.name,
        tone: s.active ? "fg" : "mid", mark: !s.active && s.status === "blocked" ? "!" : null,
        click: () => run("space.select", { id: s.id }),
      });
      if (!s.active) return;
      for (const t of s.tabs) {
        if (t.settled) continue;
        const named = t.name !== String(t.index);
        out.push({
          key: `t-${t.id}`, branch: "├─ ", label: named ? `${t.index} · ${t.name}` : `${t.index}`,
          tone: t.active ? "fg" : "mid", mark: t.status === "blocked" ? "!" : null,
          click: () => run("tab.select", { id: t.id }),
        });
        if (t.active && sel < 0) sel = out.length - 1;
        const ps = all.filter((p) => p.tab === t.id);
        ps.forEach((p, k) => {
          out.push({
            key: `p-${p.pane}`, branch: `│  ${k === ps.length - 1 ? "└─" : "├─"} `, label: paneLabel(p),
            tone: t.active ? "fg" : "mid", status: p.status,
            click: () => { run("tab.select", { id: t.id }); run("pane.focus", { pane: p.pane }); },
          });
          if (foc?.pane === p.pane) sel = out.length - 1;
        });
      }
      out.push({
        key: `new-${s.id}`, branch: "└─ ", label: "[ + pestaña ]", tone: "dim",
        click: () => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 }),
      });
    });
    return { rows: out, sel };
  }

  // ---- vistas

  tree() {
    const c = C();
    const { rows, sel } = this.rows();
    const tone = (r, on) => (on ? c.inv : { fg: c.fg, mid: c.mid, dim: c.dim }[r.tone] ?? c.fg);
    const lines = rows.map((r, i) => {
      const on = i === sel;
      return h_flex().id(r.key).h(RH).px(4).gap(0).items_center().cursor_pointer()
        .opacity(this.revealed ? 1 : 0).transition("opacity", { duration: 160, delay: this.revealed ? i * 35 : 0 })
        .text_color(tone(r, on))
        .on_click(() => { sound("tick"); r.click(); })
        .when(Boolean(r.addr), (el) => el.child(div().flex_none().mr(6).text_color(on ? c.inv : c.dim).child(r.addr)))
        .child(div().flex_none().whitespace_nowrap().text_color(on ? c.inv : c.dim).child(r.branch))
        .child(div().flex_1().min_w(0).truncate().child(r.label))
        .when(Boolean(r.mark), (el) => el.child(div().flex_none().ml(6).text_color(on ? c.inv : c.blocked).loop("opacity", { from: 0.15, to: 1, period: 900, easing: "linear" }).child(r.mark)))
        .when(Boolean(r.status), (el) => el.child(div().flex_none().ml(6).child(statusTag(r.status, on ? { color: c.inv } : {}))));
    });
    const bar = div().id("sel-bar").absolute().left(0).right(0).h(RH).top(Math.max(0, sel) * RH).bg(c.fg)
      .opacity(this.revealed && sel >= 0 ? 1 : 0)
      .transition("top", { duration: 160, easing: "ease-out" });
    return div().id("tree-scroll").flex_1().min_h(0).overflow_y_scrollbar()
      .child(div().relative().child(bar).children(lines));
  }

  logView() {
    const c = C();
    const col = { blocked: c.blocked, fg: c.fg, mid: c.mid, dim: c.dim };
    return v_flex().flex_none().gap(1).text_size(18)
      .child(div().text_color(c.mid).child("> REGISTRO"))
      .children(this.log.map((e) => {
        let el = div().id(`log-${e.id}`).truncate().text_color(col[e.tone] ?? c.mid)
          .opacity(e.shown ? 1 : 0).transition("opacity", { duration: 450, easing: "ease-out" })
          .child(`${e.at} ${e.text}`);
        if (e.tone === "blocked" && e === this.log[this.log.length - 1]) el = el.loop("opacity", { from: 0.2, to: 1, period: 900, easing: "linear" });
        return el;
      }));
  }

  /** Una fila de agente: nombre, estado y tiempo; la del monitor, invertida. */
  agentRow(a, shown, t) {
    const c = C();
    const on = a.address === shown;
    const ink = on ? c.inv : a.status === "done" || a.status === "idle" ? c.mid : c.fg;
    const since = this.since.get(a.address);
    return h_flex().id(`live-${a.address}`).h(RH).px(4).gap(6).items_center().cursor_pointer()
      .text_color(ink).when(on, (el) => el.bg(c.fg))
      .hover((s) => (on ? s : s.bg(c.faint)))
      .tooltip(on ? "Cerrar monitor" : "Ver en el monitor")
      .on_click(() => { sound("tick"); showMonitor(on ? null : a.address); })
      .child(div().flex_1().min_w(0).truncate().child(agentName(a)))
      .child(statusTag(a.status, { color: a.status === "blocked" && !on ? undefined : ink }))
      .child(div().flex_none().w(40).text_color(on ? c.inv : c.mid).child(since == null ? "" : ago(t - since)));
  }

  section(id, title, list, max, empty) {
    const c = C();
    const shown = monitorAddr();
    const t = Date.now();
    return v_flex().flex_none().gap(2)
      .child(div().text_color(c.mid).child(`> ${title}${list.length ? ` (${list.length})` : ""}`))
      .child(list.length
        ? div().id(`${id}-scroll`).max_h(max * RH).overflow_y_scrollbar().child(v_flex().children(list.map((a) => this.agentRow(a, shown, t))))
        : div().px(4).text_color(c.dim).child(empty));
  }

  liveView(cx) {
    const all = agents();
    const pins = fijados(all), list = enCurso(all);
    // Refresca los "2m" cada 30 s, solo con algo que cuente y la ventana visible.
    if (this.since.size && !this.ticking && visible() && cx?.timer) {
      this.ticking = true;
      cx.timer.after(30000, (cx) => { this.ticking = false; cx.notify(); });
    }
    return v_flex().flex_none().gap(10)
      .when(pins.length > 0, (el) => el.child(this.section("pin", "FIJADOS", pins, PIN_ROWS, "")))
      .child(this.section("live", "EN CURSO", list, LIVE_ROWS, "sin actividad"));
  }

  footer() {
    const c = C();
    const open = panelState().open;
    const b = (id, label, act, on) => div().id(id).px(2).cursor_pointer()
      .text_color(on ? c.inv : c.mid).when(on, (el) => el.bg(c.fg))
      .hover((s) => s.text_color(on ? c.inv : c.fg)).on_click(() => { sound("tick"); act(); }).child(label);
    return h_flex().flex_none().gap(8).items_center()
      .child(b("p-files", "[ ARCHIVOS ]", () => togglePanel("files"), open === "files"))
      .child(b("p-changes", "[ CAMBIOS ]", () => togglePanel("changes"), open === "changes"))
      .child(div().flex_1())
      .child(b("fold", "[<]", toggleRail, false).tooltip("Plegar a riel"));
  }

  rail() {
    const c = C();
    const cell = (id, el, tip, act, on = false) => div().id(id).w(40).h(RH).flex().items_center().justify_center().cursor_pointer()
      .when(on, (e) => e.bg(c.fg).text_color(c.inv)).hover((s) => (on ? s : s.text_color(c.fg)))
      .tooltip(tip).on_click(() => { sound("tick"); act(); }).child(el);
    const glyph = (st, on) => {
      if (st === "working") return div().frames(["▖", "▘", "▝", "▗"], 220);
      if (st === "blocked") return div().text_color(on ? c.inv : c.blocked).loop("opacity", { from: 0.15, to: 1, period: 900, easing: "linear" }).child("!");
      if (st === "done") return div().child("✓");
      return div().text_color(on ? c.inv : c.dim).child("·");
    };
    const sep = () => div().text_color(c.dim).child("──");
    const open = panelState().open;
    return v_flex().size_full().items_center().gap(6).py(10).text_color(c.mid)
      .children(spaces().map((s) => cell(`r-${s.id}`, s.name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "··", s.name,
        () => run("space.select", { id: s.id }), s.active)))
      .child(sep())
      .children(agents().map((a) => cell(`ra-${a.address}`, glyph(a.status, a.focused),agentLabel(a), () => run("agent.focus", { terminal: a.address }), a.focused)))
      .child(sep())
      .child(cell("r-files", "[F]", "Archivos", () => togglePanel("files"), open === "files"))
      .child(cell("r-changes", "[C]", "Cambios", () => togglePanel("changes"), open === "changes"))
      .child(div().flex_1())
      .child(cell("r-unfold", "[>]", "Desplegar", toggleRail));
  }

  render(cx) {
    this.track(cx);
    const c = C();
    if (narrow()) return root(div().size_full().border_r(1).border_color(c.line)).child(this.rail());
    return root(v_flex().size_full().p(10).gap(10).border_r(1).border_color(c.line))
      .child(div().flex_none().text_color(c.mid).child("> DIRECTORIO"))
      .child(this.tree())
      .child(this.liveView(cx))
      .child(div().flex_none().text_color(c.dim).whitespace_nowrap().overflow_hidden().child("..$#{}[]<>..%!*'\"..;:..|/..$#{}[]<>..%!*"))
      .child(this.footer())
      .child(this.logView());
  }
}

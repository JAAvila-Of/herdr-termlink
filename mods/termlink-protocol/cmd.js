// Línea de comando, abajo. Escribe lo que están haciendo los agentes: cada vez
// que uno reporta algo nuevo a herdr ("Leyendo src/app.ts", "¿Aplico el
// cambio?"), sale `proyecto · tarea › mensaje` letra a letra y se queda a la
// vista hasta que llega otro; el anterior se borra hacia atrás. Que un agente
// termine o se bloquee se anuncia antes que nada, y al volver a la ventana
// tras un rato, MIENTRAS NO ESTABAS resume qué terminó y quién espera. Sin
// nada que contar, la línea reposa con "> escribe una orden…" y algún fallo de
// señal. Con la ventana oculta, nada corre; en modo calma las líneas salen
// enteras y quietas. Ver chatter.js.
//
// Un clic o su tecla (Ctrl+Shift+Espacio) la abren para escribir: una orden
// (mosaico, escena trabajo…) o a dónde ir; a la derecha sale la mejor opción,
// Tab la completa, ↑↓ cambian de opción, Intro la ejecuta y Esc vuelve a tu
// terminal (la búsqueda está en prompt.js). A la derecha, el recuento de
// agentes, la fecha y la tecla de la ayuda.

import { div } from "gpui-kit";
import { h_flex, InputState, Input } from "gpui-base";
import { keys, run, checking, window as appWindow } from "herdr";
import { agents, focused, reports, demoOn } from "./world.js";
import { C, root, sound, visible, calm, blink, setPromptInput, promptChoices, runPromptChoice } from "./kit.js";
import { keyFor } from "./live.js";
import { agentEntry } from "./dir.js";
import { eventLine, awayLine, reveal, typeDelay, glitch, latestActivity, newActivity, activityLine } from "./chatter.js";

const R = Math.random;
const PLACEHOLDER = "escribe una orden o a dónde ir";
const MAX_QUEUE = 4; // con muchos agentes hablando a la vez, solo lo último

export default class Cmd {
  init(_props, cx) {
    this.today = new Date();
    cx.timer.every(15 * 60000, (cx) => { this.today = new Date(); cx.notify(); });
    this.cur = null;     // línea que se escribe o se lee, o null en reposo
    this.shown = 0;      // letras visibles de cur.text
    this.phase = null;   // "type" | "hold" | "erase"
    this.glitched = null; // placeholder con un fallo de señal, un instante
    this.idle = 0;       // turno de reposo: los fallos de uno anterior se paran
    this.queue = [];     // lo que falta por escribir
    this.prev = null;    // address -> status, para los avisos
    this.seen = null;    // address -> mensaje, para saber qué es nuevo
    this.latest = [];    // lo último de cada agente, del más reciente al más viejo
    this.gen = 0;        // cada interrupción invalida las esperas anteriores
    // Lo que se escribe: siempre dibujado (sin foco, sin ancho) para poder
    // recibir el teclado cuando una tecla o un clic lo piden.
    this.prompting = false;
    this.sel = 0;        // opción elegida con ↑↓
    this.back = null;    // panel al que vuelve el teclado con Esc
    this.input = InputState.new({ value: "" });
    this.input.on("focus", (_e, cx) => {
      if (this.prompting) return;
      this.back = focused()?.pane ?? null;
      this.prompting = true;
      this.sel = 0;
      cx.notify();
    });
    this.input.on("change", (_e, cx) => { this.sel = 0; cx.notify(); });
    this.input.on("submit", (_e, cx) => this.submit(cx));
    this.input.on("blur", (_e, cx) => { if (this.prompting) this.close(cx, false); });
    setPromptInput(this.input);
    if (!checking()) this.wait(cx, 1200, (cx) => this.next(cx));
  }

  /** cx.timer.after que no corre si mientras tanto algo cambió el rumbo. */
  wait(cx, ms, fn) {
    const g = this.gen;
    cx.timer.after(Math.round(ms), (cx) => { if (g === this.gen) fn(cx); });
  }

  /** La línea siguiente. Sin nada en cola, vuelve a lo último que dijo un
   *  agente si no es lo que ya se ve; si no hay nada, reposo. */
  next(cx) {
    if (!visible()) {
      this.cur = null;
      this.queue = [];
      this.wait(cx, 3000, (cx) => this.next(cx));
      return;
    }
    if (!this.queue.length && this.latest.length && this.cur?.address !== this.latest[0].address) {
      this.queue.push(activityLine(this.latest[0]));
    }
    if (!this.queue.length) {
      if (this.cur) {
        this.cur = null;
        this.phase = null;
        cx.notify();
        this.glitches(cx, ++this.idle);
      }
      this.wait(cx, 1000, (cx) => this.next(cx));
      return;
    }
    this.cur = this.queue.shift();
    this.shown = 0;
    this.phase = "type";
    this.type(cx);
  }

  type(cx) {
    const t = this.cur.text;
    if (calm()) {
      this.shown = t.length;
      return this.hold(cx);
    }
    this.shown++;
    cx.notify();
    if (this.shown < t.length) return this.wait(cx, typeDelay(t[this.shown - 1], R), (cx) => this.type(cx));
    this.hold(cx);
  }

  hold(cx) {
    this.phase = "hold";
    cx.notify();
    this.wait(cx, this.cur.hold, (cx) => this.after(cx));
  }

  /** Leída: la de un agente se queda mientras no llegue otra y él siga ahí. */
  after(cx) {
    const l = this.cur;
    if (l?.sticky && !this.queue.length && this.latest.some((a) => a.address === l.address)) {
      return this.wait(cx, 500, (cx) => this.after(cx));
    }
    this.erase(cx);
  }

  /** Borrado hacia atrás, a tirones, antes de la siguiente. */
  erase(cx) {
    this.phase = "erase";
    this.shown = calm() ? 0 : Math.max(0, this.shown - (3 + Math.floor(R() * 5)));
    cx.notify();
    if (this.shown > 0) this.wait(cx, 8 + R() * 10, (cx) => this.erase(cx));
    else this.wait(cx, 120, (cx) => this.next(cx));
  }

  /** En reposo, de vez en cuando un fallo de señal de un instante. */
  glitches(cx, turn) {
    this.wait(cx, 600 + R() * 1800, (cx) => {
      if (this.cur || turn !== this.idle || !visible() || calm()) return;
      this.glitched = glitch(PLACEHOLDER, R);
      cx.notify();
      this.wait(cx, 50 + R() * 90, (cx) => { this.glitched = null; cx.notify(); this.glitches(cx, turn); });
    });
  }

  /** Corta lo que hubiera y pone `lines` en la línea ya; lo que esperaba, detrás. */
  announce(cx, lines) {
    this.gen++;
    this.queue = [...lines, ...this.queue.filter((l) => l.sticky)];
    this.cur = null;
    this.glitched = null;
    this.wait(cx, 60, (cx) => this.next(cx));
  }

  /** Lo que dicen los agentes: lo nuevo entra en la cola, uno por agente. */
  listen() {
    const labels = new Map(agents().map((a) => [a.address, agentEntry(a).text]));
    const list = latestActivity(reports(), (addr) => labels.get(addr) ?? null);
    // Al entrar o salir de la demo cambia todo el mundo: se empieza de cero, sin
    // escribir de golpe lo que dice cada agente del otro.
    if (this.demo !== demoOn()) { this.demo = demoOn(); this.seen = null; }
    const fresh = this.seen ? newActivity(this.seen, list) : [];
    this.seen = new Map(list.map((a) => [a.address, a.msg]));
    this.latest = list;
    if (checking()) return;
    for (const a of fresh) {
      this.queue = this.queue.filter((l) => l.address !== a.address);
      this.queue.push(activityLine(a));
    }
    if (this.queue.length > MAX_QUEUE) this.queue = this.queue.slice(-MAX_QUEUE);
  }

  /** La ventana pierde el foco: se apunta cuándo y cómo estaba cada agente. Lo
   *  recupera: si pasó un rato, MIENTRAS NO ESTABAS (chatter.js:awayLine). */
  away(cx) {
    const active = appWindow()?.active;
    if (active === undefined || active === this.active || checking()) return;
    const was = this.active;
    this.active = active;
    if (was === undefined) return;
    if (!active) {
      this.awayAt = Date.now();
      this.awayBefore = new Map(agents().map((a) => [a.address, a.status]));
      return;
    }
    if (!this.awayAt) return;
    const l = awayLine(this.awayBefore, agents().map((a) => ({ address: a.address, status: a.status, label: agentEntry(a).text })), Date.now() - this.awayAt);
    this.awayAt = null;
    if (l) this.announce(cx, [l]);
  }

  /** Un agente terminó o se bloqueó: corta lo que hubiera y lo anuncia ya. */
  track(cx) {
    const list = agents();
    const prev = this.prev;
    this.prev = new Map(list.map((a) => [a.address, a.status]));
    if (!prev || checking()) return;
    const news = list
      .filter((a) => prev.has(a.address) && prev.get(a.address) !== a.status)
      .map((a) => eventLine(agentEntry(a).text, a.status))
      .filter(Boolean);
    if (!news.length) return;
    this.announce(cx, news);
  }

  /** Opciones para lo escrito y la elegida. */
  choices() {
    const list = promptChoices(this.input.value());
    return { list, pick: list[Math.min(this.sel, list.length - 1)] ?? null };
  }

  /** Intro: ejecuta la opción elegida; si espera algo detrás, la completa. */
  submit(cx) {
    const { pick } = this.choices();
    if (!pick) return;
    if (!pick.run) return this.complete(cx, pick);
    sound("key");
    this.close(cx, !pick.run.go);
    runPromptChoice(pick.run);
  }

  complete(cx, pick) {
    if (!pick) return;
    this.input.set_value(pick.complete);
    this.sel = 0;
    cx.notify();
  }

  /** Cierra la línea; con `back`, el teclado vuelve al panel de antes. */
  close(cx, back) {
    this.prompting = false;
    this.input.set_value("");
    this.input.blur();
    if (back && this.back) run("pane.focus", { pane: this.back });
    cx.notify();
  }

  keyDown(e, cx) {
    if (!this.prompting) return;
    const { list, pick } = this.choices();
    const k = e.keystroke;
    if (k === "escape") this.close(cx, true);
    else if (k === "tab") this.complete(cx, pick);
    else if (k === "up" || k === "down") {
      this.sel = Math.max(0, Math.min(list.length - 1, Math.min(this.sel, list.length - 1) + (k === "up" ? -1 : 1)));
      cx.notify();
    }
  }

  /** La línea mientras se escribe: lo escrito y, a la derecha, la opción elegida. */
  renderPrompt(c) {
    const { list, pick } = this.choices();
    const i = list.indexOf(pick);
    const hint = !this.input.value().trim() ? "una orden (mosaico, atender, escena…) o a dónde ir"
      : !pick ? "nada coincide"
      : `${pick.text} · ${pick.hint}${list.length > 1 ? ` (${i + 1}/${list.length})` : ""}`;
    return root(h_flex().id("cmd").size_full().px(14).gap(10).items_center().bg(c.faint).border_t(1).border_color(c.fg))
      .on_key_down((e, cx) => this.keyDown(e, cx))
      .child(div().flex_none().child(">"))
      .child(Input.new(this.input).flex_1().min_w(120).h(26).bg(c.faint).text_color(c.fg))
      .child(div().flex_shrink(1).min_w(0).truncate().text_color(pick ? c.fg : c.dim).child(hint))
      .child(div().flex_none().text_color(c.dim).child("Tab completa · ↑↓ · Intro · Esc"));
  }

  render(cx) {
    if (this.prompting) return this.renderPrompt(C());
    this.track(cx);
    this.listen();
    this.away(cx);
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
    const helpKey = checking() ? null : keyFor(keys(), "termlink-protocol.ayuda");

    const l = this.cur;
    const busy = l && this.phase !== "hold"; // escribiendo o borrando
    const toneName = l ? l.tone : "mid";
    const tone = { fg: c.fg, mid: c.mid, dim: c.dim, blocked: c.blocked }[toneName] ?? c.mid;
    const shown = !l ? this.glitched ?? PLACEHOLDER
      : this.phase === "type" ? reveal(l.text, this.shown, l.trail ?? 1, R)
      : l.text.slice(0, this.shown);
    let text = div().flex_shrink(1).min_w(0).truncate().text_color(tone).child(shown);
    // Los avisos de bloqueo parpadean; lo que dice un agente bloqueado, no (se queda a la vista).
    if (toneName === "blocked" && this.phase === "hold" && !l.sticky) text = blink(text, 0.35);
    // Con algo en marcha, el cursor va fijo; leyendo o en reposo, parpadea.
    let cursor = div().flex_none().w(10).h(18).bg(c.fg);
    if (!busy) cursor = blink(cursor, 0, 1060);

    return root(h_flex().id("cmd").size_full().px(14).gap(10).items_center().bg(c.faint).border_t(1).border_color(c.fg).cursor_pointer())
      .on_click(() => { sound("key"); this.input.focus(); })
      .child(div().flex_none().child(">"))
      .child(div().w(0).h(0).overflow_hidden().child(Input.new(this.input)))
      .child(text)
      .child(cursor)
      .child(div().flex_1())
      .children(parts.map(([n, w, col], i) => div().flex_none().text_color(col).child(`${i ? "· " : ""}${n} ${w}`)))
      .child(div().flex_none().text_color(c.dim).child(`${date}${helpKey ? ` · ${helpKey} ayuda` : ""}`));
  }
}

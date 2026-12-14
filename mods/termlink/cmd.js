// Línea de comando: "> escribe un comando…" con cursor parpadeante. Un clic
// abre la paleta de Herdr. A la derecha, el recuento de agentes y la fecha.
// Entre tanto, tráfico: ráfagas de mensajes que se escriben letra a letra
// (buscar canales, paquetes, sondeos a terminales reales), barras y barridos
// que siguen moviéndose, cada línea borrada hacia atrás antes de la siguiente,
// y silencios cortos en los que la línea en reposo sufre fallos de señal. De
// vez en cuando (más de madrugada), un mensaje misterioso que tiembla al leerlo. Que un agente termine o se bloquee corta el ruido y
// se anuncia al momento. Con la ventana oculta, nada corre. En modo calma no
// hay tráfico: solo esos avisos, enteros y quietos. Al volver a la ventana tras
// un rato, MIENTRAS NO ESTABAS resume qué terminó y quién espera. Ver chatter.js.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { keys, run, checking, window as appWindow } from "herdr";
import { agents, spaces } from "./world.js";
import { C, root, sound, visible, calm, blink } from "./kit.js";
import { keyFor } from "./live.js";
import { agentEntry } from "./dir.js";
import { burst, eventLine, awayLine, reveal, typeDelay, pauseAfter, glitch } from "./chatter.js";

const R = Math.random;
const PLACEHOLDER = "escribe un comando (ir a, nueva terminal, dividir…)";

export default class Cmd {
  init(_props, cx) {
    this.today = new Date();
    cx.timer.every(15 * 60000, (cx) => { this.today = new Date(); cx.notify(); });
    this.cur = null;     // línea que se escribe o se lee, o null en reposo
    this.txt = "";       // lo que enseña: el texto de cur o su fotograma actual
    this.shown = 0;      // letras visibles de txt
    this.phase = null;   // "type" | "frames" | "hold" | "erase"
    this.glitched = null; // placeholder con un fallo de señal, un instante
    this.idle = 0;       // turno de reposo: los fallos de uno anterior se paran
    this.line = 0;       // turno de línea: el temblor de una anterior se para
    this.haunted = null; // texto de un mensaje misterioso con un temblor, un instante
    this.queue = [];     // lo que queda de la ráfaga
    this.st = { seq: Math.floor(R() * 4000) }; // número de paquete, solo sube
    this.prev = null;    // address -> status, para los avisos
    this.gen = 0;        // cada interrupción invalida las esperas anteriores
    if (!checking()) this.wait(cx, 2500 + R() * 3000, (cx) => this.next(cx));
  }

  /** cx.timer.after que no corre si mientras tanto algo cambió el rumbo. */
  wait(cx, ms, fn) {
    const g = this.gen;
    cx.timer.after(Math.round(ms), (cx) => { if (g === this.gen) fn(cx); });
  }

  snapshot() {
    const now = Date.now();
    const d = new Date(now);
    return {
      hour: d.getHours(),
      minute: d.getMinutes(),
      spaces: spaces().map((s) => s.name),
      agents: agents().map((a) => ({
        address: a.address, label: agentEntry(a).text, status: a.status,
        mins: a.since ? Math.max(0, Math.round((now - a.since) / 60000)) : null,
      })),
    };
  }

  /** La línea siguiente de la ráfaga; acabada, reposo y luego otra ráfaga. */
  next(cx) {
    if (!visible()) {
      this.cur = null;
      this.queue = [];
      this.wait(cx, 3000, (cx) => this.next(cx));
      return;
    }
    // Modo calma: nada de ráfagas; solo salen los avisos que pone track().
    if (calm() && !this.queue.length) {
      if (this.cur) { this.cur = null; this.phase = null; cx.notify(); }
      this.wait(cx, 3000, (cx) => this.next(cx));
      return;
    }
    if (!this.queue.length && this.cur) {
      this.cur = null;
      this.phase = null;
      cx.notify();
      const pause = pauseAfter(R);
      if (pause) this.glitches(cx, ++this.idle);
      this.wait(cx, pause, (cx) => this.next(cx));
      return;
    }
    if (!this.queue.length) this.queue = burst(this.snapshot(), R, this.st);
    this.cur = this.queue.shift();
    this.line++;
    this.haunted = null;
    this.txt = this.cur.text;
    this.shown = 0;
    this.phase = "type";
    this.type(cx);
  }

  type(cx) {
    const l = this.cur;
    if (calm()) {
      // Entera de una vez, y si es animada, en su último fotograma.
      if (l.frames) this.txt = l.frames[l.frames.length - 1];
      this.shown = this.txt.length;
      return this.hold(cx);
    }
    this.shown++;
    cx.notify();
    if (this.shown < this.txt.length) return this.wait(cx, typeDelay(this.txt[this.shown - 1], R), (cx) => this.type(cx));
    if (l.haunt) this.haunt(cx, this.line);
    if (l.frames) return this.wait(cx, 250, (cx) => this.frame(cx, 0));
    this.hold(cx);
  }

  /** Mensaje misterioso: mientras se lee, la señal se descompone a ratos. */
  haunt(cx, turn) {
    this.wait(cx, 250 + R() * 650, (cx) => {
      if (turn !== this.line || this.phase === "erase" || calm()) return;
      this.haunted = glitch(this.txt, R);
      cx.notify();
      this.wait(cx, 60 + R() * 110, (cx) => {
        if (turn !== this.line) return;
        this.haunted = null;
        cx.notify();
        this.haunt(cx, turn);
      });
    });
  }

  /** Barras, barridos y volcados: cada fotograma sustituye la línea. */
  frame(cx, i) {
    const l = this.cur;
    this.phase = "frames";
    this.txt = l.frames[i];
    this.shown = this.txt.length;
    cx.notify();
    if (i + 1 < l.frames.length) this.wait(cx, l.every * (0.7 + R() * 0.6), (cx) => this.frame(cx, i + 1));
    else this.hold(cx);
  }

  hold(cx) {
    this.phase = "hold";
    cx.notify();
    this.wait(cx, this.cur.hold, (cx) => this.erase(cx));
  }

  /** Borrado hacia atrás, a tirones, antes de la siguiente. */
  erase(cx) {
    this.phase = "erase";
    this.shown = calm() ? 0 : Math.max(0, this.shown - (2 + Math.floor(R() * 4)));
    cx.notify();
    if (this.shown > 0) this.wait(cx, 8 + R() * 10, (cx) => this.erase(cx));
    else this.wait(cx, 90 + R() * 160, (cx) => this.next(cx));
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

  /** Corta lo que hubiera y pone `lines` en la línea ya. */
  announce(cx, lines) {
    this.gen++;
    this.queue = lines;
    this.cur = null;
    this.glitched = null;
    this.wait(cx, 60, (cx) => this.next(cx));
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

  render(cx) {
    this.track(cx);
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
    const key = checking() ? null : keyFor(keys(), "app.palette");
    const layoutKey = checking() ? null : keyFor(keys(), "layout.switch");

    const l = this.cur;
    const busy = l && this.phase !== "hold"; // escribiendo, animando o borrando
    const atEnd = l?.frames && this.txt === l.frames[l.frames.length - 1];
    const toneName = l ? (atEnd && l.endTone) || l.tone : "mid";
    const tone = { fg: c.fg, mid: c.mid, dim: c.dim, blocked: c.blocked }[toneName] ?? c.mid;
    const shown = !l ? this.glitched ?? PLACEHOLDER
      : this.phase === "type" ? reveal(this.txt, this.shown, l.trail ?? 1, R)
      : this.haunted && this.phase !== "erase" ? this.haunted
      : this.txt.slice(0, this.shown);
    let text = div().flex_shrink(1).min_w(0).truncate().text_color(tone).child(shown);
    if (toneName === "blocked" && this.phase === "hold") text = blink(text, 0.35);
    // Con algo en marcha, el cursor va fijo; leyendo o en reposo, parpadea.
    let cursor = div().flex_none().w(10).h(18).bg(c.fg);
    if (!busy) cursor = blink(cursor, 0, 1060);

    return root(h_flex().id("cmd").size_full().px(14).gap(10).items_center().bg(c.faint).border_t(1).border_color(c.fg).cursor_pointer())
      .on_click(() => { sound("key"); run("app.palette"); })
      .child(div().flex_none().child(">"))
      .child(text)
      .child(cursor)
      .child(div().flex_1())
      .children(parts.map(([n, w, col], i) => div().flex_none().text_color(col).child(`${i ? "· " : ""}${n} ${w}`)))
      .child(div().flex_none().text_color(c.dim).child(`${date}${key ? ` · ${key} paleta` : ""}${layoutKey ? ` · ${layoutKey} layout` : ""}`));
  }
}

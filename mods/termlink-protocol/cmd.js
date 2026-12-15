// Línea de comando: "> escribe una orden…" con cursor parpadeante. Un clic o
// su tecla (Ctrl+Shift+Espacio) la abren para escribir: una orden (mosaico,
// escena trabajo…) o a dónde ir; a la derecha sale la mejor opción, Tab la
// completa, ↑↓ cambian de opción, Intro la ejecuta y Esc vuelve a tu terminal
// (la búsqueda está en prompt.js). A la derecha, el recuento de agentes, la
// fecha y la tecla de la ayuda.
// Lo que dicen los agentes va primero: cada vez que uno reporta algo nuevo a
// herdr ("Leyendo src/app.ts"), corta el ruido y sale `proyecto · tarea ›
// mensaje`. Entre tanto, tráfico: ráfagas de mensajes que se escriben letra a letra
// (buscar canales, paquetes, sondeos a terminales reales), barras y barridos
// que siguen moviéndose, cada línea borrada hacia atrás antes de la siguiente,
// y silencios cortos en los que la línea en reposo sufre fallos de señal. De
// vez en cuando (más de madrugada), un mensaje misterioso que tiembla al leerlo. Que un agente termine o se bloquee corta el ruido y
// se anuncia al momento. Con la ventana oculta, nada corre. En modo calma no
// hay tráfico: solo lo que dicen los agentes (lo último se queda a la vista)
// y los avisos, enteros y quietos. Al volver a la ventana tras
// un rato, MIENTRAS NO ESTABAS resume qué terminó y quién espera. Ver chatter.js.

import { div } from "gpui-kit";
import { h_flex, InputState, Input } from "gpui-base";
import { keys, run, checking, window as appWindow } from "herdr";
import { agents, spaces, panes, focused, reports, terminalsInfo, demoOn } from "./world.js";
import { C, root, sound, visible, calm, blink, setPromptInput, promptChoices, runPromptChoice, goToAgent } from "./kit.js";
import { keyFor } from "./live.js";
import { agentEntry } from "./dir.js";
import { burst, eventLine, awayLine, reveal, typeDelay, pauseAfter, glitch, latestActivity, dueActivity, activityLine, nodeLines, historyText } from "./chatter.js";

const R = Math.random;
const PLACEHOLDER = "escribe una orden o a dónde ir";
const MAX_REAL = 4; // con muchos agentes hablando a la vez, solo lo último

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
    this.said = null;    // address -> { msg, at }: lo último que se enseñó de cada agente
    this.lastAt = 0;     // cuándo salió el último mensaje de un agente
    this.latest = [];    // lo último de cada agente, primero quien trabaja o espera
    this.nodes = null;   // terminal -> proyecto, para NUEVO NODO / DESCONECTADO
    this.history = [];   // lo real que pasó por la línea, lo último primero (hover)
    this.hovered = false; // con el ratón encima, la línea no pasa a la siguiente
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
    const info = new Map(terminalsInfo().map((t) => [t.address, t]));
    const list = agents().map((a) => {
      const t = info.get(a.address);
      return {
        address: a.address, label: agentEntry(a).text, status: a.status,
        mins: a.since ? Math.max(0, Math.round((now - a.since) / 60000)) : null,
        up: t?.created ? Math.max(0, Math.round((now - t.created) / 60000)) : null,
        subtasks: t?.subtasks ?? [],
      };
    });
    return {
      hour: d.getHours(),
      minute: d.getMinutes(),
      spaces: spaces().map((s) => s.name),
      agents: list,
      subtasks: list.flatMap((a) => a.subtasks.map((s) => ({ ...s, address: a.address, label: a.label }))),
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
    // Modo calma: nada de ráfagas; lo último que dijo un agente se queda a la
    // vista, y si no hay, reposo. Los avisos de track() pasan por delante.
    if (calm() && !this.queue.length) {
      const last = this.latest[0];
      if (last && this.cur?.address === last.address && this.cur.text === activityLine(last).text) {
        this.wait(cx, 1000, (cx) => this.next(cx));
        return;
      }
      if (last) this.queue.push(activityLine(last));
      else {
        if (this.cur) { this.cur = null; this.phase = null; cx.notify(); }
        this.wait(cx, 1000, (cx) => this.next(cx));
        return;
      }
    }
    if (!this.queue.length && this.cur) {
      this.cur = null;
      this.phase = null;
      cx.notify();
      const pause = pauseAfter(R, agents().filter((a) => a.status === "working").length);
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
    this.wait(cx, this.cur.hold, (cx) => this.release(cx));
  }

  /** Leída: se borra para dar paso a la siguiente, salvo con el ratón encima, que
   *  la deja a la vista (lo que llegue espera; la animación ya terminó). */
  release(cx) {
    if (this.hovered) return this.wait(cx, 250, (cx) => this.release(cx));
    this.erase(cx);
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

  /** Corta lo que hubiera y pone `lines` en la línea ya; lo real que
   *  esperaba va detrás, y lo que quedaba de la ráfaga se pierde. */
  announce(cx, lines) {
    this.remember(lines);
    this.queue = [...lines.map((l) => ({ ...l, real: true })), ...this.queue.filter((l) => l.real)];
    this.cut(cx);
  }

  /** Lo real entra en la cola, uno por agente; lo que quedaba de la ráfaga se pierde. */
  push(cx, lines) {
    this.remember(lines);
    const real = this.queue.filter((l) => l.real && !lines.some((n) => n.address && n.address === l.address));
    this.queue = [...real, ...lines].slice(-MAX_REAL);
    if (!this.cur?.real) this.cut(cx); // lo real que se está escribiendo acaba antes
  }

  /** Corta lo que se ve para que salga ya la cola; con el ratón encima, no: lo
   *  que se está leyendo se queda, y la cola sale al apartarlo. */
  cut(cx) {
    if (this.hovered && this.cur) return;
    this.gen++;
    this.cur = null;
    this.glitched = null;
    this.wait(cx, 60, (cx) => this.next(cx));
  }

  /** Para el historial del hover: lo real, lo último primero, 6 como mucho. */
  remember(lines) {
    const at = Date.now();
    for (const l of lines) if (this.history[0]?.text !== l.text) this.history = [{ at, text: l.text }, ...this.history].slice(0, 6);
  }

  /** Terminales que se abren o se cierran: NUEVO NODO / NODO DESCONECTADO. */
  watchNodes(cx) {
    const names = new Map();
    for (const s of spaces()) for (const t of s.tabs) names.set(t.id, s.name);
    const now = new Map(panes().filter((p) => p.terminal && names.has(p.tab)).map((p) => [p.terminal, names.get(p.tab)]));
    const prev = this.nodes;
    this.nodes = now;
    if (!prev || checking()) return;
    const lines = nodeLines(prev, now);
    if (lines.length) this.push(cx, lines);
  }

  /** Lo que dicen los agentes, con medida (chatter.js:dueActivity): cuando toca,
   *  lo último del más relevante entra en la cola de lo real y corta el ruido. */
  listen(cx) {
    // Al entrar o salir de la demo cambia todo el mundo: se empieza de cero.
    // Lo del otro mundo (agentes, historial, avisos) no puede quedarse: en la demo
    // saldría lo de verdad, y la demo es para enseñar sin datos reales.
    if (this.demo !== demoOn()) {
      const first = this.demo === undefined;
      this.demo = demoOn();
      this.said = null;
      this.nodes = null;
      this.history = [];
      this.queue = this.queue.filter((l) => !l.real);
      if (!first && this.cur?.real) { this.gen++; this.cur = null; this.wait(cx, 60, (cx) => this.next(cx)); }
    }
    const labels = new Map(agents().map((a) => [a.address, agentEntry(a).text]));
    const list = latestActivity(reports(), (addr) => labels.get(addr) ?? null);
    this.latest = list;
    const now = Date.now();
    // La primera vez, solo lo último del más relevante: lo de los demás ya estaba.
    if (!this.said) { this.said = new Map(list.slice(1).map((a) => [a.address, { msg: a.msg, at: now }])); this.lastAt = 0; }
    const a = dueActivity(list, this.said, now, this.lastAt);
    if (!a || checking()) return;
    this.said.set(a.address, { msg: a.msg, at: now });
    this.lastAt = now;
    this.push(cx, [activityLine(a)]);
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
      .map((a) => { const l = eventLine(agentEntry(a).text, a.status); return l && { ...l, address: a.address }; })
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
    this.listen(cx);
    this.watchNodes(cx);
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
    const hist = historyText(this.history);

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
    // Los avisos de bloqueo parpadean; lo que dice un agente bloqueado, no.
    if (toneName === "blocked" && this.phase === "hold" && !l.steady) text = blink(text, 0.35);
    // Con algo en marcha, el cursor va fijo; leyendo o en reposo, parpadea.
    let cursor = div().flex_none().w(10).h(18).bg(c.fg);
    if (!busy) cursor = blink(cursor, 0, 1060);

    return root(h_flex().id("cmd").size_full().px(14).gap(10).items_center().bg(c.faint).border_t(1).border_color(c.fg).cursor_pointer())
      .on_hover((h, cx) => { this.hovered = h; cx.notify(); })
      // Un clic en lo que dice o le pasa a un agente lleva a su panel; en lo demás, a escribir.
      .on_click(() => {
        sound("key");
        const a = this.cur?.address;
        if (a && this.phase !== "erase") return goToAgent(a);
        this.input.focus();
      })
      .when(Boolean(hist), (el) => el.tooltip(hist))
      .child(div().flex_none().child(">"))
      .child(div().w(0).h(0).overflow_hidden().child(Input.new(this.input)))
      .child(text)
      .child(cursor)
      .child(div().flex_1())
      .children(parts.map(([n, w, col], i) => div().flex_none().text_color(col).child(`${i ? "· " : ""}${n} ${w}`)))
      .child(div().flex_none().text_color(c.dim).child(`${date}${helpKey ? ` · ${helpKey} ayuda` : ""}`));
  }
}

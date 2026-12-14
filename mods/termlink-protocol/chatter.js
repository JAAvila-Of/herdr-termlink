// Lo que escribe la línea de comando: lo último que dice cada agente (el
// mensaje que reporta a herdr: "Leyendo src/app.ts", "¿Aplico el cambio?"),
// los avisos de que alguien terminó o se bloqueó y el resumen al volver.
// Lógica pura, sin imports, para probarla con node --test
// (mods/termlink-protocol/test/chatter.test.mjs). cmd.js la escribe letra a letra.
//
// Una línea: { text, tone: "fg" | "mid" | "dim" | "blocked", hold (ms a la
// vista tras escribirse como mínimo), trail? (caracteres basura tras el
// cursor), address? + sticky? (la de un agente: se queda hasta que llega otra) }.

/** Aleatorio con semilla (mulberry32), para tests; en vivo vale Math.random. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

const line = (text, tone, hold, trail) => ({ text, tone, hold, ...(trail ? { trail } : {}) });

/** Una sola línea: sin saltos ni espacios de más, y 160 caracteres como mucho. */
function oneLine(s) {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > 160 ? t.slice(0, 159) + "…" : t;
}

const BUSY = (a) => (a.state === "working" || a.state === "blocked" ? 1 : 0);

/** Lo último que dijo cada agente: primero los que trabajan o esperan, y en cada
 *  grupo del más reciente al más viejo. `reports`:
 *  [{ address, msg, state, at }] (report.msg y status_ms de herdr);
 *  `labelOf(address)`: "proyecto · tarea", o null si no es un agente. */
export function latestActivity(reports, labelOf) {
  return reports
    .map((r) => ({ address: r.address, msg: oneLine(r.msg), state: r.state ?? null, at: r.at ?? 0, label: labelOf(r.address) }))
    .filter((a) => a.msg && a.label)
    .sort((a, b) => BUSY(b) - BUSY(a) || b.at - a.at);
}

/** Los que dicen algo distinto de lo que tenía `seen` (dirección → mensaje),
 *  del más viejo al más nuevo, para escribirlos en ese orden. */
export function newActivity(seen, list) {
  return list.filter((a) => seen.get(a.address) !== a.msg).reverse();
}

/** La línea de lo que dice un agente: `proyecto · tarea › mensaje`, en rojo si
 *  está bloqueado, apagada si ya no trabaja. Se queda a la vista hasta que
 *  llega otra (sticky). */
export function activityLine(a) {
  const tone = a.state === "blocked" ? "blocked" : a.state === "working" ? "fg" : "mid";
  return { ...line(`${a.label} › ${a.msg}`, tone, 2500), address: a.address, sticky: true };
}

/** Al volver a la ventana tras `awayMs` (2 min o más): lo que terminó desde
 *  que te fuiste (`before`: dirección → estado) y quién te espera ahora.
 *  `agents`: [{ address, status, label }]. Nada que contar, null. */
export function awayLine(before, agents, awayMs) {
  if (awayMs < 2 * 60e3) return null;
  const done = agents.filter((a) => a.status === "done" && before.get(a.address) !== "done");
  const waiting = agents.filter((a) => a.status === "blocked");
  if (!done.length && !waiting.length) return null;
  const parts = [`MIENTRAS NO ESTABAS (${Math.round(awayMs / 60e3)} MIN)`];
  if (done.length) parts.push(done.length === 1 ? `${done[0].label} TERMINÓ` : `${done.length} TERMINARON`);
  if (waiting.length) parts.push(waiting.length === 1 ? `${waiting[0].label} TE ESPERA` : `${waiting.length} TE ESPERAN`);
  return line(parts.join(" · "), waiting.length ? "blocked" : "fg", 9000);
}

/** Terminar y bloquearse se anuncian en cuanto pasan, antes que lo que digan los
 *  agentes. Empezar a trabajar no, que pasa a cada rato. null si no merece aviso. */
export function eventLine(label, status) {
  if (status === "done") return line(`ENTRANTE ▸ ${label} · HECHO.`, "fg", 4000);
  if (status === "blocked") return line(`ALERTA ▸ ${label} · ESPERA RESPUESTA`, "blocked", 5000);
  return null;
}

const GLYPHS = "#$%&*+=?/\\<>@!░▒▓";

/** Las `shown` primeras letras; las `trail` últimas aún como basura (sin tocar
 *  los espacios). Escrita del todo, el texto tal cual. */
export function reveal(text, shown, trail, r) {
  if (shown >= text.length) return text;
  const cut = Math.max(0, shown - trail);
  let out = text.slice(0, cut);
  for (let i = cut; i < shown; i++) out += text[i] === " " ? " " : GLYPHS[Math.floor(r() * GLYPHS.length)];
  return out;
}

/** Espera antes de la letra siguiente: teletipo rápido e irregular, más tras la puntuación. */
export function typeDelay(ch, r) {
  return ".,:·…»".includes(ch) ? 60 + Math.floor(r() * 90) : 6 + Math.floor(r() * 35);
}

/** Un fallo de señal: de 1 a 3 letras (no espacios) cambiadas por basura. */
export function glitch(text, r) {
  const spots = [...text].map((ch, i) => (ch === " " ? -1 : i)).filter((i) => i >= 0);
  if (!spots.length) return text;
  const out = [...text];
  for (let k = int(r, 1, Math.min(3, spots.length)); k > 0; k--) {
    const i = spots.splice(Math.floor(r() * spots.length), 1)[0];
    out[i] = GLYPHS[Math.floor(r() * GLYPHS.length)];
  }
  return out.join("");
}

const STREAM = "....$#{}[]<>%!*'\";:|/";

/** Fotogramas del flujo de la barra lateral: cada uno, el anterior corrido un
 *  paso a la izquierda con hasta 2 caracteres mutados. Con la misma semilla
 *  salen iguales, para que redibujar no reinicie la animación. */
export function noiseFrames(len, r) {
  let cur = Array.from({ length: len }, () => STREAM[Math.floor(r() * STREAM.length)]);
  const out = [cur.join("")];
  for (let i = 1; i < len; i++) {
    cur = [...cur.slice(1), cur[0]];
    for (let k = int(r, 0, 2); k > 0; k--) cur[Math.floor(r() * len)] = STREAM[Math.floor(r() * STREAM.length)];
    out.push(cur.join(""));
  }
  return out;
}

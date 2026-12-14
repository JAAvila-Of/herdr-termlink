// Tráfico de la línea de comando: lo que dice de verdad cada agente (el mensaje
// que reporta a herdr), y entre medias ráfagas de mensajes como si el sistema
// buscara canales y recibiera paquetes, mezcladas con datos reales (proyectos,
// terminales, agentes). Lógica pura, sin imports, para probarla con node --test
// (mods/termlink-protocol/test/chatter.test.mjs). cmd.js la escribe letra a letra.
//
// Una línea: { text, tone: "fg" | "mid" | "dim" | "blocked", hold (ms a la
// vista tras escribirse), trail? (caracteres basura tras el cursor),
// frames? + every? (escrita, la línea se sustituye por cada fotograma cada
// `every` ms: barras de progreso, barridos, volcados; el último se queda),
// endTone? (tono del último fotograma, para que un fallo no se vea venir),
// haunt? (mientras se lee, el texto tiembla: solo los mensajes misteriosos),
// address? + real? (lo que dice un agente o un aviso: va antes que el ruido) }.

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
const pick = (r, list) => list[Math.floor(r() * list.length)];
const two = (n) => String(n).padStart(2, "0");
const hex4 = (r) => int(r, 0, 0xffff).toString(16).toUpperCase().padStart(4, "0");
const mhz = (r) => (int(r, 1000, 1599) / 10).toFixed(1);
const short = (s, n = 34) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

const STATE = { working: "TRABAJANDO", blocked: "BLOQUEADO", done: "HECHO", idle: "EN REPOSO" };

const line = (text, tone, hold, trail) => ({ text, tone, hold, ...(trail ? { trail } : {}) });
// Paso intermedio de una secuencia (se lee y sigue) y su final (se queda más).
const step = (r, text, tone = "dim") => line(text, tone, int(r, 400, 900));
const last = (r, text, tone = "mid", trail) => line(text, tone, int(r, 1200, 2200), trail);

// ---- secuencias: cada una cuenta algo con principio y final

function scan(r) {
  const out = [step(r, "BUSCANDO CANALES…")];
  const tried = new Set();
  for (let i = int(r, 0, 2); i > 0; i--) {
    const ch = int(r, 1, 16);
    tried.add(ch);
    out.push(step(r, `CH ${two(ch)} · SIN PORTADORA`));
  }
  let ch = int(r, 1, 16);
  while (tried.has(ch)) ch = (ch % 16) + 1;
  const f = mhz(r);
  if (r() < 0.2) {
    out.push(step(r, `CH ${two(ch)} · PORTADORA DÉBIL · ${f} MHz`, "mid"));
    out.push(last(r, `CH ${two(ch)} · SEÑAL PERDIDA`, "dim"));
    return out;
  }
  out.push(step(r, `CH ${two(ch)} · PORTADORA DETECTADA · ${f} MHz`, "mid"));
  out.push(last(r, `CANAL ${two(ch)} ABIERTO · ${pick(r, [1200, 2400, 4800, 9600])} BAUDIOS`, "fg"));
  return out;
}

function packet(r, _snap, st) {
  st.seq = (st.seq ?? 0) + int(r, 1, 7);
  const n = String(st.seq % 10000).padStart(4, "0");
  const ok = last(r, `RX PAQUETE #${n} · ${pick(r, [64, 128, 256, 512, 1024])} B · CRC 0x${hex4(r)} OK`);
  if (r() < 0.25) return [step(r, "CRC ERRÓNEO EN PAQUETE ENTRANTE", "mid"), step(r, "REENVÍO SOLICITADO…"), ok];
  return [ok];
}

function ping(r, snap) {
  const a = pick(r, snap.agents);
  const tail = a.mins != null && a.status !== "idle" ? ` ${a.mins} MIN` : "";
  return [
    step(r, `SONDEO ${a.address} · ${short(a.label)}…`),
    last(r, `ACK ${a.address} · ${int(r, 8, 140)} ms · ${STATE[a.status] ?? "SIN ESTADO"}${tail}`),
  ];
}

function census(r, snap) {
  const busy = snap.agents.filter((a) => a.status === "working").length;
  return [last(r, `INVENTARIO · ${snap.spaces.length} PROYECTOS · ${snap.agents.length} AGENTES · ${busy} TRABAJANDO`)];
}

function weak(r) {
  return [
    step(r, `SEÑAL DÉBIL ${meter(int(r, 0, 1))} · REINTENTANDO…`),
    last(r, `SEÑAL ${meter(int(r, 3, 4))} · ENLACE RECUPERADO`),
  ];
}

const NOISE = ["SIN NOVEDAD EN EL SECTOR", "RELOJ SINCRONIZADO", "COLA DE SALIDA VACÍA", "REPETIDOR 4 EN LÍNEA", "MANTENIMIENTO A LAS 03:00"];

function cipher(r, snap) {
  const busy = snap.agents.filter((a) => a.status !== "idle");
  const a = busy.length && r() < 0.6 ? pick(r, busy) : null;
  const body = a ? `«${short(a.label)}» ${STATE[a.status]}` : `«${pick(r, NOISE)}»`;
  return [step(r, `MENSAJE ENTRANTE · CIFRADO · CLAVE 0x${hex4(r)}`, "mid"), last(r, `DESCIFRADO: ${body}`, "fg", 8)];
}

// ---- secuencias animadas: la línea sigue viva después de escribirse

/** Medidor de señal de 0 a 4 rayas. ▁▂▃ salen con huecos en la letra del layout. */
const meter = (n) => "▰".repeat(n) + "▱".repeat(4 - n);

const BAR = 10;
const bar = (pct) => "▰".repeat(Math.round((pct / 100) * BAR)) + "▱".repeat(BAR - Math.round((pct / 100) * BAR));

/** Barra que avanza a trompicones (tirones, atascos) y acaba bien o falla. */
function progress(r, snap) {
  const what = pick(r, [
    `SINCRONIZANDO BANCO ${int(r, 1, 9)}`,
    "DESCARGANDO TABLA DE RUTAS",
    "COMPILANDO ÍNDICE",
    snap.spaces.length ? `REPLICANDO ${pick(r, snap.spaces).toUpperCase()}` : "REPLICANDO ARCHIVO",
    "VERIFICANDO SUMAS",
  ]);
  const fail = r() < 0.12;
  const stop = fail ? int(r, 30, 85) : 100;
  const frames = [];
  for (let pct = 0; pct < stop;) {
    frames.push(`${what} ${bar(pct)} ${pct}%`);
    if (r() < 0.15) frames.push(`${what} ${bar(pct)} ${pct}%`); // atasco
    pct = Math.min(stop, pct + int(r, 2, 17));
  }
  frames.push(fail ? `${what} ${bar(stop)} ${stop}% · FALLO` : `${what} ${bar(100)} 100% OK`);
  return [{ ...line(what, "mid", int(r, 1800, 3000)), frames, every: int(r, 70, 200), ...(fail ? { endTone: "blocked" } : {}) }];
}

/** Barrido de frecuencias: los MHz corren con el medidor bailando hasta engancharse. */
function sweep(r) {
  const target = int(r, 1000, 1599) / 10;
  let f = int(r, 880, 1000) / 10;
  const frames = [];
  while (f < target) {
    frames.push(`BARRIDO · ${f.toFixed(1)} MHz ${meter(int(r, 0, 2))}`);
    f = Math.min(target, f + int(r, 8, 45) / 10);
  }
  while (frames.length < 8) frames.unshift(frames[0] ?? `BARRIDO · ${target.toFixed(1)} MHz ${meter(0)}`);
  frames.push(`BARRIDO · ${target.toFixed(1)} MHz ${meter(int(r, 3, 4))} · ENGANCHADO`);
  return [{ ...line("BARRIDO DE FRECUENCIAS", "mid", int(r, 1800, 3000)), frames, every: int(r, 40, 80) }];
}

/** Volcado hexadecimal: direcciones y bytes que pasan a toda velocidad. */
function dump(r) {
  let addr = int(r, 0, 0xfff) * 16;
  const frames = [];
  const n = int(r, 10, 22);
  for (let i = 0; i < n; i++, addr += 16) {
    const bytes = Array.from({ length: 8 }, () => int(r, 0, 255).toString(16).toUpperCase().padStart(2, "0")).join(" ");
    frames.push(`0x${addr.toString(16).toUpperCase().padStart(4, "0")}  ${bytes}`);
  }
  frames.push(`VOLCADO COMPLETO · ${n * 16} B · SIN ERRORES`);
  return [{ ...line("VOLCANDO MEMORIA…", "dim", int(r, 1600, 2600)), frames, every: int(r, 35, 70) }];
}

function diag(r) {
  return [last(r, `AUTODIAGNÓSTICO · MEMORIA ${pick(r, [32, 64, 128])}K OK · BÚFER ${int(r, 1, 15)}/16`, "dim")];
}

function relay(r, snap) {
  const s = pick(r, snap.spaces);
  return [step(r, `RETRANSMITIENDO A ${s.toUpperCase()} · ${int(r, 1, 5)} SALTOS…`), last(r, `ENTREGADO A ${s.toUpperCase()}`)];
}

// ---- mensajes misteriosos: raros, de origen dudoso, y a veces saben cosas

const night = (snap) => snap.hour != null && snap.hour >= 0 && snap.hour < 6;

const OPENERS = [
  "TRANSMISIÓN ENTRANTE · ORIGEN DESCONOCIDO",
  "SEÑAL SIN IDENTIFICAR · CANAL ??",
  "FRECUENCIA NO REGISTRADA · 0.0 MHz",
];
const DOUBTS = [
  "REMITENTE: t00 · NO EXISTE EN EL REGISTRO",
  "SIN FIRMA · SIN RUTA DE RETORNO",
  "DESCIFRANDO CON CLAVE 0x0000…",
  "LA SEÑAL NO PASA POR NINGÚN REPETIDOR",
];
const CLOSERS = [
  "CONEXIÓN CERRADA POR EL REMITENTE",
  "MENSAJE BORRADO DEL REGISTRO",
  "SEÑAL PERDIDA · SIN RASTRO DEL ORIGEN",
  "…SILENCIO EN TODOS LOS CANALES",
];

/** Los cuerpos posibles: unos fijos y otros con datos reales, si los hay. */
function bodies(r, snap) {
  const hh = two(snap.hour ?? 12), mm = two(snap.minute ?? int(r, 0, 59));
  const out = [
    "«NO ESTÁS SOLO EN ESTE CANAL»",
    "«EL CANAL 00 NUNCA SE CERRÓ»",
    "«NO RESPONDAS A ESTE MENSAJE»",
    "«SIGO EN LA FRECUENCIA 0.0»",
    "«ALGUIEN HA LEÍDO TUS REGISTROS»",
    "«DEJA LAS TERMINALES ENCENDIDAS»",
    "«EL █████ ESTÁ DEBAJO DEL ██████»",
    "«LA SEÑAL VIENE DE DENTRO»",
    night(snap) ? `«SON LAS ${hh}:${mm}. ¿POR QUÉ SIGUES DESPIERTO?»` : `«SON LAS ${hh}:${mm}. TE ESTABA ESPERANDO»`,
  ];
  if (snap.spaces.length) {
    const sp = pick(r, snap.spaces).toUpperCase();
    out.push(`«${sp} NO ES LO QUE PARECE»`, `«HAY ALGO MÁS EN ${sp}»`);
  }
  if (snap.agents.length) {
    out.push(`«${pick(r, snap.agents).address} SABE ALGO. PREGÚNTALE»`);
    out.push(`«CUENTO ${snap.agents.length + 1} AGENTES. DEBERÍAN SER ${snap.agents.length}.»`);
  }
  return out;
}

/** Estación de números: cifras que llegan una a una y vuelven a empezar. */
function numbers(r) {
  const digits = Array.from({ length: int(r, 5, 9) }, () => String(int(r, 0, 9)));
  const frames = digits.map((_, i) => digits.slice(0, i + 1).join(" · "));
  frames.push(`${frames[frames.length - 1]} … REPITO`);
  return { ...line("DICTADO EN CURSO…", "fg", int(r, 2600, 4000)), frames, every: int(r, 260, 460), haunt: true };
}

const NUMBERS = "#números"; // en st.mystery: la última fue una estación de números

function mystery(r, snap, st) {
  const out = [step(r, pick(r, OPENERS), "mid")];
  if (r() < 0.5) out.push(step(r, pick(r, DOUBTS)));
  if (st.mystery !== NUMBERS && r() < 0.2) {
    st.mystery = NUMBERS;
    out.push(numbers(r));
  } else {
    const list = bodies(r, snap).filter((b) => b !== st.mystery);
    const body = pick(r, list);
    st.mystery = body;
    out.push({ ...line(body, "fg", int(r, 2600, 4200), int(r, 10, 16)), haunt: true });
  }
  out.push(last(r, pick(r, CLOSERS), "dim"));
  return out;
}

// Peso de cada secuencia (número, o función del momento); las que necesitan
// datos solo cuando los hay. El misterio, raro de día y más de madrugada.
const KINDS = [
  [mystery, (s) => (night(s) ? 8 : 2), () => true],
  [scan, 4, () => true],
  [packet, 5, () => true],
  [ping, 3, (s) => s.agents.length > 0],
  [census, 1, () => true],
  [weak, 2, () => true],
  [cipher, 2, () => true],
  [diag, 1, () => true],
  [progress, 4, () => true],
  [sweep, 3, () => true],
  [dump, 3, () => true],
  [relay, 2, (s) => s.spaces.length > 0],
];

function choose(snap, r, kinds) {
  const ok = kinds.filter(([, , when]) => when(snap)).map(([gen, w]) => [gen, typeof w === "function" ? w(snap) : w]);
  let x = r() * ok.reduce((n, [, w]) => n + w, 0);
  for (const [gen, w] of ok) if ((x -= w) < 0) return gen;
  return ok[0][0];
}

/** Una ráfaga: una secuencia y, a veces, otra detrás si cabe en 6 líneas. Un
 *  misterio va siempre solo, sin nada antes ni después.
 *  snap: { spaces: [nombre], agents: [{ address, label, status, mins }], hour?, minute? };
 *  st: { seq, mystery } guarda el número de paquete (solo sube) y el último misterio. */
export function burst(snap, r, st) {
  const first = choose(snap, r, KINDS);
  const out = first(r, snap, st);
  if (first !== mystery && r() < 0.3) {
    const more = choose(snap, r, KINDS.filter(([gen]) => gen !== mystery))(r, snap, st);
    if (out.length + more.length <= 6) out.push(...more);
  }
  return out;
}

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
 *  está bloqueado, apagada si ya no trabaja. Es real (`real`): pasa por delante
 *  de las transmisiones inventadas y las corta. */
export function activityLine(a) {
  const tone = a.state === "blocked" ? "blocked" : a.state === "working" ? "fg" : "mid";
  return { ...line(`${a.label} › ${a.msg}`, tone, 5000), address: a.address, real: true };
}

/** Lo que pasa de verdad interrumpe el ruido: terminar y bloquearse. Empezar a
 *  trabajar no, que pasa a cada rato. null si no merece aviso. */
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

/** Silencio entre ráfagas, con la línea en reposo; una de cada cuatro, ninguno. */
export function pauseAfter(r) {
  return r() < 0.25 ? 0 : 1500 + Math.floor(r() * 4501);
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

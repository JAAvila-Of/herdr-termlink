// Lógica pura de EN CURSO y del monitor, sin imports de herdr para poder
// probarla con node --test (mods/termlink-protocol/test/live.test.mjs).

import { agentEntry } from "./dir.js";

const PRIO = { blocked: 0, working: 1, done: 2 };

/** Bloqueados, trabajando y recién terminados ("done": herdr lo pasa a "idle"
 *  cuando lo miras). Cada grupo en el orden de herdr, que no cambia con el estado. */
export function enCurso(agents) {
  return agents.filter((a) => !a.pinned && a.status in PRIO).sort((a, b) => PRIO[a.status] - PRIO[b.status]);
}

/** Las fijadas (terminal.pin), estén como estén, en el orden de herdr. */
export function fijados(agents) {
  return agents.filter((a) => a.pinned);
}

/** Lo que recorren ◄ ►, en orden fijo: las fijadas y luego las en curso (sin repetir). */
export function ronda(agents) {
  return [...fijados(agents), ...agents.filter((a) => !a.pinned && a.status in PRIO)];
}

/** Ctrl+Shift+A: la terminal en la que estás y su nuevo estado de fijada.
 *  null si no es un agente (herdr solo fija agentes). */
export function pinTarget(agents, focus) {
  const a = focus?.terminal && agents.find((x) => x.address === focus.terminal);
  return a ? { terminal: a.address, pinned: !a.pinned } : null;
}

const phase = (s) => (s === "working" || s === "blocked" ? "live" : s === "done" ? "done" : null);

/** Desde cuándo está cada agente en curso (o terminado): trabajando ↔ bloqueado
 *  no reinicia la cuenta; terminar sí. Devuelve un mapa nuevo. */
export function nextSince(since, prev, agents, now) {
  const out = new Map();
  for (const a of agents) {
    const p = phase(a.status);
    if (!p) continue;
    const same = since.has(a.address) && phase(prev?.get(a.address)) === p;
    out.set(a.address, same ? since.get(a.address) : now);
  }
  return out;
}

/** La dirección siguiente (dir 1) o anterior (-1) con vuelta; sin actual, la primera. */
export function stepAddr(list, current, dir) {
  if (!list.length) return null;
  const i = list.findIndex((a) => a.address === current);
  if (i < 0) return list[0].address;
  return list[(i + dir + list.length) % list.length].address;
}

/** Tiempo corto: "ahora", "3m", "1h". */
export function ago(ms) {
  if (ms < 60e3) return "ahora";
  if (ms < 3600e3) return `${Math.floor(ms / 60e3)}m`;
  return `${Math.floor(ms / 3600e3)}h`;
}

/** Copia del layout con el monitor mostrando `address`, u oculto si es null. */
export function withMonitor(tree, address) {
  const copy = JSON.parse(JSON.stringify(tree));
  const walk = (n) => {
    if (n.id === "monitor") {
      n.hidden = address == null;
      // Al cerrarse la terminal que enseñaba, herdr borra su bloque del layout:
      // se vuelve a poner tras la cabecera, o el monitor saldría vacío.
      const kids = n.children ?? (n.children = []);
      if (address != null && !kids.some((c) => c.id === "monitor-term")) {
        const at = kids.findIndex((c) => c.id === "monitor-head") + 1;
        kids.splice(at, 0, { id: "monitor-term", type: "block", content: { terminal: address } });
      }
    }
    if (n.id === "monitor-term" && address != null) n.content = { terminal: address };
    (n.children ?? []).forEach(walk);
  };
  walk(copy);
  return copy;
}

/** "proyecto · título" de un agente, el mismo texto que su fila del DIRECTORIO. */
export function agentName(a) {
  return agentEntry(a).text;
}

/** Candidatas para el monitor: sin la terminal que ya tienes delante, salvo que
 *  sea la que enseña ahora o no quede otra. */
export function monitorable(list, current) {
  const rest = list.filter((a) => !a.focused || a.address === current);
  return rest.length ? rest : list;
}

/** Qué abrir en el monitor: la primera bloqueada que no tienes delante, o la
 *  primera en curso (orden de ronda). null si no hay nada. */
export function openTarget(agents) {
  const l = monitorable(ronda(agents), null);
  return (l.find((a) => a.status === "blocked") ?? l[0])?.address ?? null;
}

/** Ctrl+Shift+M: con el monitor abierto lo cierra (null); cerrado, abre openTarget. */
export function toggleTarget(agents, current) {
  return current ? null : openTarget(agents);
}

/** Clic en una fila de FIJADOS / EN CURSO. Uno: la enseña en el monitor (si ya
 *  la enseña, lo cierra). Doble: cierra el monitor y va a su panel. El primer
 *  clic de un doble ya la abrió en el monitor; el segundo no lo deshace, lo sustituye. */
export function rowClick(count, shown, address) {
  if (count >= 2) return { monitor: null, focus: address };
  return { monitor: shown === address ? null : address, focus: null };
}

/** "ctrl-shift-m" → "Ctrl+Shift+M"; "alt-shift-left" → "Alt+Shift+←". */
export function keyLabel(keys) {
  const NAMES = { left: "←", right: "→", up: "↑", down: "↓", pageup: "RePág", pagedown: "AvPág", escape: "Esc", enter: "Intro", space: "Espacio" };
  return keys.split(" ").map((chord) => chord.split("-").map((k) => NAMES[k] ?? (k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1))).join("+")).join(" ");
}

/** La tecla de `action` según keys.json (las de este layout primero), o null. */
export function keyFor(bindings, action) {
  const all = bindings.filter((b) => b.action === action);
  const b = all.find((x) => x.section === "layout:termlink-protocol") ?? all.find((x) => x.section === "global") ?? all[0];
  return b ? keyLabel(b.keys) : null;
}

/** El monitor enseña una terminal que ya no existe: primero se intenta pasar a
 *  la siguiente, luego cerrarlo, y si tampoco cambia nada, se deja de intentar
 *  (antes reintentaba cada 50 ms para siempre). */
export function deadMonitorStep(tries) {
  return tries === 0 ? "next" : tries === 1 ? "close" : null;
}

/** La ayuda (F1): secciones con [orden, qué hace]. La tecla se lee de keys.json. */
export const HELP = [
  ["AGENTES", [
    ["termlink-protocol.atender", "ir al agente que te espera"],
    ["termlink-protocol.monitor", "abrir o cerrar el monitor"],
    ["termlink-protocol.prev", "anterior en el monitor"],
    ["termlink-protocol.next", "siguiente en el monitor"],
    ["termlink-protocol.ir", "ir al panel de la terminal del monitor"],
    ["termlink-protocol.fijar", "fijar o soltar la terminal en la que estás"],
  ]],
  ["VARIAS TERMINALES", [
    ["termlink-protocol.colocar", "poner otra terminal a un lado (menú [+])"],
    ["termlink-protocol.mosaico", "MOSAICO: fijadas y en curso a la vez"],
    ["termlink-protocol.distribucion", "DISTRIBUCIÓN: formas fijas y escenas"],
    ["pane.split:right", "dividir a la derecha con una shell"],
    ["pane.split:down", "dividir abajo con una shell"],
    ["pane.zoom", "ampliar el panel o volver"],
    ["pane.close", "cerrar el panel (termina su terminal)"],
  ]],
  ["HERDR", [
    ["app.palette", "paleta de órdenes"],
    ["tab.new", "pestaña nueva"],
    ["space.new", "proyecto nuevo"],
    ["layout.toggle:sidebar", "ocultar o enseñar la barra lateral"],
    ["layout.switch", "cambiar de layout"],
    ["termlink-protocol.comando", "escribir una orden o a dónde ir"],
    ["termlink-protocol.ayuda", "esta ayuda"],
  ]],
];

/** HELP con la tecla de cada orden según keys.json (null si no tiene). */
export function helpRows(bindings) {
  return HELP.map(([title, rows]) => ({ title, rows: rows.map(([action, text]) => ({ action, text, key: keyFor(bindings, action) })) }));
}

/** Los que te esperan: bloqueados y luego terminados sin mirar, cada grupo del
 *  que más lleva esperando (`since` de herdr; sin hora, al final). */
export function esperando(agents) {
  const t = (a) => a.since ?? Infinity;
  const group = (s) => agents.filter((a) => a.status === s).sort((a, b) => t(a) - t(b));
  return [...group("blocked"), ...group("done")];
}

/** Ctrl+Shift+R: a qué terminal ir. Desde una que espera, a la siguiente (con
 *  vuelta); si no, a la que más lleva esperando. null si no hay otra. */
export function atenderTarget(agents, current) {
  const list = esperando(agents);
  const next = stepAddr(list, current, 1);
  return next === current ? null : next;
}

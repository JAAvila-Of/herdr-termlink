// Lógica pura del menú [+] de la cabecera de panel (placemenu.js): a qué lado y
// qué poner. Sin imports de herdr, para probarla con node --test (test/place.test.mjs).

import { paneEntry } from "./dir.js";
import { autoMosaic } from "./mosaic.js";

export const SIDES = ["left", "right", "up", "down"];
export const ARROW = { left: "←", right: "→", up: "↑", down: "↓" };

/** herdr solo abre a la derecha o abajo (pane.split, terminal.open, terminal.keep).
 *  A la izquierda o arriba: lo mismo y luego se intercambian los dos paneles. */
export function sidePlan(side) {
  const across = side === "left" || side === "right";
  return { place: across ? "right" : "down", swap: side === "left" || side === "up" };
}

/** Una flecha elige su lado ("ArrowLeft" o "left"); otra tecla lo deja. */
export function nextSide(side, key) {
  const k = String(key).replace(/^Arrow/, "").toLowerCase();
  return SIDES.includes(k) ? k : side;
}

/** La última carpeta de una ruta, para distinguir shells iguales. */
export const folderName = (cwd) => (cwd ? cwd.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || cwd : "");

const spaceOf = (spaces) => {
  const m = new Map();
  for (const s of spaces) for (const t of s.tabs) m.set(t.id, s);
  return m;
};

/** Terminales que se pueden traer junto a `from` (id de panel): las de otras
 *  pestañas de la misma máquina, agentes primero. `closes` nombra el proyecto
 *  que se cerraría al quedarse sin terminales (herdr cierra un proyecto vacío). */
export function bringable(spaces, panes, from) {
  const of = spaceOf(spaces);
  const here = panes.find((p) => p.pane === from);
  const home = here && of.get(here.tab);
  if (!home) return [];
  const count = new Map();
  for (const p of panes) if (p.terminal) { const s = of.get(p.tab); if (s) count.set(s.id, (count.get(s.id) ?? 0) + 1); }
  const list = panes
    .filter((p) => p.terminal && p.tab !== here.tab && of.get(p.tab)?.machine === home.machine)
    .map((p) => {
      const s = of.get(p.tab);
      return { terminal: p.terminal, pane: p.pane, space: s.name, ...paneEntry(p), folder: folderName(p.cwd), status: p.status ?? null, closes: count.get(s.id) === 1 ? s.name : null };
    });
  return [...list.filter((x) => x.status), ...list.filter((x) => !x.status)];
}

/** Los otros proyectos de la misma máquina y dónde abrir en ellos: la carpeta de
 *  su primera terminal (donde está ahora) o, sin ella, la del proyecto. */
export function otherProjects(spaces, panes, from) {
  const of = spaceOf(spaces);
  const here = panes.find((p) => p.pane === from);
  const home = here && of.get(here.tab);
  if (!home) return [];
  return spaces
    .filter((s) => s.id !== home.id && s.machine === home.machine)
    .map((s) => {
      const tabs = new Set(s.tabs.map((t) => t.id));
      const first = panes.find((p) => p.terminal && tabs.has(p.tab) && p.cwd);
      return { id: s.id, name: s.name, folder: first?.cwd ?? s.folder };
    });
}

/** Cuánto espera cada paso de colocar antes de darlo por perdido. */
export const PLACING_TIMEOUT = 6000;

/** Un paso de colocar. Desde un mod, run() no espera a que herdr aplique la
 *  orden: lanzar terminal.park y terminal.keep seguidas deja la terminal sin
 *  panel (keep llega cuando aún lo tiene). Así que cada paso espera a ver el
 *  anterior en `panes`:
 *    park   la terminal que se trae ya no tiene panel → enfocar el de origen
 *    open   el de origen tiene el foco → terminal.keep / terminal.open a su lado
 *    place  apareció el panel nuevo → intercambiarlo si iba a la izquierda o arriba
 *  `p`: { from, tab, before, swap, at, step, terminal?, folder?, place }.
 *  Devuelve { next, run }: next undefined = seguir esperando, null = terminado;
 *  run = órdenes [nombre, args] que lanzar. Pasado el tiempo, una terminal que
 *  se quedó sin panel va a una pestaña nueva (lost: true) en vez de perderse. */
export function placingStep(p, panes, now) {
  const parked = Boolean(p.terminal) && !panes.some((x) => x.terminal === p.terminal);
  if (now - p.at > PLACING_TIMEOUT) {
    return { next: null, run: parked ? [["terminal.keep", { terminal: p.terminal }]] : [], lost: parked };
  }
  const wait = { next: undefined, run: [] };
  if (p.step === "park") {
    return parked ? { next: { ...p, step: "open", at: now }, run: [["pane.focus", { pane: p.from }]] } : wait;
  }
  if (p.step === "open") {
    if (!panes.find((x) => x.pane === p.from)?.focused) return wait;
    const open = p.terminal ? ["terminal.keep", { terminal: p.terminal, place: p.place }] : ["terminal.open", { folder: p.folder, place: p.place }];
    return { next: { ...p, step: "place", at: now }, run: [open] };
  }
  const np = newPane(p.before, panes, p.tab);
  if (!np) return wait;
  return { next: null, run: p.swap ? [["pane.swap", { pane: np, target: p.from }]] : [] };
}

/** El panel nuevo de la pestaña `tab` (el que no estaba en `before`), o null. */
export function newPane(before, panes, tab) {
  return panes.find((p) => p.tab === tab && !before.includes(p.pane))?.pane ?? null;
}

/** Para un hueco del mosaico: todas las terminales menos las que ya están en
 *  él (`taken`), agentes primero, como "proyecto · título". */
export function slotChoices(spaces, panes, taken) {
  const of = spaceOf(spaces);
  const list = panes
    .filter((p) => p.terminal && !taken.includes(p.terminal) && of.has(p.tab))
    .map((p) => ({ terminal: p.terminal, space: of.get(p.tab).name, ...paneEntry(p), folder: folderName(p.cwd), status: p.status ?? null }));
  return [...list.filter((x) => x.status), ...list.filter((x) => !x.status)];
}

// ---- escenas: las direcciones (t13) cambian al reiniciar herdr, o pasan a
// otra terminal. Cada casilla guarda además una huella para volver a encontrarla.

/** La huella de cada dirección: proyecto, carpeta, programa y nombre del panel. */
export function fingerprints(addrs, spaces, panes) {
  const of = spaceOf(spaces);
  return addrs.map((a) => {
    const p = a && panes.find((x) => x.terminal === a);
    if (!p) return null;
    return { space: of.get(p.tab)?.name ?? null, cwd: p.cwd ?? null, program: p.program?.key ?? null, name: p.name ?? null };
  });
}

/** Cuánto se parece una terminal a una huella: el programa tiene que ser el
 *  mismo; la carpeta pesa más que el proyecto, y el nombre del panel desempata.
 *  Menos de 2 (ni carpeta ni proyecto) no vale. */
function likeness(fp, p, spaceName) {
  if (fp.program && (p.program?.key ?? null) !== fp.program) return -1;
  const norm = (x) => (x ? x.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase() : null);
  return (fp.cwd && norm(fp.cwd) === norm(p.cwd) ? 4 : 0) + (fp.space && fp.space === spaceName ? 2 : 0) + (fp.name && fp.name === p.name ? 1 : 0);
}

/** Qué terminal va en cada casilla de una escena. Sin huella (escenas viejas),
 *  la dirección si sigue viva. Con huella, la dirección si su terminal aún se
 *  parece; si no, la más parecida que quede libre; si ninguna, hueco. */
export function matchScene(scene, spaces, panes) {
  const of = spaceOf(spaces);
  const live = panes.filter((p) => p.terminal);
  const who = scene.who ?? [];
  const used = new Set();
  const out = scene.slots.map((a, i) => {
    const p = a && live.find((x) => x.terminal === a);
    if (!p) return null;
    if (who[i] && likeness(who[i], p, of.get(p.tab)?.name) < 2) return null;
    if (used.has(a)) return null;
    used.add(a);
    return a;
  });
  return out.map((a, i) => {
    if (a || !who[i]) return a;
    let best = null, score = 1;
    for (const p of live) {
      if (used.has(p.terminal)) continue;
      const s = likeness(who[i], p, of.get(p.tab)?.name);
      if (s > score) { best = p; score = s; }
    }
    if (best) used.add(best.terminal);
    return best?.terminal ?? null;
  });
}

/** Al arrancar con una distribución abierta: la misma, con cada casilla en la
 *  terminal que se parece a la que tenía (`saved`, la huella que se apuntó al
 *  ponerla), o null si no hay huella de este mosaico o ninguna casilla encuentra
 *  terminal. El automático no pasa por aquí: se rehace con quien esté en curso. */
/** El mosaico guardado al salir de él (abrir una terminal desde la barra
 *  lateral, el monitor, IR...), de vuelta: cada casilla con su terminal si sigue
 *  ahí o con la que más se le parezca (las direcciones cambian al reiniciar). El
 *  automático se queda con las que encuentre; null si no queda ninguna. */
export function unparkMosaic(parked, spaces, panes) {
  if (!parked?.slots?.length) return null;
  const slots = matchScene({ slots: parked.slots, who: parked.who }, spaces, panes);
  if (parked.auto) {
    const rest = slots.filter(Boolean);
    return rest.length ? autoMosaic(rest) : null;
  }
  return slots.some(Boolean) ? { cols: parked.cols.map((c) => ({ ...c })), slots } : null;
}

export function restoreMosaic(m, saved, spaces, panes) {
  if (!m || m.auto || !saved?.who) return null;
  if (saved.slots?.length !== m.slots.length || saved.slots.some((a, i) => a !== m.slots[i])) return null;
  const slots = matchScene({ slots: m.slots, who: saved.who }, spaces, panes);
  return slots.some(Boolean) ? { cols: m.cols, slots } : null;
}

// Lógica pura del menú [+] de la cabecera de panel (placemenu.js): a qué lado y
// qué poner. Sin imports de herdr, para probarla con node --test (test/place.test.mjs).

import { paneEntry } from "./dir.js";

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
      return { terminal: p.terminal, pane: p.pane, space: s.name, ...paneEntry(p), status: p.status ?? null, closes: count.get(s.id) === 1 ? s.name : null };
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

/** El panel nuevo de la pestaña `tab` (el que no estaba en `before`), o null. */
export function newPane(before, panes, tab) {
  return panes.find((p) => p.tab === tab && !before.includes(p.pane))?.pane ?? null;
}

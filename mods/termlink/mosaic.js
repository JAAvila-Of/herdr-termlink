// MOSAICO: las terminales de FIJADOS y EN CURSO a la vez, en una cuadrícula de
// casillas iguales que ocupa el sitio del panel principal. Es un nodo que el mod
// añade al layout (como el monitor, con layout.set) y quita al cerrarlo, así
// funciona también con una copia del layout instalada antes de existir.
// Puro: sin imports de herdr.

import { fijados, enCurso } from "./live.js";

/** Más casillas no caben con un tamaño útil. */
export const MOSAIC_MAX = 6;

/** Las que entran: primero las fijadas, luego EN CURSO; `extra`, las que se quedan fuera. */
export function mosaicAgents(agents, max = MOSAIC_MAX) {
  const seen = new Set();
  const all = [...fijados(agents), ...enCurso(agents)].filter((a) => !seen.has(a.address) && seen.add(a.address));
  return { list: all.slice(0, max), extra: Math.max(0, all.length - max) };
}

/** Casillas por columna: hasta 3, una columna cada una (la zona es ancha); 4 en
 *  2×2; 5 y 6 en tres columnas de dos (la última con una si son 5). */
export function gridCols(n) {
  if (n <= 0) return [];
  if (n <= 3) return Array(n).fill(1);
  if (n === 4) return [2, 2];
  return [2, 2, n - 4];
}

const clone = (x) => JSON.parse(JSON.stringify(x));

function parentOf(node, id) {
  for (const ch of node.children ?? []) {
    if (ch.id === id) return node;
    const p = parentOf(ch, id);
    if (p) return p;
  }
  return null;
}

// herdr no acepta argumentos de órdenes con más de 16 niveles de anidación, y el
// layout entero va dentro de layout.set: por eso el mosaico es plano, una fila de
// columnas con la cabecera y la terminal de cada casilla seguidas, sin envoltorio.
function cell(address, i) {
  return [
    { id: `mosaic-h${i}`, type: "block", size: { px: 26 }, border: { width: 1, color: "border" },
      content: { mod: "termlink", props: { role: "tile", terminal: address } } },
    { id: `mosaic-b${i}`, type: "block", border: { width: 1, color: "border" },
      focus: { border: { width: 2, color: "accent" } }, content: { terminal: address } },
  ];
}

function grid(addresses) {
  let i = 0;
  const cols = gridCols(addresses.length).map((count, k) => {
    const children = [];
    for (let j = 0; j < count; j++) {
      if (j) children.push({ id: `mosaic-s${i}`, type: "row", size: { px: 12 }, children: [] });
      children.push(...cell(addresses[i], i++));
    }
    return { id: `mosaic-c${k}`, type: "column", children };
  });
  return { id: "mosaic", type: "row", gap: 12, padding: 12, size: { weight: 1 }, children: cols };
}

/** Copia del layout con el mosaico enseñando `addresses` (junto a `main`, que se
 *  oculta, igual que el monitor), o sin mosaico y con `main` de vuelta si no hay ninguna. */
export function withMosaic(tree, addresses) {
  const copy = clone(tree);
  const work = parentOf(copy, "main");
  if (!work) return copy;
  work.children = work.children.filter((c) => c.id !== "mosaic");
  const main = work.children.find((c) => c.id === "main");
  const on = Boolean(addresses?.length);
  main.hidden = on;
  if (on) {
    work.children.splice(work.children.indexOf(main) + 1, 0, grid(addresses));
    const mon = work.children.find((c) => c.id === "monitor");
    if (mon) mon.hidden = true;
  }
  return copy;
}

/** Las terminales que enseña el mosaico, en el orden en que se abrió; [] si está cerrado. */
export function mosaicAddrs(tree) {
  const out = [];
  const walk = (n) => {
    const m = /^mosaic-b(\d+)$/.exec(n.id ?? "");
    if (m && n.content?.terminal) out.push([Number(m[1]), n.content.terminal]);
    (n.children ?? []).forEach(walk);
  };
  walk(tree);
  return out.sort((a, b) => a[0] - b[0]).map(([, t]) => t);
}

/** Niveles de anidación de un valor (objetos y listas), como los cuenta herdr. */
export function depth(v) {
  if (v === null || typeof v !== "object") return 0;
  const inner = Object.values(v).map(depth);
  return 1 + (inner.length ? Math.max(...inner) : 0);
}

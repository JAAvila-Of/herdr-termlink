// MOSAICO: varias terminales a la vez, en casillas que ocupan el sitio del panel
// principal. Es un nodo que el mod añade al layout (como el monitor, con
// layout.set) y quita al cerrarlo, así funciona también con una copia del layout
// instalada antes de existir. Puro: sin imports de herdr.
//
// Un mosaico es { cols: [{ w, n }], slots: [dirección | null], auto? }: columnas
// con su peso y cuántas casillas apiladas lleva cada una, y qué terminal va en
// cada casilla (null: hueco, donde se elige una). Ctrl+Shift+G lo arma solo con
// FIJADOS y EN CURSO (auto); las DISTRIBUCIONES (SHAPES) son formas fijas, como
// las de Windows, y las ESCENAS, distribuciones guardadas con nombre.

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

/** Formas fijas, como las de Windows: columnas con peso y casillas apiladas. */
export const SHAPES = [
  { id: "dos", name: "2 columnas", cols: [{ w: 1, n: 1 }, { w: 1, n: 1 }] },
  { id: "asim", name: "66 / 33", cols: [{ w: 2, n: 1 }, { w: 1, n: 1 }] },
  { id: "tres", name: "3 columnas", cols: [{ w: 1, n: 1 }, { w: 1, n: 1 }, { w: 1, n: 1 }] },
  { id: "cuadro", name: "2×2", cols: [{ w: 1, n: 2 }, { w: 1, n: 2 }] },
  { id: "grande2", name: "grande + 2", cols: [{ w: 1, n: 1 }, { w: 1, n: 2 }] },
  { id: "grande3", name: "grande + 3", cols: [{ w: 3, n: 1 }, { w: 2, n: 3 }] },
  { id: "seis", name: "3×2", cols: [{ w: 1, n: 2 }, { w: 1, n: 2 }, { w: 1, n: 2 }] },
];

/** Casillas de unas columnas. */
export const slotCount = (cols) => cols.reduce((s, c) => s + c.n, 0);

/** El nombre de la forma de unas columnas, o "N casillas". */
export function shapeName(cols) {
  const key = JSON.stringify(cols.map(({ w, n }) => ({ w, n })));
  return SHAPES.find((s) => JSON.stringify(s.cols) === key)?.name ?? `${slotCount(cols)} casillas`;
}

/** El mosaico automático (Ctrl+Shift+G) con estas terminales. */
export function autoMosaic(addresses) {
  return { cols: gridCols(addresses.length).map((n) => ({ w: 1, n })), slots: [...addresses], auto: true };
}

/** Una forma recién elegida: todo huecos, salvo `addr` en la casilla `zone`. */
export function withShape(shape, zone, addr) {
  const slots = Array(slotCount(shape.cols)).fill(null);
  if (addr && zone >= 0 && zone < slots.length) slots[zone] = addr;
  return { cols: shape.cols.map((c) => ({ ...c })), slots };
}

/** Pone `addr` en la casilla `i`. Si ya estaba en otra, se cambian de sitio. */
export function setSlot(m, i, addr) {
  const slots = [...m.slots];
  const j = slots.indexOf(addr);
  if (j >= 0 && j !== i) slots[j] = slots[i];
  slots[i] = addr;
  return { ...m, slots };
}

/** Pone `addr` en la casilla `i` desde la barra lateral. Elegida a mano, el
 *  automático deja de serlo (si no, al reiniciar se rehace sin ella); en el
 *  automático, `i` una más allá de la última añade una casilla. */
export function placeInSlot(m, i, addr) {
  if (m.auto && i === m.slots.length) return m.slots.length < MOSAIC_MAX ? autoMosaic([...m.slots.filter((a) => a !== addr), addr]) : m;
  const { auto, ...rest } = setSlot(m, i, addr);
  return auto ? { ...rest, cols: rest.cols.map((c) => ({ ...c })) } : rest;
}

/** Quita `addr`. El automático se rehace con las que quedan; una distribución
 *  deja el hueco, para elegir otra. Sin ninguna terminal, null (se cierra). */
export function dropSlot(m, addr) {
  if (m.auto) {
    const rest = m.slots.filter((a) => a && a !== addr);
    return rest.length ? autoMosaic(rest) : null;
  }
  const slots = m.slots.map((a) => (a === addr ? null : a));
  return slots.some(Boolean) ? { ...m, slots } : null;
}

/** Guarda `m` como escena `name` (reemplaza la del mismo nombre). `who`: la
 *  huella de cada casilla (place.js:fingerprints), para encontrarla tras reiniciar. */
export function saveScene(scenes, name, m, who) {
  const clean = String(name ?? "").trim();
  if (!clean || !m) return scenes;
  return [...scenes.filter((s) => s.name !== clean), { name: clean, cols: m.cols.map(({ w, n }) => ({ w, n })), slots: [...m.slots], ...(who ? { who } : {}) }];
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
// Un hueco lleva debajo el rol "slot" (elegir qué va) en vez de la terminal. La
// cabecera guarda en sus props la casilla y si el mosaico es automático, para
// poder leerlo de vuelta del layout (mosaicState).
function cell(address, i, auto) {
  return [
    { id: `mosaic-h${i}`, type: "block", size: { px: 26 }, border: { width: 1, color: "border" },
      content: { mod: "termlink-protocol", props: { role: "tile", slot: i, ...(address ? { terminal: address } : {}), ...(auto ? { auto: true } : {}) } } },
    { id: `mosaic-b${i}`, type: "block", border: { width: 1, color: "border" },
      focus: { border: { width: 2, color: "accent" } },
      content: address ? { terminal: address } : { mod: "termlink-protocol", props: { role: "slot", slot: i } } },
  ];
}

function grid(m) {
  let i = 0;
  const cols = m.cols.map((c, k) => {
    const children = [];
    for (let j = 0; j < c.n; j++) {
      if (j) children.push({ id: `mosaic-s${i}`, type: "row", size: { px: 12 }, children: [] });
      children.push(...cell(m.slots[i] ?? null, i++, m.auto));
    }
    return { id: `mosaic-c${k}`, type: "column", size: { weight: c.w }, children };
  });
  return { id: "mosaic", type: "row", gap: 12, padding: 12, size: { weight: 1 }, children: cols };
}

/** Copia del layout con el mosaico `m` (un mosaico, o una lista de direcciones
 *  para el automático) junto a `main`, que se oculta, igual que el monitor; o sin
 *  mosaico y con `main` de vuelta si `m` es null o no tiene casillas. */
export function withMosaic(tree, m) {
  const copy = clone(tree);
  const work = parentOf(copy, "main");
  if (!work) return copy;
  work.children = work.children.filter((c) => c.id !== "mosaic");
  const main = work.children.find((c) => c.id === "main");
  const mos = Array.isArray(m) ? (m.length ? autoMosaic(m) : null) : m;
  const on = Boolean(mos?.slots?.length);
  main.hidden = on;
  if (on) {
    work.children.splice(work.children.indexOf(main) + 1, 0, grid(mos));
    const mon = work.children.find((c) => c.id === "monitor");
    if (mon) mon.hidden = true;
  }
  return copy;
}

function findNode(n, id) {
  if (n?.id === id) return n;
  for (const ch of n?.children ?? []) { const f = findNode(ch, id); if (f) return f; }
  return null;
}

/** El mosaico que enseña el layout ({ cols, slots, auto }), o null si está cerrado. */
export function mosaicState(tree) {
  const node = findNode(tree, "mosaic");
  if (!node) return null;
  const slots = [];
  let auto = false;
  // Las casillas se cuentan por su cabecera: al cerrarse la terminal de una,
  // herdr borra su bloque de terminal (mosaic-b), y la casilla queda como hueco.
  const cols = (node.children ?? []).filter((c) => /^mosaic-c\d+$/.test(c.id ?? "")).map((col) => {
    let n = 0;
    const kids = col.children ?? [];
    for (const ch of kids) {
      const h = /^mosaic-h(\d+)$/.exec(ch.id ?? "");
      if (!h) continue;
      if (ch.content?.props?.auto) auto = true;
      const body = kids.find((b) => b.id === `mosaic-b${h[1]}`);
      slots[Number(h[1])] = body?.content?.terminal ?? null;
      n++;
    }
    return { w: col.size?.weight ?? 1, n };
  });
  return { cols, slots: Array.from({ length: slots.length }, (_, i) => slots[i] ?? null), ...(auto ? { auto } : {}) };
}

/** Las terminales que enseña el mosaico, por casilla y sin huecos; [] si está cerrado. */
export function mosaicAddrs(tree) {
  return mosaicState(tree)?.slots.filter(Boolean) ?? [];
}

/** Niveles de anidación de un valor (objetos y listas), como los cuenta herdr. */
export function depth(v) {
  if (v === null || typeof v !== "object") return 0;
  const inner = Object.values(v).map(depth);
  return 1 + (inner.length ? Math.max(...inner) : 0);
}

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mosaicAgents, gridCols, withMosaic, mosaicAddrs, depth, MOSAIC_MAX } from "../mosaic.js";

const ag = (address, status, pinned = false) => ({ address, status, pinned });

const layout = () => ({
  id: "root", type: "column", children: [
    { id: "work-body", type: "row", children: [
      { id: "main", type: "block", content: { tab: "active" } },
      { id: "monitor", type: "column", hidden: false, children: [{ id: "monitor-term", type: "block", content: { terminal: "t5" } }] },
      { id: "panel", type: "column", hidden: true, children: [] },
    ] },
  ],
});
const find = (n, id) => (n.id === id ? n : (n.children ?? []).map((c) => find(c, id)).find(Boolean) ?? null);

test("mosaicAgents: primero las fijadas, luego EN CURSO, sin repetir y como mucho MOSAIC_MAX", () => {
  const list = [ag("t1", "idle", true), ag("t2", "working"), ag("t3", "blocked"), ag("t4", "idle"), ag("t5", "done")];
  assert.deepEqual(mosaicAgents(list).list.map((a) => a.address), ["t1", "t3", "t2", "t5"]);
  const many = Array.from({ length: MOSAIC_MAX + 2 }, (_, i) => ag(`t${i}`, "working"));
  const r = mosaicAgents(many);
  assert.equal(r.list.length, MOSAIC_MAX);
  assert.equal(r.extra, 2);
});

test("gridCols: hasta 3 en columnas sueltas; 4 en 2×2; 5 y 6 en tres columnas", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(gridCols), [[1], [1, 1], [1, 1, 1], [2, 2], [2, 2, 1], [2, 2, 2]]);
  assert.deepEqual(gridCols(0), []);
});

test("withMosaic: pone la cuadrícula junto al panel principal y oculta principal y monitor", () => {
  const out = withMosaic(layout(), ["t1", "t2", "t3", "t4"]);
  const work = find(out, "work-body");
  assert.equal(work.children[1].id, "mosaic", "justo después de main");
  assert.equal(find(out, "main").hidden, true);
  assert.equal(find(out, "monitor").hidden, true);
  assert.deepEqual(mosaicAddrs(out), ["t1", "t2", "t3", "t4"]);
  const cols = find(out, "mosaic").children;
  assert.equal(cols.length, 2, "2×2: dos columnas");
  // Cada casilla: cabecera del mod (rol tile) y debajo la terminal en vivo.
  assert.equal(find(out, "mosaic-h0").content.props.role, "tile");
  assert.equal(find(out, "mosaic-h0").content.props.terminal, "t1");
  assert.deepEqual(find(out, "mosaic-b0").content, { terminal: "t1" });
});

test("withMosaic: no toca el original, y volver a abrir reemplaza en vez de duplicar", () => {
  const base = layout();
  const once = withMosaic(base, ["t1"]);
  assert.equal(find(base, "mosaic"), null);
  const twice = withMosaic(once, ["t2", "t3"]);
  assert.equal(find(twice, "work-body").children.filter((c) => c.id === "mosaic").length, 1);
  assert.deepEqual(mosaicAddrs(twice), ["t2", "t3"]);
});

test("withMosaic con nada: quita la cuadrícula y vuelve el panel principal; el monitor sigue cerrado", () => {
  const out = withMosaic(withMosaic(layout(), ["t1", "t2"]), null);
  assert.equal(find(out, "mosaic"), null);
  assert.equal(find(out, "main").hidden, false);
  assert.equal(find(out, "monitor").hidden, true);
  assert.deepEqual(mosaicAddrs(out), []);
  assert.deepEqual(mosaicAddrs(withMosaic(layout(), [])), []);
});

test("withMosaic: con el layout real y 6 casillas, layout.set no pasa de 16 niveles (límite de herdr)", () => {
  const real = JSON.parse(fs.readFileSync(new URL("../../../layouts/termlink.json", import.meta.url), "utf8"));
  const out = withMosaic(real, ["t1", "t2", "t3", "t4", "t5", "t6"]);
  assert.ok(depth({ layout: out }) <= 16, `profundidad ${depth({ layout: out })}`);
  assert.deepEqual(mosaicAddrs(out), ["t1", "t2", "t3", "t4", "t5", "t6"]);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mosaicAgents, gridCols, withMosaic, mosaicAddrs, depth, MOSAIC_MAX, SHAPES, slotCount, shapeName, autoMosaic, withShape, setSlot, dropSlot, saveScene, mosaicState, placeInSlot } from "../mosaic.js";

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
  const real = JSON.parse(fs.readFileSync(new URL("../../../layouts/termlink-protocol.json", import.meta.url), "utf8"));
  const out = withMosaic(real, ["t1", "t2", "t3", "t4", "t5", "t6"]);
  assert.ok(depth({ layout: out }) <= 16, `profundidad ${depth({ layout: out })}`);
  assert.deepEqual(mosaicAddrs(out), ["t1", "t2", "t3", "t4", "t5", "t6"]);
});

// ---- DISTRIBUCIONES y ESCENAS

const shape = (id) => SHAPES.find((s) => s.id === id);

test("SHAPES: como mucho MOSAIC_MAX casillas, y cada una con nombre", () => {
  for (const s of SHAPES) {
    assert.ok(slotCount(s.cols) <= MOSAIC_MAX, s.id);
    assert.equal(shapeName(s.cols), s.name);
  }
  assert.equal(shapeName([{ w: 5, n: 1 }]), "1 casillas");
});

test("withShape: la terminal en la casilla elegida y el resto huecos", () => {
  assert.deepEqual(withShape(shape("cuadro"), 2, "t7").slots, [null, null, "t7", null]);
  assert.deepEqual(withShape(shape("dos"), 0, null).slots, [null, null]);
});

test("withMosaic + mosaicState: una distribución con huecos va y vuelve del layout", () => {
  const m = { cols: [{ w: 2, n: 1 }, { w: 1, n: 2 }], slots: ["t1", null, "t3"] };
  const out = withMosaic(layout(), m);
  assert.deepEqual(mosaicState(out), m);
  assert.deepEqual(mosaicAddrs(out), ["t1", "t3"]);
  // El hueco lleva debajo el rol slot en vez de una terminal.
  assert.deepEqual(find(out, "mosaic-b1").content, { mod: "termlink-protocol", props: { role: "slot", slot: 1 } });
  assert.equal(find(out, "mosaic-c0").size.weight, 2);
  assert.equal(mosaicState(layout()), null);
});

test("mosaicState: si herdr quitó el bloque de una terminal cerrada, la casilla queda como hueco", () => {
  const m = { cols: [{ w: 1, n: 2 }, { w: 1, n: 1 }], slots: ["t1", "t2", "t3"] };
  const out = withMosaic(layout(), m);
  const col = find(out, "mosaic-c0");
  col.children = col.children.filter((c) => c.id !== "mosaic-b1");
  assert.deepEqual(mosaicState(out), { cols: m.cols, slots: ["t1", null, "t3"] });
});

test("mosaicState: el automático se reconoce, para rehacerlo al quitar una", () => {
  assert.equal(mosaicState(withMosaic(layout(), ["t1", "t2"])).auto, true);
});

test("setSlot: pone la terminal; si ya estaba en otra casilla, se cambian", () => {
  const m = { cols: shape("tres").cols, slots: ["t1", null, "t3"] };
  assert.deepEqual(setSlot(m, 1, "t9").slots, ["t1", "t9", "t3"]);
  assert.deepEqual(setSlot(m, 1, "t3").slots, ["t1", "t3", null]);
  assert.deepEqual(setSlot(m, 0, "t3").slots, ["t3", null, "t1"]);
});

test("dropSlot: el automático se rehace; una distribución deja hueco; sin nada, null", () => {
  assert.deepEqual(dropSlot(autoMosaic(["t1", "t2", "t3"]), "t2"), autoMosaic(["t1", "t3"]));
  const m = { cols: shape("dos").cols, slots: ["t1", "t2"] };
  assert.deepEqual(dropSlot(m, "t1").slots, [null, "t2"]);
  assert.equal(dropSlot({ ...m, slots: ["t1", null] }, "t1"), null);
  assert.equal(dropSlot(autoMosaic(["t1"]), "t1"), null);
});

test("saveScene: guarda con nombre, reemplaza el mismo nombre e ignora nombres vacíos", () => {
  const m = { cols: shape("dos").cols, slots: ["t1", "t2"], auto: true };
  const one = saveScene([], " revisión ", m);
  assert.deepEqual(one, [{ name: "revisión", cols: shape("dos").cols, slots: ["t1", "t2"] }]);
  assert.equal(saveScene(one, "revisión", { ...m, slots: ["t3", "t4"] }).length, 1);
  assert.deepEqual(saveScene(one, "  ", m), one);
  const who = [{ space: "web", cwd: "C:/web", program: "claude", name: null }, null];
  assert.deepEqual(saveScene([], "x", m, who)[0].who, who);
});

test("withMosaic: cualquier distribución, llena o con huecos, cabe en 16 niveles con el layout real", () => {
  const real = JSON.parse(fs.readFileSync(new URL("../../../layouts/termlink-protocol.json", import.meta.url), "utf8"));
  for (const s of SHAPES) {
    for (const m of [withShape(s, 0, "t1"), { cols: s.cols, slots: Array.from({ length: slotCount(s.cols) }, (_, i) => `t${i}`) }]) {
      const d = depth({ layout: withMosaic(real, m) });
      assert.ok(d <= 16, `${s.id}: profundidad ${d}`);
    }
  }
});

test("placeInSlot: desde la barra lateral, en la casilla elegida; el automático pasa a ser a mano", () => {
  const dist = { cols: [{ w: 1, n: 1 }, { w: 1, n: 1 }], slots: ["t1", null] };
  assert.deepEqual(placeInSlot(dist, 1, "t7"), { cols: dist.cols, slots: ["t1", "t7"] });
  // Si ya estaba en el mosaico, se cambian de sitio.
  assert.deepEqual(placeInSlot({ ...dist, slots: ["t1", "t7"] }, 0, "t7").slots, ["t7", "t1"]);
  const auto = autoMosaic(["t1", "t2"]);
  const puesto = placeInSlot(auto, 0, "t7");
  assert.deepEqual(puesto.slots, ["t7", "t2"]);
  assert.equal(puesto.auto, undefined);
});

test("placeInSlot: en el automático, una casilla más allá de la última la añade (hasta el máximo)", () => {
  assert.deepEqual(placeInSlot(autoMosaic(["t1", "t2"]), 2, "t7"), autoMosaic(["t1", "t2", "t7"]));
  const lleno = autoMosaic(Array.from({ length: MOSAIC_MAX }, (_, i) => `t${i}`));
  assert.equal(placeInSlot(lleno, MOSAIC_MAX, "t99"), lleno);
});

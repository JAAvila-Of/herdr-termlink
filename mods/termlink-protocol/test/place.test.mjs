import { test } from "node:test";
import assert from "node:assert/strict";
import { sidePlan, bringable, otherProjects, newPane, SIDES, nextSide, placingStep, PLACING_TIMEOUT, slotChoices, folderName, fingerprints, matchScene, restoreMosaic, unparkMosaic } from "../place.js";

const claude = { key: "claude", name: "Claude Code", icon: "icons/claude.svg", tint: false, shell: false };
const pwsh = { key: "shell", name: "pwsh", icon: "icons/shell.svg", tint: true, shell: true };
const pane = (pane, tab, terminal, o = {}) => ({ pane, tab, terminal, title: o.title ?? "", name: null, cwd: o.cwd ?? null, status: o.status ?? null, program: o.program ?? pwsh, focused: false });
const space = (id, name, tabs, o = {}) => ({ id, name, folder: o.folder ?? "", machine: o.machine ?? null, active: Boolean(o.active), tabs: tabs.map((t) => ({ id: t })) });

test("sidePlan: derecha y abajo directos; izquierda y arriba, lo mismo y un intercambio", () => {
  assert.deepEqual(sidePlan("right"), { place: "right", swap: false });
  assert.deepEqual(sidePlan("down"), { place: "down", swap: false });
  assert.deepEqual(sidePlan("left"), { place: "right", swap: true });
  assert.deepEqual(sidePlan("up"), { place: "down", swap: true });
});

test("nextSide: las flechas eligen el lado tal cual", () => {
  assert.deepEqual(SIDES, ["left", "right", "up", "down"]);
  assert.equal(nextSide("right", "ArrowLeft"), "left");
  assert.equal(nextSide("right", "left"), "left");
  assert.equal(nextSide("left", "down"), "down");
  assert.equal(nextSide("up", "x"), "up");
});

const spaces = [
  space("s1", "web", ["a", "b"], { active: true }),
  space("s2", "docs", ["c"]),
  space("s3", "lejos", ["d"], { machine: "servidor" }),
];
const panes = [
  pane("p1", "a", "t1"),
  pane("p2", "a", "t2"),
  pane("p3", "b", "t3"),
  pane("p4", "b", "t4", { program: claude, status: "working", title: "API" }),
  pane("p5", "c", "t5", { program: claude, status: "idle", title: "Guía", cwd: "C:/docs" }),
  pane("p6", "d", "t6"),
  { pane: "p7", tab: "b", terminal: null, mod: "files", title: "files", name: null, focused: false },
];

test("bringable: terminales de otras pestañas de esta máquina, agentes primero", () => {
  const l = bringable(spaces, panes, "p1");
  assert.deepEqual(l.map((x) => x.terminal), ["t4", "t5", "t3"]);
  assert.equal(l[0].space, "web");
  assert.equal(l[0].text, "API");
});

test("bringable: avisa del proyecto que se cerraría si era su única terminal", () => {
  const l = bringable(spaces, panes, "p1");
  assert.equal(l.find((x) => x.terminal === "t5").closes, "docs");
  assert.equal(l.find((x) => x.terminal === "t3").closes, null);
});

test("otherProjects: los demás proyectos de esta máquina, con la carpeta de su primera terminal", () => {
  assert.deepEqual(otherProjects(spaces, panes, "p1"), [{ id: "s2", name: "docs", folder: "C:/docs" }]);
  const sinCwd = panes.map((p) => (p.pane === "p5" ? { ...p, cwd: null } : p));
  const sp = spaces.map((s) => (s.id === "s2" ? { ...s, folder: "C:/guardada" } : s));
  assert.equal(otherProjects(sp, sinCwd, "p1")[0].folder, "C:/guardada");
});

test("newPane: el panel que apareció en la pestaña, o null mientras no llega", () => {
  assert.equal(newPane(["p1", "p2"], panes, "a"), null);
  assert.equal(newPane(["p1", "p2"], [...panes, pane("p9", "a", "t9")], "a"), "p9");
  assert.equal(newPane(["p1"], [...panes, pane("p9", "c", "t9")], "c"), "p5");
});

// ---- colocar por pasos: cada orden espera a que la anterior se vea en panes()

const tabA = [pane("pA", "a", "t1"), pane("pB", "a", "t2")];
const traer = { from: "pA", tab: "a", before: ["pA", "pB"], swap: false, at: 0, step: "park", terminal: "t9", place: "right" };

test("placingStep: traer espera a que la terminal pierda su panel antes de enfocar", () => {
  const conPanel = [...tabA, pane("p9", "c", "t9")];
  assert.deepEqual(placingStep(traer, conPanel, 100), { next: undefined, run: [] });
  assert.deepEqual(placingStep(traer, tabA, 100), { next: { ...traer, step: "open", at: 100 }, run: [["pane.focus", { pane: "pA" }]] });
});

test("placingStep: con el panel de origen enfocado, lo coloca a su lado", () => {
  const p = { ...traer, step: "open" };
  assert.deepEqual(placingStep(p, tabA, 100).run, []);
  const enfocado = tabA.map((x) => (x.pane === "pA" ? { ...x, focused: true } : x));
  assert.deepEqual(placingStep(p, enfocado, 100), { next: { ...p, step: "place", at: 100 }, run: [["terminal.keep", { terminal: "t9", place: "right" }]] });
  const carpeta = { ...p, terminal: undefined, folder: "C:/docs" };
  assert.deepEqual(placingStep(carpeta, enfocado, 100).run, [["terminal.open", { folder: "C:/docs", place: "right" }]]);
});

test("placingStep: al aparecer el panel nuevo, lo intercambia si iba a la izquierda o arriba", () => {
  const p = { ...traer, step: "place", swap: true };
  assert.deepEqual(placingStep(p, tabA, 100), { next: undefined, run: [] });
  const llego = [...tabA, pane("pN", "a", "t9")];
  assert.deepEqual(placingStep(p, llego, 100), { next: null, run: [["pane.swap", { pane: "pN", target: "pA" }]] });
  assert.deepEqual(placingStep({ ...p, swap: false }, llego, 100), { next: null, run: [] });
});

test("placingStep: si algo no llega, nunca deja una terminal sin panel", () => {
  const tarde = PLACING_TIMEOUT + 1;
  assert.deepEqual(placingStep({ ...traer, step: "open" }, tabA, tarde), { next: null, run: [["terminal.keep", { terminal: "t9" }]], lost: true });
  assert.deepEqual(placingStep(traer, [...tabA, pane("p9", "c", "t9")], tarde), { next: null, run: [], lost: false });
  assert.deepEqual(placingStep({ ...traer, terminal: undefined, step: "place" }, tabA, tarde), { next: null, run: [], lost: false });
});

test("slotChoices: todas las terminales de cualquier proyecto salvo las del mosaico, agentes primero", () => {
  const l = slotChoices(spaces, panes, ["t1", "t5"]);
  assert.deepEqual(l.map((x) => x.terminal), ["t4", "t2", "t3", "t6"]);
  assert.equal(l[0].space, "web");
});

test("folderName: la última carpeta, con barras de Windows o no", () => {
  assert.equal(folderName("C:\\work\\trabajo\\boletines"), "boletines");
  assert.equal(folderName("/home/x/web/"), "web");
  assert.equal(folderName(null), "");
  assert.equal(bringable(spaces, panes, "p1").find((x) => x.terminal === "t5").folder, "docs");
});

// ---- escenas que aguantan un reinicio: las direcciones cambian, la huella no

const conCwd = [
  pane("p1", "a", "t1", { cwd: "C:/web" }),
  pane("p4", "b", "t4", { program: claude, status: "working", title: "API", cwd: "C:/web/api" }),
  pane("p5", "c", "t5", { program: claude, status: "idle", title: "Guía", cwd: "C:/docs" }),
];

test("fingerprints: proyecto, carpeta, programa y nombre de cada casilla; null en los huecos", () => {
  assert.deepEqual(fingerprints(["t4", null], spaces, conCwd), [
    { space: "web", cwd: "C:/web/api", program: "claude", name: null },
    null,
  ]);
});

test("matchScene: sin huella (escenas viejas), vale la dirección si sigue viva", () => {
  const sc = { cols: [], slots: ["t4", "t9"] };
  assert.deepEqual(matchScene(sc, spaces, conCwd), ["t4", null]);
});

test("matchScene: tras reiniciar, encuentra la terminal por su huella aunque cambie la dirección", () => {
  const sc = { cols: [], slots: ["t40", "t50"], who: fingerprints(["t4", "t5"], spaces, conCwd) };
  assert.deepEqual(matchScene(sc, spaces, conCwd), ["t4", "t5"]);
});

test("matchScene: una dirección viva pero ocupada ahora por otra terminal no vale", () => {
  const who = fingerprints(["t5"], spaces, conCwd);
  const otra = conCwd.map((p) => (p.terminal === "t5" ? { ...p, terminal: "t7" } : p.terminal === "t1" ? { ...p, terminal: "t5" } : p));
  assert.deepEqual(matchScene({ cols: [], slots: ["t5"], who }, spaces, otra), ["t7"]);
});

test("matchScene: sin parecida, hueco; y una terminal no se repite en dos casillas", () => {
  const who = [{ space: "web", cwd: "C:/otra", program: "codex", name: null }];
  assert.deepEqual(matchScene({ cols: [], slots: ["t99"], who }, spaces, conCwd), [null]);
  const dos = fingerprints(["t5", "t5"], spaces, conCwd);
  assert.deepEqual(matchScene({ cols: [], slots: ["x", "y"], who: dos }, spaces, conCwd), ["t5", null]);
});

const forma = { cols: [{ w: 1, n: 1 }, { w: 1, n: 1 }], slots: ["t40", null] };

test("restoreMosaic: al arrancar, cada casilla busca su terminal por la huella guardada", () => {
  const saved = { slots: ["t40", null], who: [fingerprints(["t4"], spaces, conCwd)[0], null] };
  assert.deepEqual(restoreMosaic(forma, saved, spaces, conCwd), { cols: forma.cols, slots: ["t4", null] });
});

test("restoreMosaic: sin huella guardada, o de otro mosaico, no recupera nada", () => {
  assert.equal(restoreMosaic(forma, null, spaces, conCwd), null);
  const otro = { slots: ["t1", "t2"], who: fingerprints(["t4", "t5"], spaces, conCwd) };
  assert.equal(restoreMosaic(forma, otro, spaces, conCwd), null);
});

test("restoreMosaic: si ninguna casilla encuentra terminal, null (se cierra)", () => {
  const saved = { slots: ["t40", null], who: [{ space: "web", cwd: "C:/otra", program: "codex", name: null }, null] };
  assert.equal(restoreMosaic(forma, saved, spaces, conCwd), null);
});

test("restoreMosaic: el automático no se recupera aquí (se rehace con quien esté en curso)", () => {
  const auto = { cols: [{ w: 1, n: 1 }], slots: ["t4"], auto: true };
  assert.equal(restoreMosaic(auto, { slots: ["t4"], who: fingerprints(["t4"], spaces, conCwd) }, spaces, conCwd), null);
  assert.equal(restoreMosaic(null, null, spaces, conCwd), null);
});

test("unparkMosaic: el mosaico guardado vuelve con sus terminales, o con las que más se parecen", () => {
  const guardado = { cols: forma.cols, slots: ["t4", "t5"], who: fingerprints(["t4", "t5"], spaces, conCwd) };
  assert.deepEqual(unparkMosaic(guardado, spaces, conCwd), { cols: forma.cols, slots: ["t4", "t5"] });
  // Tras reiniciar, otras direcciones: cada casilla busca la suya por la huella.
  const tras = { ...guardado, slots: ["t40", "t50"] };
  assert.deepEqual(unparkMosaic(tras, spaces, conCwd).slots, ["t4", "t5"]);
});

test("unparkMosaic: el automático se queda con las que encuentra; sin ninguna, null", () => {
  const auto = { cols: [{ w: 1, n: 1 }, { w: 1, n: 1 }], slots: ["t4", "t9"], auto: true };
  assert.deepEqual(unparkMosaic(auto, spaces, conCwd), { cols: [{ w: 1, n: 1 }], slots: ["t4"], auto: true });
  assert.equal(unparkMosaic({ ...auto, slots: ["t8", "t9"] }, spaces, conCwd), null);
  assert.equal(unparkMosaic(null, spaces, conCwd), null);
});

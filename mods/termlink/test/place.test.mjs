import { test } from "node:test";
import assert from "node:assert/strict";
import { sidePlan, bringable, otherProjects, newPane, SIDES, nextSide } from "../place.js";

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

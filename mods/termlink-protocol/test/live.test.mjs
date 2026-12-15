import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { enCurso, fijados, pinTarget, ronda, nextSince, openTarget, toggleTarget, stepAddr, ago, withMonitor, agentName, monitorable, rowClick, keyLabel, keyFor, deadMonitorStep, esperando, atenderTarget, HELP, helpRows } from "../live.js";

const ag = (address, status, seq = 0) => ({ address, status, seq });
const lista = [ag("t1", "idle"), ag("t2", "working", 5), ag("t3", "blocked", 1), ag("t4", "working", 9), ag("t5", "done")];

test("enCurso: bloqueados, trabajando y recién terminados, cada grupo en el orden de herdr", () => {
  assert.deepEqual(enCurso(lista).map((a) => a.address), ["t3", "t2", "t4", "t5"]);
});

test("enCurso no reordena por seq: el orden no salta cuando cambia un estado", () => {
  const l = [ag("t2", "working", 99), ag("t4", "working", 1)];
  assert.deepEqual(enCurso(l).map((a) => a.address), ["t2", "t4"]);
});

test("ronda: los mismos que enCurso pero en el orden fijo de herdr, para ◄ ►", () => {
  assert.deepEqual(ronda(lista).map((a) => a.address), ["t2", "t3", "t4", "t5"]);
});

test("nextSince: el tiempo sigue al pasar de trabajando a bloqueado", () => {
  const s1 = nextSince(new Map(), null, [ag("t2", "working")], 1000);
  const s2 = nextSince(s1, new Map([["t2", "working"]]), [ag("t2", "blocked")], 5000);
  assert.equal(s2.get("t2"), 1000);
  const s3 = nextSince(s2, new Map([["t2", "blocked"]]), [ag("t2", "working")], 9000);
  assert.equal(s3.get("t2"), 1000);
});

test("nextSince: al terminar cuenta desde que terminó; inactivos y cerrados salen", () => {
  const s1 = new Map([["t2", 1000], ["t9", 1000]]);
  const s2 = nextSince(s1, new Map([["t2", "working"], ["t9", "working"]]), [ag("t2", "done")], 7000);
  assert.equal(s2.get("t2"), 7000);
  assert.equal(s2.has("t9"), false);
  const s3 = nextSince(s2, new Map([["t2", "done"]]), [ag("t2", "idle")], 8000);
  assert.equal(s3.has("t2"), false);
  assert.equal(s1.get("t2"), 1000, "no toca el mapa de entrada");
});

test("stepAddr recorre con vuelta y arranca por la primera", () => {
  const l = ronda(lista);
  assert.equal(stepAddr(l, "t4", 1), "t5");
  assert.equal(stepAddr(l, "t5", 1), "t2");
  assert.equal(stepAddr(l, "t2", -1), "t5");
  assert.equal(stepAddr(l, "zz", 1), "t2");
  assert.equal(stepAddr(l, null, 1), "t2");
  assert.equal(stepAddr([], "t1", 1), null);
});

test("ago da ahora, minutos u horas", () => {
  assert.equal(ago(30e3), "ahora");
  assert.equal(ago(125e3), "2m");
  assert.equal(ago(3.7e6), "1h");
});

const arbol = () => ({
  id: "root", type: "column", children: [
    { id: "work-body", type: "row", children: [
      { id: "main", type: "block", content: { tab: "active" } },
      { id: "monitor", type: "column", hidden: true, children: [
        { id: "monitor-head", type: "block", content: { mod: "termlink-protocol", props: { role: "monitor" } } },
        { id: "monitor-term", type: "block", content: { terminal: "t1" } },
      ] },
    ] },
  ],
});
const nodo = (n, id) => n.id === id ? n : (n.children ?? []).map((c) => nodo(c, id)).find(Boolean) ?? null;

test("withMonitor muestra el monitor con la terminal pedida sin tocar el original", () => {
  const t = arbol();
  const antes = structuredClone(t);
  const r = withMonitor(t, "t7");
  assert.equal(nodo(r, "monitor").hidden, false);
  assert.deepEqual(nodo(r, "monitor-term").content, { terminal: "t7" });
  assert.deepEqual(t, antes);
});

test("withMonitor vuelve a poner el bloque de la terminal si herdr lo quitó", () => {
  // Al cerrarse la terminal que enseña un bloque, herdr borra el bloque del
  // layout: sin esto, el monitor se abría vacío para siempre.
  const t = arbol();
  const mon = nodo(t, "monitor");
  mon.children = mon.children.filter((c) => c.id !== "monitor-term");
  const r = withMonitor(t, "t7");
  assert.equal(nodo(r, "monitor").hidden, false);
  assert.deepEqual(nodo(r, "monitor-term"), { id: "monitor-term", type: "block", content: { terminal: "t7" } });
  // Tras la cabecera, como en el layout del repo.
  assert.deepEqual(nodo(r, "monitor").children.map((c) => c.id), ["monitor-head", "monitor-term"]);
  // Ocultarlo no inventa un bloque sin terminal.
  assert.equal(nodo(withMonitor(t, null), "monitor-term"), null);
});

test("withMonitor con null oculta el monitor y deja su terminal", () => {
  const t = withMonitor(arbol(), "t7");
  const r = withMonitor(t, null);
  assert.equal(nodo(r, "monitor").hidden, true);
  assert.deepEqual(nodo(r, "monitor-term").content, { terminal: "t7" });
});

test("agentName: proyecto y el título de la terminal, como en el DIRECTORIO", () => {
  const claude = { key: "claude", name: "Claude Code", icon: "icons/claude.svg", shell: false };
  assert.equal(agentName({ space_name: "Docs", pane_name: null, title: "✳ Dónde nos quedamos", program: claude }), "Docs · Dónde nos quedamos");
  assert.equal(agentName({ space_name: "Infra", pane_name: "api", title: "algo", program: claude }), "Infra · api");
  assert.equal(agentName({ space_name: "Infra", pane_name: null, title: "", program: claude }), "Infra · Claude Code");
  assert.equal(agentName({ space_name: "Docs", pane_name: null, title: "", program: null, app: "codex" }), "Docs · codex");
  assert.equal(agentName({ space_name: "Docs", pane_name: null, title: "", program: null, app: null }), "Docs · agente");
});

test("monitorable quita la terminal que ya tienes delante, salvo que sea la mostrada o la única", () => {
  const a = { address: "t1", focused: true }, b = { address: "t2", focused: false }, c = { address: "t3", focused: false };
  assert.deepEqual(monitorable([a, b, c], "t2").map((x) => x.address), ["t2", "t3"]);
  assert.deepEqual(monitorable([a, b], "t1").map((x) => x.address), ["t1", "t2"]);
  assert.deepEqual(monitorable([a], null).map((x) => x.address), ["t1"]);
  assert.equal(stepAddr(monitorable([a, b, c], "t3"), "t3", 1), "t2");
});

test("openTarget: la primera bloqueada que no tienes delante; si no hay, la primera en curso", () => {
  const f = (address, status, focused = false) => ({ address, status, focused });
  assert.equal(openTarget([f("t1", "working"), f("t2", "blocked", true), f("t3", "blocked")]), "t3");
  assert.equal(openTarget([f("t1", "idle"), f("t2", "working"), f("t3", "done")]), "t2");
  assert.equal(openTarget([f("t1", "blocked", true)]), "t1");
  assert.equal(openTarget([f("t1", "idle")]), null);
});

test("toggleTarget: cierra si el monitor está abierto, si no abre openTarget", () => {
  const l = [{ address: "t1", status: "working", focused: false }];
  assert.equal(toggleTarget(l, "t9"), null);
  assert.equal(toggleTarget(l, null), "t1");
});

const pin = (address, status, pinned = false, focused = false) => ({ address, status, pinned, focused });

test("fijados: las fijadas en el orden de herdr, estén como estén", () => {
  const l = [pin("t1", "idle", true), pin("t2", "working"), pin("t3", null, true), pin("t4", "blocked", true)];
  assert.deepEqual(fijados(l).map((a) => a.address), ["t1", "t3", "t4"]);
});

test("enCurso no repite las fijadas", () => {
  const l = [pin("t1", "working", true), pin("t2", "working")];
  assert.deepEqual(enCurso(l).map((a) => a.address), ["t2"]);
});

test("ronda: primero las fijadas (aunque estén paradas) y luego las en curso", () => {
  const l = [pin("t1", "working"), pin("t2", "idle", true), pin("t3", "idle"), pin("t4", "done", true), pin("t5", "blocked")];
  assert.deepEqual(ronda(l).map((a) => a.address), ["t2", "t4", "t1", "t5"]);
});

test("pinTarget: la terminal en la que estás y si hay que fijarla o soltarla", () => {
  assert.deepEqual(pinTarget([pin("t1", "idle"), pin("t2", "working", false, true)], { terminal: "t2" }), { terminal: "t2", pinned: true });
  assert.deepEqual(pinTarget([pin("t2", "working", true, true)], { terminal: "t2" }), { terminal: "t2", pinned: false });
  assert.equal(pinTarget([pin("t2", "idle")], { terminal: "t9" }), null, "no es un agente");
  assert.equal(pinTarget([pin("t2", "idle")], null), null);
});

test("rowClick: un clic abre en el monitor o lo cierra si ya la enseña", () => {
  assert.deepEqual(rowClick(1, null, "t2"), { monitor: "t2", focus: null });
  assert.deepEqual(rowClick(1, "t2", "t2"), { monitor: null, focus: null });
  assert.deepEqual(rowClick(1, "t5", "t2"), { monitor: "t2", focus: null });
});

test("rowClick: doble clic cierra el monitor y va a su panel, a pantalla completa", () => {
  // El primer clic ya la puso en el monitor: el segundo no debe cerrarlo sin más.
  assert.deepEqual(rowClick(2, "t2", "t2"), { monitor: null, focus: "t2" });
  assert.deepEqual(rowClick(3, null, "t2"), { monitor: null, focus: "t2" });
});

test("keyLabel: las teclas de keys.json como se leen", () => {
  assert.equal(keyLabel("ctrl-shift-m"), "Ctrl+Shift+M");
  assert.equal(keyLabel("alt-shift-left"), "Alt+Shift+←");
});

test("keyFor: la tecla del layout manda sobre la global; sin tecla, null", () => {
  const b = [
    { section: "global", keys: "ctrl-shift-x", action: "termlink-protocol.monitor" },
    { section: "layout:termlink-protocol", keys: "ctrl-shift-m", action: "termlink-protocol.monitor" },
  ];
  assert.equal(keyFor(b, "termlink-protocol.monitor"), "Ctrl+Shift+M");
  assert.equal(keyFor(b, "termlink-protocol.ir"), null);
});

test("deadMonitorStep: pasa a la siguiente, luego cierra y después deja de insistir", () => {
  assert.equal(deadMonitorStep(0), "next");
  assert.equal(deadMonitorStep(1), "close");
  assert.equal(deadMonitorStep(2), null);
  assert.equal(deadMonitorStep(9), null);
});

const sp = (address, status, since, extra = {}) => ({ address, status, since, ...extra });

test("esperando: bloqueados primero y luego terminados, cada grupo del que más lleva esperando", () => {
  const l = [sp("t1", "done", 300), sp("t2", "blocked", 500), sp("t3", "working", 100), sp("t4", "blocked", 200), sp("t5", "idle", 50), sp("t6", "done", 100)];
  assert.deepEqual(esperando(l).map((a) => a.address), ["t4", "t2", "t6", "t1"]);
});

test("esperando: las fijadas cuentan; sin hora van al final de su grupo", () => {
  const l = [sp("t1", "blocked", null), sp("t2", "blocked", 900, { pinned: true })];
  assert.deepEqual(esperando(l).map((a) => a.address), ["t2", "t1"]);
});

test("atenderTarget: sin estar en una que espera, la que más lleva esperando", () => {
  const l = [sp("t2", "blocked", 500), sp("t4", "blocked", 200)];
  assert.equal(atenderTarget(l, "t9"), "t4");
  assert.equal(atenderTarget(l, null), "t4");
});

test("atenderTarget: desde una que espera, la siguiente, con vuelta", () => {
  const l = [sp("t2", "blocked", 500), sp("t4", "blocked", 200), sp("t6", "done", 100)];
  assert.equal(atenderTarget(l, "t4"), "t2");
  assert.equal(atenderTarget(l, "t2"), "t6");
  assert.equal(atenderTarget(l, "t6"), "t4");
});

test("atenderTarget: la única que espera es la que tienes delante: null", () => {
  assert.equal(atenderTarget([sp("t4", "blocked", 200)], "t4"), null);
  assert.equal(atenderTarget([sp("t1", "working", 1)], null), null);
});

test("helpRows: cada acción con la tecla de keys.json; sin tecla, null", () => {
  const b = [
    { section: "layout:termlink-protocol", keys: "ctrl-shift-r", action: "termlink-protocol.atender" },
    { section: "global", keys: "ctrl-shift-p", action: "app.palette" },
  ];
  const rows = helpRows(b).flatMap((s) => s.rows);
  assert.equal(rows.find((r) => r.action === "termlink-protocol.atender").key, "Ctrl+Shift+R");
  assert.equal(rows.find((r) => r.action === "app.palette").key, "Ctrl+Shift+P");
  assert.equal(rows.find((r) => r.action === "termlink-protocol.monitor").key, null);
  assert.deepEqual(helpRows(b).map((s) => s.title), HELP.map(([t]) => t));
});

test("HELP: todas las órdenes de termlink-protocol de keys.json salen en la ayuda", () => {
  const ours = Object.values(JSON.parse(fs.readFileSync(new URL("../../../keys.json", import.meta.url), "utf8"))["layout:termlink-protocol"]);
  const listed = new Set(HELP.flatMap(([, rows]) => rows.map(([a]) => a)));
  for (const a of ours) assert.ok(listed.has(a), a);
});

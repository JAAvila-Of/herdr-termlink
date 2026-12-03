import { test } from "node:test";
import assert from "node:assert/strict";
import { enCurso, stepAddr, ago, withMonitor, agentName, monitorable } from "../live.js";

const ag = (address, status, seq = 0) => ({ address, status, seq });
const lista = [ag("t1", "idle"), ag("t2", "working", 5), ag("t3", "blocked", 1), ag("t4", "working", 9), ag("t5", "done")];

test("enCurso: solo trabajando o bloqueados, bloqueados primero y luego los más recientes", () => {
  assert.deepEqual(enCurso(lista).map((a) => a.address), ["t3", "t4", "t2"]);
});

test("stepAddr recorre con vuelta y arranca por la primera", () => {
  const l = enCurso(lista);
  assert.equal(stepAddr(l, "t4", 1), "t2");
  assert.equal(stepAddr(l, "t2", 1), "t3");
  assert.equal(stepAddr(l, "t3", -1), "t2");
  assert.equal(stepAddr(l, "zz", 1), "t3");
  assert.equal(stepAddr(l, null, 1), "t3");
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
        { id: "monitor-head", type: "block", content: { mod: "termlink", props: { role: "monitor" } } },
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

test("withMonitor con null oculta el monitor y deja su terminal", () => {
  const t = withMonitor(arbol(), "t7");
  const r = withMonitor(t, null);
  assert.equal(nodo(r, "monitor").hidden, true);
  assert.deepEqual(nodo(r, "monitor-term").content, { terminal: "t7" });
});

test("agentName: espacio y el nombre del panel, o el programa, o la app", () => {
  assert.equal(agentName({ space_name: "Infra", pane_name: "api", program: { key: "claude" }, app: "claude-code" }), "Infra · api");
  assert.equal(agentName({ space_name: "Infra", pane_name: null, program: { key: "claude" }, app: "claude-code" }), "Infra · claude");
  assert.equal(agentName({ space_name: "Docs", pane_name: null, program: null, app: "codex" }), "Docs · codex");
  assert.equal(agentName({ space_name: "Docs", pane_name: null, program: null, app: null }), "Docs · agente");
});

test("monitorable quita la terminal que ya tienes delante, salvo que sea la mostrada o la única", () => {
  const a = { address: "t1", focused: true }, b = { address: "t2", focused: false }, c = { address: "t3", focused: false };
  assert.deepEqual(monitorable([a, b, c], "t2").map((x) => x.address), ["t2", "t3"]);
  assert.deepEqual(monitorable([a, b], "t1").map((x) => x.address), ["t1", "t2"]);
  assert.deepEqual(monitorable([a], null).map((x) => x.address), ["t1"]);
  assert.equal(stepAddr(monitorable([a, b, c], "t3"), "t3", 1), "t2");
});

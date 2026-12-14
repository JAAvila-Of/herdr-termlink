import { test } from "node:test";
import assert from "node:assert/strict";
import { rng, eventLine, awayLine, reveal, typeDelay, glitch, noiseFrames, latestActivity, newActivity, activityLine } from "../chatter.js";

test("rng: misma semilla, misma secuencia; siempre en [0, 1)", () => {
  const a = rng(7), b = rng(7);
  for (let i = 0; i < 50; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test("eventLine: anuncia lo que pasa de verdad, el bloqueo en rojo", () => {
  assert.deepEqual(
    { text: eventLine("Docs · Dónde", "done").text, tone: eventLine("Docs · Dónde", "done").tone },
    { text: "ENTRANTE ▸ Docs · Dónde · HECHO.", tone: "fg" },
  );
  assert.equal(eventLine("Docs · Dónde", "blocked").tone, "blocked");
  assert.match(eventLine("Docs · Dónde", "blocked").text, /ESPERA RESPUESTA/);
  assert.equal(eventLine("x", "idle"), null);
});

test("reveal: lo escrito se ve, el rastro es basura y los espacios se respetan", () => {
  const r = rng(3);
  assert.equal(reveal("CANAL 07", 8, 3, r), "CANAL 07");
  assert.equal(reveal("CANAL 07", 0, 3, r), "");
  const out = reveal("CANAL 07", 7, 3, r);
  assert.equal(out.length, 7);
  assert.equal(out.slice(0, 4), "CANA");
  assert.equal(out[5], " ");
  assert.notEqual(out.slice(4), "L 0");
});

test("typeDelay: teletipo rápido y pausa en la puntuación", () => {
  const r = rng(9);
  for (let i = 0; i < 100; i++) {
    const d = typeDelay("A", r);
    assert.ok(d >= 6 && d <= 40, String(d));
  }
  assert.ok(typeDelay(".", rng(1)) >= 60);
});

test("glitch: cambia de 1 a 3 letras por basura, nunca los espacios", () => {
  const txt = "escribe un comando (ir a, nueva terminal)";
  for (let s = 1; s <= 50; s++) {
    const g = glitch(txt, rng(s));
    assert.equal(g.length, txt.length);
    const diff = [...txt].filter((ch, i) => ch !== g[i]).length;
    assert.ok(diff >= 1 && diff <= 3, String(diff));
    [...txt].forEach((ch, i) => { if (ch === " ") assert.equal(g[i], " "); });
  }
});

test("noiseFrames: el flujo corre un paso a la izquierda por fotograma y muta poco", () => {
  const fr = noiseFrames(48, rng(5));
  assert.equal(fr.length, 48);
  for (const f of fr) assert.equal([...f].length, 48);
  for (let i = 1; i < fr.length; i++) {
    const prev = [...fr[i - 1]], cur = [...fr[i]];
    const moved = [...prev.slice(1), prev[0]];
    const diff = cur.filter((ch, k) => ch !== moved[k]).length;
    assert.ok(diff <= 3, `fotograma ${i}: ${diff} cambios`);
  }
  // Mismo largo y semilla, mismos fotogramas: no reinicia la animación al redibujar.
  assert.deepEqual(noiseFrames(48, rng(5)), fr);
});

const who = (address, status, label = address) => ({ address, status, label });

test("awayLine: al volver, lo que terminó y quién te espera, con lo que tardaste", () => {
  const before = new Map([["t1", "working"], ["t2", "working"], ["t3", "blocked"]]);
  const l = awayLine(before, [who("t1", "done", "Docs · Guía"), who("t2", "blocked", "Web · API"), who("t3", "blocked")], 12 * 60e3);
  assert.equal(l.text, "MIENTRAS NO ESTABAS (12 MIN) · Docs · Guía TERMINÓ · 2 TE ESPERAN");
  assert.equal(l.tone, "blocked");
  const l2 = awayLine(before, [who("t1", "done"), who("t2", "done"), who("t3", "idle")], 3 * 60e3);
  assert.equal(l2.text, "MIENTRAS NO ESTABAS (3 MIN) · 2 TERMINARON");
  assert.equal(l2.tone, "fg");
});

test("awayLine: nada si fue un momento o si nada cambió que te importe", () => {
  const before = new Map([["t1", "working"]]);
  assert.equal(awayLine(before, [who("t1", "done")], 60e3), null);
  assert.equal(awayLine(before, [who("t1", "working")], 30 * 60e3), null);
  assert.equal(awayLine(new Map([["t1", "done"]]), [who("t1", "done")], 30 * 60e3), null);
});

// ---- lo que dicen los agentes

const labels = new Map([["t1", "Tienda · Carrito"], ["t2", "Docs · Guía"], ["t3", "Infra · Staging"]]);
const labelOf = (a) => labels.get(a) ?? null;
const reports = [
  { address: "t1", msg: "Leyendo src/carrito.ts", state: "working", at: 100 },
  { address: "t2", msg: "  Escribiendo\nla guía  ", state: "working", at: 300 },
  { address: "t3", msg: "¿Aplico el plan?", state: "blocked", at: 200 },
  { address: "t9", msg: "una shell sin agente", state: "working", at: 400 },
  { address: "t1b", msg: "", state: "working", at: 500 },
];

test("latestActivity: primero quien trabaja o espera, luego por lo reciente; en una línea y solo agentes con algo que decir", () => {
  const terminado = latestActivity([{ address: "t1", msg: "listo", state: "done", at: 900 }, { address: "t2", msg: "leyendo", state: "working", at: 10 }], labelOf);
  assert.deepEqual(terminado.map((a) => a.address), ["t2", "t1"]);
  const list = latestActivity(reports, labelOf);
  assert.deepEqual(list.map((a) => a.address), ["t2", "t3", "t1"]);
  assert.equal(list[0].msg, "Escribiendo la guía");
  assert.equal(list[0].label, "Docs · Guía");
  assert.equal(latestActivity([{ address: "t1", msg: "x".repeat(300), at: 1 }], labelOf)[0].msg.length, 160);
});

test("newActivity: solo los que cambiaron, del más viejo al más nuevo", () => {
  const list = latestActivity(reports, labelOf);
  const seen = new Map([["t1", "Leyendo src/carrito.ts"], ["t2", "antes"]]);
  assert.deepEqual(newActivity(seen, list).map((a) => a.address), ["t3", "t2"]);
  assert.deepEqual(newActivity(new Map(list.map((a) => [a.address, a.msg])), list), []);
});

test("activityLine: proyecto · tarea › mensaje, rojo si espera, apagada si ya no trabaja, y se queda", () => {
  const [docs, infra] = latestActivity(reports, labelOf);
  const l = activityLine(docs);
  assert.equal(l.text, "Docs · Guía › Escribiendo la guía");
  assert.equal(l.tone, "fg");
  assert.equal(l.sticky, true);
  assert.equal(l.address, "t2");
  assert.equal(activityLine(infra).tone, "blocked");
  assert.equal(activityLine({ ...docs, state: "done" }).tone, "mid");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mergeKeys, install, withOptions } from "./sync.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("withOptions: pone las opciones del repo y deja todo lo demás", () => {
  const mine = { id: "root", sidebar: 281, options: { vieja: {} } };
  const { layout, changed } = withOptions(mine, { calma: { kind: "switch" } });
  assert.equal(changed, true);
  assert.deepEqual(layout, { id: "root", sidebar: 281, options: { calma: { kind: "switch" } } });
  assert.deepEqual(mine.options, { vieja: {} }, "no muta el original");
  assert.equal(withOptions(layout, { calma: { kind: "switch" } }).changed, false);
});

test("withOptions: sin opciones en el repo, quita las que hubiera", () => {
  assert.deepEqual(withOptions({ id: "root", options: { calma: {} } }, undefined), { layout: { id: "root" }, changed: true });
  assert.equal(withOptions({ id: "root" }, undefined).changed, false);
});

const ours = { "layout:termlink": { "ctrl-shift-m": "termlink.monitor", "ctrl-shift-a": "termlink.fijar" } };

test("mergeKeys: añade las teclas que faltan y conserva las del usuario", () => {
  const mine = { global: { "alt-1": "space.select:1" } };
  const { merged, added, conflicts } = mergeKeys(mine, ours);
  assert.equal(merged.global["alt-1"], "space.select:1");
  assert.equal(merged["layout:termlink"]["ctrl-shift-m"], "termlink.monitor");
  assert.equal(added.length, 2);
  assert.deepEqual(conflicts, []);
  assert.equal(mine["layout:termlink"], undefined, "no muta el original");
});

test("mergeKeys: una tecla ocupada no se pisa", () => {
  const mine = { "layout:termlink": { "ctrl-shift-a": "otra.cosa", "ctrl-shift-m": "termlink.monitor" } };
  const { merged, added, conflicts } = mergeKeys(mine, ours);
  assert.equal(merged["layout:termlink"]["ctrl-shift-a"], "otra.cosa");
  assert.deepEqual(added, []);
  assert.equal(conflicts.length, 1);
});

test("install: copia mod, temas y layout en un herdr vacío, y respeta el layout ya instalado", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "herdr-home-"));
  try {
    install({ home, log: () => {} });
    for (const f of ["mods/termlink/main.js", "themes/termlink.json", "layouts/termlink.json", "keys.json"]) {
      assert.ok(fs.existsSync(path.join(home, f)), f);
    }
    // herdr reescribe su copia del layout: una segunda instalación no la pisa.
    fs.writeFileSync(path.join(home, "layouts/termlink.json"), "{\"mio\":true}");
    // Lo que genera herdr dentro del mod sobrevive; lo que sobra se borra.
    fs.writeFileSync(path.join(home, "mods/termlink/herdr.d.ts"), "//");
    fs.writeFileSync(path.join(home, "mods/termlink/viejo.js"), "//");
    install({ home, log: () => {} });
    // Solo se le llevan las opciones (Ajustes > Aspecto); lo demás sigue siendo suyo.
    const repoOpts = JSON.parse(fs.readFileSync(path.join(REPO, "layouts/termlink.json"), "utf8")).options;
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(home, "layouts/termlink.json"), "utf8")), { mio: true, options: repoOpts });
    assert.ok(fs.existsSync(path.join(home, "mods/termlink/herdr.d.ts")));
    assert.ok(!fs.existsSync(path.join(home, "mods/termlink/viejo.js")));
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

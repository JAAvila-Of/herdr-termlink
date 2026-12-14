// Rehace preview.png (modo oscuro) y preview-claro.png (modo claro) con el modo
// demo, sin proyectos ni conversaciones reales:
//
//   node tools/capturas.mjs
//
// Usa la ventana de herdr abierta durante unos segundos: instala el layout del
// repo, crea un espacio temporal "tienda-web" con dos terminales de ejemplo
// (tools/demo), activa el modo demo y cambia la apariencia. Al acabar, también
// si algo falla, borra el espacio, vuelve al proyecto en el que estabas y deja tu
// layout y tu settings.json como estaban.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { herdrHome, install } from "./sync.mjs";
import { SAY_EVERY } from "../mods/termlink-protocol/demo.js";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = herdrHome();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function herdr(...args) {
  return execFileSync("herdr-app", args, { encoding: "utf8", env: process.env });
}
const run = (name, args = {}) => herdr("do", name, JSON.stringify(args));
const world = () => JSON.parse(herdr("ls"));

function keep(file) {
  const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  return () => (text === null ? fs.rmSync(file, { force: true }) : fs.writeFileSync(file, text));
}

async function main() {
  const layoutFile = path.join(HOME, "layouts", "termlink-protocol.json");
  const settingsFile = path.join(HOME, "settings.json");
  const restoreLayout = keep(layoutFile);
  const restoreSettings = keep(settingsFile);
  const prevLayout = JSON.parse(herdr("status")).layout;
  const before = world();
  const back = before.spaces.find((s) => s.active)?.id;
  const known = new Set(before.spaces.map((s) => s.id));
  const folder = path.join(os.tmpdir(), "herdr-termlink-protocol-demo", "tienda-web");
  fs.mkdirSync(folder, { recursive: true });
  let demoSpace = null, demoOn = false;

  try {
    install({ home: HOME, log: () => {} });
    // Los avisos de herdr (un agente tuyo que termina) podrían salir en la foto:
    // durante la captura los recibe el mod, que los cierra al momento.
    const layout = JSON.parse(fs.readFileSync(path.join(REPO, "layouts", "termlink-protocol.json"), "utf8"));
    fs.writeFileSync(layoutFile, JSON.stringify({ ...layout, toast: "termlink-protocol" }, null, 2));
    run("layout.switch", { name: "termlink-protocol" });

    run("space.new", { name: "tienda-web", folder, tab: "api", argv: ["node", path.join(REPO, "tools", "demo", "agente.mjs")] });
    await wait(1500);
    demoSpace = world().spaces.find((s) => !known.has(s.id));
    if (!demoSpace) throw new Error("no se creó el espacio de ejemplo");
    const left = demoSpace.tabs[0].terminals[0].pane;
    run("pane.rename", { pane: left, name: "claude" });
    run("pane.split", { direction: "right", pane: left, argv: ["node", path.join(REPO, "tools", "demo", "shell.mjs")] });
    await wait(1200);
    const right = world().spaces.find((s) => s.id === demoSpace.id).tabs[0].terminals.find((t) => t.pane !== left).pane;
    run("pane.rename", { pane: right, name: "pwsh" });
    run("pane.focus", { pane: left });

    run("termlink-protocol.demo");
    demoOn = true;
    // La primera terminal de un espacio nuevo tarda en enseñar lo que imprime.
    await wait(5000);

    const settings = JSON.parse(fs.readFileSync(settingsFile, "utf8"));
    for (const [appearance, file] of [["dark", "preview.png"], ["light", "preview-claro.png"]]) {
      fs.writeFileSync(settingsFile, JSON.stringify({ ...settings, appearance }, null, 2));
      await wait(2500);
      // La línea de abajo escribe lo que dicen los agentes de la demo, que
      // cambian cada SAY_EVERY ms: la foto, 5 s después de un cambio, cuando
      // la línea nueva ya está escrita y quieta.
      await wait((SAY_EVERY + 5000 - (Date.now() % SAY_EVERY)) % SAY_EVERY);
      herdr("shot", path.join(REPO, file));
      console.log(`${file} (${appearance === "dark" ? "oscuro" : "claro"})`);
    }
  } finally {
    restoreSettings();
    if (demoOn) run("termlink-protocol.demo");
    if (demoSpace) run("space.close", { id: demoSpace.id, confirmed: true });
    if (back) run("space.select", { id: back });
    restoreLayout();
    if (prevLayout && prevLayout !== "termlink-protocol") run("layout.switch", { name: prevLayout });
    // Las terminales del espacio cerrado tardan un momento en soltar la carpeta.
    fs.rmSync(path.dirname(folder), { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });

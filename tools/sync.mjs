// Instala termlink-protocol en herdr copiando los archivos de este repo a su carpeta
// (~/.config/herdr-app, o $HERDR_APP_HOME).
//
//   node tools/sync.mjs            copia mod, temas y atajos; el layout solo si falta
//                                  (si ya está, solo le lleva las opciones de Ajustes > Aspecto)
//   node tools/sync.mjs --watch    lo mismo, y sigue copiando cada cambio (desarrollo)
//   node tools/sync.mjs --layout   también sobrescribe layouts/termlink-protocol.json
//
// herdr no sigue enlaces (junction/symlink) al vigilar sus mods, por eso se copia:
// al llegar el archivo a su carpeta, herdr recarga en vivo.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NAME = "termlink-protocol";
// Lo que herdr genera dentro de cada mod: ni se copia ni se borra.
const GENERATED = new Set(["gpui-kit.d.ts", "herdr.d.ts", "__pycache__"]);

export function herdrHome(env = process.env) {
  return env.HERDR_APP_HOME || path.join(os.homedir(), ".config", "herdr-app");
}

/** Añade a `mine` las teclas de `ours` que falten. Una tecla que el usuario ya
 *  usa para otra cosa no se toca: se devuelve en `conflicts`. */
export function mergeKeys(mine, ours) {
  const merged = structuredClone(mine ?? {});
  const added = [], conflicts = [];
  for (const [section, keys] of Object.entries(ours)) {
    merged[section] ??= {};
    for (const [key, action] of Object.entries(keys)) {
      const have = merged[section][key];
      if (have === undefined) { merged[section][key] = action; added.push(`${section} ${key}`); }
      else if (have !== action) conflicts.push(`${section} ${key}: tuya "${have}", termlink-protocol "${action}"`);
    }
  }
  return { merged, added, conflicts };
}

/** El layout instalado con las opciones (Ajustes > Aspecto) del repo. Son
 *  declaraciones, no preferencias: lo que elige el usuario va a settings.json,
 *  y el resto del layout (anchos, monitor, tema) sigue siendo suyo. */
export function withOptions(mine, options) {
  const same = JSON.stringify(mine.options) === JSON.stringify(options);
  if (same) return { layout: mine, changed: false };
  const layout = structuredClone(mine);
  if (options === undefined) delete layout.options;
  else layout.options = structuredClone(options);
  return { layout, changed: true };
}

/** El layout instalado con el mod de avisos del repo (`"toast"`): también es
 *  una declaración del layout, no algo que elija el usuario. */
export function withToast(mine, toast) {
  if (mine.toast === toast) return { layout: mine, changed: false };
  const layout = structuredClone(mine);
  if (toast === undefined) delete layout.toast;
  else layout.toast = toast;
  return { layout, changed: true };
}

const digest = (file) => createHash("sha1").update(fs.readFileSync(file)).digest("hex");

/** Copia `src` en `dst` solo si cambió. Devuelve true si escribió. */
function copyIfChanged(src, dst) {
  if (fs.existsSync(dst) && digest(src) === digest(dst)) return false;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  return true;
}

function walk(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (GENERATED.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, base));
    else out.push(path.relative(base, full));
  }
  return out;
}

/** Deja `dst` igual que `src`, sin tocar lo que genera herdr. */
function mirror(src, dst, log) {
  const files = new Set(walk(src));
  for (const rel of files) if (copyIfChanged(path.join(src, rel), path.join(dst, rel))) log(`copiado  ${rel}`);
  if (!fs.existsSync(dst)) return;
  for (const rel of walk(dst)) {
    if (!files.has(rel)) { fs.rmSync(path.join(dst, rel)); log(`borrado  ${rel}`); }
  }
}

function themes() {
  return fs.readdirSync(path.join(REPO, "themes")).filter((f) => f.startsWith(NAME) && f.endsWith(".json"));
}

export function install({ home = herdrHome(), layout = false, log = console.log } = {}) {
  if (!fs.existsSync(home)) throw new Error(`No encuentro herdr en ${home} (¿está instalado? HERDR_APP_HOME elige otra carpeta)`);
  mirror(path.join(REPO, "mods", NAME), path.join(home, "mods", NAME), (m) => log(`mod      ${m}`));
  for (const t of themes()) if (copyIfChanged(path.join(REPO, "themes", t), path.join(home, "themes", t))) log(`tema     ${t}`);

  // La vista previa del selector es del repo y se copia siempre; el layout, solo si falta.
  const svg = `${NAME}.svg`;
  if (copyIfChanged(path.join(REPO, "layouts", svg), path.join(home, "layouts", svg))) log(`layout   ${svg}`);
  const layoutDst = path.join(home, "layouts", `${NAME}.json`);
  if (layout || !fs.existsSync(layoutDst)) {
    if (copyIfChanged(path.join(REPO, "layouts", `${NAME}.json`), layoutDst)) log(`layout   ${NAME}.json`);
  } else {
    const ours = JSON.parse(fs.readFileSync(path.join(REPO, "layouts", `${NAME}.json`), "utf8"));
    const opts = withOptions(JSON.parse(fs.readFileSync(layoutDst, "utf8")), ours.options);
    const toast = withToast(opts.layout, ours.toast);
    if (opts.changed || toast.changed) {
      fs.writeFileSync(layoutDst, JSON.stringify(toast.layout, null, 2) + "\n");
      if (opts.changed) log("layout   opciones de Ajustes > Aspecto");
      if (toast.changed) log("layout   avisos con el aspecto del layout");
    }
  }

  const keysFile = path.join(home, "keys.json");
  const mine = fs.existsSync(keysFile) ? JSON.parse(fs.readFileSync(keysFile, "utf8")) : {};
  const { merged, added, conflicts } = mergeKeys(mine, JSON.parse(fs.readFileSync(path.join(REPO, "keys.json"), "utf8")));
  if (added.length) { fs.writeFileSync(keysFile, JSON.stringify(merged, null, 2) + "\n"); log(`atajos   ${added.join(", ")}`); }
  for (const c of conflicts) log(`atajo ocupado, no se cambia: ${c}`);
}

function watch(home) {
  const roots = [path.join(REPO, "mods", NAME), path.join(REPO, "themes"), path.join(REPO, "layouts")];
  let timer = null;
  const run = () => { timer = null; try { install({ home, log: (m) => console.log(`${new Date().toLocaleTimeString()}  ${m}`) }); } catch (e) { console.error(e.message); } };
  for (const dir of roots) {
    fs.watch(dir, { recursive: true }, (_ev, file) => {
      if (file && file.split(/[\\/]/).some((p) => GENERATED.has(p))) return;
      clearTimeout(timer);
      timer = setTimeout(run, 120);
    });
  }
  console.log(`Vigilando ${path.relative(process.cwd(), REPO) || "."} → ${home} (Ctrl+C para salir)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = new Set(process.argv.slice(2));
  const home = herdrHome();
  try {
    install({ home, layout: args.has("--layout") });
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
  if (args.has("--watch")) watch(home);
  else console.log(`termlink-protocol instalado en ${home}. Actívalo con Ctrl+Shift+L o: herdr-app do layout.switch --name ${NAME}`);
}

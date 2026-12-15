// Lo que el mod sabe de herdr (proyectos, terminales, agentes, foco), pasando por
// el modo demo: activo, todo sale de demo.js en vez de herdr. Los roles importan
// estas funciones de aquí, no de "herdr".

import { spaces as realSpaces, panes as realPanes, agents as realAgents, focused as realFocused, terminals as realTerminals, shared, setShared } from "herdr";
import { demoWorld, demoPane } from "./demo.js";

const KEY = "termlink-protocol.demo";

export const demoOn = () => Boolean(shared(KEY));
export const toggleDemo = () => setShared(KEY, !demoOn());

// Un mundo por segundo basta: los tiempos de ejemplo cuentan en minutos.
let cache = null, cacheAt = 0;
export function demo() {
  const now = Date.now();
  if (!cache || now - cacheAt > 1000) { cache = demoWorld(now); cacheAt = now; }
  return cache;
}

export const spaces = () => (demoOn() ? demo().spaces : realSpaces());
export const panes = () => (demoOn() ? demo().panes : realPanes());
export const agents = () => (demoOn() ? demo().agents : realAgents());
export const focused = () => (demoOn() ? demo().focused : realFocused());

/** Lo que herdr sabe de cada terminal y no está en agents(): cuándo se abrió
 *  (`created`, ms) y sus tareas en segundo plano (`subtasks`: [{ id, title, state }]). */
export const terminalsInfo = () => (demoOn() ? demo().terminals : realTerminals().map((t) => ({
  address: t.address,
  created: t.created_ms ?? null,
  subtasks: Object.entries(t.records ?? {}).filter(([, r]) => r?.title).map(([id, r]) => ({ id, title: r.title, state: r.state ?? null })),
})));

/** Lo último que dice cada agente (el mensaje que reporta a herdr):
 *  [{ address, msg, state, at }]. Las terminales sin mensaje no salen. */
export const reports = () => (demoOn() ? demo().reports : realTerminals()
  .filter((t) => t.report?.msg)
  .map((t) => ({ address: t.address, msg: t.report.msg, state: t.report.state ?? null, at: t.status_ms ?? 0 })));

/** La cabecera de un panel real: en modo demo, con la carpeta, rama y estado del
 *  panel de ejemplo del mismo nombre, para que encaje con la barra lateral. */
export function paneView(p) {
  if (!p || !demoOn()) return p;
  const d = demoPane(demo(), p.name);
  return d ? { ...p, cwd: d.cwd, branch: d.branch, status: d.status } : p;
}

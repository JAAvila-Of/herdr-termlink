// Lógica pura de EN CURSO y del monitor, sin imports para poder probarla con
// node --test (mods/termlink/test/live.test.mjs).

const PRIO = { blocked: 0, working: 1 };

/** Agentes trabajando o bloqueados: bloqueados primero, luego el cambio más reciente. */
export function enCurso(agents) {
  return agents
    .filter((a) => a.status in PRIO)
    .sort((a, b) => PRIO[a.status] - PRIO[b.status] || b.seq - a.seq);
}

/** La dirección siguiente (dir 1) o anterior (-1) con vuelta; sin actual, la primera. */
export function stepAddr(list, current, dir) {
  if (!list.length) return null;
  const i = list.findIndex((a) => a.address === current);
  if (i < 0) return list[0].address;
  return list[(i + dir + list.length) % list.length].address;
}

/** Tiempo corto: "ahora", "3m", "1h". */
export function ago(ms) {
  if (ms < 60e3) return "ahora";
  if (ms < 3600e3) return `${Math.floor(ms / 60e3)}m`;
  return `${Math.floor(ms / 3600e3)}h`;
}

/** Copia del layout con el monitor mostrando `address`, u oculto si es null. */
export function withMonitor(tree, address) {
  const copy = JSON.parse(JSON.stringify(tree));
  const walk = (n) => {
    if (n.id === "monitor") n.hidden = address == null;
    if (n.id === "monitor-term" && address != null) n.content = { terminal: address };
    (n.children ?? []).forEach(walk);
  };
  walk(copy);
  return copy;
}

/** "espacio · nombre del panel" (o programa, o app) de un agente. */
export function agentName(a) {
  return `${a.space_name} · ${a.pane_name ?? a.program?.key ?? a.app ?? "agente"}`;
}

/** Candidatas para el monitor: sin la terminal que ya tienes delante, salvo que
 *  sea la que enseña ahora o no quede otra. */
export function monitorable(list, current) {
  const rest = list.filter((a) => !a.focused || a.address === current);
  return rest.length ? rest : list;
}

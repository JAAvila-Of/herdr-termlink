// Datos de ejemplo para el modo demo (`herdr-app do termlink-protocol.demo`; se apaga al arrancar):
// proyectos, terminales y agentes inventados con la misma forma que los de herdr,
// para enseñar el layout (capturas, la tienda) sin proyectos ni conversaciones
// reales. Puro: sin imports de herdr.

const prog = {
  claude: { key: "claude", name: "Claude Code", icon: "icons/claude.svg", tint: false, tile: null, color: null, shell: false, agent: true },
  codex: { key: "codex", name: "Codex", icon: "icons/codex.svg", tint: false, tile: null, color: null, shell: false, agent: true },
  pi: { key: "pi", name: "Pi", icon: "icons/pi.svg", tint: true, tile: null, color: null, shell: false, agent: true },
  shell: { key: "shell", name: "pwsh", icon: "icons/shell.svg", tint: true, tile: null, color: null, shell: true, agent: false },
};

// [proyecto, rama, [[pestaña con nombre o null, [[nombre, programa, título, estado, fijada, min]]]]]
const PLAN = [
  ["tienda-web", "main", [
    ["api", [["claude", "claude", "Refactor del carrito", "working", false, 4], ["pwsh", "shell", "npm test", null, false, 0]]],
    [null, [[null, "codex", "Migrar tests a vitest", "blocked", false, 2]]],
    [null, [[null, "pi", "Revisar PR #42", "done", false, 1]]],
  ]],
  ["docs", "guia", [[null, [[null, "claude", "Guía de instalación", "working", true, 12]]]]],
  ["infra", "staging", [[null, [[null, "codex", "Desplegar staging", "blocked", false, 6]]]]],
  ["app-movil", "login", [[null, [[null, "pi", "Corregir el login", "done", false, 9]]]]],
  ["notas", null, [[null, [[null, "shell", "", null, false, 0]]]]],
];

const URGENCY = ["blocked", "done", "working", "idle"];
const worst = (list) => URGENCY.find((s) => list.includes(s)) ?? null;

// Lo que va diciendo cada agente de ejemplo (por su título): los que trabajan
// cambian de mensaje cada SAY_EVERY ms, cada uno desfasado SAY_SHIFT ms del
// anterior; los demás dicen siempre lo mismo.
const SAY_EVERY = 15000;
const SAY_SHIFT = 7000;
const SAYS = {
  "Refactor del carrito": ["Leyendo src/carrito.ts", "Editando el cálculo del cupón", "Ejecutando npm test", "120 pruebas en verde; reviso el total"],
  "Migrar tests a vitest": ["¿Permito ejecutar npx vitest --run?"],
  "Revisar PR #42": ["Dejé dos comentarios en el PR #42"],
  "Guía de instalación": ["Escribiendo la sección de requisitos", "Comprobando los enlaces de la guía", "Leyendo docs/instalar.md"],
  "Desplegar staging": ["¿Aplico el plan de staging? (3 cambios)"],
  "Corregir el login": ["Login corregido; las pruebas pasan"],
};

/** El mundo de ejemplo en el instante `now` (ms): { spaces, panes, agents, focused, log, reports, terminals }.
 *  El primer proyecto está desplegado y su primera terminal tiene el foco. */
export function demoWorld(now = Date.now()) {
  const spaces = [], panes = [], agents = [];
  let t = 0, seq = 0;
  PLAN.forEach(([name, branch, tabs], si) => {
    const sid = `demo-s${si + 1}`;
    const space = { id: sid, index: si + 1, name, named: true, folder: `~/${name}`, machine: null, branch, active: si === 0, status: null, tabs: [] };
    tabs.forEach(([tabName, list], ti) => {
      const tid = `${sid}-t${ti + 1}`;
      const tab = { id: tid, index: ti + 1, name: tabName ?? String(ti + 1), named: Boolean(tabName), active: si === 0 && ti === 0, settled: false, status: null };
      list.forEach(([paneName, key, title, status, pinned, mins], pi) => {
        const address = `d${++t}`;
        const pane = `${tid}-p${pi + 1}`;
        const focused = si === 0 && ti === 0 && pi === 0;
        const program = prog[key];
        panes.push({ pane, terminal: address, tab: tid, title, name: paneName, cwd: `~/${name}`, branch, status, app: program.agent ? key : null, program, focused, zoomed: false, movable: true });
        if (status) {
          agents.push({
            address, pane, space: sid, space_name: name, tab: tid, tab_index: ti + 1, tab_name: tab.name,
            status, since: now - mins * 60_000, app: key, program, title, pane_name: paneName, seq: ++seq, pinned, focused,
          });
        }
      });
      tab.status = worst(panes.filter((p) => p.tab === tid).map((p) => p.status));
      space.tabs.push(tab);
    });
    space.status = worst(space.tabs.map((x) => x.status));
    spaces.push(space);
  });
  const first = panes[0];
  const focused = { space: spaces[0].id, tab: first.tab, pane: first.pane, terminal: first.terminal, shown: null, agent: first.terminal, cwd: first.cwd };
  const who = (address) => agents.find((a) => a.address === address);
  const log = [
    { who: who("d6"), what: "conectado", tone: "mid" },
    { who: who("d4"), what: "HECHO.", tone: "fg" },
    { who: who("d3"), what: "ACCESO DENEGADO.", tone: "blocked" },
    { who: who("d7"), what: "ACCESO DENEGADO.", tone: "blocked" },
    { who: who("d1"), what: "trabajando", tone: "mid" },
  ];
  const reports = agents.flatMap((a, i) => {
    const says = SAYS[a.title];
    if (!says) return [];
    const slot = Math.floor((now + i * SAY_SHIFT) / SAY_EVERY);
    const msg = a.status === "working" ? says[(slot + i) % says.length] : says[0];
    return [{ address: a.address, msg, state: a.status, at: a.status === "working" ? slot * SAY_EVERY - i * SAY_SHIFT : a.since }];
  });
  // Cuánto llevan abiertas y sus subagentes, para las transmisiones.
  const SUB = { "Refactor del carrito": [["a7f3c2e1", "Revisar los tipos del carrito"]], "Guía de instalación": [["b19e04aa", "Buscar enlaces rotos"]] };
  const terminals = agents.map((a, i) => ({
    address: a.address,
    created: now - (60 + i * 45) * 60_000,
    subtasks: (SUB[a.title] ?? []).map(([id, title]) => ({ id, title, state: "working" })),
  }));
  return { spaces, panes, agents, focused, log, reports, terminals };
}

/** Lo que la cabecera de un panel real del espacio demo debe enseñar: el panel de
 *  ejemplo con su mismo nombre en la pestaña con foco, o null. */
export function demoPane(world, name) {
  if (!name) return null;
  return world.panes.find((p) => p.tab === world.focused.tab && p.name === name) ?? null;
}

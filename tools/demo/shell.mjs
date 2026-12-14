// Terminal de ejemplo para las capturas del modo demo: una shell inventada que
// pasa los tests. Imprime y se queda quieta hasta que se cierra su terminal.
const E = (n) => `\x1b[${n}m`;
const dim = (s) => `${E(90)}${s}${E(0)}`, ok = (s) => `${E(32)}${s}${E(0)}`, hi = (s) => `${E(1)}${s}${E(0)}`;
const prompt = `${ok("PS")} ~/tienda-web${hi(">")} `;
const lines = [
  `${prompt}npm test`,
  "",
  dim("> tienda-web@1.4.0 test"),
  dim("> vitest run"),
  "",
  ` ${ok("✓")} tests/carrito.test.ts ${dim("(24)")}`,
  ` ${ok("✓")} tests/pagos.test.ts ${dim("(31)")}`,
  ` ${ok("✓")} tests/envios.test.ts ${dim("(18)")}`,
  ` ${ok("✓")} tests/cuentas.test.ts ${dim("(27)")}`,
  ` ${ok("✓")} tests/catalogo.test.ts ${dim("(28)")}`,
  "",
  ` ${dim("Test Files")}  ${ok("5 passed")} ${dim("(5)")}`,
  `      ${dim("Tests")}  ${ok("128 passed")} ${dim("(128)")}`,
  `   ${dim("Duration")}  2.41s`,
  "",
  prompt,
];
// Al dividir el panel la terminal cambia de tamaño y puede perder lo impreso:
// se redibuja entonces y cada pocos segundos.
const draw = () => process.stdout.write("\x1b[2J\x1b[H" + lines.join("\r\n"));
draw();
process.stdout.on("resize", draw);
setInterval(draw, 2000);

// Terminal de ejemplo para las capturas del modo demo: una sesión de agente
// inventada. Imprime y se queda quieta hasta que se cierra su terminal.
const E = (n) => `\x1b[${n}m`;
const dim = (s) => `${E(90)}${s}${E(0)}`, ok = (s) => `${E(32)}${s}${E(0)}`, bad = (s) => `${E(31)}${s}${E(0)}`, hi = (s) => `${E(1)}${s}${E(0)}`;
const lines = [
  `${hi(">")} arregla el test del carrito que falla`,
  "",
  `${ok("●")} Leyendo src/carrito.ts y tests/carrito.test.ts`,
  `${ok("●")} El cupón se descontaba dos veces del total.`,
  "",
  `  ${hi("src/carrito.ts")}`,
  `  ${dim("41")}    const base = sumar(lineas);`,
  `  ${dim("42")} ${bad("-  return aplicar(aplicar(base, cupon), cupon);")}`,
  `  ${dim("42")} ${ok("+  return aplicar(base, cupon);")}`,
  "",
  `${ok("●")} Ejecutando la suite…`,
  `  ${ok("✓")} 128 pruebas ${dim("·")} 0 fallos ${dim("·")} 2,4 s`,
  "",
  `${ok("●")} Listo: el total ya no descuenta el cupón dos veces.`,
  `  ¿Abro un PR con el cambio?`,
];
// Al dividir el panel la terminal cambia de tamaño y puede perder lo impreso:
// se redibuja entonces y cada pocos segundos.
const draw = () => process.stdout.write("\x1b[2J\x1b[H" + lines.join("\r\n") + "\r\n");
draw();
process.stdout.on("resize", draw);
setInterval(draw, 2000);

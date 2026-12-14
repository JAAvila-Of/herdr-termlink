"""Comprueba los contrastes mínimos de los temas Termlink Protocol contra su fondo.

Uso: python contrast.py themes/termlink-protocol.json [themes/termlink-protocol-ambar.json ...]
Sale con 1 e imprime cada fallo si alguno no cumple.
"""
import json
import sys

# (ruta en el JSON, mínimo)
MINIMOS = [
    (("foreground",), 10),
    (("colors", "terminal_foreground"), 10),
    (("colors", "muted"), 7),
    (("ansi", 8), 7),
    (("colors", "dim"), 4.5),
    (("colors", "border"), 3),
]


def luminancia(hexa):
    h = hexa.lstrip("#")[:6]
    canal = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (canal(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contraste(a, b):
    la, lb = luminancia(a), luminancia(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def revisar(ruta):
    tema = json.load(open(ruta, encoding="utf-8"))
    fondo = tema["background"]
    fallos = []
    for camino, minimo in MINIMOS:
        valor = tema
        for paso in camino:
            valor = valor[paso]
        c = contraste(valor, fondo)
        if c < minimo:
            fallos.append(f"{ruta}: {'.'.join(map(str, camino))} {valor} = {c:.2f}:1 < {minimo}:1")
    return fallos


if __name__ == "__main__":
    fallos = [f for ruta in sys.argv[1:] for f in revisar(ruta)]
    print("\n".join(fallos) if fallos else "OK: todos los contrastes cumplen")
    sys.exit(1 if fallos else 0)

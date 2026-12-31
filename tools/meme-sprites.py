"""Draws Meme's sprite sheet: python3 tools/meme-sprites.py  ->  images/meme-sprites.png
One cell is one pixel. Every frame faces left and stands on the same ground line; ask.js mirrors it."""
import math, os, struct, sys, zlib

W, H, GROUND = 38, 34, 30
TOP = 2  # rows above y = 0, for the ears
COLORS = dict(K="1c1918", W="fffdf8", S="dcd4cc", G="918a86", P="9a6a62", D="35302f", L="565050",
              E="1c1110", H="ffffff", N="1c1918", M="cdc4bd", T="e58f8b", Z="66665f")

HEAD = """
..KKK...............
.KGGGK..............
.KGPPGK.............
KGPPPGK......KKKK...
KGPPPGK.....KDDDDK..
KGPPPGK.....KDLLDDK.
KGPPPGKKKKKKDDDLLDDK
.KGPPGWWWWWWDDDDLDDK
.KGGPGWWWDDWWDDDDLDK
..KGWWWWWWDWWWGDDDDK
..KWWWWWWWWWWWGGDDK.
..KWWEWWWWWWWEWGGK..
..KWEHEWNNNWEHEGGK..
..KWEEEWNNNWEEEGGK..
..KWWWWMMNMMWWWWSK..
..KWMMMMMKMMMMMWSK..
..KSMMMKKMKKMMSSSK..
...KSMKMMMMMKMSSK...
....KKSSSSSSSSKK....
......KKKKKKKK......
""".strip("\n").split("\n")


def head(eyes="open", mouth="shut"):
    g = {(x, y - TOP): c for y, row in enumerate(HEAD) for x, c in enumerate(row) if c != "."}
    if eyes == "shut":
        for left in (4, 12):
            for y in range(9, 12):
                for x in range(left, left + 3): g[x, y] = "W"
            for x in range(left, left + 3): g[x, 11] = "K"
    if mouth == "open":
        for x in range(7, 12): g[x, 15] = "K"
        for x in (8, 9, 10): g[x, 15] = g[x, 16] = "T"
        g[7, 16] = g[11, 16] = "K"
        for x in (8, 9, 10): g[x, 17] = "K"
    return g


def ellipse(cx, cy, rx, ry, c="W", n=2):
    """n above 2 gives a fuller shape with flatter sides."""
    return {(x, y): c for x in range(W) for y in range(H) if abs((x + .5 - cx) / rx) ** n + abs((y + .5 - cy) / ry) ** n <= 1}


def leg(x0, y0, x1, y1, c="W", width=4):
    """A stubby leg from hip to paw; the paw points left."""
    g = {}
    for i in range(41):
        t = i / 40
        x, y = round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t)
        for k in range(width): g[x + k, y] = c
    for k in range(-1, width): g[x1 + k, y1] = c
    return g


def outline(g):
    out = {}
    for x, y in g:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + a, y + b) not in g: out[x + a, y + b] = "K"
    return {**out, **g}


def paste(base, part, dx=0, dy=0):
    for (x, y), c in part.items(): base[x + dx, y + dy] = c


def shade(g, under):
    """Shadow along the belly, and the grey flecks on Meme's back."""
    for (x, y) in list(g):
        if g[x, y] == "W" and (x, y + 1) not in g and y < under: g[x, y] = "S"


FLECKS = ((21, 16), (24, 15), (27, 17), (23, 18), (29, 19), (26, 20))


def standing(legs, bob=0, eyes="open", mouth="shut", head_at=(1, 2), tail=0):
    """legs: paw offsets (dx, lift) for near front, near hind, far front, far hind."""
    g = {}
    nf, nh, ff, fh = legs
    paw = GROUND - 1
    paste(g, outline({**leg(17, 21, 17 + ff[0], paw - ff[1], "S"), **leg(24, 21, 24 + fh[0], paw - fh[1], "S")}))
    body = ellipse(22.3, 19 + bob, 12.4, 6.4, n=2.7)
    body.update({(34, 16 + bob - tail): "W", (34, 17 + bob): "W", (33, 16 + bob): "W", (35, 15 + bob - tail): "W"})
    shade(body, 99)
    for x, y in FLECKS: body[x, y + bob] = "S"
    body.update(leg(12, 22, 12 + nf[0], paw - nf[1]))
    body.update(leg(28, 22, 28 + nh[0], paw - nh[1]))
    paste(g, outline(body))
    paste(g, head(eyes, mouth), head_at[0], head_at[1] + bob)
    return g


def sitting(eyes="open", mouth="shut", nod=0):
    """Facing the visitor: a small chest, two front legs in the middle, a folded hind leg on each side."""
    g = {}
    left = (15, 14, 14, 14, 14, 14, 11, 10, 10, 10, 10, 10)  # left edge of each row from 18; the right side mirrors it
    body = {(x, y): "W" for y, x0 in enumerate(left, 18) for x in range(x0, W - x0)}
    for x in range(14, 24): body[x, 19] = "S"  # shadow under the chin
    for x, y in ((22, 21), (25, 25), (26, 26), (11, 25)): body[x, y] = "S"
    paste(g, outline(body))
    for x in (14, 23):
        for y in range(24, 30): g[x, y] = "K"
    for x in (18, 19):
        for y in range(25, 30): g[x, y] = "K" if y > 26 else "S"
    for x in (12, 16, 21, 25): g[x, 29] = "K"  # toes
    paste(g, head(eyes, mouth), 9, 1 + nod)
    return g


def sleeping(breath):
    g = {}
    body = ellipse(22.5, 25.5 - breath * .5, 13, 6.6 + breath * .5, n=2.3)
    for x, y in ((22, 21), (26, 22), (29, 24), (24, 23)): body[x, y] = "S"
    paste(g, outline({p: c for p, c in body.items() if p[1] < GROUND}))
    paste(g, outline(leg(24, 29, 22, 29, width=6)))
    paste(g, head("shut"), 1, 13)
    z = ((28, 11), (29, 11), (30, 11), (31, 11), (30, 12), (29, 13), (28, 14), (29, 14), (30, 14), (31, 14))
    for x, y in z: g[x + breath, y - 2 * breath] = "Z"
    return g


def running(stage):
    if stage == 0:   # stretched out
        return standing(((-4, 2), (5, 2), (-3, 4), (5, 4)), -1, mouth="open", head_at=(0, 2), tail=1)
    if stage == 1:   # landing on the front paws
        return standing(((1, 0), (2, 4), (3, 1), (0, 5)), 0, mouth="open", head_at=(0, 3))
    return standing(((4, 2), (-5, 2), (3, 4), (-3, 4)), -2, mouth="open", head_at=(1, 2), tail=1)   # gathered


o = (0, 0)
FRAMES = [
    standing(((-2, 0), (2, 0), (2, 0), (-2, 0))),            # 0-3 walk
    standing(((0, 0), (0, 0), (0, 2), (0, 2)), -1),
    standing(((2, 0), (-2, 0), (-2, 0), (2, 0))),
    standing(((0, 2), (0, 2), (0, 0), (0, 0)), -1),
    running(0), running(1), running(2),                      # 4-6 run
    standing((o, o, o, o)),                                  # 7 stand
    standing((o, o, o, o), eyes="shut"),                     # 8 stand, blink
    sitting(), sitting("shut"),                              # 9-10 sit, blink
    sitting(mouth="open"), sitting(mouth="open", nod=1),     # 11-12 pant / talk
    sleeping(0), sleeping(1),                                # 13-14 sleep
    standing(((-1, -1), (2, -1), (1, -1), (0, -1)), -1, mouth="open"),  # 15 picked up
]


def png(path, scale=1, columns=len(FRAMES), background=None):
    rows = math.ceil(len(FRAMES) / columns)
    w, h = W * columns, H * rows
    rgba = [[background or (0, 0, 0, 0)] * w for _ in range(h)]
    for i, frame in enumerate(FRAMES):
        for (x, y), c in frame.items():
            y += TOP
            assert 0 <= x < W and 0 <= y < H, f"frame {i}: pixel {x},{y} is outside the cell"
            rgba[y + H * (i // columns)][x + W * (i % columns)] = (*bytes.fromhex(COLORS[c]), 255)
    raw = b"".join((b"\0" + b"".join(bytes(p) * scale for p in row)) * scale for row in rgba)
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w * scale, h * scale, 8, 6, 0, 0, 0))
                + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


if __name__ == "__main__":
    if len(sys.argv) > 1: png(sys.argv[1], 7, 4, (247, 247, 247, 255))   # enlarged contact sheet for checking
    else: png(os.path.join(os.path.dirname(__file__), "..", "images", "meme-sprites.png"))

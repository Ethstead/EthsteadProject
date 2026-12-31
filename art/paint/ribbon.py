"""Interlocking ribbon marks: closed loops that pass over and under each other, with a gap where one goes under.
python art/paint/ribbon.py   (needs shapely) writes art/paint/ribbon.json, which ribbon.html shows."""
import json, math
from shapely.geometry import Polygon, Point
from shapely import affinity as A
from shapely.ops import unary_union

def rounded(pts, r):
    p = Polygon(pts); return p.buffer(-r, quad_segs=48).buffer(r, quad_segs=48)
def ellipse(cx, cy, rx, ry): return A.scale(Point(cx, cy).buffer(1, quad_segs=96), rx, ry)
def ring(p, w, lean=(0, 0)):
    """A loop of weight w around the outline p. lean moves the hole, so the ribbon gets thick and thin."""
    return p.buffer(w / 2, quad_segs=48).difference(A.translate(p.buffer(-w / 2, quad_segs=48), *lean))

def weave(loops, w, gap, lean=None, least=70):
    """Alternates over and under along every loop."""
    lean = lean or [(0, 0)] * len(loops); rings = [ring(p, w, l) for p, l in zip(loops, lean)]
    cross = []
    for i in range(len(loops)):
        for j in range(i + 1, len(loops)):
            x = rings[i].intersection(rings[j])
            for g in getattr(x, 'geoms', [x]):
                if g.area > .4: cross.append((i, j, g))
    top = {0: None}; n = len(cross); top = [None] * n
    # neighbours along a loop must differ in who is on top
    links = []
    for i, p in enumerate(loops):
        mine = sorted((p.exterior.project(g.centroid), k) for k, (a, b, g) in enumerate(cross) if i in (a, b))
        for (_, k), (_, m) in zip(mine, mine[1:] + mine[:1]):
            if k != m: links.append((k, m, i))
    for s in range(n):
        if top[s] is not None: continue
        top[s] = cross[s][0]; todo = [s]
        while todo:
            k = todo.pop()
            for a, b, i in links:
                for u, v in ((a, b), (b, a)):
                    if u == k and top[v] is None:
                        other = cross[v][1] if cross[v][0] == i else cross[v][0]
                        top[v] = other if top[u] == i else i; todo.append(v)
    out = list(rings)
    for k, (i, j, g) in enumerate(cross):
        o = top[k]; u = j if o == i else i
        near = g.convex_hull.buffer(gap * 2.2)
        out[u] = out[u].difference(rings[o].intersection(near).buffer(gap, quad_segs=24, join_style=2).intersection(near))
    return [q for g in out for q in getattr(g, 'geoms', [g]) if q.area > least]

def path(polys, size=100, pad=0, fine=.012, d=2):
    u = unary_union(polys); x0, y0, x1, y1 = u.bounds; k = (size - 2 * pad) / max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    f = lambda c: 'M' + 'L'.join(f'{size/2+(x-cx)*k:.{d}f} {size/2+(y-cy)*k:.{d}f}' for x, y in c.simplify(fine).coords[:-1]) + 'Z'
    return ''.join(f(r) for p in polys for r in (p.exterior, *p.interiors))

marks = {}
turn = lambda p, a: A.rotate(p, a, origin=(0, 0))
def three(p, w, gap, lean=(0, 0)):
    l = [turn(p, a) for a in (0, 120, 240)]; q = lambda a: (lean[0] * math.cos(math.radians(a)) - lean[1] * math.sin(math.radians(a)), lean[0] * math.sin(math.radians(a)) + lean[1] * math.cos(math.radians(a)))
    return weave(l, w, gap, [q(a) for a in (0, 120, 240)])
def house(w, top, eave, base, r): return rounded([(-w, base), (-w, eave), (0, top), (w, eave), (w, base)], r)
def leafy(w, l):
    """A soft loop with one point: round at the base, a gable at the tip."""
    c = Point(0, 0).buffer(w, quad_segs=64); t = math.asin(w / l); return Polygon([(0, -l), (w * math.cos(t), -w * math.sin(t)), (-w * math.cos(t), -w * math.sin(t))]).union(c)
# three houses, each leaning on the next
# three houses, each leaning on the next
marks['A'] = three(A.translate(house(14, -31, -14, 12, 7), 12, -3), 9, 1.9, (0, -1))
marks['B'] = three(A.translate(house(15, -34, -13, 11, 12), 12.5, -2), 10, 2, (.6, -1.6))
marks['C'] = three(A.translate(house(16, -32, -14, 14, 9), 9.5, -6), 9, 1.9, (0, -1.4))
# two gables
g = house(19, -34, -13, 15, 7)
marks['E'] = weave([A.translate(g, -10, -1), A.translate(A.rotate(g, 180, origin=(0, 0)), 10, 1)], 9.5, 2, [(0, -1), (0, 1)])
g2 = house(20, -36, -12, 14, 12)
marks['F'] = weave([A.translate(g2, -9, -2), A.translate(A.rotate(g2, 180, origin=(0, 0)), 9, 2)], 10, 2, [(.8, -1.8), (-.8, 1.8)])
# roof through walls
marks['G'] = weave([rounded([(-41, 12), (0, -34), (41, 12)], 6), rounded([(-14, -4), (14, -4), (14, 36), (-14, 36)], 6)], 9, 2)
# Xi: three links, the middle one shorter
z = lambda y, s, h=10.5: A.translate(rounded([(-s, -h), (s, -h), (s, h), (-s, h)], h - .1), 0, y)
marks['H'] = weave([z(-20, 32), z(0, 21, 13.5), z(20, 32)], 9, 2, None, 60)
marks['I'] = weave([rounded([(-37, -3), (0, -37), (37, -3)], 5), z(8, 20, 14), z(28, 32, 10.5)], 9, 2)
marks['J'] = weave([rounded([(-37, 4), (0, -33), (37, 4)], 8), rounded([(-27, -2), (27, -2), (0, 35)], 8)], 9, 2)
# LOGO: the chosen mark, three houses that hold each other. logo.txt is what the site uses, logo-fine.txt is for large pictures.
logo = [p.buffer(-.25, quad_segs=24).buffer(.25, quad_segs=24) for p in three(A.translate(house(15.5, -34, -14, 11, 14), 13.5, -1), 10, 2, (.6, -1.6))]
open('art/paint/logo.txt', 'w').write(path(logo, 64, 1, .035))
open('art/paint/logo-fine.txt', 'w').write(path(logo, 64, 1, .002, 3))
json.dump({k: path(v) for k, v in marks.items()}, open('art/paint/ribbon.json', 'w'))
print({k: len(v) for k, v in marks.items()})

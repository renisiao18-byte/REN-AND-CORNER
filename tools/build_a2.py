"""Лист A2: art-source/sheets/A2_door_register.png (верхний ряд: дверь 5 кадров, нижний: ящик кассы 4 кадра, фон #ff00ff)
-> spr-anim-door-open (5 кадров 36x56) и spr-anim-register-drawer (4 кадра 32x40). Запуск: python3 tools/build_a2.py"""
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
S = 'src/assets/art/sprites/'
a = np.array(Image.open('art-source/sheets/A2_door_register.png').convert('RGB')).astype(int)
bg = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)
lab, n = ndi.label(bg); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
bg = np.isin(lab, list(edge))
alpha = np.where(bg, 0, 255).astype(np.uint8)
edgepx = ~bg & ~ndi.binary_erosion(~bg)
alpha[edgepx & (a[..., 0] - a[..., 1] > 90) & (a[..., 2] - a[..., 1] > 60)] = 0
rgba = np.dstack([a.astype(np.uint8), alpha])
lab2, n2 = ndi.label(ndi.binary_dilation(alpha > 0, iterations=8))
objs = [(s, (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2) for s in ndi.find_objects(lab2)]
objs = [o for o in objs if (o[0][0].stop - o[0][0].start) > 60]
top = sorted([o for o in objs if o[1] < 520], key=lambda o: o[2]); bot = sorted([o for o in objs if o[1] >= 520], key=lambda o: o[2])
print(len(top), len(bot))
def strip(group, cw, ch, name):
    ys0 = min(o[0][0].start for o in group); ys1 = max(o[0][0].stop for o in group)
    xs = [(o[0][1].start, o[0][1].stop) for o in group]
    ux = max(b - a_ for a_, b in xs)  # общая ширина кадра = самый широкий
    k = min(cw / ux, ch / (ys1 - ys0))
    out = Image.new('RGBA', (cw * len(group), ch), (0, 0, 0, 0))
    for i, o in enumerate(group):
        x0, x1 = xs[i]; cx = (x0 + x1) // 2
        f = Image.fromarray(rgba[ys0:ys1, max(0, cx - ux // 2):cx + ux // 2 + 1], 'RGBA')
        nw, nh = max(1, round(f.width * k)), max(1, round(f.height * k))
        f = f.convert('RGBa').resize((nw, nh), Image.BOX).convert('RGBA')
        p = np.array(f); p[..., 3] = np.where(p[..., 3] > 110, 255, 0); f = Image.fromarray(p, 'RGBA')
        out.alpha_composite(f, (i * cw + (cw - nw) // 2, ch - nh))
    out.save(S + name + '.png'); print(name, out.size, k)
strip(top, 36, 56, 'spr-anim-door-open')
strip(bot, 32, 40, 'spr-anim-register-drawer')

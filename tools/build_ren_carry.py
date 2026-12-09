"""Рен с коробкой: лист art-source/sheets/C4_ren_carry.png (3 вида на #ff00ff: вперёд, вправо, назад)
-> src/assets/art/sprites/spr-char-ren-carry-{front,right,back}.png (36x52). Потом: python3 tools/make_walk.py"""
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
S = 'src/assets/art/sprites/'
a = np.array(Image.open('art-source/sheets/C4_ren_carry.png').convert('RGB')).astype(int)
bg = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)
lab, n = ndi.label(bg); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
bg = np.isin(lab, list(edge))
alpha = np.where(bg, 0, 255).astype(np.uint8)
edgepx = ~bg & ~ndi.binary_erosion(~bg)
alpha[edgepx & (a[..., 0] - a[..., 1] > 90) & (a[..., 2] - a[..., 1] > 60)] = 0
img = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
W, H = 36, 52; VIS = 48
cuts = [(0, 510), (510, 1020), (1020, 1536)]
parts = []
for x0, x1 in cuts:
    c = img.crop((x0, 0, x1, img.height)); parts.append(c.crop(c.getbbox()))
k = VIS / max(p.height for p in parts)
for p, nm in zip(parts, ('front', 'right', 'back')):
    nw, nh = max(1, round(p.width * k)), max(1, round(p.height * k))
    f = p.convert('RGBa').resize((nw, nh), Image.BOX).convert('RGBA')
    arr = np.array(f); arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0); f = Image.fromarray(arr, 'RGBA')
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(f, ((W - nw) // 2, H - nh - 2))
    out.save(S + 'spr-char-ren-carry-%s.png' % nm); print(nm, f.size)

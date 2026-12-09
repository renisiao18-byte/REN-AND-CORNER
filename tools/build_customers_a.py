"""Покупатели 01-04: лист art-source/sheets/C1_customers_a.png (4 ряда x 3 вида: вперёд, вправо, назад, фон #ff00ff)
-> spr-char-customer-0N-{front,right,back}.png (36x52). Потом: python3 tools/make_walk.py"""
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
S = 'src/assets/art/sprites/'
a = np.array(Image.open('art-source/sheets/C1_customers_a.png').convert('RGB')).astype(int)
bg = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)
lab, n = ndi.label(bg); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
bg = np.isin(lab, list(edge))
alpha = np.where(bg, 0, 255).astype(np.uint8)
edgepx = ~bg & ~ndi.binary_erosion(~bg)
alpha[edgepx & (a[..., 0] - a[..., 1] > 90) & (a[..., 2] - a[..., 1] > 60)] = 0
img = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
W, H = 36, 52; VIS = 48
rows = [(0, 380), (380, 765), (765, 1150), (1150, 1536)]
cols = [(0, 370), (370, 700), (700, 1024)]
cuts = {}
for r, (y0, y1) in enumerate(rows):
    for c, (x0, x1) in enumerate(cols):
        cell = img.crop((x0, y0, x1, y1)); cuts[(r, c)] = cell.crop(cell.getbbox())
k = VIS / max(p.height for p in cuts.values())
for (r, c), p in cuts.items():
    nw, nh = max(1, round(p.width * k)), max(1, round(p.height * k))
    nw = min(nw, W)
    f = p.convert('RGBa').resize((nw, nh), Image.BOX).convert('RGBA')
    arr = np.array(f); arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0)
    # розовая кайма от фона: у края пиксели с сиреневым оттенком перекрашиваем в цвет контура
    al = arr[..., 3] > 0; band = al & ~ndi.binary_erosion(al, iterations=2)
    r_, g_, b_ = [arr[..., i].astype(int) for i in range(3)]
    tint = band & (b_ - g_ > 25) & (r_ - g_ > 25) & (b_ > 0.55 * r_)
    arr[tint, :3] = (38, 22, 28); f = Image.fromarray(arr, 'RGBA')
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(f, ((W - nw) // 2, H - nh - 2))
    out.save(S + 'spr-char-customer-%02d-%s.png' % (r + 1, ('front', 'right', 'back')[c])); print(r + 1, c, f.size)

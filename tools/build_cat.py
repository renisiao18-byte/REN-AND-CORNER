"""Кот из листа art-source/sheets/A1_cat.png (4 колонки x 5 рядов, прозрачный фон).
Ряды: моргание, сон, ходьба вправо, ходьба вперёд, ходьба назад. Результат: spr-anim-cat-* (полоски 4x32x32)
и статичные spr-char-cat-* (первый кадр ряда). Запуск: python3 tools/build_cat.py (pillow, numpy)"""
from PIL import Image
import numpy as np
S = 'src/assets/art/sprites/'
im = np.array(Image.open('art-source/sheets/A1_cat.png').convert('RGBA'))
# мусор по краям листа и розовая кайма от фона
im[:14] = 0; im[-14:] = 0; im[:, :14] = 0; im[:, -14:] = 0
r, g, b, a = [im[..., i].astype(int) for i in range(4)]
pink = (r > 190) & (b > 190) & (g < 110) & (r - g > 110) & (b - g > 110)
im[pink | (a < 100)] = 0
im[..., 3] = np.where(im[..., 3] > 0, 255, 0)
H, W = im.shape[:2]
rows = [(0, 215), (215, 395), (395, 590), (580, 795), (790, 1010)]
cols = [(180, 440), (490, 745), (800, 1060), (1120, 1380)]
names = ['blink', 'sleep', 'walk-right', 'walk-front', 'walk-back']
SIZE, FIT = 32, 30
for (y0, y1), nm in zip(rows, names):
    cells = [im[y0:y1, x0:x1] for x0, x1 in cols]
    bbs = []
    for c in cells:
        ys, xs = np.nonzero(c[..., 3]); bbs.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    ux0 = min(b[0] for b in bbs); uy0 = min(b[1] for b in bbs); ux1 = max(b[2] for b in bbs); uy1 = max(b[3] for b in bbs)
    k = FIT / max(ux1 - ux0, uy1 - uy0)
    out = Image.new('RGBA', (SIZE * 4, SIZE), (0, 0, 0, 0))
    for i, c in enumerate(cells):
        f = Image.fromarray(c[uy0:uy1, ux0:ux1], 'RGBA')
        nw, nh = max(1, round(f.width * k)), max(1, round(f.height * k))
        f = f.convert('RGBa').resize((nw, nh), Image.BOX).convert('RGBA')
        p = np.array(f); p[..., 3] = np.where(p[..., 3] > 110, 255, 0); f = Image.fromarray(p, 'RGBA')
        out.alpha_composite(f, (i * SIZE + (SIZE - nw) // 2, SIZE - nh - 1))
    out.save(S + 'spr-anim-cat-%s.png' % nm); print(nm, k)
    first = out.crop((0, 0, SIZE, SIZE))
    static = {'blink': 'sit', 'sleep': 'sleep', 'walk-right': 'walk-right', 'walk-front': 'walk-front', 'walk-back': 'walk-back'}[nm]
    first.save(S + 'spr-char-cat-%s.png' % static)

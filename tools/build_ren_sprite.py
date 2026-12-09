"""Режет art-source/ren_sheet_source.png и собирает src/assets/ren.png (спрайт-лист для игры).
Запуск: python3 tools/build_ren_sprite.py  (нужны Pillow, numpy, scipy)
Строки исходника: 0=вниз, 1=вправо, 2=вверх, 3=влево; 6 кадров в строке (0-1 стойка, 2-5 шаги).
Результат: сетка 5 колонок x 4 строки (down,left,right,up): кадр 0 = стойка, 1-4 = шаги."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = 'art-source/ren_sheet_source.png'
OUT = 'src/assets/ren.png'
FW, FH = 36, 52          # ячейка кадра в игре
TARGET_H = 48            # высота Рена (волосы-подошвы) в кадре; масштаб считается по кадру стойки каждого направления
ROWS_Y = [8, 248, 476, 730]          # верх строк в исходнике
ROW_OF_DIR = {'down': 0, 'right': 1, 'up': 2, 'left': 3}
OUT_ROWS = ['down', 'left', 'right', 'up']
COLS_X = [459, 637, 817, 999, 1181, 1356]
CELL_W, CELL_H = 170, 245
WALK_COLS = [2, 3, 4, 5]

im = Image.open(SRC).convert('RGB')
a = np.array(im).astype(int)
mx, mn = a.max(2), a.min(2)
bg = (mn > 200) & ((mx - mn) < 14)
lab, _ = ndi.label(bg)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
fg = ~np.isin(lab, list(edge))
fg = ndi.binary_opening(fg, iterations=1)
fg = ndi.binary_fill_holes(fg)
rgba = np.dstack([a.astype(np.uint8), (fg * 255).astype(np.uint8)])
full = Image.fromarray(rgba, 'RGBA')

# компоненты спрайтов (с запасом, чтобы волосы не рвались)
lab2, _ = ndi.label(ndi.binary_dilation(fg, iterations=6))
comps = []
for i, sl in enumerate(ndi.find_objects(lab2), start=1):
    h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
    if 200 <= h <= 260 and 110 <= w <= 160:
        comps.append((sl[0].start, sl[1].start, i))
comps.sort()
assert len(comps) == 24, len(comps)
grid = [sorted(comps[r * 6:(r + 1) * 6], key=lambda c: c[1]) for r in range(4)]
# строки сортировки по y могут перемешаться между строками из-за разницы в 1-2 px, поэтому группируем по строкам
rows_sorted = sorted(comps, key=lambda c: c[0])
grid = [sorted(rows_sorted[r * 6:(r + 1) * 6], key=lambda c: c[1]) for r in range(4)]

sheet = Image.new('RGBA', (FW * 5, FH * 4), (0, 0, 0, 0))
IDLE_H = {}
for orow, d in enumerate(OUT_ROWS):
    r = ROW_OF_DIR[d]
    for k, col in enumerate([0] + WALK_COLS):
        cid = grid[r][col][2]
        m_full = fg & ndi.binary_dilation(lab2 == cid, iterations=0) & (lab2 == cid)
        ys, xs = np.where(m_full)
        top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()
        head = m_full[top: top + (bot - top) // 2]
        hx = np.where(head)[1].mean() - left
        if k == 0:
            IDLE_H[d] = bot - top + 1
        SCALE = TARGET_H / IDLE_H[d]
        crop_arr = np.array(full)[top:bot + 1, left:right + 1].copy()
        crop_arr[..., 3] = (m_full[top:bot + 1, left:right + 1] * 255)
        crop = Image.fromarray(crop_arr, 'RGBA')
        arr = np.array(crop).astype(float)
        al = arr[..., 3:4] / 255
        pm = np.dstack([arr[..., :3] * al, arr[..., 3:4]])
        nw, nh = max(1, round(crop.width * SCALE)), max(1, round(crop.height * SCALE))
        small = np.array(Image.fromarray(pm.astype(np.uint8), 'RGBA').resize((nw, nh), Image.BOX)).astype(float)
        sa = small[..., 3:4] / 255
        rgb = np.where(sa > 0, small[..., :3] / np.maximum(sa, 1e-6), 0)
        alpha = (sa > 0.5) * 255
        out = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8), 'RGBA')
        cx = round(hx * SCALE)
        px = k * FW + FW // 2 - cx
        py = orow * FH + (FH - 2) - nh + 1
        sheet.alpha_composite(out, (px, py))
sheet.save(OUT)
print('saved', OUT, sheet.size)

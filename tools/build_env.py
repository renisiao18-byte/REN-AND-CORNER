"""Небо, холмы, облака, забор из art-source/sheets/S_V2.png -> src/assets/art/sprites/spr-env-*.png,
и окна с видом на улицу (obj-window-day/evening/night в interior/). Запуск: python3 tools/build_env.py"""
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
S = 'src/assets/art/sprites/'; I = 'src/assets/art/interior/'
a = np.array(Image.open('art-source/sheets/S_V2.png').convert('RGB')).astype(int)
bg = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)
lab, n = ndi.label(bg); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
bg = np.isin(lab, list(edge))
alpha = np.where(bg, 0, 255).astype(np.uint8)
edgepx = ~bg & ~ndi.binary_erosion(~bg)
alpha[edgepx & (a[..., 0] - a[..., 1] > 90) & (a[..., 2] - a[..., 1] > 60)] = 0
rgba = np.dstack([a.astype(np.uint8), alpha])
L, N = ndi.label(ndi.binary_dilation(alpha > 0, iterations=6))
objs = []
for i, s in enumerate(ndi.find_objects(L)):
    if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > 1500: objs.append(s)
rows = {}
for s in objs: rows.setdefault(round(((s[0].start + s[0].stop) / 2) / 220), []).append(s)
R = [sorted(v, key=lambda s: s[1].start) for k, v in sorted(rows.items())]
print([len(r) for r in R])
def crop(s, trim=0):
    im = Image.fromarray(rgba[s[0], s[1]], 'RGBA'); bb = im.getbbox(); im = im.crop(bb)
    return im.crop((trim, trim, im.width - trim, im.height - trim)) if trim else im
def fit(im, w, h, hard=False):
    o = im.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA')
    if hard:
        p = np.array(o); p[..., 3] = np.where(p[..., 3] > 110, 255, 0); o = Image.fromarray(p, 'RGBA')
    return o
sky = [fit(crop(s, 4), 192, 96) for s in R[0]]
for im, nm in zip(sky, ('day', 'dusk', 'night')): im.save(S + 'spr-env-sky-%s.png' % nm)
hills = [fit(crop(s, 3), 192, 48) for s in R[1]]
for im, nm in zip(hills, ('a', 'b')): im.save(S + 'spr-env-hills-%s.png' % nm)
for im, nm in zip([crop(s) for s in R[2][:2]], ('a', 'b')):
    k = min(64 / im.width, 32 / im.height); w, h = round(im.width * k), round(im.height * k)
    o = Image.new('RGBA', (64, 32), (0, 0, 0, 0)); o.alpha_composite(fit(im, w, h, True), ((64 - w) // 2, 32 - h)); o.save(S + 'spr-env-cloud-%s.png' % nm)
# забор: один период от центра столба до центра следующего (бесшовный по горизонтали) и отдельный столб
def unpink(im):  # убрать розовый фон и внутри (между перекладинами), не только снаружи
    p = np.array(im); m = (p[..., 0] > 190) & (p[..., 2] > 190) & (p[..., 1] < 130) & (p[..., 0] - p[..., 1] > 90)
    p[m, 3] = 0; return Image.fromarray(p, 'RGBA')
fence = unpink(crop(R[2][2])); post = unpink(crop(R[2][3]))
cols = (np.array(fence)[..., 3] > 0)
# столбы = самые высокие колонки (вертикальные доски выступают выше и ниже перекладин)
h_by_x = cols.sum(0); thr = h_by_x.max() * 0.95; idx = np.where(h_by_x >= thr)[0]
groups = np.split(idx, np.where(np.diff(idx) > 3)[0] + 1); centers = [int(g.mean()) for g in groups]
print('столбы', centers)
per = Image.fromarray(np.array(fence)[:, centers[0]:centers[1]], 'RGBA')
k = 32 / per.width; per = fit(per, 32, max(1, round(per.height * k)), True)
fo = Image.new('RGBA', (32, 32), (0, 0, 0, 0)); fo.alpha_composite(per, (0, 32 - per.height)); fo.save(S + 'spr-env-fence-h.png')
k = 32 / post.height; po = fit(post, max(1, round(post.width * k)), 32, True)
pp = Image.new('RGBA', (16, 32), (0, 0, 0, 0)); pp.alpha_composite(po, ((16 - po.width) // 2, 0)); pp.save(S + 'spr-env-fence-post.png')

# окна с видом: стёкла берём из готового obj-window-day (по цвету неба/зелени), рамку и импосты не трогаем
def tint(im, mul):
    p = np.array(im).astype(float); p[..., :3] = np.clip(p[..., :3] * np.array(mul), 0, 255); return Image.fromarray(p.astype(np.uint8), 'RGBA')
base = Image.open(I + 'obj-window-day.png').convert('RGBA'); b = np.array(base).astype(int)
glass = (b[..., 3] > 0) & ((b[..., 2] > b[..., 0] - 10) | (b[..., 1] > b[..., 0] + 5))
glass = ndi.binary_closing(glass, iterations=2); glass = ndi.binary_fill_holes(glass)
# в стекло не берём деревянные пиксели (оранжевые)
wood = (b[..., 0] > b[..., 2] + 60) & (b[..., 0] > b[..., 1] + 25)
glass &= ~wood
ys, xs = np.nonzero(glass); print('стекло', xs.min(), xs.max(), ys.min(), ys.max(), glass.sum())
def view(sk, hl, mul):
    w, h = base.size
    s = sk.resize((int(192 * 0.45), int(96 * 0.45)), Image.NEAREST); sc = Image.new('RGBA', (w, h)); sc.paste(s.crop((8, 2, 8 + w, 2 + h)) if s.width >= 8 + w else s.resize((w, h)), (0, 0))
    hh = hl.resize((int(192 * 0.45), int(48 * 0.45)), Image.NEAREST); hh = tint(hh, mul)
    sc.alpha_composite(hh.crop((10, 0, 10 + w, hh.height)), (0, ys.max() - hh.height + 1))
    return sc
for nm, sk, mul in (('day', sky[0], (1.05, 1.05, 1.0)), ('evening', sky[1], (1.0, .8, .75)), ('night', sky[2], (.45, .5, .8))):
    sc = view(sk, hills[0], mul); out = base.copy(); ob = np.array(out); sa = np.array(sc)
    ob[glass] = sa[glass]; ob[glass, 3] = 255
    Image.fromarray(ob, 'RGBA').save(I + 'obj-window-%s.png' % nm)

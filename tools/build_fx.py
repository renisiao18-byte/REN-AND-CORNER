"""Эффекты из листа S10: каждая анимация = полоска кадров spr-fx-<имя>.png (кадры в ряд, одного размера)."""
import os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = Image.open(f'{ROOT}/art-source/sheets/S10.png').convert('RGB'); OUT = f'{ROOT}/src/assets/art/sprites'
# имя: (рамка x0,y0,x1,y1 на листе, кадров, размер кадра w,h)
FX = {
 'coin-pop': ((34,45,630,265),4,16,16), 'step-dust': ((731,137,1486,270),4,16,16),
 'pickup': ((57,365,515,470),4,32,32), 'levelup': ((605,308,1503,510),6,64,64),
 'stars': ((51,605,452,680),4,16,16), 'price-up': ((520,565,680,715),1,16,16), 'price-down': ((771,565,915,709),1,16,16),
 'cash-ding': ((970,560,1503,697),3,32,16), 'delivery': ((28,790,640,945),4,32,32),
 'steam': ((691,770,1069,945),4,16,32), 'heart-pop': ((1137,790,1509,950),4,16,16),
}
def keyed(c):
    a = np.array(c).astype(int); bg = (a[...,0] > 180) & (a[...,1] < 110) & (a[...,2] > 180)
    return np.dstack([np.array(c), np.where(bg, 0, 255).astype(np.uint8)]), ~bg
for name, (box, n, fw, fh) in FX.items():
    rgba, fg = keyed(im.crop(box))
    comps = []
    for dil in range(4, 60, 2):  # растим радиус слияния, пока число кадров не совпадёт
        lab, k = ndi.label(ndi.binary_dilation(fg, iterations=dil)); lab = lab * fg
        comps = [(sl, lab[sl] == i) for i, sl in enumerate(ndi.find_objects(lab), 1) if sl is not None and (lab[sl] == i).sum() > 40]
        if len(comps) == n: break
    comps.sort(key=lambda c: c[0][1].start)
    if len(comps) != n:
        W = rgba.shape[1] // n; parts = [rgba[:, i*W:(i+1)*W] for i in range(n)]; print(name, 'найдено', len(comps), '-> равные части')
    else:
        parts = [np.where(m[..., None], rgba[sl], 0).astype(np.uint8) for sl, m in comps]
    # единый масштаб на всю полоску, кадры по центру, низ по нижнему краю
    tr = []
    for p in parts:
        t = Image.fromarray(p, 'RGBA'); b = t.getbbox(); tr.append(t.crop(b) if b else t)
    s = min(fw / max(t.width for t in tr), fh / max(t.height for t in tr)) if n > 1 else min(fw / tr[0].width, fh / tr[0].height)
    strip = Image.new('RGBA', (fw * n, fh), (0, 0, 0, 0))
    for i, t in enumerate(tr):
        r = t.resize((max(1, round(t.width * s)), max(1, round(t.height * s))), Image.LANCZOS)
        r.putalpha(r.getchannel('A').point(lambda v: 255 if v > 110 else 0))
        strip.paste(r, (i * fw + (fw - r.width) // 2, (fh - r.height) // 2), r)
    strip.save(f'{OUT}/spr-fx-{name}.png'); print(name, n, 'кадров', strip.size)

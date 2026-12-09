"""Нарезка листа ИИ на предметы: python3 tools/slice_generic.py sheet.png outdir [dilate] [minarea]
Фон = розовый (#ff00ff). Предметы нумеруются слева направо по строкам. Пишет outdir/NN.png (полный размер) и index.txt (bbox)."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def cut(path, out, dil=3, minarea=300):
    im = Image.open(path).convert('RGB'); a = np.array(im).astype(int)
    bg = (a[...,0] > 200) & (a[...,1] < 90) & (a[...,2] > 200)
    fg = ~bg
    lab, n = ndi.label(ndi.binary_dilation(fg, iterations=dil))
    lab = lab * fg
    objs = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        if sl is None: continue
        m = lab[sl] == i
        if m.sum() < minarea: continue
        objs.append((sl, m))
    # строки: группируем по центру y
    objs.sort(key=lambda o: (o[0][0].start + o[0][0].stop) / 2)
    rows, cur = [], []
    for o in objs:
        cy = (o[0][0].start + o[0][0].stop) / 2
        if cur and abs(cy - np.mean([(c[0][0].start + c[0][0].stop) / 2 for c in cur])) > 0.6 * max(c[0][0].stop - c[0][0].start for c in cur):
            rows.append(cur); cur = []
        cur.append(o)
    if cur: rows.append(cur)
    res = []
    for r in rows: res += sorted(r, key=lambda o: o[0][1].start)
    os.makedirs(out, exist_ok=True); idx = []
    arr = np.array(im)
    for k, (sl, m) in enumerate(res, 1):
        rgba = np.dstack([arr[sl], (m * 255).astype(np.uint8)])
        # внутри bbox убираем пиксели фона
        h = rgba[..., :3].astype(int); bgm = (h[...,0] > 200) & (h[...,1] < 90) & (h[...,2] > 200)
        rgba[..., 3][bgm] = 0
        Image.fromarray(rgba, 'RGBA').save(f'{out}/{k:02d}.png')
        idx.append(f'{k:02d} x={sl[1].start} y={sl[0].start} w={sl[1].stop-sl[1].start} h={sl[0].stop-sl[0].start}')
    open(f'{out}/index.txt', 'w').write('\n'.join(idx))
    return len(res)
if __name__ == '__main__':
    print(cut(sys.argv[1], sys.argv[2], *(int(x) for x in sys.argv[3:])))

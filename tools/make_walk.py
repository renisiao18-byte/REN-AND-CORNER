"""Кадры ходьбы для NPC из трёх стоек (front/right/back). Лист как у Рена: 5 колонок (0 = стойка, 1..4 = шаги) x 4 строки (down, left, right, up).
Запуск: python3 tools/make_walk.py   -> src/assets/art/chars/char-<имя>.png (x1, 36x52) и char-<имя>-x2.png (x2, 72x104)."""
import os, glob, re
from PIL import Image, ImageChops
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SP = f'{ROOT}/src/assets/art/sprites'; OUT = f'{ROOT}/src/assets/art/chars'; os.makedirs(OUT, exist_ok=True)
W, H = 36, 52; LEG_Y = 40  # с этой строки вниз — ноги
def shift(im, dx, dy):
    r = Image.new('RGBA', im.size, (0, 0, 0, 0)); r.paste(im, (dx, dy), im); return r
def legs(im, left_dy=0, right_dy=0, left_dx=0, right_dx=0):
    """Двигаем левую и правую половины ног отдельно."""
    top = im.crop((0, 0, W, LEG_Y)); out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.paste(top, (0, 0), top)
    for x0, x1, dx, dy in ((0, W // 2, left_dx, left_dy), (W // 2, W, right_dx, right_dy)):
        part = im.crop((x0, LEG_Y, x1, H)); out.paste(part, (x0 + dx, LEG_Y + dy), part)
    return out
def frames(stand, side):
    up = lambda im: shift(im, 0, -1)
    if side:  # вид сбоку: ноги расходятся по горизонтали
        return [legs(stand, left_dx=-1, right_dx=1), up(stand), legs(stand, left_dx=1, right_dx=-1), up(stand)]
    return [legs(stand, left_dy=-1), up(stand), legs(stand, right_dy=-1), up(stand)]  # спереди/сзади: нога поднимается
def build(name):
    st = {v: Image.open(f'{SP}/spr-char-{name}-{v}.png').convert('RGBA') for v in ('front', 'right', 'back')}
    st = {k: (im if im.size == (W, H) else im.resize((W, H), Image.NEAREST)) for k, im in st.items()}
    rows = {'down': (st['front'], False), 'right': (st['right'], True), 'up': (st['back'], False)}
    sheet = Image.new('RGBA', (W * 5, H * 4), (0, 0, 0, 0))
    for r, d in enumerate(['down', 'left', 'right', 'up']):
        if d == 'left':
            cells = [ImageChops.invert(Image.new('RGB', (1, 1)))] and None
            src = rows['right']; base = src[0].transpose(Image.FLIP_LEFT_RIGHT)
            fr = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in frames(src[0], True)]; fr = [fr[2], fr[1], fr[0], fr[3]] if False else fr
        else:
            base, side = rows[d]; fr = frames(base, side)
        for c, im in enumerate([base] + fr): sheet.paste(im, (c * W, r * H), im)
    sheet.save(f'{OUT}/char-{name}.png')
    sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(f'{OUT}/char-{name}-x2.png')
names = sorted({re.match(r'spr-char-(.+)-(front|right|back)\.png', os.path.basename(f)).group(1) for f in glob.glob(f'{SP}/spr-char-*-front.png')})
for n in names:
    if not n.startswith('cat'): build(n)  # кот 32x32 — отдельно
print(len(names), 'персонажей:', ', '.join(names))

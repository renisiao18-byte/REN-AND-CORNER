"""Кадры анимаций из готовых спрайтов (без ИИ). Запуск: python3 tools/build_anims.py
Пишет полоски кадров в src/assets/art/sprites/spr-anim-*.png (параметры в FX, interiorArt.js)."""
from PIL import Image
import math
S = 'src/assets/art/sprites/'
def ld(n): return Image.open(S + n + '.png').convert('RGBA')
def strip(frames, name):
    w, h = frames[0].size
    out = Image.new('RGBA', (w * len(frames), h), (0, 0, 0, 0))
    for i, f in enumerate(frames): out.alpha_composite(f, (i * w, 0))
    out.save(S + name + '.png'); print(name, out.size, len(frames))
def cell(im, w, h, dy=0):
    c = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    c.alpha_composite(im, ((w - im.width) // 2, h - im.height - dy)); return c
def sx(im, k):  # сжатие по ширине вокруг центра (как поворот)
    nw = max(1, round(im.width * k)); return im.resize((nw, im.height), Image.NEAREST)
def sy(im, ky, h):  # растяжение по высоте от низа
    nh = max(1, round(im.height * ky)); return im.resize((im.width, nh), Image.NEAREST)

# монета: вращение, 16x16, 6 кадров
coin = ld('spr-ui-coin')
strip([cell(sx(coin, k), 16, 16) for k in (1, .7, .35, .12, .35, .7)], 'spr-anim-coin-spin')
# сердце: удар 16x16, 4 кадра (1 -> 1.12 -> 1 -> 0.94 по масштабу)
heart = ld('spr-ui-heart')
def scale(im, k): return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.NEAREST)
strip([cell(scale(heart, k), 16, 16, 1) for k in (1, 1.12, 1.0, .94)], 'spr-anim-heart-beat')
# звезда: мерцание 16x16, 4 кадра (яркость + размер)
star = ld('spr-ui-star')
def bright(im, k):
    px = im.copy().load(); o = im.copy(); p = o.load()
    for y in range(o.height):
        for x in range(o.width):
            r, g, b, a = p[x, y]
            if a: p[x, y] = (min(255, int(r * k)), min(255, int(g * k)), min(255, int(b * k)), a)
    return o
strip([cell(bright(scale(star, s), br), 16, 16) for s, br in ((1, 1), (.88, 1.12), (1, 1.2), (.88, 1.05))], 'spr-anim-star-twinkle')

# кот: см. tools/build_cat.py (нарисованные кадры, лист art-source/sheets/A1_cat.png)

# табличка ОТКРЫТО <-> ЗАКРЫТО: переворот, 32x30, 5 кадров
o, c = ld('spr-sign-open'), ld('spr-sign-closed')
def flip(a, b, name):
    fr = [cell(a, 32, 30), cell(sx(a, .6), 32, 30), cell(sx(a, .15), 32, 30), cell(sx(b, .6), 32, 30), cell(b, 32, 30)]
    strip(fr, name)
flip(o, c, 'spr-anim-sign-to-closed'); flip(c, o, 'spr-anim-sign-to-open')

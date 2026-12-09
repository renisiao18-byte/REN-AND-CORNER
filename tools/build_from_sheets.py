"""Нарезает листы ИИ (art-source/sheets/S*.png) в src/assets/art/sprites/spr-*.png.
Запуск: python3 tools/build_from_sheets.py   (нужны pillow, numpy, scipy)
Имя файла: spr-<ключ>. Размеры: см. таблицу MAP (вписываем в рамку w×h, пропорции сохраняются)."""
import os, sys, tempfile
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from slice_generic import cut
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEETS = f'{ROOT}/art-source/sheets'; OUT = f'{ROOT}/src/assets/art/sprites'
# лист -> [(номер предмета, ключ, w, h)]
MAP = {
 'S07': [(1,'shelf-wall-a',96,96),(2,'shelf-wall-b',64,96),(3,'shelf-wall-c',128,96),(4,'shelf-island-a',128,96),(5,'shelf-island-b',96,96),(6,'shelf-island-side',32,96),(7,'shelf-narrow',64,96),(8,'rack-bottles',64,96)],
 'S06': [(1,'fridge-a',64,96),(2,'fridge-b',64,96),(3,'fridge-c',64,96),(4,'freezer-chest',96,64),(5,'produce-stand-a',96,64),(6,'produce-stand-b',64,64),(7,'produce-stand-c',128,64)],
 'S05': [(1,'counter-a',96,64),(2,'counter-b',64,64),(3,'counter-c',96,64),(4,'counter-d',96,64),(5,'counter-e',64,64)],
 'S04': [(1,'cart-a',48,48),(2,'cart-b',48,48),(3,'basket-a',32,32),(4,'basket-stack',32,32),(5,'basket-b',32,32),(6,'table-round',64,64),(7,'table-square',48,48),(8,'table-pedestal',48,48),(9,'stool-tall',32,48),(10,'stool',32,32),(11,'chair',32,48),(12,'rug-a',96,64),(13,'rug-b',96,64),(14,'rug-runner',96,32)],
 'S03': [(1,'plant-a',32,48),(2,'plant-b',32,48),(3,'plant-c',32,64),(4,'plant-d',48,48),(5,'plant-e',32,48),(6,'plant-f',32,48),(7,'lamp-hang-a',32,48),(8,'lamp-hang-b',32,48)],
 'S02': [(1,'box-a',32,32),(2,'box-open',32,32),(3,'box-stack',32,48),(4,'pallet',64,32),(5,'delivery-box',32,32),(6,'storage-shelf-a',64,96),(7,'storage-shelf-b',64,96),(8,'crate-stack-a',48,48),(9,'crate-stack-b',64,48)],
 'S01': [(1,'wall-pic-a',32,32),(2,'wall-pic-b',32,32),(3,'wall-pic-c',32,48),(4,'wall-clock',32,32),(5,'wall-board',48,48),(6,'chalkboard-a',32,48),(7,'chalkboard-b',32,48),(8,'sign-open',32,32),(9,'sign-closed',32,32),(10,'doormat-dark',64,32),(11,'price-tag',32,16)],
 'S09': [(1,'wall-corner-l',32,96),(2,'wall-corner-r',32,96),(3,'sign-shop',96,32),(4,'doormat-welcome',64,32)],
 'S00': [(1,'house-a',96,96),(2,'house-b',96,96),(3,'house-c',96,96),(4,'house-shop',96,96),(6,'tree-a',64,96),(7,'tree-b',64,96),(8,'tree-c',48,64),(9,'bush-a',48,32),(10,'bush-b',48,32),(11,'flowerbed',64,32),(12,'lantern-post',32,64)],
 'S11': [(i,k,16,16) for i,k in [(1,'ui-icon-price'),(2,'ui-icon-stock'),(3,'ui-icon-staff'),(4,'ui-icon-upgrade'),(5,'ui-icon-orders'),(6,'ui-icon-settings'),(7,'ui-icon-book'),(8,'ui-icon-exit'),(9,'ui-icon-play'),(10,'ui-cursor-a'),(11,'ui-cursor-b'),(12,'ui-arrow'),(13,'ui-check'),(14,'ui-cross')]]+[(16,'ui-portrait-ren-a',64,64),(17,'ui-portrait-ren-b',64,64),(18,'ui-portrait-ren-c',64,64)],
 'S12': [(1,'ui-btn-normal',128,28),(2,'ui-btn-hover',128,28),(3,'ui-panel-cream',48,48),(4,'ui-panel-dark',48,48),(5,'ui-panel-wood',48,48),(6,'ui-btn-pressed',128,28),(7,'ui-tooltip',48,24),(8,'ui-bar-frame',64,8),(9,'ui-bar-fill',62,6),(10,'ui-slot',32,32),(11,'ui-slot-selected',32,32),(12,'ui-key-e',16,16),(13,'ui-key-q',16,16)],
 'S13': [(1,'ui-coin-panel',96,24),(2,'ui-clock-panel',80,32),(3,'ui-level-panel',80,20),(4,'ui-heart',16,16),(5,'ui-heart-half',16,16),(6,'ui-heart-empty',16,16),(7,'ui-coin',16,16),(8,'ui-sun',16,16),(9,'ui-moon',16,16),(10,'ui-star',16,16),(11,'ui-clock',16,16),(12,'ui-backpack-btn',32,32)],
 'S14': [(2,'ui-emote-happy',16,16),(3,'ui-emote-angry',16,16),(4,'ui-emote-think',16,16),(9,'ui-emote-money',16,16),(10,'ui-emote-heart',16,16),(11,'ui-emote-wait',16,16)],
}
def fit(im, w, h):
    im = im.crop(im.getbbox()); s = min(w / im.width, h / im.height)
    nw, nh = max(1, round(im.width * s)), max(1, round(im.height * s))
    r = im.resize((nw, nh), Image.LANCZOS)
    a = r.getchannel('A').point(lambda v: 255 if v > 110 else 0); r.putalpha(a); return r
os.makedirs(OUT, exist_ok=True); n = 0
for sh, rows in MAP.items():
    tmp = tempfile.mkdtemp(); cut(f'{SHEETS}/{sh}.png', tmp)
    for i, key, w, h in rows:
        fit(Image.open(f'{tmp}/{i:02d}.png'), w, h).save(f'{OUT}/spr-{key}.png'); n += 1
print('готово', n, 'файлов в', OUT)

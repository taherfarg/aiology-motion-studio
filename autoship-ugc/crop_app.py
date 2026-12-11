"""Crop the client's app screenshots (uploads) to the screen area shown inside the film's phone (below its own status bar).
Raw phone screenshots: drop the system status/gesture bars. Promo frames: take the inner screen of the mock-up, below its status bar."""
import sys
from PIL import Image
U = sys.argv[1]
RAW, PROMO = (0, 100, 1080, 2290), (172, 790, 908, 2250)
SHOTS = {'home': ('fc5c4e81', RAW), 'calc': ('c7e04ee2', RAW), 'create': ('7ebd60e0', RAW),
         'services': ('f907cfbb', PROMO), 'details': ('5077d518', PROMO), 'created': ('f491f576', PROMO),
         'home2': ('99d0ca83', PROMO), 'track': ('103b7e5a', RAW)}
for k, (f, box) in SHOTS.items():
    im = Image.open(f'{U}/{f}-image.jpg').convert('RGB').crop(box)
    im.save(f'assets/app/{k}.jpg', quality=93); print(k, im.size)

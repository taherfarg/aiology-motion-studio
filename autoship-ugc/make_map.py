"""Dotted world map from real land data (global-land-mask) -> assets/map-dots.json + preview.
Equirectangular, lon -25..125, lat -38..62, dot every STEP degrees."""
import json, numpy as np
from global_land_mask import globe
from PIL import Image, ImageDraw
L0, L1, B0, B1, STEP = -25, 125, -38, 62, 1.25
lons = np.arange(L0, L1 + 1e-6, STEP); lats = np.arange(B1, B0 - 1e-6, -STEP)
LO, LA = np.meshgrid(lons, lats); land = globe.is_land(LA, LO)
dots = [[round((lo - L0) / (L1 - L0), 5), round((B1 - la) / (B1 - B0), 5)] for lo, la, m in zip(LO.ravel(), LA.ravel(), land.ravel()) if m]
proj = lambda lon, lat: [round((lon - L0) / (L1 - L0), 5), round((B1 - lat) / (B1 - B0), 5)]
cities = {'دبي': proj(55.27, 25.20), 'لاغوس': proj(3.38, 6.52), 'القاهرة': proj(31.24, 30.04),
          'جدة': proj(39.17, 21.54), 'نيروبي': proj(36.82, -1.29), 'كراتشي': proj(67.0, 24.86)}
json.dump({'bounds': [L0, L1, B0, B1], 'aspect': (L1 - L0) / (B1 - B0), 'dots': dots, 'cities': cities},
          open('assets/map-dots.json', 'w'), ensure_ascii=False)
W = 1500; H = round(W / ((L1 - L0) / (B1 - B0)))
im = Image.new('RGB', (W, H), '#F4F1EC'); d = ImageDraw.Draw(im)
for x, y in dots: d.ellipse((x*W-4, y*H-4, x*W+4, y*H+4), fill='#0B1B3F')
for n, (x, y) in cities.items(): d.ellipse((x*W-9, y*H-9, x*W+9, y*H+9), fill='#F07A1A')
im.save('assets/map-preview.png'); print(len(dots), 'dots', W, H)

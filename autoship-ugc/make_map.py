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
cities = {'دبي': proj(55.27, 25.20), 'الجزائر': proj(3.06, 36.75), 'القاهرة': proj(31.24, 30.04),
          'جدة': proj(39.17, 21.54), 'السويس': proj(32.55, 29.97)}
json.dump({'bounds': [L0, L1, B0, B1], 'aspect': (L1 - L0) / (B1 - B0), 'dots': dots, 'cities': cities},
          open('assets/map-dots.json', 'w'), ensure_ascii=False)
W = 1500; H = round(W / ((L1 - L0) / (B1 - B0)))
im = Image.new('RGB', (W, H), '#F4F1EC'); d = ImageDraw.Draw(im)
for x, y in dots: d.ellipse((x*W-4, y*H-4, x*W+4, y*H+4), fill='#0B1B3F')
for n, (x, y) in cities.items(): d.ellipse((x*W-9, y*H-9, x*W+9, y*H+9), fill='#F07A1A')
im.save('assets/map-preview.png'); print(len(dots), 'dots', W, H)

# ---- route map for the film: Dubai -> Red Sea -> Suez -> Mediterranean -> Algiers ----
R0, R1, Q0, Q1, RS = -6, 64, 6, 46, 0.8
lons = np.arange(R0, R1 + 1e-6, RS); lats = np.arange(Q1, Q0 - 1e-6, -RS)
LO, LA = np.meshgrid(lons, lats); land = globe.is_land(LA, LO)
pr = lambda lon, lat: [round((lon - R0) / (R1 - R0), 5), round((Q1 - lat) / (Q1 - Q0), 5)]
rdots = [pr(lo, la) for lo, la, m in zip(LO.ravel(), LA.ravel(), land.ravel()) if m]
WAY = [(55.27, 25.20), (56.3, 26.35), (57.6, 24.9), (59.4, 22.6), (57.2, 18.6), (52.0, 14.6), (46.5, 12.3), (43.4, 12.6),
       (41.0, 15.2), (38.6, 19.6), (35.9, 24.4), (34.0, 27.4), (32.6, 29.6), (32.35, 31.25), (29.0, 32.3), (22.0, 33.6),
       (15.0, 36.0), (10.5, 37.7), (6.5, 37.3), (3.06, 36.80)]
json.dump({'bounds': [R0, R1, Q0, Q1], 'aspect': (R1 - R0) / (Q1 - Q0), 'step': RS, 'dots': rdots,
           'route': [pr(a, b) for a, b in WAY], 'dubai': pr(55.27, 25.20), 'algiers': pr(3.06, 36.80), 'suez': pr(32.55, 29.97)},
          open('assets/map-route.json', 'w'))
W2 = 1400; H2 = round(W2 / ((R1 - R0) / (Q1 - Q0)))
im = Image.new('RGB', (W2, H2), '#F4F1EC'); d = ImageDraw.Draw(im)
for x, y in rdots: d.ellipse((x*W2-3, y*H2-3, x*W2+3, y*H2+3), fill='#0B1B3F')
pts = [(x*W2, y*H2) for x, y in [pr(a, b) for a, b in WAY]]; d.line(pts, fill='#007BFF', width=5)
im.save('assets/map-route-preview.png'); print(len(rdots), 'route-map dots')

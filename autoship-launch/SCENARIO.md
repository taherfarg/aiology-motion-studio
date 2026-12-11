# Autoship: launch film, scenario v1

**The story in one line:** the customer opens Autoship, picks the vehicle and the service, sets the route and sees the price, books from the app, then follows the shipment until the car arrives.

**Style:** an Apple-keynote launch film. It is 2D and one continuous take. Every scene is made out of the one before it, with no crossfades, no blur, and no cuts.
- **Canvas and type:** a warm off-white canvas with black UI. The wordmark is Archivo (wdth 125, weight 800). The UI text is Geist for Latin letters, plus an Arabic font for the Arabic copy.
- **Glass:** liquid glass in the iOS 26 style sits over the photos.
- **Cursor:** a cursor drives every change with real clicks, drags and long-presses. The camera zooms in the Screen Studio style, and the cursor scales with it.

**Timing:** 120 BPM, which is 0.5 s per beat. There are 54 beats, so the film runs 27 s, and something happens on every beat. There is no music. Each event gets its own sound effect from a downloaded library, never synthesized, aligned to its measured peak. The final mix is loudness-normalized to −14 LUFS.

**Banned:** crossfades, blur-ins, slow "developing" brightness, 3D flips, particles, glows, holds longer than 1 s, and anything that looks like a template.

---

## Beat map

`b` = beat number, `t` = start time in seconds.

### 1. Open: who we are (b1–b12, 0.0–6.0 s)

| b | t | What happens | Cursor | SFX |
|---|---|---|---|---|
| 1 | 0.0 | The wordmark **Autoship.** sits black on off-white. This is the last frame too. | — | soft tick |
| 2 | 0.5 | The letters squeeze toward the period like an accordion, staying in contact as their width shrinks. | — | accordion squeeze |
| 3 | 1.0 | Only the period is left. It grows into a black pill. | — | pop |
| 4 | 1.5 | A label rises out of a mask line inside the pill: **"اشحن سيارتك لأي مكان"** (Ship your car anywhere). | enters | text swoosh |
| 5 | 2.0 | Click on the pill. Six iris blades close over the label. | click | click + shutter close |
| 6 | 2.5 | The iris snaps open onto the hero photo: the car on the trailer at night. | — | shutter open |
| 7 | 3.0 | The circle becomes a square and shrinks. | — | snap |
| 8 | 3.5 | A grid of photos unfolds from behind it like a paper map: center, then the plus, then the corners. | — | paper unfold |
| 9 | 4.0 | The grid finishes unfolding. The tiles are services and vehicle types: car, SUV, truck, motorcycle, container, port, app. | — | paper unfold 2 |
| 10 | 4.5 | The grid reflows into a bento. Each tile gets a short label: سيارات (Cars), شاحنات (Trucks), حاوية مشتركة (Shared container), حاوية خاصة (Private container). | moves | reflow |
| 11 | 5.0 | The cursor hovers over the **شحن السيارات** (Car shipping) tile, which grows slightly. | hover | hover tick |
| 12 | 5.5 | Click. The camera zooms into the tile and lands exactly on b13. | click | click + whoosh rising |

### 2. Choose: pick the service (b13–b24, 6.0–12.0 s)

| b | t | What happens | Cursor | SFX |
|---|---|---|---|---|
| 13 | 6.0 | **The big hit.** The tile fills the frame. The glass word **"اختار"** (Choose) pops letter by letter. | — | **big hit** |
| 14 | 6.5 | The word melts into a glass droplet. | — | liquid drop |
| 15 | 7.0 | The droplet stretches into a glass toolbar with five vehicle icons: car, SUV, van, truck, motorcycle. Each icon springs up from zero. | — | pop ×5 (rapid) |
| 16 | 7.5 | Click the car icon. The toolbar turns into a segmented control: **حاوية مشتركة \| حاوية خاصة \| RoRo** (Shared container \| Private container \| RoRo). | click | click |
| 17 | 8.0 | Click **حاوية مشتركة**. The selection slides across like liquid. | click | glass slide |
| 18 | 8.5 | The control melts into a single slider: the route. **Dubai** is at the start, and a pin waits at the end. | — | stretch |
| 19 | 9.0 | Drag the knob. A dotted line draws along the route over the map. | drag | drag hum |
| 20 | 9.5 | While it is held, the knob becomes a glass lens that magnifies the cities as it passes. | drag (held) | glass ring |
| 21 | 10.0 | Release on the destination, for example **Lagos**. The pin springs into place. | release | pin drop |
| 22 | 10.5 | The lens lifts off and becomes a glass orb. A price counter rises inside it. | — | lift |
| 23 | 11.0 | The number counts up to the price, as a digit roll. | — | counter ticks |
| 24 | 11.5 | The orb expands into a phone lock screen: glass clock digits, the date, and a home bar. | — | expand whoosh |

### 3. Book: in the app (b25–b36, 12.0–18.0 s)

| b | t | What happens | Cursor | SFX |
|---|---|---|---|---|
| 25 | 12.0 | The lock screen pulls back into a phone, with the bezel growing out of the screen edge. | — | pull back |
| 26 | 12.5 | The home bar stretches into a glass card: **"عرض السعر جاهز"** (Your quote is ready). | — | notification |
| 27 | 13.0 | Tap the card. The app opens by pushing the page in: the Autoship app booking screen, built from the site's app screenshots. | tap | tap |
| 28 | 13.5 | The Dynamic Island stretches like liquid and pinches off. | — | liquid stretch |
| 29 | 14.0 | It flies over to the side and grows into a window: **"رفع المستندات"** (Upload documents). | — | fly whoosh |
| 30 | 14.5 | The window rolls up like a blind, revealing an upload area. | — | blind roll |
| 31 | 15.0 | Long-press the car photo in the app. | long-press | press hold |
| 32 | 15.5 | Drag it into the upload area, which pushes open to receive it. | drag | drag |
| 33 | 16.0 | Drop. Three documents appear as checklist rows: ملكية (Ownership), جواز (Passport), فاتورة (Invoice). | drop | drop + tick ×3 |
| 34 | 16.5 | Each row's check bar draws across. | — | ticks |
| 35 | 17.0 | The window rolls back into the island, and the island flies back into the phone. | — | whoosh back |
| 36 | 17.5 | The **"احجز الآن"** (Book now) button flies down into place. Click. | click | **click (heavy)** |

### 4. Ship: one black shape (b37–b44, 18.0–22.0 s)

One black shape keeps morphing, and each label has its own mask.

| b | t | What happens | SFX |
|---|---|---|---|
| 37 | 18.0 | The button becomes a black pill: **تم الحجز ✓** (Booked ✓). | confirm chime |
| 38 | 18.5 | The pill widens into a card: **التحميل في الحاوية 0%** (Loading into the container 0%). | morph |
| 39 | 19.0 | The progress bar draws across to 100%. | progress ticks |
| 40 | 19.5 | The card stretches into a band: **في الطريق** (On the way). The route draws Dubai → Lagos. | morph + whoosh |
| 41 | 20.0 | A ship icon moves along the route. | ship horn (short) |
| 42 | 20.5 | The ship passes milestones (**ميناء جبل علي**, Jebel Ali port, then the ocean, then the destination port), and each one pops. | pop ×3 |
| 43 | 21.0 | The band contracts into a circle: **وصلت ✓** (Arrived ✓). | confirm |
| 44 | 21.5 | The circle shakes once, softly. | soft thud |

### 5. Delivery and return to the start (b45–b54, 22.0–27.0 s)

| b | t | What happens | SFX |
|---|---|---|---|
| 45 | 22.0 | The circle floods the whole frame in black, past the corners, over about 0.3 s. | flood swoosh |
| 46 | 22.5 | One beat of pure black: the film's only quiet moment. | — (silence) |
| 47 | 23.0 | The black contracts into a frame on top of the footage of the car being delivered to its owner. | reveal |
| 48 | 23.5 | The same iris opens onto the delivered car. | shutter open |
| 49 | 24.0 | The iris closes again. | shutter close |
| 50 | 24.5 | The frame floods the screen and contracts into the black pill. | flood |
| 51 | 25.0 | The pill shows the label **autoship.ae** in its own mask. | text swoosh |
| 52 | 25.5 | The pill shrinks into the dot. | shrink |
| 53 | 26.0 | The letters spring back out of the dot. | **accordion release** |
| 54 | 26.5 | **Autoship.** sits exactly as in frame 1. | soft tick |

---

## What the film says to the customer
1. Autoship ships every type of vehicle (the bento).
2. You choose the vehicle, then the service, then the route, and you get the price instantly (Choose).
3. You book and upload your documents from the app (Book).
4. You follow the shipment step by step until it arrives (Ship).
5. Your car is with you (Delivery).

## Inputs
| Input | Status |
|---|---|
| Wordmark: **Autoship** | ✅ |
| Photos: car, container, documents, Toyota pickup, app, team | ✅ 9 photos from autoship.ae |
| Delivery clip | ✅ Mixkit 23993, "Giving the key to a new car owner" (free license). See `assets/CREDITS.txt`. |
| Sound effects | ⏳ To be downloaded from Mixkit once the stills are approved |
| Arabic font | ✅ IBM Plex Sans Arabic. Latin text uses Geist, and the wordmark uses Archivo. |
| Frame size | ✅ Vertical, 1080×1920, 60 fps |
| **The price in the film (2,850 AED, Dubai to Lagos)** | ⚠️ Placeholder. Needs a real price, or the number gets removed. |

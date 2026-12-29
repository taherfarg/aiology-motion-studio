import time from './timing/voice.json';
import { block, burst, card, cell, cut, digit, Film, g, giant, kick, line, loop, mix, on, outE, PI, rays, say, seg, sfx, stamp, strip, u, w, wave, wig } from './kit';
const paper = '#EDE6D6', ink = '#10142F', spot = '#FF5320', alt = '#FFB21A', white = '#FCF9F1';
const ringing = () => (u % 34 < 20 ? Math.sin(u * 2.7) * 1.6 : 0);
/** a call coming in */
const call = (sw: number, sh: number) => { g.rect(0, 0, sw, sh, 40, ink); g.text('مكالمة واردة', 0, -sh * 0.33, sw * 0.095, '#9AA3D4', { w: 500, align: 'c' }); g.circle(0, -sh * 0.13, sw * 0.2, spot); g.text('ا', 0, -sh * 0.085, sw * 0.24, white, { w: 900, align: 'c' }); g.text('ابني', 0, sh * 0.1, sw * 0.25, white, { w: 800, align: 'c' }); for (const s of [-1, 1]) { const p = s > 0 ? 1 + 0.12 * Math.abs(Math.sin(u / 4)) : 1; g.circle(s * sw * 0.25, sh * 0.32, sw * 0.13 * p, s > 0 ? '#1FB35B' : '#E0302A'); g.icon(s > 0 ? 'check' : 'x', s * sw * 0.25, sh * 0.32, sw * 0.17, white); } };
/** a voice message that is playing */
const note = () => { g.circle(-300, 0, 62, spot); g.push(); g.move(-296, 0); for (let i = 0; i < 9; i++) g.rect(-16 + i * 5, 0, 5.5, 52 - i * 5.6, 0, white); g.pop(); wave(80, 0, 560, 130, 26, (i) => (i / 26 < (u - w(4)) / 34 ? spot : '#B9B2A2'), w(4) + 3); };
export default {
  name: 'voice', title: 'مش ابنك', pal: { paper, ink, spot, alt, white }, time, assets: ['cell', 'masks', 'robot2', 'handset', 'mic', 'cassette', 'camera', 'horn', 'man1', 'man2', 'man4', 'clock', 'phone', 'lock', 'cord', 'paper'],
  pile: [['phone', -430, -720, 560, -10], ['lock', 420, -700, 620, 12], ['robot2', -300, 760, 820, 6], ['cassette', 330, 850, 420, -12], ['clock', -480, 260, 380, -8], ['horn', 470, 330, 340, 14], ['mic', 60, -880, 620, 24]],
  sheets: [
    { bg: spot, dots: [440, -620, 900, 34, ink, 0.85], draw: () => { // the call
      sfx('ring', 1, 1); for (let i = 0; i < 4; i++) { const a = seg((u - i * 4) % 34, 0, 18); if (a < 1 && u > i * 4) for (const s of [-1, 1]) g.ring(-60, -40, 470 + i * 70, 16, s < 0 ? PI - 0.42 : -0.42, s < 0 ? PI + 0.42 : 0.42, white, 1 - a); }
      cell(-150, 70, 1500, -14, call, { shake: ringing() }); block(500, 110, [['دي مكالمة', 84, 300], ['بصوت', 170, 900]], ink, { at: -20 }); giant('ابنك.', 810, white, w(3), { size: 370 }); } },
    { bg: ink, turn: 'cut', bare: true, under: () => { g.pic('masks', 0, 0, 2480, { duo: ['#070A1C', '#7C88C8'], gamma: 0.9 }); }, draw: () => { // somebody else is speaking
      const b = kick(u, w(3), 1, 12); cut('robot2', -20, 130 - b * 20, 1080, { at: 4, dy: 1500, r0: -10, rot: -3, sh: 0.6 }); cut('handset', 330, -560, 760, { at: 12, dy: -1200, r0: 16, rot: -28, sh: 0.5, sway: 3 });
      block(-500, -800, [['اللي', 92, 300, w(1)], ['بيتكلم', 150, 900, w(2)]], paper, { at: w(1), left: true }); giant('مش ابنك!', 770, spot, w(3), { size: 420, snd: 'boom' }); } },
    { bg: paper, turn: 'r', dots: [-460, 560, 860, 34, ink, 0.22], draw: () => { // any voice, from a few seconds
      wave(-40, 60, 1060, 760, 22, (i) => (i % 3 ? ink : spot), 3); cut('mic', 280, -190, 1080, { at: 2, dy: -1500, r0: 20, rot: 10, sh: 0.45 }); cut('cassette', -120, 150, 540, { at: w(3), dx: -1500, r0: -30, rot: -7, sh: 0.45, snd: 'tape' });
      block(-474, -740, [['ممكن يقلّد', 78, 300], ['أي صوت', 150, 900, w(4)]], ink, { at: w(2), left: true }); giant('كام ثانية.', 770, spot, w(7), { size: 360 }); } },
    { bg: spot, turn: 'd', dots: [-420, -700, 760, 34, ink, 0.8], draw: () => { // where it takes it from
      cut('camera', -290, -440, 420, { at: 2, dx: -1300, r0: -20, rot: -8, sh: 0.45 }); say('من فيديو', 505, -500, 120, white, 0, { w: 400, align: 'r', max: 480 }); say('نزّلته', 505, -300, 200, white, 2, { w: 900, align: 'r', max: 470 });
      line(-520, -96, 520, -130, 8, ink, outE(seg(u, w(3) - 4, w(3) + 8))); say('أو', 0, -10, 90, ink, 3, { w: 800 }); say('فويس بعتّه', 0, 260, 250, ink, 4, { w: 900 }); card(0, 480, 880, 230, -3, w(4) + 1, { from: [1300, 0], bg: white }, note); } },
    { bg: ink, turn: 'cut', dots: [420, 640, 900, 32, spot, 0.9], draw: () => { // the squeeze
      rays(-60, -110, [spot, null, null], w(1), 480, 27, 0.25); cut('horn', -110, -110, 760, { at: 3, dx: -1500, r0: -16, rot: -9, sh: 0.6, bob: u > w(5) ? 14 : 0 }); block(474, -820, [['وبعدين', 84, 300, w(0)], ['يقولك', 150, 900, w(1)]], paper);
      strip('أنا في مشكلة!', 0, 370, -4, w(2), { size: 110, words: 2 }); giant('حوّل فلوس', 670, white, w(5), { size: 330 }); stamp('حالًا!', 280, 815, -7, spot, w(7), 120, { bg: ink, snd: 'cash' }); } },
    { bg: paper, turn: 'l', dots: [480, -560, 820, 34, ink, 0.2], draw: () => { // what to do
      cut('man1', -270, 90, 1160, { at: 2, dy: 1500, r0: 10, sh: 0.4 }); block(474, -760, [['لو حصلت', 84, 300, w(0)], ['معاك؟', 160, 900, w(2)]], ink); for (let i = 0; i < 3; i++) digit(i + 1, 300 - (i % 2) * 50, -270 + i * 250, [spot, ink, alt][i], w(3) + i * 6, 0.95); giant('3 حاجات', 780, spot, w(4), { size: 400 }); } },
    { bg: spot, turn: 'u', dots: [-460, -620, 860, 34, ink, 0.85], draw: () => { // 1 hang up
      const fall = kick(u, w(1) + 2, 1, 16); cut('handset', -90, -430, 1050, { at: 3, dy: -1300, r0: 0, rot: fall * 5, s0: 1, sway: 2.4, sh: 0.45 }); cut('clock', 270, 60, 520, { at: w(2), dx: 1200, r0: 30, rot: 8 + Math.sin(u * 2.3) * 1.5, snd: 'alarm', sh: 0.42 }); digit(1, 390, -640, white, w(0)); giant('اقفل.', 620, white, w(1), { size: 460, snd: 'hang' }); strip('الاستعجال هو الفخ.', 0, 805, -2.5, w(2), { size: 92, words: 2 }); } },
    { bg: paper, turn: 'r', dots: [-500, 520, 860, 34, spot, 0.85], draw: () => { // 2 ring back
      cut('phone', -50, -210, 820, { at: 2, dx: 1500, r0: -16, rot: 5, sh: 0.45, snd: 'dial' }); digit(2, 390, -690, spot, w(0)); giant('كلّمه إنت.', 610, ink, w(1), { size: 360 }); strip('على رقمه اللي عندك.', 0, 795, 2, w(3), { size: 92, words: 3, bg: ink }); } },
    { bg: ink, turn: 'drop', dots: [-420, 420, 900, 32, spot, 0.95], draw: () => { // 3 the password
      const t = kick(u, w(3), 1, 12); cut('lock', -110, -130, 980, { at: 1, dy: -1500, r0: -24, rot: -6 + t * 5, sh: 0.6, snd: null }); sfx('lock', w(3) + 4, 1); block(474, -760, [['اسأله', 96, 300, w(1)], ['على', 120, 900, w(2)]], paper, { at: w(1) }); digit(3, 370, -240, spot, w(0)); giant('كلمة السر', 780, white, w(3), { size: 380 }); } },
    { bg: spot, turn: 'page', dots: [500, -560, 880, 34, ink, 0.8], draw: () => { // only the family knows
      const M: [string, number, number, number][] = [['man4', 250, -150, 780], ['man1', -250, -190, 860], ['man2', 10, 130, 480]]; M.forEach(([n, x, y, h], i) => cut(n, x, y, h, { at: 2 + i * 3, dy: 1500, r0: i % 2 ? 12 : -12, seed: 20 + i, sh: 0.4, snd: null, sway: 1.6 }));
      card(0, -700, 620, 170, 2, w(0), { from: [0, -900], bg: white }, () => { for (let i = 0; i < 6; i++) { const q = outE(seg(u, w(0) + 4 + i * 3, w(0) + 10 + i * 3)); g.circle(230 - i * 92, 0, 27 * q, ink); } }); giant('العيلة بس.', 620, white, w(2), { size: 360 }); strip('اتفقوا عليها النهارده.', 0, 800, -2, w(4), { size: 90, words: 4, bg: ink }); } },
    { bg: paper, turn: 'l', draw: () => { // pass it on
      rays(0, -170, [spot, ink, null], 5, 400, 24, 0.1); cut('cord', 0, -190, 1020, { at: 2, dy: -1400, r0: -20, rot: 0, sh: 0.4, sway: 2 }); giant('ابعتها لأهلك.', 600, ink, w(0), { size: 330 }); strip('قبل ما حد تاني يكلمهم.', 0, 780, -2, w(2), { size: 92, words: 2, mark: w(6) + 8, hi: alt }); } },
    { bg: '#FFFFFF', turn: 'd', draw: () => 0 },
  ],
} as Film;
void [burst, loop, mix, on, wig];

// Who does what, where and when. Positions are poster coordinates (origin in the middle, 1080 x 1920); frames count from the poster's start.
import { AT, B } from './time';
export type Role = 'cut' | 'text' | 'move' | 'ink' | 'lens' | 'eye';
export const ROLES: Record<Role, { name: string; col: string; ink: string }> = {
  cut: { name: 'قص', col: '#E8341F', ink: '#FFFFFF' }, text: { name: 'نص', col: '#F5C431', ink: '#191410' }, move: { name: 'حركة', col: '#4C8DFF', ink: '#FFFFFF' },
  ink: { name: 'ألوان', col: '#2FB673', ink: '#FFFFFF' }, lens: { name: 'كاميرا', col: '#F4EBD8', ink: '#191410' }, eye: { name: 'مراجعة', col: '#A976FF', ink: '#FFFFFF' },
};
export type Post = { sheet: string; bg: string; fg: string; pic: string; name: string; o: [number, number, number]; block: string; b: [number, number, number, number]; big: string; by: number; ex: { at: number; who: Role; what: string; p: [number, number] } };
const K = '#EFE4CB', R = '#DF2718', N = '#12100E';
export const POST: Post[] = [
  { sheet: 'ورق كريمي', bg: K, fg: N, pic: 'ball', name: 'ورقة متكرمشة', o: [-90, -30, 690], block: 'إجابة الـ AI', b: [474, -680, 540, 440], big: 'وحشة؟', by: 610, ex: { at: 45, who: 'text', what: 'خط أحمر تحت الكلمة', p: [-400, 700] } },
  { sheet: 'ورق أحمر', bg: R, fg: '#FFF', pic: 'phone', name: 'تليفون', o: [-30, 10, 760], block: 'غالبًا السؤال', b: [474, -690, 690, 420], big: 'ناقص.', by: 640, ex: { at: 30, who: 'move', what: 'رنّة كل نبضتين', p: [330, -60] } },
  { sheet: 'ورق أسود', bg: N, fg: K, pic: 'bust', name: 'راس جبس', o: [40, 20, 1180], block: 'هو مش بيقرا', b: [474, -700, 500, 420], big: 'أفكارك.', by: 690, ex: { at: 30, who: 'cut', what: 'شريط على العين', p: [270, 10] } },
  { sheet: 'ورق كريمي', bg: K, fg: N, pic: 'hand', name: 'إيد', o: [-126, 190, 1010], block: 'قبل ما تسأل', b: [474, -770, 580, 420], big: '4 حاجات', by: 700, ex: { at: 30, who: 'text', what: 'أرقام على الصوابع', p: [-470, -240] } },
  { sheet: 'ورق أحمر', bg: R, fg: '#FFF', pic: 'chess', name: 'شطرنج', o: [-40, -90, 1060], block: 'قوله يبقى مين', b: [474, -760, 480, 420], big: 'الدور', by: 690, ex: { at: 30, who: 'text', what: 'شريط ورق مقطوع', p: [-400, 380] } },
  { sheet: 'ورق كريمي', bg: K, fg: N, pic: 'board', name: 'لوحة سهام', o: [-130, -190, 1060], block: 'إنت عايز إيه', b: [474, -780, 440, 420], big: 'الهدف', by: 700, ex: { at: 31, who: 'move', what: 'السهم في النص', p: [-130, -190] } },
  { sheet: 'كريمي + أحمر', bg: K, fg: N, pic: 'camera', name: 'كاميرا قديمة', o: [-40, -120, 610], block: 'ورّيه الشكل', b: [474, -800, 640, 420], big: 'المثال', by: 790, ex: { at: 30, who: 'lens', what: 'فلاش', p: [110, -370] } },
  { sheet: 'ورق أسود', bg: N, fg: K, pic: 'tape', name: 'متر خياطة', o: [-70, -80, 860], block: 'قوله يقف فين', b: [474, -720, 480, 420], big: 'الحدود', by: 710, ex: { at: 30, who: 'text', what: 'شريط ورق مقطوع', p: [-420, 400] } },
  { sheet: 'ورق كريمي', bg: K, fg: N, pic: 'paper', name: 'ورقة بيضا', o: [0, -90, 960], block: 'كده بقى', b: [474, -800, 420, 170], big: 'سؤال كامل.', by: 700, ex: { at: 66, who: 'eye', what: 'مراجعة السؤال', p: [300, -430] } },
  { sheet: 'ورق أحمر', bg: R, fg: '#FFF', pic: 'cell', name: 'إيد وموبايل', o: [-196, 128, 1400], block: 'نفس الـ AI', b: [474, 176, 330, 420], big: 'إجابة تانية.', by: 760, ex: { at: 60, who: 'eye', what: 'المجموع 1000', p: [-60, 20] } },
  { sheet: 'ورق كريمي', bg: K, fg: N, pic: 'horn', name: 'ميكروفون', o: [-120, -60, 780], block: 'لحد بيقول الـ AI وحش', b: [474, -720, 840, 370], big: 'ابعتها.', by: 650, ex: { at: 30, who: 'text', what: 'شريط ورق مقطوع', p: [-400, 350] } },
  { sheet: 'أبيض', bg: '#FFFFFF', fg: N, pic: 'chess', name: 'كل القصاصات', o: [0, 0, 700], block: 'AIOLOGY', b: [474, -160, 940, 260], big: 'AIOLOGY', by: 0, ex: { at: 28, who: 'text', what: 'الذكاء الاصطناعي ببساطة', p: [0, 200] } },
];
export type Act = { f: number; i: number; who: Role; what: string };
/** every action in the film, in order: the log, the layers and the timeline all read this list */
export const ACTS: Act[] = POST.flatMap((p, i) => [{ f: AT[i] - 6, i, who: 'ink' as Role, what: p.sheet }, { f: AT[i] + 2, i, who: 'cut' as Role, what: 'قصاصة: ' + p.name }, { f: AT[i] + 5, i, who: 'text' as Role, what: 'بلوك: ' + p.block }, { f: AT[i] + 9, i, who: 'move' as Role, what: 'ضربة: ' + p.big }, { f: AT[i] + p.ex.at, i, who: p.ex.who, what: p.ex.what }]).sort((a, b) => a.f - b.f);
export const END_OF = (i: number) => AT[i + 1] ?? AT[i] + 6 * B;

// AIOLOGY: how AI writes, by guessing the next word. Silent, 1080x1920, 30 fps.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { approach, at, ease, GLView } from '../../kit';
import { bare, was } from '../fit';
import { T } from './timeline';
import { build, C, draw } from './world';

export const duration = T.end;
export const LOCKUP = T.lockup;
export const JOINS = [
  { at: T.khairFall, len: 24 },
  { at: T.toModel, len: 36 },
  { at: T.sentenceIn, len: 30 },
  { at: T.pick1 - 4, len: 34 },
  { at: T.flip - 4, len: 34 },
  { at: T.toLimit, len: 36 },
  { at: T.truth - 14, len: 36 },
  { at: T.toMark - 26, len: 36 },
  { at: T.lastLetter - 14, len: 34 },
];

// Cairo from local files. The 3D labels are drawn with it, so nothing mounts before it is ready.
let ready = false;
const load = Promise.all(
  ['600', '700'].flatMap((weight) =>
    ['arabic', 'latin'].map(async (s) => {
      const face = new FontFace('Cairo', `url(${staticFile(`fonts/cairo-${s}-${weight}-normal.woff2`)}) format('woff2')`, { weight, unicodeRange: s === 'arabic' ? 'U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF' : 'U+0000-00FF,U+2000-200B,U+2010-206F' });
      (document.fonts as unknown as { add: (x: FontFace) => void }).add(await face.load());
    }),
  ),
).then(() => { ready = true; });
export const useCairo = () => {
  const [ok, set] = useState(ready);
  const [h] = useState(() => delayRender('Cairo'));
  useEffect(() => { load.then(() => { set(true); continueRender(h); }); }, [h]);
  return ok;
};

type Mark = { word: string; color: string };
/** A title: whole Arabic words rise behind a mask one after another; it leaves upward behind the same mask. */
export const Title: React.FC<{ text: string; from: number; to: number; mark?: Mark; size?: number; top?: number; gap?: number }> = ({ text, from, to, mark, size = 80, top = 270, gap = 3.2 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const lines = text.split('\n'), all = text.split(/[\n ]/), old = was(text);
  // a swapped line keeps its marked word if it still has it, else marks its last word, and never grows wider than the old one
  const word = mark && old !== undefined && !all.some((w) => bare(w) === mark.word) ? bare(all[all.length - 1]) : mark?.word, longest = (s: string) => Math.max(...s.split('\n').map((l) => l.length));
  if (old !== undefined) size *= Math.min(1, Math.max(longest(old), 14) / longest(text));
  let n = -1;
  return (
    <div dir="rtl" lang="ar" style={{ position: 'absolute', top, left: 90, right: 90, textAlign: 'center', fontFamily: 'Cairo', fontWeight: 700, fontSize: size, lineHeight: 1.5, color: C.ink }}>
      {lines.map((l, li) => (
        <div key={li} style={{ whiteSpace: 'nowrap' }}>
          {l.split(' ').map((w, wi) => {
            n++;
            const p = approach(f, from - 1 + n * gap, 3.6);
            const q = at(f, to - 11 + n * 0.5, 9, ease.in);
            const hit = mark && bare(w) === word;
            const latin = /[A-Za-z]/.test(w);
            return (
              <React.Fragment key={wi}>
                {wi > 0 ? ' ' : null}
                <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', padding: '0 6px', margin: '0 -6px', position: 'relative' }}>
                  <span style={{ display: 'inline-block', position: 'relative', transform: `translateY(${(1 - p) * 112 - q * 112}%)` }}>
                    {hit ? <span style={{ position: 'absolute', left: -4, right: -4, bottom: '16%', height: '24%', borderRadius: 12, background: mark.color, opacity: 0.5, transformOrigin: '100% 50%', transform: `scaleX(${approach(f, from + 8 + n * gap, 4)})` }} /> : null}
                    <bdi dir={latin ? 'ltr' : 'rtl'} style={{ position: 'relative' }}>{w}</bdi>
                  </span>
                </span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const Note: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = approach(f, from, 4) * (1 - at(f, to - 9, 9, ease.in));
  return (
    <div dir="rtl" lang="ar" style={{ position: 'absolute', top: 1560, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', fontFamily: 'Cairo', fontWeight: 600, fontSize: 40, lineHeight: 1.6, color: '#646464' }}>
      <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)` }}>{'الأرقام هنا للتوضيح'}</span>
    </div>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const ok = useCairo();
  if (!ok) return <AbsoluteFill style={{ background: '#fff' }} />;
  return (
    <AbsoluteFill style={{ background: '#FFFFFF' }}>
      <Title text="كمّل الجملة…" from={-14} to={64} size={104} mark={{ word: 'كمّل', color: C.yellow }} />
      <Title text={'قلتها في دماغك\nقبل ما تظهر، صح؟'} from={T.khairLand + 3} to={T.toModel + 6} mark={{ word: 'قبل', color: C.mint }} />
      <Title text={'الـ AI بيكتب بنفس الفكرة:\nبيتوقّع الكلمة الجاية'} from={T.toModel + 10} to={T.read1 - 2} mark={{ word: 'بيتوقّع', color: C.lavender }} size={76} />
      <Title text={'بيقرا الكلام\nاللي اتكتب لحد هنا'} from={T.read1 + 1} to={T.cols1 - 2} mark={{ word: 'بيقرا', color: C.coral }} />
      <Title text={'ويدّي لكل كلمة ممكنة\nاحتمال'} from={T.cols1 + 1} to={T.pick1 - 6} mark={{ word: 'احتمال', color: C.lavender }} />
      <Title text={'ويختار كلمة\nمن الأقوى احتمالًا'} from={T.pick1 - 3} to={T.back - 2} mark={{ word: 'ويختار', color: C.mint }} />
      <Title text={'غيّر كلمة واحدة بس…'} from={T.back + 1} to={T.read2 + 8} mark={{ word: 'واحدة', color: C.yellow }} top={320} />
      <Title text={'والتوقّعات كلها\nتتغيّر'} from={T.read2 + 11} to={T.loop - 14} mark={{ word: 'تتغيّر', color: C.yellow }} />
      <Title text={'وبعدين يقرا من الأول\nويتوقّع اللي بعدها'} from={T.loop - 11} to={T.loop + 82} mark={{ word: 'الأول', color: C.coral }} />
      <Title text={'كلمة… ورا كلمة…\nورا كلمة'} from={T.loop + 85} to={T.written + 4} gap={9} />
      <Title text={'لحد ما الجملة\nتكمل'} from={T.written + 7} to={T.toLimit + 4} mark={{ word: 'تكمل', color: C.mint }} />
      <Title text={'بس خلّي بالك…'} from={T.toLimit + 8} to={T.pick3 - 4} mark={{ word: 'بالك', color: C.coral }} top={320} />
      <Title text={'الأقوى احتمالًا\nمش دايمًا الصح'} from={T.pick3 - 1} to={T.truth + 22} mark={{ word: 'مش', color: C.coral }} />
      <Title text={'راجع المعلومات المهمة\nبنفسك'} from={T.truth + 25} to={T.toMark - 6} mark={{ word: 'راجع', color: C.mint }} />
      <Title text="الذكاء الاصطناعي ببساطة" from={T.lastLetter + 6} to={99999} size={76} mark={{ word: 'ببساطة', color: C.yellow }} top={1090} />
      {/* the set is in front of the type: a falling block passes over the words */}
      <GLView id="set" build={build} draw={draw} state={{ f }} width={1080} height={1920} ss={1.2} />
      <Note from={T.cols1 + 14} to={T.pick1 + 40} />
      <Note from={T.cols3 + 6} to={T.truth + 10} />
    </AbsoluteFill>
  );
};

// AIOLOGY: how AI draws from noise. Silent, 1080x1920, 30 fps.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { approach, at, ease, GLView } from '../../kit';
import { Title, useCairo } from '../main/Film';
import { C } from '../main/world';
import { T } from './timeline';
import { build, draw } from './world';

export const duration = T.end;
export const LOCKUP = T.lockup;
export const JOINS = [
  { at: T.reveal, len: 36 }, { at: T.storm, len: 34 }, { at: T.flower, len: 34 }, { at: T.peel, len: 34 }, { at: T.unpeel, len: 34 },
  { at: T.dive, len: 36 }, { at: T.gen, len: 32 }, { at: T.swap, len: 34 }, { at: T.spin, len: 36 }, { at: T.handStorm, len: 36 }, { at: T.lockup, len: 36 },
];

/** A clean white card among the pictures of the wall: the one tile that carries words. */
const Plate: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const s = approach(f, from - 1, 3.4) * (1 - at(f, to - 9, 9, ease.in));
  return (
    <div dir="rtl" lang="ar" style={{ position: 'absolute', left: 150, right: 150, top: 700, padding: '44px 0 56px', borderRadius: 56, background: '#fff', boxShadow: '0 4px 10px rgba(59,44,77,.10), 0 40px 90px rgba(59,44,77,.28)', textAlign: 'center', fontFamily: 'Cairo', fontWeight: 700, color: C.ink, lineHeight: 1.45, transform: `scale(${s}) rotate(${(1 - s) * -5}deg)` }}>
      <div style={{ fontSize: 76 }}>{'وبعد'}</div>
      <div style={{ fontSize: 112 }}>{'ملايين الصور'}</div>
    </div>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  if (!useCairo()) return <AbsoluteFill style={{ background: '#fff' }} />;
  return (
    <AbsoluteFill style={{ background: '#FFFFFF' }}>
      <Title text={'في قطة هنا…\nشايفها؟'} from={-14} to={T.reveal + 4} size={100} top={210} mark={{ word: 'قطة', color: C.yellow }} />
      <Title text={'الـ AI رسمها\nمن التشويش ده'} from={T.reveal + 26} to={T.storm + 4} size={88} top={230} mark={{ word: 'التشويش', color: C.coral }} />
      <Title text={'إزاي؟'} from={T.storm + 6} to={T.flower + 24} size={120} top={250} />
      <Title text={'الأول بيتدرّب\nعلى صور كتير'} from={T.flower + 27} to={T.add - 6} mark={{ word: 'بيتدرّب', color: C.lavender }} />
      <Title text={'بنزوّد عليها تشويش\nخطوة خطوة'} from={T.add - 3} to={T.peel - 6} mark={{ word: 'تشويش', color: C.coral }} />
      <Title text={'وهو يتعلّم يعرف\nالتشويش من الصورة'} from={T.peel - 3} to={T.out - 2} mark={{ word: 'يتعلّم', color: C.lavender }} />
      <Title text={'دلوقتي نقلب اللعبة:\nنبدأ من تشويش كامل'} from={T.dive + 26} to={T.prompt - 6} mark={{ word: 'كامل', color: C.coral }} />
      <Title text={'ونكتبله\nعايزين نشوف إيه'} from={T.prompt - 3} to={T.gen - 3} mark={{ word: 'ونكتبله', color: C.coral }} />
      <Title text={'كل مرة يشيل\nشوية تشويش'} from={T.gen} top={165} to={T.done - 22} mark={{ word: 'يشيل', color: C.lavender }} />
      <Title text={'لحد ما الصورة\nتظهر'} from={T.done - 19} top={165} to={T.swap - 14} mark={{ word: 'تظهر', color: C.mint }} />
      <Title text={'غيّر الوصف…'} from={T.swap - 11} to={T.gen2 + 4} top={300} mark={{ word: 'الوصف', color: C.yellow }} />
      <Title text={'نفس التشويش\nيطلع صورة تانية'} from={T.gen2 + 7} top={165} to={T.spin + 2} mark={{ word: 'تانية', color: C.mint }} />
      <Title text={'مش بيدوّر على صورة جاهزة\nبيرسم من اللي اتعلّمه'} from={T.spin + 5} to={T.handStorm + 6} size={74} mark={{ word: 'بيرسم', color: C.mint }} />
      <Title text={'بس عدّ الصوابع…'} from={T.hand + 4} to={T.count + 60} top={290} mark={{ word: 'الصوابع', color: C.yellow }} />
      <Title text={'ساعات بيغلط\nفي التفاصيل'} from={T.count + 63} to={T.toMark + 4} mark={{ word: 'بيغلط', color: C.coral }} />
      <GLView id="diffusion" build={build} draw={draw} state={{ f }} width={1080} height={1920} ss={1.1} />
      <Plate from={T.out + 14} to={T.dive + 6} />
      <Title text="الذكاء الاصطناعي ببساطة" from={T.lockup + 46} to={99999} size={76} mark={{ word: 'ببساطة', color: C.yellow }} top={1130} />
    </AbsoluteFill>
  );
};

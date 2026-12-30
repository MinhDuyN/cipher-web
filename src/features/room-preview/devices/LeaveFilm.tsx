import { useEffect, useState, type ReactNode } from 'react';
import { SkipForward } from 'lucide-react';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { playLidSound } from '@/services/roomAudio';
import type { RoomLayers } from './RoomCamera';
import { RoomCamera } from './RoomCamera';

/** Lùi khỏi màn hình, thấy lại Yên trong phòng, rồi màn hình tắt. */
const STEPS = [[60, 'shoulder'], [2900, 'room'], [6900, 'dark'], [8300, 'title'], [11200, 'done']] as const;

/** Khép hồ sơ: ngược lại đoạn mở đầu, lần này trời đã tạnh. */
export function LeaveFilm({ layers, title, screen, onDone }: { layers: RoomLayers; title: string; screen: ReactNode; onDone: () => void }) {
  const [step, setStep] = useState(-1);
  const frameRef = useDialogFocus<HTMLDivElement>(onDone);
  useEffect(() => {
    const timers = STEPS.map(([at, name], order) => window.setTimeout(() => {
      if (name === 'done') return onDone();
      if (name === 'dark') playLidSound();
      setStep(order);
    }, at));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // Chạy đúng một lần từ lúc mở.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={frameRef} role="dialog" aria-modal="true" aria-label="Khép hồ sơ" tabIndex={-1} className="fixed inset-0 z-[75] bg-black text-white outline-none">
      <RoomCamera layers={layers} startAt="screen" shot={step < 0 ? 'screen' : step === 0 ? 'shoulder' : 'room'} ms={step === 0 ? 2800 : 4200} screenOn dark={step >= 2} onError={onDone}>
        {screen}
      </RoomCamera>
      {step >= 3 && <p className="film-rise film-font absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-[50px] leading-tight font-medium sm:text-[84px]">{title}</p>}
      <button type="button" onClick={onDone} className="absolute top-3 right-3 flex h-11 items-center gap-2 rounded-full bg-black/70 px-4 text-[15px] font-semibold hover:bg-black">Bỏ qua<SkipForward className="h-4 w-4" aria-hidden="true" /></button>
    </div>
  );
}

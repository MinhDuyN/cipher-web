import { useEffect, useRef } from 'react';
import { weekdayOf } from './conversations';
import { useLaptopLayer } from './laptopFiles';

const STAY_MS = 2600;

/** Màn hình khóa thoáng hiện khi mở lại máy. Bấm chuột hoặc nhấn phím nào cũng vào luôn. */
export function ResumeLock({ clock, date, wallpaper, onDone }: { clock: string; date: string; wallpaper?: string; onDone: () => void }) {
  const doneRef = useRef(onDone);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    doneRef.current = onDone;
  });
  useLaptopLayer(onDone);
  useEffect(() => {
    buttonRef.current?.focus();
    const timer = window.setTimeout(() => doneRef.current(), STAY_MS);
    const key = () => doneRef.current();
    window.addEventListener('keydown', key);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', key);
    };
  }, []);
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onDone}
      aria-label="Mở màn hình khóa"
      className="laptop-lock absolute inset-0 z-[100] flex w-full flex-col items-center bg-[#22405f] bg-cover bg-center pt-[14vh] font-sans text-white outline-none [text-shadow:0_2px_14px_rgb(0_0_0/0.6)]"
      style={wallpaper ? { backgroundImage: `linear-gradient(rgb(0 0 0 / 0.25), rgb(0 0 0 / 0.1)), url("${wallpaper}")` } : undefined}
    >
      <span className="text-[104px] leading-none font-semibold tabular-nums max-md:text-[76px]">{clock}</span>
      {date && <span className="mt-3 text-[26px] leading-9">{weekdayOf(date)}, {date.slice(0, 5)}</span>}
    </button>
  );
}

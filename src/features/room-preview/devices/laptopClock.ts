import { useEffect, useState } from 'react';

/** Giờ trong máy chạy theo giờ thật, nhưng dừng sau chừng này phút để không lấn sang chuyện của chặng sau. */
export const CLOCK_LIMIT_MIN = 25;

/** Cộng phút vào "16/12/2026 02:15", không qua ngày mới. */
export function addMinutes(clock: string, minutes: number): string {
  const [day = '', time = ''] = clock.split(' ');
  const [hour, minute] = time.split(':').map(Number);
  if (hour === undefined || minute === undefined || Number.isNaN(hour + minute)) return clock;
  const total = Math.min(hour * 60 + minute + minutes, 23 * 60 + 59);
  return `${day} ${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function startedAt(key: string): number {
  try {
    const saved = Number(window.localStorage.getItem(key));
    if (saved > 0) return saved;
    window.localStorage.setItem(key, String(Date.now()));
  } catch {
    // Không lưu được thì đồng hồ chạy lại từ đầu, không ảnh hưởng gì khác.
  }
  return Date.now();
}

const minutesIn = (start: number) => Math.min(CLOCK_LIMIT_MIN, Math.max(0, Math.floor((Date.now() - start) / 60_000)));

/** Giờ đang hiện trên máy. */
export const laptopNow = (sessionId: string, stage: number, clock: string): string => addMinutes(clock, minutesIn(startedAt(`cipher:gio-may:${sessionId}:${stage}`)));

/** Số phút đã trôi qua kể từ lúc vào chặng. */
export function useLaptopMinutes(sessionId: string, stage: number, live: boolean): number {
  const [minutes, setMinutes] = useState(0);
  useEffect(() => {
    if (!live) return;
    const start = startedAt(`cipher:gio-may:${sessionId}:${stage}`);
    const tick = () => setMinutes(minutesIn(start));
    tick();
    const timer = window.setInterval(tick, 5000);
    return () => window.clearInterval(timer);
  }, [sessionId, stage, live]);
  return minutes;
}

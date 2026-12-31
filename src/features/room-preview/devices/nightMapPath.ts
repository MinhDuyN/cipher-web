import type { NightEvent } from '@/services/gameApi';

/** Bản đồ nhìn xiên: x chạy về bên phải dưới, y chạy về bên trái dưới, z là độ cao. */
export const iso = (x: number, y: number, z = 0): readonly [number, number] => [(x - y) * 52, (x + y) * 26 - z];
/** Khung của bản đồ, trùng khít với ảnh nền. */
export const BOARD = { x: -860, y: -170, w: 1960, h: 1110 } as const;

export const minutesOf = (time: string): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const timeText = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(Math.floor(minutes) % 60).padStart(2, '0')}`;

/** Lúc nào thì đồng hồ dừng ở mốc thứ mấy: [bắt đầu dừng, hết dừng]. */
export const STOPS = [[1400, 5000], [6400, 9800], [12200, 15400], [18200, 21200], [26200, 32500]] as const;
export const MAP_MS = 34500;
/** Sa bàn chạy chậm lại chừng này so với các mốc ở trên, để kịp đọc từng mốc. */
export const MAP_PACE = 0.62;

const ease = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
type Key = readonly [number, ...number[]];
/** Đi mượt giữa các mốc `[ms, giá trị...]`. */
export function along(keys: readonly Key[], ms: number): number[] {
  const next = keys.findIndex(([at]) => at > ms);
  if (next === 0) return keys[0]!.slice(1);
  if (next < 0) return keys.at(-1)!.slice(1);
  const from = keys[next - 1]!;
  const to = keys[next]!;
  const k = ease((ms - from[0]) / (to[0] - from[0]));
  return from.slice(1).map((value, order) => value + (to[order + 1]! - value) * k);
}

export function clockAt(events: readonly NightEvent[], ms: number): number {
  const keys = STOPS.flatMap(([from, to], order): Key[] => {
    const at = events[order] ? minutesOf(events[order].time) : 0;
    return [[from, at], [to, at]];
  });
  return along(keys, ms)[0]!;
}

/** Mốc đang được kể, hoặc -1 khi đồng hồ đang chạy sang mốc sau. */
export const eventAt = (ms: number): number => STOPS.findIndex(([from, to]) => ms >= from && ms < to + 500);

const [center, bridge] = [iso(3.6, 5), iso(11.2, 6)];
/** Tâm khung hình và độ phóng. */
export const cameraAt = (ms: number): number[] => along([
  [0, 90, 330, 1], [2600, center[0] + 60, center[1] + 40, 1.34], [9800, center[0] + 60, center[1] + 40, 1.42],
  [12200, center[0] + 130, center[1] + 70, 1.24], [15400, center[0] + 130, center[1] + 70, 1.28],
  [18200, bridge[0] - 20, bridge[1], 1.3], [21200, bridge[0] + 60, bridge[1] + 20, 1.26],
  [26200, -190, 335, 1.16], [28600, -190, 325, 1.18], [34000, center[0] - 40, center[1] + 60, 1.4],
], ms);

export interface Mover { readonly x: number; readonly y: number; readonly opacity: number; readonly back: boolean }
export function truckAt(ms: number): Mover {
  const [x, opacity] = along([[9600, 19, 0], [10000, 18, 1], [12200, 4.6, 1], [15300, 4.6, 1], [18200, 11.2, 1], [21200, 13.2, 1], [24200, 18.6, 1], [24800, 19, 0]], ms) as [number, number];
  return { x, y: 6, opacity, back: ms < 15200 };
}
export function boatAt(ms: number): Mover {
  const [x, opacity] = along([[22800, 8.5, 0], [23500, 7.9, 1], [26200, 5, 1], [29600, 1.6, 1], [33200, -3.4, 0]], ms) as [number, number];
  return { x, y: 12, opacity, back: true };
}
/** Nước lên đều suốt đêm, từ 0 tới 1. */
export const floodAt = (events: readonly NightEvent[], ms: number): number => {
  const from = minutesOf(events[0]!.time);
  return Math.min(1, Math.max(0, (clockAt(events, ms) - from) / (minutesOf(events.at(-1)!.time) - from)));
};

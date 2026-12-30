import { describe, expect, it } from 'vitest';
import type { NightEvent } from '@/services/gameApi';
import { clockAt, eventAt, floodAt, MAP_MS, STOPS, timeText, truckAt } from '../nightMapPath';
import { between, cornerMatrix, fit, screenCorners, SHOTS } from '../roomPath';

const apply = (m: number[], x: number, y: number) => {
  const w = m[3]! * x + m[7]! * y + m[15]!;
  return [(m[0]! * x + m[4]! * y + m[12]!) / w, (m[1]! * x + m[5]! * y + m[13]!) / w];
};

describe('máy quay bay vào màn hình laptop', () => {
  it('tới nơi thì màn hình trong phim khít màn hình người chơi', () => {
    for (const [w, h] of [[1366, 768], [1440, 900], [1920, 940]] as const) {
      expect(screenCorners(fit(SHOTS.screen, w, h), w, h)).toEqual([[0, 0], [w, 0], [w, h], [0, h]]);
    }
  });
  it('đặt đúng bốn góc của mặt kính', () => {
    const corners = screenCorners(fit(SHOTS.shoulder, 1366, 768), 1366, 768);
    const m = cornerMatrix(1366, 768, corners);
    [[0, 0], [1366, 0], [1366, 768], [0, 768]].forEach(([x, y], order) => {
      const [px, py] = apply(m, x!, y!);
      expect(px).toBeCloseTo(corners[order]![0], 4);
      expect(py).toBeCloseTo(corners[order]![1], 4);
    });
  });
  it('không để lộ mép ảnh ở khung nào trên đường đi', () => {
    for (const [w, h] of [[1366, 768], [1024, 768], [2560, 1080]] as const) {
      for (let k = 0; k <= 1; k += 0.1) {
        const pose = fit(between(SHOTS.window, SHOTS.room, k), w, h);
        const half = (pose.w * h) / w / 2;
        expect(pose.x - pose.w / 2).toBeGreaterThanOrEqual(-0.001);
        expect(pose.x + pose.w / 2).toBeLessThanOrEqual(1536.001);
        expect(pose.y - half).toBeGreaterThanOrEqual(-0.001);
        expect(pose.y + half).toBeLessThanOrEqual(1024.001);
      }
    }
  });
});

describe('sa bàn đêm vỡ đê', () => {
  const events: NightEvent[] = ['19:05', '19:40', '20:12', '20:29', '21:55'].map((time) => ({ time, label: time }));
  it('đồng hồ đứng đúng giờ của từng mốc và không chạy lùi', () => {
    STOPS.forEach(([from, to], order) => {
      expect(timeText(clockAt(events, (from + to) / 2))).toBe(events[order]!.time);
      expect(eventAt((from + to) / 2)).toBe(order);
    });
    let last = 0;
    for (let ms = 0; ms <= MAP_MS; ms += 100) {
      expect(clockAt(events, ms)).toBeGreaterThanOrEqual(last);
      last = clockAt(events, ms);
    }
  });
  it('xe đậu trước trung tâm lúc 20:12, trên cầu lúc 20:29, nước đầy ở mốc cuối', () => {
    expect(truckAt(STOPS[2][0]).x).toBeCloseTo(4.6);
    expect(truckAt(STOPS[3][0]).x).toBeCloseTo(11.2);
    expect(floodAt(events, 0)).toBe(0);
    expect(floodAt(events, MAP_MS)).toBe(1);
  });
});

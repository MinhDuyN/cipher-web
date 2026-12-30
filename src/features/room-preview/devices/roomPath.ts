export type Point = readonly [number, number];
/** Khung hình trong tọa độ ảnh phòng: tâm và bề ngang nhìn thấy. `inside` 1 là đã vào hẳn màn hình. */
export interface Pose { readonly x: number; readonly y: number; readonly w: number; readonly inside: number }

export const ROOM = { w: 1536, h: 1024 } as const;
/** Bốn góc màn hình laptop trong ảnh phòng, theo chiều kim đồng hồ từ góc trên bên trái. */
export const SCREEN: readonly Point[] = [[890, 271], [1111, 275.5], [1104.5, 401], [892, 395]];
export const SCREEN_CENTER: Point = [1000, 336];
/** Chỗ đặt ảnh Yên và ảnh cửa sổ trong ảnh phòng: trái, trên, bề ngang. */
export const PERSON_AT = [560, 0, 600] as const;
export const WINDOW_AT = [186, 0, 284] as const;

export const SHOTS = {
  rain: { x: 318, y: 128, w: 196, inside: 0 },
  window: { x: 326, y: 130, w: 262, inside: 0 },
  room: { x: 790, y: 440, w: 1480, inside: 0 },
  shoulder: { x: 985, y: 335, w: 800, inside: 0 },
  near: { x: 1010, y: 335, w: 590, inside: 0 },
  screen: { x: SCREEN_CENTER[0], y: SCREEN_CENTER[1], w: 214, inside: 1 },
} as const satisfies Record<string, Pose>;
export type ShotName = keyof typeof SHOTS;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const smooth = (k: number): number => { const x = clamp(k, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };

/** Phóng theo tỉ lệ thì mắt thấy đều; tâm khung hình đi theo cùng nhịp phóng. */
export function between(from: Pose, to: Pose, k: number): Pose {
  const w = from.w * (to.w / from.w) ** k;
  const move = Math.abs(from.w - to.w) < 1 ? k : (from.w - w) / (from.w - to.w);
  return { w, x: from.x + (to.x - from.x) * move, y: from.y + (to.y - from.y) * move, inside: from.inside + (to.inside - from.inside) * k };
}

/** Giữ khung hình nằm trọn trong ảnh phòng. */
export function fit(pose: Pose, vw: number, vh: number): Pose {
  const w = Math.min(pose.w, ROOM.w, (ROOM.h * vw) / vh);
  const h = (w * vh) / vw;
  return { ...pose, w, x: clamp(pose.x, w / 2, ROOM.w - w / 2), y: clamp(pose.y, h / 2, ROOM.h - h / 2) };
}

/** Điểm trong ảnh phòng nằm ở đâu trên màn hình người chơi. */
export const project = (pose: Pose, vw: number, vh: number, [x, y]: Point): Point => {
  const s = vw / pose.w;
  return [(x - pose.x) * s + vw / 2, (y - pose.y) * s + vh / 2];
};

/** Bốn góc của màn hình laptop lúc này; càng vào trong càng khít với màn hình người chơi. */
export function screenCorners(pose: Pose, vw: number, vh: number): Point[] {
  const full: readonly Point[] = [[0, 0], [vw, 0], [vw, vh], [0, vh]];
  const k = smooth((pose.inside - 0.45) / 0.55);
  return SCREEN.map((corner, order) => {
    const [x, y] = project(pose, vw, vh, corner);
    const [fx, fy] = full[order]!;
    return [x + (fx - x) * k, y + (fy - y) * k] as const;
  });
}

/** `matrix3d` đưa khung chữ nhật w × h vào đúng bốn góc cho trước. */
export function cornerMatrix(w: number, h: number, [a, b, c, d]: readonly Point[]): number[] {
  const [x0, y0] = a!; const [x1, y1] = b!; const [x2, y2] = c!; const [x3, y3] = d!;
  const dx1 = x1 - x2; const dx2 = x3 - x2; const sx = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2; const dy2 = y3 - y2; const sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const i = (dx1 * sy - sx * dy1) / det;
  return [
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h,
    0, 0, 1, 0,
    x0, y0, 0, 1,
  ];
}

/** Yên ngồi gần máy quay hơn nên phóng nhanh hơn căn phòng và trượt dần sang trái. */
export function personAt(pose: Pose): { x: number; y: number; scale: number; opacity: number } {
  const zoom = Math.max(1, ROOM.w / pose.w);
  const extra = zoom ** 0.35;
  // Chỉ lách sang bên khi máy quay tiến về phía laptop, không phải lúc còn ở cửa sổ.
  const shift = 34 * (zoom - 1) * smooth((pose.x - 800) / 170);
  const { x: cx, y: cy } = pose;
  return {
    x: cx + (PERSON_AT[0] - cx) * extra - shift,
    y: cy + (PERSON_AT[1] - cy) * extra + shift * 0.25,
    scale: extra,
    opacity: 1 - smooth((pose.inside - 0.35) / 0.4),
  };
}

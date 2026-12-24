/** Xếp nhãn trên sơ đồ sao cho không đè nhau. Mọi số đo theo đơn vị của sơ đồ. */

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface LabelRequest {
  readonly key: string;
  readonly text: string;
  readonly bold?: boolean;
  /** Bề ngang tối đa trước khi xuống dòng. */
  readonly maxWidth?: number;
  /** Các vị trí tâm nhãn, vị trí ưa thích đứng trước. */
  readonly spots: (size: { w: number; h: number }) => readonly (readonly [number, number])[];
}

export interface PlacedLabel {
  readonly key: string;
  readonly bold: boolean;
  readonly lines: readonly string[];
  readonly box: Box;
}

const CHAR_WIDTH = 0.56;
export const LINE_HEIGHT = 1.25;

function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines.length - 1;
    if (last >= 0 && `${lines[last]} ${word}`.length <= maxChars) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

export function overlapArea(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Nhãn đứng trước trong `requests` được chọn chỗ trước. */
export function placeLabels(
  requests: readonly LabelRequest[],
  { font, bounds, obstacles }: { font: number; bounds: Box; obstacles: readonly Box[] },
): PlacedLabel[] {
  const taken = [...obstacles];
  const placed: PlacedLabel[] = [];
  for (const request of requests) {
    const maxChars = Math.floor((request.maxWidth ?? Infinity) / (font * CHAR_WIDTH));
    const lines = wrap(request.text, Math.max(4, maxChars));
    if (lines.length === 0) continue;
    const w = Math.max(...lines.map((line) => line.length)) * font * CHAR_WIDTH;
    const h = lines.length * font * LINE_HEIGHT;
    let best: { box: Box; cost: number } | null = null;
    for (const [cx, cy] of request.spots({ w, h })) {
      const box = {
        x: Math.max(bounds.x, Math.min(bounds.x + bounds.w - w, cx - w / 2)),
        y: Math.max(bounds.y, Math.min(bounds.y + bounds.h - h, cy - h / 2)),
        w,
        h,
      };
      const cost = taken.reduce((sum, other) => sum + overlapArea(box, other), 0);
      if (!best || cost < best.cost) best = { box, cost };
      if (cost === 0) break;
    }
    if (!best) continue;
    taken.push(best.box);
    placed.push({ key: request.key, bold: request.bold ?? false, lines, box: best.box });
  }
  return placed;
}

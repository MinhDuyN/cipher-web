import { describe, expect, it } from 'vitest';
import type { SessionEvidenceState, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { arrangePinnedByCategory, getInitialBoardView, getThreadGeometry, spreadLabels, zoomAround } from '../EvidenceBoard';

describe('getInitialBoardView', () => {
  const cards = [{ x: 416, y: 120 }, { x: 120, y: 120 }, { x: 0, y: 900 }];

  it('keeps the desktop default', () => {
    expect(getInitialBoardView(1280, cards)).toEqual({ zoom: 1, pan: { x: 32, y: 24 } });
  });

  it('brings the first card of the top row to the edge on a phone', () => {
    const { zoom, pan } = getInitialBoardView(375, cards);
    expect(pan.x + 120 * zoom).toBe(16);
    expect(pan.y + 120 * zoom).toBe(44);
  });
});

describe('zoomAround', () => {
  it('keeps the anchored board point in place', () => {
    const view = { zoom: 1, pan: { x: 32, y: 24 } };
    const next = zoomAround(view, 1.5, { x: 200, y: 100 });
    expect((200 - next.pan.x) / next.zoom).toBeCloseTo(200 - 32, 0);
    expect((100 - next.pan.y) / next.zoom).toBeCloseTo(100 - 24, 0);
  });

  it('stays within the zoom limits', () => {
    const view = { zoom: 1, pan: { x: 0, y: 0 } };
    expect(zoomAround(view, 9, { x: 0, y: 0 }).zoom).toBe(1.75);
    expect(zoomAround(view, 0.1, { x: 0, y: 0 }).zoom).toBe(0.5);
  });
});

describe('getThreadGeometry', () => {
  it('starts and ends at the pins and puts the label above a row of cards', () => {
    const { path, label } = getThreadGeometry({ x: 120, y: 120 }, { x: 416, y: 120 });
    expect(path.startsWith('M 256 124 ')).toBe(true);
    expect(path.endsWith(' 552 124')).toBe(true);
    expect(label.y).toBeLessThan(120);
  });

  it('puts the label just above the lower card of a column', () => {
    const { label } = getThreadGeometry({ x: 120, y: 440 }, { x: 120, y: 792 });
    expect(label.x).toBe(256);
    expect(label.y).toBeGreaterThan(440 + 328 - 8);
    expect(label.y).toBeLessThan(792);
  });

  it('keeps labels of threads to the same card apart', () => {
    const [first, second] = spreadLabels([{ x: 256, y: 774 }, { x: 260, y: 774 }]);
    expect(first).toEqual({ x: 256, y: 774 });
    expect(second).toEqual({ x: 260, y: 744 });
  });
});

describe('arrangePinnedByCategory', () => {
  it('groups characters in the first row and documents in a separate row below', () => {
    const makeItem = (id: string, category: UnlockedPlayerEvidenceDTO['category']) =>
      ({ id, category } as UnlockedPlayerEvidenceDTO);
    const makeState = (id: string, x: number, y: number): SessionEvidenceState => ({
      sessionId: 's1',
      evidenceId: id,
      status: 'PINNED',
      boardPosition: { x, y, rotation: 2 },
      unlockedAt: null,
      viewedAt: null,
      pinnedAt: null,
    });
    const arranged = arrangePinnedByCategory(
      [makeItem('d1', 'documents_records'), makeItem('c1', 'character'), makeItem('c2', 'character')],
      {
        d1: makeState('d1', 900, 100),
        c1: makeState('c1', 50, 700),
        c2: makeState('c2', 400, 800),
      },
    );
    expect(arranged.c1?.boardPosition.y).toBe(120);
    expect(arranged.c2?.boardPosition.y).toBe(120);
    expect(arranged.c2!.boardPosition.x).toBeGreaterThan(arranged.c1!.boardPosition.x);
    expect(arranged.d1!.boardPosition.y).toBeGreaterThan(arranged.c1!.boardPosition.y);
    expect(arranged.d1?.boardPosition.x).toBe(120);
  });
});

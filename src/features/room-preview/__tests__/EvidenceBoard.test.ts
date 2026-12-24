import { describe, expect, it } from 'vitest';
import { getInitialBoardView } from '../EvidenceBoard';

describe('getInitialBoardView', () => {
  const cards = [{ x: 416, y: 120 }, { x: 120, y: 120 }, { x: 0, y: 900 }];

  it('keeps the desktop default', () => {
    expect(getInitialBoardView(1280, cards)).toEqual({ zoom: 1, pan: { x: 32, y: 24 } });
  });

  it('brings the first card of the top row to the edge on a phone', () => {
    const { zoom, pan } = getInitialBoardView(375, cards);
    expect(pan.x + 120 * zoom).toBe(16);
    expect(pan.y + 120 * zoom).toBe(16);
  });
});

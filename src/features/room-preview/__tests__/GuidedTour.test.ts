import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GuidedTour, hasOpenedMission, hasSeenRoomTour, markMissionOpened, markRoomTourSeen, spotlightBox, tourCardPosition } from '../GuidedTour';

const desktop = { width: 1440, height: 900 };
const phone = { width: 375, height: 812 };

describe('GuidedTour', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('starts at the mission with a way to skip', () => {
    const markup = renderToStaticMarkup(createElement(GuidedTour, { onFinish: () => undefined }));
    expect(markup).toContain('Bước 1/4');
    expect(markup).toContain('Nhiệm vụ');
    expect(markup).toContain('con dấu');
    expect(markup).toContain('Bỏ qua');
  });

  it('puts the card below a top target and keeps it on screen', () => {
    const card = tourCardPosition({ left: 1330, top: 10, width: 44, height: 44 }, desktop);
    expect(card.top).toBe(68);
    expect(card.left + card.width).toBeLessThanOrEqual(1440 - 12);
  });

  it('puts the card above the bottom bar on a phone', () => {
    const card = tourCardPosition({ left: 75, top: 750, width: 75, height: 56 }, phone);
    expect(card.top).toBeUndefined();
    expect(card.bottom).toBe(76);
    expect(card.left).toBeGreaterThanOrEqual(12);
    expect(card.left + card.width).toBeLessThanOrEqual(375 - 12);
  });

  it('keeps the spotlight inside the screen', () => {
    const box = spotlightBox({ left: 300, top: 756, width: 75, height: 56 }, phone);
    expect(box.left + box.width).toBeLessThanOrEqual(375);
    expect(box.top + box.height).toBeLessThanOrEqual(812);
  });

  it('shows once per browser, and never when storage is blocked', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
    });
    expect(hasSeenRoomTour()).toBe(false);
    markRoomTourSeen();
    expect(hasSeenRoomTour()).toBe(true);
    expect(hasOpenedMission()).toBe(false);
    markMissionOpened();
    expect(hasOpenedMission()).toBe(true);

    vi.stubGlobal('window', { get localStorage() { throw new Error('blocked'); } });
    expect(hasSeenRoomTour()).toBe(true);
  });
});

import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOCK_CASE_SUMMARIES } from '@/data/mockCases';
import { InvestigationStartPanel } from '@/features/case-detail/InvestigationStartPanel';
import { CaseCard } from '@/features/catalogue/CaseCard';
import { OpeningText } from '@/features/home/openings/opening';
import { GameStartMenu } from '@/features/room-preview/GameStartMenu';
import { NarrativeOverlay } from '@/features/room-preview/NarrativeOverlay';
import { findSavedProgress, listSavedProgress, type SavedCaseProgress } from '@/services/playerSessionRepository';

const render = (element: ReactElement) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, element));
const noop = () => undefined;

const caseItem = { ...MOCK_CASE_SUMMARIES[0], slug: 'vu-a', status: 'available' as const };
const progress: SavedCaseProgress = {
  caseSlug: 'vu-a',
  stage: 2,
  stageCount: 3,
  task: { index: 1, count: 4 },
  score: 850,
};

describe('Đường vào vụ án', () => {
  it('trang chủ: chỉ mời chơi tiếp khi vụ đó đang dở', () => {
    const fresh = render(createElement(OpeningText, { item: caseItem, progress: null, onResume: noop }));
    expect(fresh).not.toContain('<button');
    expect(fresh).not.toContain('Chơi tiếp');

    const warned = { ...caseItem, contentNotice: 'Hồ sơ có ảnh thi thể.' };
    expect(render(createElement(OpeningText, { item: warned, progress: null, onResume: noop }))).toContain('Hồ sơ có ảnh thi thể.');

    const resumed = render(createElement(OpeningText, { item: caseItem, progress, onResume: noop }));
    expect(resumed).toContain('Chơi tiếp');
    expect(resumed).toContain('Chặng 2/3 · Câu 1/4 · 850 điểm');
  });

  it('thẻ vụ án có đúng một liên kết; vụ chưa mở thì không có', () => {
    const open = render(createElement(CaseCard, { caseItem, number: 1 }));
    expect(open.match(/<a /g)).toHaveLength(1);
    const closed = render(
      createElement(CaseCard, { caseItem: { ...caseItem, status: 'coming_soon' }, number: 1 }),
    );
    expect(closed).not.toContain('<a ');
    expect(closed).toContain('Sắp ra mắt');
    const paused = render(createElement(CaseCard, { caseItem: { ...caseItem, status: 'paused' }, number: 1 }));
    expect(paused).not.toContain('<a ');
    expect(paused).toContain('Tạm ngưng');
    expect(paused).toContain('M0 0L100 100M100 0L0 100');
  });

  it('trang chi tiết chỉ cho chơi mới khi đang có phiên', () => {
    const panel = (saved: SavedCaseProgress | null, playable = true) =>
      render(createElement(InvestigationStartPanel, { slug: 'vu-a', playable, progress: saved }));
    expect(panel(null)).toContain('Bắt đầu điều tra');
    expect(panel(null)).not.toContain('Chơi mới');
    expect(panel(progress)).toContain('Chơi tiếp');
    expect(panel(progress)).toContain('Chơi mới');
    expect(panel(null, false)).not.toContain('<a ');
  });

  it('báo trước có ảnh thi thể ngay trên nút, vụ không khai báo thì không có gì', () => {
    const contentNotice = 'Hồ sơ có ảnh hiện trường chụp thi thể nạn nhân.';
    const panel = (saved: SavedCaseProgress | null, notice?: string) =>
      render(
        createElement(InvestigationStartPanel, {
          slug: 'vu-a', playable: true, progress: saved, contentNotice: notice,
        }),
      );
    for (const [saved, button] of [[null, 'Bắt đầu điều tra'], [progress, 'Chơi tiếp']] as const) {
      const markup = panel(saved, contentNotice);
      expect(markup).toContain(contentNotice);
      expect(markup.indexOf(contentNotice)).toBeLessThan(markup.indexOf(button));
      expect(panel(saved)).toBe(markup.replace(/<p[^>]*>Hồ sơ có ảnh[^<]*<\/p>/, ''));
    }
  });

  it('menu: hết điểm thì không cho chơi tiếp, phá án rồi thì xem lại kết án', () => {
    const menu = (status: 'playing' | 'solved' | 'lost') =>
      render(
        createElement(GameStartMenu, {
          title: 'Vụ A',
          status,
          stageLabel: 'Chặng 2/3',
          score: 850,
          onNew: noop,
          onContinue: noop,
          onExit: noop,
        }),
      );
    expect(menu('playing')).toContain('Chơi tiếp');
    expect(menu('solved')).toContain('Xem lại kết án');
    expect(menu('lost')).not.toContain('Chơi tiếp');
    expect(menu('lost')).toContain('Chơi lại từ đầu');
  });

  it('lời dẫn chỉ có nút bỏ qua khi còn trang sau, và ghi tên người nói một lần', () => {
    const story = (onSkip?: () => void) =>
      render(
        createElement(NarrativeOverlay, {
          eyebrow: 'Tiếp nhận vụ án',
          title: 'Vụ A',
          entries: [
            { speaker: 'Điều tra viên', text: 'Một.' },
            { speaker: 'Điều tra viên', text: 'Hai.' },
          ],
          continueLabel: 'Tiếp tục',
          onContinue: noop,
          onSkip,
        }),
      );
    expect(story(noop)).toContain('Bỏ qua lời dẫn');
    expect(story()).not.toContain('Bỏ qua lời dẫn');
    expect(story().match(/Điều tra viên/g)).toHaveLength(1);
  });
});

describe('findSavedProgress', () => {
  afterEach(() => vi.unstubAllGlobals());

  const MINUTE = 60_000;
  const DAY = 24 * 60;
  const record = (sessionId: string, minutesAgo: number, introSeen = true) =>
    JSON.stringify({
      sessionId,
      lastActivity: Date.now() - minutesAgo * MINUTE,
      introSeen,
      boardInitialized: true,
      pendingTransitionStage: null,
    });

  const stub = (saved: Record<string, string>, views: Record<string, object>) => {
    const setItem = vi.fn();
    const removeItem = vi.fn();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => saved[key.replace('cipher:investigation:', '')] ?? null,
        setItem,
        removeItem,
      },
    });
    vi.stubGlobal('fetch', async (url: string) => {
      const view = views[url.split('/').at(-1) ?? ''];
      return {
        ok: Boolean(view),
        status: view ? 200 : 404,
        json: async () =>
          view
            ? { stage: 0, score: 1000, done: false, case: { stageCount: 3 }, task: null, ...view }
            : { error: 'Không có phiên.' },
      };
    });
    return { setItem, removeItem };
  };

  it('chọn phiên gần nhất còn hạn và không ghi gì vào bộ nhớ', async () => {
    const storage = stub(
      { a: record('sa', 30), b: record('sb', 5), c: record('sc', 30 * DAY + 1), d: 'hỏng' },
      { sa: {}, sb: { stage: 1, score: 900, task: { index: 2, count: 4 } }, sc: {} },
    );
    await expect(findSavedProgress(['a', 'b', 'c', 'd'])).resolves.toEqual({
      caseSlug: 'b',
      stage: 2,
      stageCount: 3,
      task: { index: 2, count: 4 },
      score: 900,
    });
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.removeItem).not.toHaveBeenCalled();
  });

  it.each([61, 29 * DAY])('nghỉ %i phút vẫn chơi tiếp được với đúng điểm', async (minutes) => {
    stub({ a: record('sa', minutes) }, { sa: { score: 850 } });
    await expect(findSavedProgress(['a'])).resolves.toMatchObject({ caseSlug: 'a', score: 850 });
  });

  it('liệt kê mọi vụ đang dở, vụ vừa chơi đứng đầu', async () => {
    stub(
      { a: record('sa', 30), b: record('sb', 5), c: record('sc', 1) },
      { sa: {}, sb: {}, sc: { done: true } },
    );
    const found = await listSavedProgress(['a', 'b', 'c']);
    expect(found.map((entry) => entry.caseSlug)).toEqual(['b', 'a']);
  });

  it('bỏ qua phiên hết hạn, chưa qua lời dẫn, đã xong, đã thua hoặc đã mất', async () => {
    stub(
      {
        expired: record('s1', 30 * DAY),
        fresh: record('s2', 1, false),
        done: record('s3', 1),
        lost: record('s4', 1),
        gone: record('s5', 1),
      },
      { s1: {}, s2: {}, s3: { done: true }, s4: { lost: true } },
    );
    await expect(
      findSavedProgress(['expired', 'fresh', 'done', 'lost', 'gone']),
    ).resolves.toBeNull();
  });
});

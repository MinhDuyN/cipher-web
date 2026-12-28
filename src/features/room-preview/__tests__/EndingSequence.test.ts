import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  computeDetectiveRank,
  EndingSequence,
  formatPlayDuration,
  splitEndingText,
} from '@/features/room-preview/EndingSequence';

describe('splitEndingText', () => {
  it('mở trang mới ở mỗi đoạn văn', () => {
    expect(splitEndingText('Câu một. Câu hai.\n\nCâu ba.\r\n\r\nCâu bốn.')).toEqual([
      'Câu một. Câu hai.',
      'Câu ba.',
      'Câu bốn.',
    ]);
  });

  it('tách tiếp đoạn quá năm câu', () => {
    expect(splitEndingText('A. B. C. D. E. F.')).toEqual(['A. B. C. D. E.', 'F.']);
  });

  it('bỏ qua phần trống', () => {
    expect(splitEndingText(' \n\n ')).toEqual([]);
  });
});

describe('computeDetectiveRank & formatPlayDuration', () => {
  it('xếp hạng công bằng theo số lần sai, gợi ý và điểm', () => {
    expect(computeDetectiveRank(1200, { startedAt: 0, finishedAt: 1000, wrongCount: 0, hintsUsed: 0 }).grade).toBe('S');
    expect(computeDetectiveRank(900, { startedAt: 0, finishedAt: 1000, wrongCount: 2, hintsUsed: 1 }).grade).toBe('A');
    expect(computeDetectiveRank(600, { startedAt: 0, finishedAt: 1000, wrongCount: 4, hintsUsed: 2 }).grade).toBe('B');
    expect(computeDetectiveRank(0, { startedAt: 0, finishedAt: 1000, wrongCount: 0, hintsUsed: 0 }).grade).toBe('C');
  });

  it('định dạng thời lượng chơi', () => {
    expect(formatPlayDuration(0, 65 * 60_000)).toBe('1 giờ 5 phút');
    expect(formatPlayDuration(0, 12 * 60_000)).toBe('12 phút');
    expect(formatPlayDuration(null, 1000)).toBeNull();
  });

  it('chỉ hiện khu vực Hồ sơ hậu truyện khi có tài liệu hậu truyện ở trang cuối', () => {
    const baseProps = {
      entries: [{ title: 'Khép án', text: 'Mọi chuyện đã sáng tỏ.' }],
      score: 1000,
      stats: { startedAt: 0, finishedAt: 60_000, wrongCount: 0, hintsUsed: 0 },
      recaps: [],
      onFinish: () => {},
      onExit: () => {},
    };
    const withoutEpilogue = renderToStaticMarkup(createElement(EndingSequence, { ...baseProps, epilogueItems: [] }));
    expect(withoutEpilogue).not.toContain('Hồ sơ hậu truyện');

    const withEpilogue = renderToStaticMarkup(
      createElement(EndingSequence, {
        ...baseProps,
        epilogueItems: [{ id: 'ev99', code: 'EV99', title: 'Lời khai bổ sung' }],
        onReadEpilogue: () => {},
      }),
    );
    expect(withEpilogue).toContain('Hồ sơ hậu truyện');
    expect(withEpilogue).toContain('EV99');
    expect(withEpilogue).toContain('Lời khai bổ sung');
    expect(withEpilogue).toContain('Mở đọc');
  });
});

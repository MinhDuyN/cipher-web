import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  computeDetectiveRank,
  EndingSequence,
  formatPlayDuration,
  splitEndingText,
} from '@/features/room-preview/EndingSequence';
import { shotMarks } from '@/features/room-preview/StoryShots';

describe('hình đổi theo lời kể', () => {
  const [first, second] = ['Bia chưa có tên. Giờ có tên.', 'Bác đặt xuống. Rồi cầm lên.'];
  const shots = [
    { from: 'Bia chưa', image: 'ending-2' },
    { from: 'Giờ có tên', image: 'ending-3' },
    { from: 'Bác đặt', image: 'ending-4' },
    { from: 'Rồi cầm', image: 'ending-5' },
  ];
  const marksOf = (beat: string, ready: string[]) => shotMarks(`${first}\n\n${second}`, beat, shots, (image) => ready.includes(image));
  it('đổi đúng chữ, và trang sau bắt đầu bằng hình của trang trước nếu chưa tới nhịp mới', () => {
    const all = shots.map((shot) => shot.image);
    expect(marksOf(first, all)).toEqual([{ at: 0, image: 'ending-2' }, { at: 17, image: 'ending-3' }]);
    expect(marksOf(second, all)).toEqual([{ at: 0, image: 'ending-4' }, { at: 15, image: 'ending-5' }]);
  });
  it('hình chưa có tệp thì giữ hình đang hiện', () => {
    expect(marksOf(second, ['ending-2', 'ending-5'])).toEqual([{ at: 0, image: 'ending-2' }, { at: 15, image: 'ending-5' }]);
    expect(marksOf(second, [])).toEqual([]);
  });
});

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

  it('mỗi phần lấy hình nền đầu tiên đang có, và tài liệu đọc được ngay trong lời kết', () => {
    const picture = (assetId: string) => ({ assetId, category: 'ui', deliveryType: 'public_static', deliveryUrl: `/api/assets/public/case-005-may-cu/${assetId}`, expiresAt: null, altText: 'hình' }) as never;
    const markup = renderToStaticMarkup(
      createElement(EndingSequence, {
        entries: [{ title: 'Trả lại tên', text: 'Anh tự khai.\n\nCâu sau.', images: ['ending-2', 'transition-1'], read: 'ev26' }],
        assets: [picture('ending-1'), picture('transition-1')],
        asset: picture('ending-1'),
        score: 1000,
        recaps: [],
        epilogueItems: [{ id: 'ev26', code: 'EV26', title: 'Lời khai' }],
        renderEpilogue: () => 'nội dung tờ khai',
        onFinish: () => {},
        onExit: () => {},
        inLaptop: true,
      }),
    );
    expect(markup).toContain('transition-1');
    expect(markup).not.toContain('ending-1');
    expect(markup).toContain('Đọc tờ lời khai');
    expect(markup).not.toContain('nội dung tờ khai');
  });
});

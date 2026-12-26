import { describe, expect, it } from 'vitest';
import { splitEndingText } from '@/features/room-preview/EndingSequence';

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

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StageReviewButton, StageReviewList, StageReviewTabs } from '../StageReview';

const recap = {
  title: 'Chặng một',
  outro: '',
  explain: '',
  reviews: [
    {
      question: 'Ai đã mở cửa kho?',
      conclusion: 'Trần Văn Nam',
      proof: 'Chứng cứ: EV02 Camera đầu hẻm',
      explain: 'Sổ trực ghi chìa khóa được trả lúc 21 giờ.',
    },
  ],
};

describe('StageReview', () => {
  it('lists question, answer, proof and reason for every question', () => {
    const markup = renderToStaticMarkup(createElement(StageReviewList, { recaps: [recap] }));
    for (const text of ['Câu 1. Ai đã mở cửa kho?', 'Trần Văn Nam', 'EV02 Camera đầu hẻm', 'trả lúc 21 giờ'])
      expect(markup).toContain(text);
    expect(markup).not.toContain('Chặng một');
  });

  it('chia theo chặng và theo câu, chỉ hiện giải thích của câu đang chọn', () => {
    const second = { ...recap, title: 'Chặng hai', reviews: [{ question: 'Ai nói dối?', conclusion: 'Bà Lan' }] };
    const first = { ...recap, reviews: [...recap.reviews, { question: 'Xe nào?', conclusion: 'Xe tải xanh' }] };
    const markup = renderToStaticMarkup(createElement(StageReviewTabs, { recaps: [first, second] }));
    expect(markup.match(/role="tab"/g)).toHaveLength(4);
    for (const text of ['Chặng một', 'Chặng hai', 'Xe nào?', 'Trần Văn Nam']) expect(markup).toContain(text);
    expect(markup).not.toContain('Xe tải xanh');
    expect(markup).not.toContain('Ai nói dối?');
  });

  it('keeps the reasons closed until asked, and hides the button when there are none', () => {
    const render = (recaps: (typeof recap)[]) =>
      renderToStaticMarkup(createElement(StageReviewButton, { recaps, label: 'Xem giải thích' }));
    expect(render([recap])).toContain('Xem giải thích');
    expect(render([recap])).not.toContain('Trần Văn Nam');
    expect(render([{ ...recap, reviews: [] }])).toBe('');
  });
});

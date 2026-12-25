import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { hasHeaderRow } from '../evidence-templates/DocTable';
import { overlapArea, placeLabels } from '../evidence-templates/planLabels';
import { DocumentPreview } from '../DocumentPreview';
import { EvidenceTemplateDocument } from '../EvidenceTemplateDocument';
import {
  addHighlights,
  highlightRanges,
  removeHighlight,
  type HighlightAnchor,
} from '../detectiveWorkspaceUtils';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { UNUSED_TEMPLATE_FIXTURES } from './evidenceTemplateFixtures';

const contentDir = join(import.meta.dirname, '../../../../content');
const docFiles = readdirSync(contentDir)
  .filter((name) => name.startsWith('case-'))
  .flatMap((name) =>
    readdirSync(join(contentDir, name, 'docs'))
      .filter((file) => file.endsWith('.json'))
      .map((file) => `${name}/docs/${file}`),
  );

const squash = (value: string) => value.replace(/\s+/g, ' ').trim();

function render(template: string, templateData: unknown, highlights?: string[]): string {
  return renderToStaticMarkup(
    createElement(EvidenceTemplateDocument, { item: { template, templateData }, highlights }),
  );
}

function visibleText(markup: string): string {
  const element = markup
    .replace(/<\/?(?:tspan|text)[^>]*>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
  return squash(element);
}

/** Khóa kỹ thuật hoặc giá trị được dịch sang chữ khác, không in nguyên văn. */
const NOT_PRINTED = new Set([
  'id', 'mau', 't', 'src', 'kind', 'paper', 'ink', 'from', 'state', 'type', 'fill', 'swing', 'call', 'code',
  'attachmentEvidenceId',
  // Kiểu khung ảnh, và ghi chú trên ảnh chỉ dành cho người viết vụ án.
  'frame', 'tags',
  // Bình luận biến mất: chỉ hiện trên màn hình điện thoại vài giây, không phải manh mối nên không in.
  'flash',
]);
const TRANSLATED = new Set(['ok', 'wn', 'warn', 'err', 'error', 'n', '(đã ký)']);

function strings(value: unknown): string[] {
  if (typeof value === 'string') return value.trim() ? [squash(value)] : [];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => {
      if (NOT_PRINTED.has(key)) return [];
      if (key === 'who') {
        return (child as string[])
          .filter((name) => !/^Trang \d/.test(name))
          .flatMap((name) => name.replace(/^Dấu tròn\s*/, '').split(/:\s*/));
      }
      return strings(child);
    });
  }
  return [];
}

describe('mỗi mẫu hiện đủ dữ liệu', () => {
  it.each(docFiles)('%s', (file) => {
    const doc = JSON.parse(readFileSync(join(contentDir, file), 'utf8'));
    const markup = render(doc.mau, doc);
    const text = visibleText(markup).toLowerCase();
    const missing = strings(doc)
      .filter((value) => !TRANSLATED.has(value))
      .filter((value) => !text.includes(value.toLowerCase()));
    expect(missing).toEqual([]);
  });

  it.each(Object.keys(UNUSED_TEMPLATE_FIXTURES))('%s (dữ liệu bịa)', (template) => {
    const fixture = UNUSED_TEMPLATE_FIXTURES[template];
    const text = visibleText(render(template, fixture)).toLowerCase();
    expect(strings(fixture).filter((value) => !text.includes(value.toLowerCase()))).toEqual([]);
  });

  it('hiện chiều gọi, số dư tính ra và trạng thái cửa', () => {
    const sms = visibleText(
      render('mau-cuoc-goi-sms', {
        call: [['09:05', 'in', 'A', '0:52'], ['10:00', 'out', 'B', 'Gọi đi · 3 phút'], ['11:00', 'missed', 'C', '']],
      }),
    );
    expect(sms).toContain('Gọi đến · 0:52');
    expect(sms.match(/Gọi đi/g)).toHaveLength(1);
    expect(sms).toContain('Cuộc gọi nhỡ');

    const bank = visibleText(
      render('mau-sao-ke-ngan-hang', { st: { open: 100000, rows: [['1/1', 'Rút', -30000]], info: [['A', '1'], ['B', '2'], ['C', '3'], ['D', '4'], ['E', '5']] } }),
    );
    expect(bank).toContain('70.000');
    expect(bank).toContain('E5');

    const plan = visibleText(
      render('mau-so-do-mat-bang', { plan: { doors: [{ id: 'D1', from: [0, 0], to: [1, 0], state: 'locked' }] } }),
    );
    expect(plan).toContain('D1: khóa');
  });

  it('dùng mô tả ảnh làm chữ thay thế, không in thành chú thích', () => {
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-anh-hien-truong', templateData: { p: { title: 'Ảnh', desc: 'Mô tả ảnh' } } },
        assetUrl: '/anh.png',
      }),
    );
    expect(markup).toContain('alt="Mô tả ảnh"');
    expect(visibleText(markup)).not.toContain('Mô tả ảnh');
  });
});

describe('nhãn sơ đồ', () => {
  it('dời nhãn sang chỗ trống và giữ trong khung', () => {
    const bounds = { x: 0, y: 0, w: 20, h: 10 };
    const at = (key: string, spots: [number, number][]) => ({ key, text: 'Cửa bếp', spots: () => spots });
    const [first, second, edge] = placeLabels(
      [at('a', [[10, 5]]), at('b', [[10, 5], [10, 8]]), at('c', [[0, 0]])],
      { font: 1, bounds, obstacles: [] },
    );
    expect(overlapArea(first!.box, second!.box)).toBe(0);
    expect(edge!.box).toMatchObject({ x: 0, y: 0 });
  });
});

describe('bảng và tô sáng', () => {
  it('chỉ coi dòng đầu là tiêu đề khi nó thật sự là tiêu đề', () => {
    expect(hasHeaderRow([['Mục', 'Ghi nhận'], ['a', '1'], ['b', '2']])).toBe(true);
    expect(hasHeaderRow([['Thời điểm', 'Thao tác', 'Nơi nhận'], ['22:03', 'Gửi', 'Nhóm']])).toBe(true);
    expect(hasHeaderRow([['Ngày', '22/11/2026'], ['Bàn', '3'], ['Giờ', '21:38']])).toBe(false);
    expect(hasHeaderRow([['Khách hàng', 'Nguyễn Văn A'], ['a', '1'], ['b', '2']])).toBe(false);
  });

  it('tô sáng được nhãn cố định và câu chứa cả nhãn lẫn dữ liệu', () => {
    const markup = render(
      'mau-bien-ban-loi-khai',
      { start: '18:05', place: 'phòng A1', officer: 'B', pages: [[{ q: 'Hỏi gì', a: 'Đáp' }]], person: { name: 'C', job: 'Thợ' } },
      ['Hồi 18:05, tại phòng A1', 'Nghề nghiệp / Chức vụ'],
    );
    expect(markup.match(/<mark/g)).toHaveLength(2);
  });

  const cell = (nth: number, start = 0, end = 8): HighlightAnchor => ({
    text: 'Lịch hẹn', page: '', nth, start, end,
  });

  it('hai ô cùng chữ là hai chỗ tô riêng, bỏ tô ô này không đụng ô kia', () => {
    const both = addHighlights([cell(0)], [cell(1), cell(1)]);
    expect(both).toEqual([cell(0), cell(1)]);
    expect(removeHighlight(both, cell(0))).toEqual([cell(1)]);
  });

  it('gộp chỗ tô chồng nhau trong cùng một đoạn chữ', () => {
    expect(addHighlights([cell(0, 0, 4), cell(1, 0, 4)], [cell(0, 3, 8)])).toEqual([cell(1, 0, 4), cell(0)]);
  });

  it('chỉ tô đúng khoảng đã chọn, dữ liệu cũ dạng chữ vẫn đọc được', () => {
    const at = { text: 'Bật rồi Bật', page: '', nth: 0, start: 8, end: 11 };
    expect(highlightRanges('Bật rồi Bật', [at]).map(({ start, end }) => [start, end])).toEqual([[8, 11]]);
    expect(highlightRanges('Bật rồi Bật', ['bật']).map(({ start, end }) => [start, end])).toEqual([[0, 3], [8, 11]]);
  });

  it('thư tay và lịch có nút xem dạng chữ in', () => {
    expect(render('mau-thu-tay-so-ghi-chep', { pages: [{ blocks: [{ t: 'text', text: 'a' }] }] })).toContain('Xem dạng chữ in');
    expect(render('mau-lich-ghi-chu', UNUSED_TEMPLATE_FIXTURES['mau-lich-ghi-chu'])).toContain('Xem dạng chữ in');
  });
});

describe('DocumentPreview', () => {
  // Bản thu nhỏ nằm trong nút mở tài liệu; nút lồng nút là HTML sai.
  it.each(docFiles)('%s has no interactive controls', (file) => {
    const doc = JSON.parse(readFileSync(join(contentDir, file), 'utf8'));
    const item = {
      id: doc.id, code: doc.id, title: doc.id, template: doc.mau, templateData: doc, assets: [],
    } as unknown as UnlockedPlayerEvidenceDTO;
    const markup = renderToStaticMarkup(createElement(DocumentPreview, { item }));
    expect(markup).not.toMatch(/<(button|input|select|textarea|audio|video|a)[\s>]/);
  });
});

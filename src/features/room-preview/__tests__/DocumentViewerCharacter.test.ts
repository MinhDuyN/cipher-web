import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { DetectiveNotebookModal } from '../DetectiveNotebookModal';
import { splitSelectionIntoHighlightPhrases } from '../detectiveWorkspaceUtils';
import { DocumentViewerModal } from '../DocumentViewerModal';

describe('DocumentViewerModal Polaroid character & EV tools', () => {
  it('shows only character Name and Age inside a white-bordered Polaroid card and omits extra facts', () => {
    const item: UnlockedPlayerEvidenceDTO = {
      id: 'char-nv02',
      code: 'NV02',
      title: 'Vũ Hoàng Sơn · Phó Tổng Giám đốc',
      category: 'character',
      status: 'VIEWED',
      summary: '45 tuổi, Phó Tổng Giám đốc Công ty Hải Vân Nam.',
      documentTypeLabel: 'Ảnh nhân vật',
      timestampLabel: 'Hồ sơ công khai',
      contentMarkdown: 'Vũ Hoàng Sơn (45 tuổi)\nKhoang 01 · SĐT: 0900 000 002',
      assets: [],
      boardPosition: { x: 0, y: 0, rotation: 0 },
    };
    const markup = renderToStaticMarkup(
      createElement(DocumentViewerModal, {
        item,
        isPinned: false,
        onTogglePin: () => undefined,
        onClose: () => undefined,
      }),
    );

    expect(markup).toContain('Vũ Hoàng Sơn · 45 tuổi');
    expect(markup).not.toContain('Thông tin điều tra');
    expect(markup).not.toContain('Phó Tổng Giám đốc');
    expect(markup).not.toContain('0900 000 002');
  });

  it('renders user text highlights and View-All controls for multi-part EVs sharing a base code', () => {
    const part1: UnlockedPlayerEvidenceDTO = {
      id: 'ev015::part-0',
      code: 'EV015-1',
      title: 'Luồng chat Zalo Vũ Hoàng Sơn',
      category: 'logs_timeline',
      status: 'PINNED',
      summary: 'Luồng 1',
      documentTypeLabel: 'Tin nhắn',
      timestampLabel: '15/11/2026',
      contentMarkdown: '',
      template: 'mau-tin-nhan-chat',
      templateData: {
        chat: {
          title: 'Đặng Thu Hà',
          sub: 'Zalo cá nhân',
          blocks: [
            { t: 'msg', from: 'me', time: '01:23', text: 'Anh sang Toa Căng-tin 03 ngồi một lát' },
          ],
        },
      },
      assets: [],
      boardPosition: { x: 0, y: 0, rotation: 0 },
    };
    const part2: UnlockedPlayerEvidenceDTO = {
      ...part1,
      id: 'ev015::part-1',
      code: 'EV015-2',
      title: 'Luồng chat Zalo Ngô Minh Triết',
    };

    const markup = renderToStaticMarkup(
      createElement(DocumentViewerModal, {
        item: part1,
        isPinned: true,
        onTogglePin: () => undefined,
        onClose: () => undefined,
        siblingItems: [part1, part2],
        highlightsByEvidence: {
          'ev015::part-0': ['Toa Căng-tin 03'],
        },
      }),
    );

    expect(markup).toContain('Xem cả 2 mục');
    expect(markup).toContain('Mục 1/2');
    expect(markup).toContain('<mark');
    expect(markup).toContain('ev-user-highlight');
  });

  it('drops the question and answer labels from a highlighted selection', () => {
    expect(
      splitSelectionIntoHighlightPhrases('Câu hỏi 2: Sau đó chị làm gì?\nTrả lời: Tôi xuống bếp.'),
    ).toEqual(['Sau đó chị làm gì?', 'Tôi xuống bếp.']);
  });

  it('renders DetectiveNotebookModal with two ruled pages and handwritten notes', () => {
    const markup = renderToStaticMarkup(
      createElement(DetectiveNotebookModal, {
        caseTitle: 'Chuyến Tàu Đêm TN19',
        caseCode: 'HS-002',
        notes: [
          {
            id: 'note-1',
            evidenceId: 'ev008',
            evidenceCode: 'EV008',
            evidenceTitle: 'Nhật ký khóa thẻ từ VingLock Rail',
            quote: '15/11 01:18 — Khoang 03 — THẺ MASTER-04',
            content: 'Đồng hồ VingLock chạy chậm đúng 15 phút so với camera Đầu A!',
            createdAt: '2026-11-15T06:00:00.000Z',
            updatedAt: '2026-11-15T06:00:00.000Z',
          },
        ],
        unlockedEvidence: [],
        onAddNote: () => undefined,
        onUpdateNote: () => undefined,
        onDeleteNote: () => undefined,
        onClose: () => undefined,
      }),
    );

    expect(markup).toContain('SỔ TAY THÁM TỬ');
    expect(markup).toContain('[EV008]');
    expect(markup).toContain('Đồng hồ VingLock chạy chậm đúng 15 phút');
    expect(markup).toContain('Trang 1–2 / 2');
  });
});

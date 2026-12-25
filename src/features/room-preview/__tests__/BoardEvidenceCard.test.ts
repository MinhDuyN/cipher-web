import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { BoardEvidenceCard } from '../BoardEvidenceCard';

describe('BoardEvidenceCard dossiervn-style cards', () => {
  it('renders a white-bordered Polaroid portrait with victim stamp and name and age label', () => {
    const item: UnlockedPlayerEvidenceDTO = {
      id: 'char-nv01',
      code: 'NV01',
      title: 'Trần Thị Mai · nạn nhân',
      category: 'character',
      status: 'PINNED',
      summary: '63 tuổi, chủ nhà trọ Phú Thịnh.',
      documentTypeLabel: 'Hồ sơ nhân vật',
      timestampLabel: 'Hồ sơ công khai',
      contentMarkdown: 'Hồ sơ nhân vật',
      isVictim: true,
      assets: [
        {
          assetId: 'nv1-1',
          category: 'character',
          deliveryType: 'public_static',
          deliveryUrl: '/api/assets/public/case-mau/nv1-1',
          expiresAt: null,
          altText: 'Chân dung',
        },
      ],
      boardPosition: { x: 0, y: 0, rotation: 0 },
    };
    const markup = renderToStaticMarkup(
      createElement(BoardEvidenceCard, {
        item,
        sessionState: {
          sessionId: 'session-1',
          evidenceId: item.id,
          status: 'PINNED',
          boardPosition: item.boardPosition,
          unlockedAt: null,
          viewedAt: null,
          pinnedAt: null,
        },
        isSelected: false,
        isLinkSource: false,
        isLinking: false,
        showPinRotation: false,
        onPointerDownDrag: () => undefined,
        onActivate: () => undefined,
      }),
    );

    expect(markup).toContain('src="/api/assets/public/case-mau/nv1-1"');
    expect(markup).toContain('NẠN NHÂN');
    expect(markup).toContain('Trần Thị Mai');
    expect(markup).toContain('63 tuổi');
    expect(markup).not.toContain('chủ nhà trọ Phú Thịnh');
  });

  it('shows the first page of the document itself, with code, title and page count', () => {
    const evItem: UnlockedPlayerEvidenceDTO = {
      id: 'ev013',
      code: 'EV013',
      title: 'Báo cáo xác minh nhân thân & lời khai',
      category: 'documents_records',
      status: 'NEW',
      summary: 'Báo cáo 2 trang.',
      documentTypeLabel: 'Báo cáo',
      timestampLabel: '15/11/2026',
      contentMarkdown: '',
      template: 'mau-giay-to-co-quan',
      templateData: {
        data: {
          pages: [
            [{ t: 'p', text: 'Trang 1' }],
            [{ t: 'p', text: 'Trang 2' }],
          ],
        },
      },
      assets: [],
      boardPosition: { x: 0, y: 0, rotation: 0 },
    };

    const markup = renderToStaticMarkup(
      createElement(BoardEvidenceCard, {
        item: evItem,
        sessionState: {
          sessionId: 'session-1',
          evidenceId: evItem.id,
          status: 'NEW',
          boardPosition: evItem.boardPosition,
          unlockedAt: null,
          viewedAt: null,
          pinnedAt: null,
        },
        isSelected: false,
        isLinkSource: false,
        isLinking: false,
        showPinRotation: false,
        onPointerDownDrag: () => undefined,
        onActivate: () => undefined,
      }),
    );

    expect(markup).toContain('EV013');
    expect(markup).toContain('2 tr');
    expect(markup).toContain('MỚI');
    expect(markup).toContain('role="button" tabindex="0" aria-label="Mở EV013,');
    expect(markup).toContain('inert=""');
    expect(markup).toContain('Trang 1<');
    expect(markup).not.toContain('Trang 2<');
  });

  it('marks cards only while the player is picking evidence', () => {
    const boardPosition = { x: 0, y: 0, rotation: 0 };
    const item = {
      id: 'ev001', code: 'EV001', title: 'Sổ trực', category: 'document', status: 'PINNED',
      summary: '', documentTypeLabel: '', timestampLabel: '', contentMarkdown: 'Nội dung',
      assets: [], boardPosition,
    } as unknown as UnlockedPlayerEvidenceDTO;
    const card = (pick: 'candidate' | 'chosen' | null) =>
      renderToStaticMarkup(
        createElement(BoardEvidenceCard, {
          item,
          sessionState: {
            sessionId: 's', evidenceId: item.id, status: 'PINNED', boardPosition,
            unlockedAt: null, viewedAt: null, pinnedAt: null,
          },
          isSelected: false, isLinkSource: false, isLinking: false, pick, showPinRotation: false,
          onPointerDownDrag: () => undefined, onActivate: () => undefined,
        }),
      );
    expect(card(null)).not.toContain('Chọn làm chứng cứ');
    expect(card('candidate')).toContain('Chọn làm chứng cứ');
    expect(card('chosen')).toContain('Đã niêm phong');
  });
});

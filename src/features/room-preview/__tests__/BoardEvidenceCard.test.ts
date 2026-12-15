import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { BoardEvidenceCard } from '../BoardEvidenceCard';

describe('BoardEvidenceCard character portrait', () => {
  it('shows only the full portrait and labels a victim in red', () => {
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
      assets: [{
        assetId: 'nv1-1',
        category: 'character',
        deliveryType: 'public_static',
        deliveryUrl: '/api/assets/public/case-001/nv1-1',
        expiresAt: null,
        altText: 'Chân dung',
      }],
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
        hasLinkSource: false,
        showPinRotation: false,
        onPointerDownDrag: () => undefined,
        onCardClick: () => undefined,
        onOpenViewer: () => undefined,
      }),
    );

    expect(markup).toContain('src="/api/assets/public/case-001/nv1-1"');
    expect(markup).toContain('aria-label="Nạn nhân"');
    expect(markup).toContain('NẠN NHÂN');
    expect(markup).not.toContain('Trần Thị Mai');
    expect(markup).not.toContain('63 tuổi');
    expect(markup).not.toContain('Xem tài liệu');
  });
});

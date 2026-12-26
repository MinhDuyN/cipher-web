import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PlayerEvidenceDTO, SessionEvidenceState } from '@/types/domain';
import { EvidenceLibraryPanel } from '../EvidenceLibraryPanel';

const evidence = (id: string, title: string, category: string, status = 'VIEWED') =>
  ({ id, code: id.toUpperCase(), title, category, status, summary: '', assets: [] }) as unknown as PlayerEvidenceDTO;

const render = (
  evidenceItems: PlayerEvidenceDTO[],
  evidenceStates: Record<string, SessionEvidenceState> = {},
  onBoardIds: string[] = [],
) =>
  renderToStaticMarkup(
    createElement(EvidenceLibraryPanel, {
      evidenceItems,
      onBoardIds,
      evidenceStates,
      onOpenViewer: () => undefined,
      onTogglePin: () => undefined,
      onClose: () => undefined,
    }),
  );

describe('EvidenceLibraryPanel', () => {
  it('lists unread documents first and hides empty categories', () => {
    const markup = render([
      evidence('ev001', 'Sổ trực', 'documents_records'),
      evidence('ev002', 'Ảnh cổng sau', 'scene_photos', 'NEW'),
    ]);

    expect(markup.indexOf('Ảnh cổng sau')).toBeLessThan(markup.indexOf('Sổ trực'));
    expect(markup).toContain('Chưa đọc (1)');
    expect(markup).toContain('Giấy tờ &amp; biên bản (1)');
    expect(markup).not.toContain('Tài liệu kỹ thuật');
  });

  it('keeps a document marked new until its card is opened', () => {
    const state = (viewedAt: string | null) =>
      render([evidence('ev001', 'Sổ trực', 'documents_records')], {
        ev001: { status: 'PINNED', viewedAt } as SessionEvidenceState,
      });

    expect(state(null)).toContain('MỚI');
    expect(state('2026-12-25T00:00:00.000Z')).not.toContain('MỚI');
  });

  it('keeps documents on the board listed last, without a pin button or a new mark', () => {
    const markup = render(
      [
        evidence('nv01', 'Bà Mai', 'character', 'NEW'),
        evidence('ev001', 'Sổ trực', 'documents_records'),
        evidence('ev002', 'Ảnh cổng sau', 'scene_photos', 'NEW'),
      ],
      {},
      ['nv01', 'ev001'],
    );

    expect(markup).toContain('Tất cả (3)');
    expect(markup).toContain('Mới (1)');
    expect(markup).toContain('Trên bảng (2)');
    expect(markup.indexOf('Trên bảng (2)')).toBeGreaterThan(markup.indexOf('Ảnh cổng sau'));
    expect(markup.indexOf('Sổ trực')).toBeGreaterThan(markup.indexOf('Trên bảng (2)'));
    expect(markup.match(/aria-label="Ghim /g)).toHaveLength(1);
    expect(markup.match(/MỚI/g)).toHaveLength(1);
    expect(markup).toContain('2 tài liệu đang ở trên bảng.');
  });

  it('only counts locked documents, without listing them', () => {
    const markup = render([
      { id: 'ev009', code: 'EV009', category: 'other', status: 'LOCKED', genericNotice: 'Khóa' },
    ]);

    expect(markup).toContain('Còn 1 tài liệu chưa mở.');
    expect(markup).not.toContain('EV009');
  });
});

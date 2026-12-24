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
) =>
  renderToStaticMarkup(
    createElement(EvidenceLibraryPanel, {
      evidenceItems,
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

  it('counts pinned documents from the session state', () => {
    const markup = render([evidence('ev001', 'Sổ trực', 'documents_records')], {
      ev001: { status: 'PINNED' } as SessionEvidenceState,
    });

    expect(markup).toContain('Tất cả (1)');
    expect(markup).toContain('Đã ghim (1)');
    expect(markup).toContain('Gỡ Sổ trực khỏi bảng');
  });

  it('only counts locked documents, without listing them', () => {
    const markup = render([
      { id: 'ev009', code: 'EV009', category: 'other', status: 'LOCKED', genericNotice: 'Khóa' },
    ]);

    expect(markup).toContain('Còn 1 tài liệu chưa mở.');
    expect(markup).not.toContain('EV009');
  });
});

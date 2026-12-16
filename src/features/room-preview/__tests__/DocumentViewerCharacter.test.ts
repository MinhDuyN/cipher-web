import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { DocumentViewerModal } from '../DocumentViewerModal';

describe('DocumentViewerModal character details', () => {
  it('omits the profile introduction and renders each backend fact on its own line', () => {
    const item: UnlockedPlayerEvidenceDTO = {
      id: 'char-nv01',
      code: 'NV01',
      title: 'Trần Thị Mai · nạn nhân',
      category: 'character',
      status: 'VIEWED',
      summary: 'Short profile introduction that should not be repeated.',
      documentTypeLabel: 'Hồ sơ nhân vật',
      timestampLabel: 'Hồ sơ công khai',
      contentMarkdown: 'NV01 · Trần Thị Mai\n\n63 tuổi\nGóa chồng\nSống ở phòng chủ tầng trệt',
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

    expect(markup).toContain('Thông tin điều tra');
    expect(markup).toContain('63 tuổi');
    expect(markup).toContain('Góa chồng');
    expect(markup).toContain('Sống ở phòng chủ tầng trệt');
    expect(markup).not.toContain('Short profile introduction');
  });
});

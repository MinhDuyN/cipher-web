import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { NewFilesDialog } from '../NewFilesDialog';

const items = Array.from({ length: 7 }, (_, index) => ({
  id: `ev${index}`, code: `EV00${index}`, title: `Tài liệu ${index}`, category: 'document',
  status: 'NEW', summary: '', documentTypeLabel: '', timestampLabel: '', contentMarkdown: 'x',
  assets: [], boardPosition: { x: 0, y: 0, rotation: 0 },
})) as unknown as UnlockedPlayerEvidenceDTO[];

const render = (lockedCount: number) =>
  renderToStaticMarkup(
    createElement(NewFilesDialog, {
      items, lockedCount,
      onRead: () => undefined, onOpenLibrary: () => undefined, onClose: () => undefined,
    }),
  );

describe('NewFilesDialog', () => {
  it('counts and lists every new document but only fans out five', () => {
    const markup = render(0);
    expect(markup).toContain('Có 7 tài liệu mới để đọc');
    expect(markup).toContain('Tài liệu 6');
    expect(markup.match(/file-drop/g)).toHaveLength(5);
    expect(markup).not.toContain('bị khóa');
  });

  it('mentions newly locked folders', () => {
    expect(render(1)).toContain('còn 1 hồ sơ mới bị khóa');
  });
});

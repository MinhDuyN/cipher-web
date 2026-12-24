import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EVIDENCE_CATEGORY_META } from '@/constants/evidenceCategories';
import type { PlayerEvidenceDTO, SessionEvidenceState } from '@/types/domain';
import { EvidenceLibraryPanel } from '../EvidenceLibraryPanel';

describe('EvidenceLibraryPanel', () => {
  it('starts with every category collapsed', () => {
    const markup = renderToStaticMarkup(
      createElement(EvidenceLibraryPanel, {
        evidenceItems: [],
        evidenceStates: {},
        onOpenViewer: () => undefined,
        onTogglePin: () => undefined,
        onClose: () => undefined,
      }),
    );

    expect(markup.match(/aria-expanded="false"/g)).toHaveLength(EVIDENCE_CATEGORY_META.length);
  });

  it('still counts documents that are pinned to the board', () => {
    const item = {
      id: 'ev001',
      code: 'EV001',
      title: 'Sổ trực',
      category: 'documents_records',
      status: 'VIEWED',
      assets: [],
    } as unknown as PlayerEvidenceDTO;
    const markup = renderToStaticMarkup(
      createElement(EvidenceLibraryPanel, {
        evidenceItems: [item],
        evidenceStates: { ev001: { status: 'PINNED' } as SessionEvidenceState },
        onOpenViewer: () => undefined,
        onTogglePin: () => undefined,
        onClose: () => undefined,
      }),
    );

    expect(markup).toMatch(/text-ink-secondary">1<\/span>/);
  });
});

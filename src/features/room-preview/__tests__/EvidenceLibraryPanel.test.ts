import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EVIDENCE_CATEGORY_META } from '@/constants/evidenceCategories';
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
});

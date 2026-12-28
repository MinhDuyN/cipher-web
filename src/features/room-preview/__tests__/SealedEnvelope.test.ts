import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { SealedFolderItem } from '@/services/playerSessionRepository';
import { EnvelopeUnsealModal } from '../EnvelopeUnsealModal';
import { SealedEnvelopeDock } from '../SealedEnvelopeDock';

const sampleFolder: SealedFolderItem = {
  id: 'hs01',
  code: 'HS-01',
  title: 'Hiện trường & Lời khai ban đầu',
  description: 'Tập giấy tờ thu giữ trong đêm đầu tiên.',
  sealed: 5,
  supplement: false,
};

describe('SealedEnvelopeDock & EnvelopeUnsealModal', () => {
  it('renders nothing when there are no sealed folders', () => {
    const markup = renderToStaticMarkup(
      createElement(SealedEnvelopeDock, { folders: [], onSelect: () => undefined }),
    );
    expect(markup).toBe('');
  });

  it('renders kraft pouches with document count and label', () => {
    const markup = renderToStaticMarkup(
      createElement(SealedEnvelopeDock, {
        folders: [sampleFolder, { ...sampleFolder, id: 'hs02', code: 'HS-02', supplement: true, sealed: 2 }],
        onSelect: () => undefined,
      }),
    );
    expect(markup).toContain('HS-01');
    expect(markup).toContain('HS-02');
    expect(markup).toContain('Niêm phong');
    expect(markup).toContain('Bổ sung');
    expect(markup).toContain('Phong bì (2)');
  });

  it('renders the interactive tear slider and accessible unseal button', () => {
    const markup = renderToStaticMarkup(
      createElement(EnvelopeUnsealModal, {
        folder: sampleFolder,
        isOpening: false,
        error: null,
        onUnseal: async () => undefined,
        onClose: () => undefined,
      }),
    );
    expect(markup).toContain('Hiện trường &amp; Lời khai ban đầu');
    expect(markup).toContain('role="slider"');
    expect(markup).toContain('Kéo sang phải để xé niêm phong');
    expect(markup).toContain('Bóc niêm phong ngay');
    expect(markup).toContain('Bên trong: 5 tài liệu');
  });
});

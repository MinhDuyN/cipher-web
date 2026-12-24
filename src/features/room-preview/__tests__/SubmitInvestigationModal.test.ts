import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PlayerTaskView } from '@/services/playerSessionRepository';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { SubmitInvestigationModal } from '../SubmitInvestigationModal';

const task = (patch: Partial<PlayerTaskView> = {}): PlayerTaskView => ({
  id: 't1',
  type: 'choice',
  question: 'Ai đã mở cửa kho?',
  index: 1,
  count: 1,
  statement: null,
  requiresPassword: false,
  passwordUnlocked: false,
  requiresEvidence: true,
  minEvidence: 1,
  requiresSuspect: true,
  hints: [],
  hintsLeft: 2,
  ...patch,
} as PlayerTaskView);

const evidence = {
  id: 'ev001',
  code: 'EV001',
  title: 'Sổ trực',
  category: 'documents_records',
  status: 'PINNED',
  assets: [],
} as unknown as UnlockedPlayerEvidenceDTO;

const render = (taskView: PlayerTaskView) =>
  renderToStaticMarkup(
    createElement(SubmitInvestigationModal, {
      sessionId: 's1',
      caseVersionId: 'v1',
      task: taskView,
      unlockedEvidence: [evidence],
      suspectOptions: [{ id: 'nv02', code: 'NV02', label: 'Người A', roleNote: 'Bảo vệ' }],
      conclusionOptions: [{ id: 'k1', code: 'A', label: 'Kết luận một', description: '' }],
      onRequestHint: async () => undefined,
      onSubmitInvestigation: async () => {
        throw new Error('unused');
      },
      onCorrectComplete: () => undefined,
      onClose: () => undefined,
    }),
  );

describe('SubmitInvestigationModal', () => {
  it('shows the question and hints without preselecting any answer', () => {
    const markup = render(task());
    expect(markup).toContain('Ai đã mở cửa kho?');
    expect(markup).toContain('Mở gợi ý (2)');
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).not.toContain('aria-pressed="true"');
  });

  it('asks for a suspect only when the task requires one', () => {
    expect(render(task())).toContain('Người A');
    expect(render(task({ requiresSuspect: false }))).not.toContain('Người A');
  });
});

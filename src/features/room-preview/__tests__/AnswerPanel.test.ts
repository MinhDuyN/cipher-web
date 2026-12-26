import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PlayerTaskView } from '@/services/playerSessionRepository';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AnswerExplanation, AnswerPanel, EMPTY_ANSWER_DRAFT, type AnswerDraft } from '../AnswerPanel';
import { placeInSlot } from '../EvidenceSeal';

const task = (patch: Partial<PlayerTaskView> = {}): PlayerTaskView => ({
  id: 't1',
  type: 'choice',
  question: 'Ai đã mở cửa kho?',
  index: 1,
  count: 1,
  options: [{ id: 'k1', label: 'Kết luận một' }],
  statement: null,
  requiresPassword: false,
  passwordUnlocked: false,
  requiresEvidence: true,
  minEvidence: 1,
  requiresSuspect: true,
  hints: [],
  hintsLeft: 2,
  wrongPenalty: 75,
  hintPenalty: 50,
  ...patch,
});

const evidence = {
  id: 'ev001',
  code: 'EV001',
  title: 'Sổ trực',
  category: 'documents_records',
  status: 'PINNED',
  assets: [],
} as unknown as UnlockedPlayerEvidenceDTO;

const render = (taskView: PlayerTaskView, draft: Partial<AnswerDraft> = {}, score = 1000) =>
  renderToStaticMarkup(
    createElement(AnswerPanel, {
      task: taskView,
      score,
      evidence: [evidence],
      suspectOptions: [{ id: 'nv02', code: 'NV02', label: 'Người A', roleNote: 'Bảo vệ' }],
      draft: { ...EMPTY_ANSWER_DRAFT, ...draft },
      onDraftChange: () => undefined,
      onUnlockPassword: async () => undefined,
      onSubmit: async () => ({ correct: false }),
      onRequestHint: async () => undefined,
      onReadEvidence: () => undefined,
      onPickEvidence: () => undefined,
      onContinue: () => undefined,
      onClose: () => undefined,
    }),
  );

describe('AnswerPanel', () => {
  it('shows the question without preselecting any answer and says what is missing', () => {
    const markup = render(task());
    expect(markup).toContain('Ai đã mở cửa kho?');
    expect(markup).not.toContain('Đã niêm phong');
    expect(markup).not.toContain('checked=""');
    expect(markup).toContain('Còn thiếu người chịu trách nhiệm, một đáp án, 1 chứng cứ');
  });

  it('enables submitting once the restored draft is complete', () => {
    const markup = render(task(), { choice: 'k1', suspectId: 'nv02', evidenceIds: ['ev001'] });
    expect(markup).toContain('Gửi câu trả lời');
    expect(markup).toContain('Đã niêm phong');
    expect(markup).toContain('Xóa chứng cứ 1');
  });

  it('draws one empty slot per required evidence and never lists the documents', () => {
    const two = render(task({ minEvidence: 2 }));
    expect(two).toContain('Tìm chứng cứ 1');
    expect(two).toContain('Tìm chứng cứ 2');
    expect(two).not.toContain('Sổ trực');
    expect(render(task({ type: 'confront', requiresEvidence: false }))).not.toContain('Tìm chứng cứ 2');
  });

  it('fills, replaces and never duplicates a slot', () => {
    expect(placeInSlot([], 0, 'a')).toEqual(['a']);
    expect(placeInSlot(['a'], 1, 'b')).toEqual(['a', 'b']);
    expect(placeInSlot(['a', 'b'], 0, 'c')).toEqual(['c', 'b']);
    expect(placeInSlot(['a', 'b'], 1, 'a')).toEqual(['a', 'b']);
  });

  it('asks for a suspect only when the task requires one', () => {
    expect(render(task())).toContain('Người A');
    expect(render(task({ requiresSuspect: false }))).not.toContain('Người A');
  });

  it('shows the exact cost of a wrong answer and of a hint', () => {
    const markup = render(task());
    expect(markup).toContain('Sai trừ 75 điểm');
    expect(markup).toContain('Mở gợi ý: −50 điểm (còn 2)');
  });

  it('warns when the next mistake ends the case', () => {
    expect(render(task(), {}, 75)).toContain('sẽ thua vụ án');
  });

  it('still warns about a cost when the server does not send amounts', () => {
    const markup = render(task({ wrongPenalty: undefined, hintPenalty: undefined }));
    expect(markup).toContain('Trả lời sai bị trừ điểm');
    expect(markup).not.toContain('undefined');
  });

  it('hides the answers until the task password is entered', () => {
    const markup = render(task({ requiresPassword: true }));
    expect(markup).toContain('Nhập sai mật khẩu không bị trừ điểm.');
    expect(markup).not.toContain('Kết luận một');
  });

  it('explains a correct answer with one way forward and nothing left to submit', () => {
    const markup = renderToStaticMarkup(
      createElement(AnswerExplanation, {
        eyebrow: 'Trả lời · Câu 1/3',
        question: 'Ai đã mở cửa kho?',
        explain: 'Sổ trực ghi chìa khóa được trả lúc 21 giờ.',
        onContinue: () => undefined,
      }),
    );
    expect(markup).toContain('Ai đã mở cửa kho?');
    expect(markup).toContain('Sổ trực ghi chìa khóa được trả lúc 21 giờ.');
    // Dấu X và nút "Tiếp tục", không còn nút nào khác.
    expect(markup.match(/<button/g)).toHaveLength(2);
    expect(markup).toContain('Tiếp tục');
    for (const text of ['Gửi câu trả lời', 'gợi ý', 'Sai trừ', 'Xem lại bảng'])
      expect(markup).not.toContain(text);
  });
});

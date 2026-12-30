import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PlayerTaskView } from '@/services/playerSessionRepository';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AnswerPanel, EMPTY_ANSWER_DRAFT, type AnswerDraft } from '../AnswerPanel';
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

const render = (taskView: PlayerTaskView, draft: Partial<AnswerDraft> = {}, score = 1000, inLaptop = false) =>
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
      inLaptop,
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

  it('warns that score stops at floor 0 and player can keep investigating', () => {
    const markup = render(task(), {}, 75);
    expect(markup).toContain('dừng ở sàn 0');
    expect(markup).not.toContain('thua vụ án');
  });

  it('renders taped Polaroid suspect cards and stamps NGHI VẤN when selected', () => {
    const markup = render(
      task({
        type: 'person',
        requiresSuspect: false,
        requiresEvidence: false,
        options: [
          { id: 'nv02', label: 'Người A' },
          { id: 'nv03', label: 'Người B' },
        ],
      }),
      { choice: 'nv02' },
    );
    expect(markup).toContain('polaroid-tape');
    expect(markup).toContain('Nghi vấn');
    expect(markup).toContain('Người A');
    expect(markup).toContain('Người B');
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

  it('trong laptop: vẽ khung Windows cho từng kiểu câu và nói còn thiếu gì', () => {
    const plain = { requiresEvidence: false, minEvidence: 0, requiresSuspect: false, options: undefined, hintsLeft: 0 } as const;
    const verdict = render(task({ ...plain, type: 'verdict', verdict: { claims: [{ id: 'c1', text: 'Cửa bị cạy.' }, { id: 'c2', text: 'Đèn tắt.' }] } }), { verdicts: { c1: 'unproven' } }, 1000, true);
    expect(verdict).toContain('ans-sheet');
    expect(verdict.match(/class="ans-stamp /g)).toHaveLength(1);
    expect(verdict).toContain('Còn 1 nhận định chưa đóng dấu.');

    const timeline = render(task({ ...plain, type: 'timeline', timeline: { slots: [{ id: 's1', time: '19:05' }, { id: 's2', time: '19:40' }], cards: [{ id: 'k1', label: 'Gọi điện', icon: 'phone' }, { id: 'k2', label: 'Về nhà' }] } }), { placements: { s1: 'k1' } }, 1000, true);
    expect(timeline).toContain('Gỡ thẻ khỏi 19:05');
    expect(timeline).toContain('19:40, chưa có gì');
    expect(timeline).toContain('Còn 1 khung giờ chưa xếp.');

    const final = render(task(), { choice: 'k1', suspectId: 'nv02' }, 1000, true);
    expect(final).toContain('Chọn tài liệu trong máy');
    expect(final).toContain('Còn thiếu 1 tài liệu.');
    expect(final).not.toContain('niêm phong');
  });
});

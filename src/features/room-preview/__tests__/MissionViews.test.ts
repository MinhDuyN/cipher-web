import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PlayerTaskView } from '@/services/playerSessionRepository';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AnswerPanel, EMPTY_ANSWER_DRAFT } from '../AnswerPanel';
import { ExcerptPinBoard } from '../mission-views/ExcerptPinBoard';
import { MissionReferenceDrawer } from '../mission-views/MissionReferenceDrawer';
import { TimelineSlotBoard } from '../mission-views/TimelineSlotBoard';
import { VerdictStampSheet } from '../mission-views/VerdictStampSheet';
import { VerificationFormSheet } from '../mission-views/VerificationFormSheet';

const sampleDoc = {
  id: 'ev001',
  code: 'EV001',
  title: 'Sổ trực cổng',
  category: 'documents_records',
  status: 'PINNED',
  summary: 'Ghi giờ ra vào đêm 24/12',
  contentMarkdown: '21:30 Minh ra khỏi phòng.',
  assets: [],
} as unknown as UnlockedPlayerEvidenceDTO;

const baseTask = (patch: Partial<PlayerTaskView>): PlayerTaskView => ({
  id: 't-p2',
  type: 'choice',
  question: 'Kiểm tra nhiệm vụ mới',
  index: 1,
  count: 4,
  statement: null,
  requiresPassword: false,
  passwordUnlocked: false,
  requiresEvidence: false,
  minEvidence: 0,
  requiresSuspect: false,
  hints: [],
  hintsLeft: 0,
  wrongPenalty: 50,
  hintPenalty: 50,
  ...patch,
});

const renderPanel = (task: PlayerTaskView, draft = EMPTY_ANSWER_DRAFT) =>
  renderToStaticMarkup(
    createElement(AnswerPanel, {
      task,
      score: 1000,
      evidence: [sampleDoc],
      referenceEvidence: [sampleDoc],
      sealedFoldersCount: 1,
      suspectOptions: [],
      draft,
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

describe('Phase 2 mission views', () => {
  it('renders VerdictStampSheet with 3 stamp tools and stamped badge', () => {
    const markup = renderToStaticMarkup(
      createElement(VerdictStampSheet, {
        verdict: {
          formCode: 'RS-03',
          claims: [
            { id: 'c1', text: 'Cửa bị cạy.' },
            { id: 'c2', text: 'Đèn tắt.' },
          ],
        },
        value: { c1: 'refuted' },
        onChange: () => undefined,
      }),
    );
    expect(markup).toContain('Mẫu RS-03');
    expect(markup).toContain('Đã chứng minh');
    expect(markup).toContain('Bị bác bỏ');
    expect(markup).toContain('Chưa đủ căn cứ');
    expect(markup).toContain('verdict-stamp-pop');
    expect(markup).toContain('Đã đóng dấu 1/2');
  });

  it('renders TimelineSlotBoard with card tray and time slots', () => {
    const markup = renderToStaticMarkup(
      createElement(TimelineSlotBoard, {
        timeline: {
          subtitle: 'Đêm 24/12',
          slots: [
            { id: 's1', time: '21:30', source: 'EV001' },
            { id: 's2', time: '22:00' },
          ],
          cards: [
            { id: 'k1', label: 'Trần Minh rời phòng' },
            { id: 'k2', label: 'Lê Hà xuống lầu' },
          ],
        },
        value: { s1: 'k1' },
        evidence: [],
        onChange: () => undefined,
      }),
    );
    expect(markup).toContain('Đêm 24/12');
    expect(markup).toContain('Đã xếp 1/2 khung giờ');
    expect(markup).toContain('Trần Minh rời phòng');
    expect(markup).toContain('Gỡ thẻ khỏi mốc 21:30');
  });

  it('renders VerificationFormSheet with dotted fountain-pen ink inputs', () => {
    const markup = renderToStaticMarkup(
      createElement(VerificationFormSheet, {
        fill: {
          formCode: 'ĐN-XM',
          fields: [{ id: 'item', label: 'Vật biến mất', placeholder: 'Ghi tên vật...' }],
        },
        value: { item: 'Chìa khóa đồng' },
        onChange: () => undefined,
      }),
    );
    expect(markup).toContain('ĐN-XM');
    expect(markup).toContain('dotted-ink-input');
    expect(markup).toContain('Chìa khóa đồng');
  });

  it('renders ExcerptPinBoard with red marker oval when selected', () => {
    const markup = renderToStaticMarkup(
      createElement(ExcerptPinBoard, {
        name: 'ex',
        excerpts: [
          { id: 'e1', source: 'EV001', quote: 'Tôi ngủ từ 21 giờ.' },
          { id: 'e2', source: 'EV002', quote: 'Tôi mở cửa lúc 22 giờ.' },
        ],
        value: 'e2',
        onChange: () => undefined,
      }),
    );
    expect(markup).toContain('EV001');
    expect(markup).toContain('EV002');
    expect(markup).toContain('excerpt-circle-draw');
  });

  it('renders MissionReferenceDrawer with searchable docs and sealed envelope reminder', () => {
    const markup = renderToStaticMarkup(
      createElement(MissionReferenceDrawer, {
        evidence: [sampleDoc],
        canAddEvidence: true,
        maxEvidence: 1,
        selectedEvidenceIds: [],
        sealedFoldersCount: 2,
        onAddEvidence: () => undefined,
        onRemoveEvidence: () => undefined,
      }),
    );
    expect(markup).toContain('EV001');
    expect(markup).toContain('Sổ trực cổng');
    expect(markup).toContain('2 túi giấy kraft chưa bóc niêm phong');
  });

  it('wires all 4 new task types and Xem hồ sơ button in AnswerPanel', () => {
    const vMarkup = renderPanel(
      baseTask({
        type: 'verdict',
        verdict: { claims: [{ id: 'c1', text: 'Nhận định A' }] },
      }),
      { ...EMPTY_ANSWER_DRAFT, verdicts: { c1: 'proven' } },
    );
    expect(vMarkup).toContain('Xem hồ sơ');
    expect(vMarkup).toContain('Ký &amp; trình phiếu');

    const tMarkup = renderPanel(
      baseTask({
        type: 'timeline',
        timeline: { slots: [{ id: 's1', time: '21:00' }], cards: [{ id: 'k1', label: 'A' }] },
      }),
      { ...EMPTY_ANSWER_DRAFT, placements: { s1: 'k1' } },
    );
    expect(tMarkup).toContain('Gửi trục thời gian');

    const fMarkup = renderPanel(
      baseTask({
        type: 'fill',
        fill: { fields: [{ id: 'f1', label: 'Vật' }] },
      }),
      { ...EMPTY_ANSWER_DRAFT, fields: { f1: 'Đồng hồ' } },
    );
    expect(fMarkup).toContain('Gửi yêu cầu xác minh');

    const eMarkup = renderPanel(
      baseTask({
        type: 'excerpt',
        excerpts: [{ id: 'e1', source: 'EV001', quote: 'Câu khai' }],
      }),
    );
    expect(eMarkup).toContain('Còn thiếu một trích đoạn');
  });
});

import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Info,
  Send,
  Square,
  X,
} from 'lucide-react';
import { useAsyncMutation } from '@/hooks/useAsyncMutation';
import type {
  MissionSubmissionRequest,
  MissionSubmissionResponse,
  SessionEvidenceState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';
import type {
  PreviewConclusionOption,
  PreviewSuspectOption,
} from '@/types/roomPreview';

interface SubmitInvestigationModalProps {
  sessionId: string;
  caseVersionId: string;
  missionId: string;
  unlockedEvidence: readonly UnlockedPlayerEvidenceDTO[];
  evidenceStates: Readonly<Record<string, SessionEvidenceState>>;
  suspectOptions: readonly PreviewSuspectOption[];
  conclusionOptions: readonly PreviewConclusionOption[];
  onSubmitInvestigation: (
    request: MissionSubmissionRequest,
    signal: AbortSignal,
  ) => Promise<MissionSubmissionResponse>;
  onClose: () => void;
}

export function SubmitInvestigationModal({
  sessionId,
  caseVersionId,
  missionId,
  unlockedEvidence,
  evidenceStates,
  suspectOptions,
  conclusionOptions,
  onSubmitInvestigation,
  onClose,
}: SubmitInvestigationModalProps) {
  const [step, setStep] = useState<'select' | 'review' | 'confirmed'>('select');
  const [selectedSuspectId, setSelectedSuspectId] = useState<string>(
    suspectOptions[0]?.id ?? '',
  );
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>(() =>
    unlockedEvidence
      .filter((item) => (evidenceStates[item.id]?.status ?? item.status) === 'PINNED')
      .slice(0, 2)
      .map((item) => item.id),
  );
  const [selectedConclusionId, setSelectedConclusionId] = useState<string>(
    conclusionOptions[0]?.id ?? '',
  );
  const [optionalNote, setOptionalNote] = useState('');

  const {
    state: submitState,
    execute: executeSubmit,
    reset: resetSubmit,
  } = useAsyncMutation(onSubmitInvestigation, {
    errorMessage: 'Không thể gửi kết quả điều tra lúc này. Vui lòng thử lại.',
  });

  const clientRequestIdRef = useRef<string>(
    `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  );

  const isSubmitting = submitState.status === 'submitting';

  const handleSafeClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const handleConfirmSubmit = async () => {
    const result = await executeSubmit({
      clientRequestId: clientRequestIdRef.current,
      sessionId,
      caseVersionId,
      missionId,
      suspectId: selectedSuspectId,
      conclusionId: selectedConclusionId,
      evidenceIds: selectedEvidenceIds,
      optionalNote,
    });
    if (result) {
      setStep('confirmed');
    }
  };

  const toggleEvidence = (id: string) => {
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedSuspect = suspectOptions.find(
    (s) => s.id === selectedSuspectId,
  );
  const selectedConclusion = conclusionOptions.find(
    (c) => c.id === selectedConclusionId,
  );
  const selectedEvidenceItems = unlockedEvidence.filter((item) =>
    selectedEvidenceIds.includes(item.id),
  );

  const canProceedToReview =
    Boolean(selectedSuspectId) &&
    Boolean(selectedConclusionId) &&
    selectedEvidenceIds.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Gửi kết quả điều tra (Xem trước)"
      onClick={handleSafeClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-hairline-strong bg-charcoal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline bg-obsidian/90 px-5 py-4">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#E08A8A] uppercase">
              Gửi kết quả có cấu trúc · Chỉ xem trước
            </p>
            <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink-primary">
              {step === 'select' && 'Bước 1/2 — Chọn kết luận điều tra'}
              {step === 'review' && 'Bước 2/2 — Rà soát & xác nhận'}
              {step === 'confirmed' && 'Đã ghi nhận bản xem trước'}
            </h2>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSafeClose}
            className="rounded border border-hairline-strong bg-charcoal p-1.5 text-ink-secondary hover:text-ink-primary disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Đóng khung gửi kết quả"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {step === 'select' && (
            <>
              {/* 1. Suspect / Target selection */}
              <section>
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-brass-soft uppercase">
                  1. Chọn đối tượng nghi vấn (Dữ liệu xem trước)
                </p>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {suspectOptions.map((suspect) => {
                    const isSelected = selectedSuspectId === suspect.id;
                    return (
                      <button
                        key={suspect.id}
                        type="button"
                        onClick={() => setSelectedSuspectId(suspect.id)}
                        aria-pressed={isSelected}
                        className={[
                          'relative rounded-md border p-3 text-left transition-colors',
                          isSelected
                            ? 'border-brass bg-brass/18 ring-1 ring-brass/40'
                            : 'border-hairline-strong bg-obsidian/75 hover:border-brass/50',
                        ].join(' ')}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold tracking-wider text-brass-soft uppercase">
                            {suspect.code}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-brass-soft" />
                          )}
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-ink-primary">
                          {suspect.label}
                        </p>
                        <p className="mt-1 text-[11px] text-ink-secondary">
                          {suspect.roleNote}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Supporting evidence cards */}
              <section>
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-brass-soft uppercase">
                  2. Chọn chứng cứ hỗ trợ ({selectedEvidenceIds.length} đã chọn)
                </p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {unlockedEvidence.map((item) => {
                    const checked = selectedEvidenceIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleEvidence(item.id)}
                        aria-pressed={checked}
                        className={[
                          'flex items-start gap-2.5 rounded-md border p-3 text-left transition-colors',
                          checked
                            ? 'border-brass bg-brass/15'
                            : 'border-hairline-strong bg-obsidian/70 hover:border-brass/50',
                        ].join(' ')}
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-brass-soft" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                        )}
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold text-brass-soft">
                            {item.code}
                          </p>
                          <p className="truncate text-xs font-medium text-ink-primary">
                            {item.title}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {selectedEvidenceIds.length === 0 && (
                  <p className="mt-2 text-xs text-[#E08A8A]">
                    Vui lòng chọn ít nhất 1 chứng cứ hỗ trợ để tiếp tục rà soát.
                  </p>
                )}
              </section>

              {/* 3. Structured relationship / conclusion selection */}
              <section>
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-brass-soft uppercase">
                  3. Chọn mối liên hệ / kết luận (Mẫu xem trước)
                </p>
                <div className="mt-2.5 space-y-2">
                  {conclusionOptions.map((option) => {
                    const isSelected = selectedConclusionId === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSelectedConclusionId(option.id)}
                        aria-pressed={isSelected}
                        className={[
                          'flex w-full items-start justify-between gap-3 rounded-md border p-3 text-left transition-colors',
                          isSelected
                            ? 'border-brass bg-brass/15 ring-1 ring-brass/35'
                            : 'border-hairline-strong bg-obsidian/70 hover:border-brass/50',
                        ].join(' ')}
                      >
                        <div>
                          <span className="font-mono text-[10px] font-semibold text-brass-soft uppercase">
                            {option.code}
                          </span>
                          <p className="mt-0.5 text-xs font-semibold text-ink-primary">
                            {option.label}
                          </p>
                          <p className="mt-1 text-xs text-ink-secondary">
                            {option.description}
                          </p>
                        </div>
                        {isSelected ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brass-soft" />
                        ) : (
                          <span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-hairline-strong" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4. Optional note */}
              <section>
                <label
                  htmlFor="preview-optional-note"
                  className="block font-mono text-xs font-semibold tracking-[0.14em] text-ink-secondary uppercase"
                >
                  4. Ghi chú lập luận bổ sung (Không bắt buộc)
                </label>
                <textarea
                  id="preview-optional-note"
                  rows={2}
                  value={optionalNote}
                  onChange={(e) => setOptionalNote(e.target.value)}
                  placeholder="Tùy chọn: ghi nhanh lập luận cá nhân của bạn..."
                  className="mt-2 w-full rounded-md border border-hairline-strong bg-obsidian px-3.5 py-2 text-xs text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none"
                />
              </section>
            </>
          )}

          {step === 'review' && (
            <div className="space-y-4">
              <div className="rounded-md border border-brass/40 bg-obsidian/90 p-4 text-xs text-ink-secondary">
                Kiểm tra lại các lựa chọn trước khi xác nhận gửi trong chế độ{' '}
                <strong className="text-ink-primary">Chỉ xem trước</strong>.
              </div>

              <dl className="space-y-4 rounded-md border border-hairline-strong bg-obsidian/80 p-5 text-xs">
                <div>
                  <dt className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                    Đối tượng nghi vấn đã chọn
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-primary">
                    {selectedSuspect?.code} — {selectedSuspect?.label}
                  </dd>
                </div>

                <div className="border-t border-hairline pt-3">
                  <dt className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                    Mối liên hệ / kết luận đã chọn
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-primary">
                    {selectedConclusion?.code} — {selectedConclusion?.label}
                  </dd>
                </div>

                <div className="border-t border-hairline pt-3">
                  <dt className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                    Chứng cứ hỗ trợ ({selectedEvidenceItems.length})
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {selectedEvidenceItems.map((item) => (
                      <span
                        key={item.id}
                        className="rounded border border-brass/50 bg-brass/15 px-2.5 py-1 font-mono text-[11px] font-medium text-brass-soft"
                      >
                        {item.code}: {item.title}
                      </span>
                    ))}
                  </dd>
                </div>

                {optionalNote.trim() && (
                  <div className="border-t border-hairline pt-3">
                    <dt className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                      Ghi chú bổ sung (Tùy chọn)
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-ink-secondary">
                      {optionalNote}
                    </dd>
                  </div>
                )}
              </dl>

              {submitState.status === 'error' && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#C85454]/60 bg-[#A33B3B]/15 px-4 py-3 text-xs text-[#F2B8B5]"
                >
                  {submitState.error.userMessage}
                </div>
              )}
            </div>
          )}

          {step === 'confirmed' && (
            <div
              role="status"
              className="rounded-lg border border-brass/50 bg-obsidian p-5 text-sm leading-relaxed text-ink-secondary"
            >
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-brass-soft" />
                <div>
                  <p className="font-semibold text-ink-primary">
                    Bản xem trước — Không chấm đúng/sai & chưa gửi dữ liệu lên hệ thống thật
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    Luồng nộp kết quả này chỉ dùng để kiểm thử trải nghiệm chọn cấu trúc của Build
                    02.1. Trong phiên bản chính thức, toàn bộ lựa chọn sẽ được xác thực trực tiếp
                    trên máy chủ theo dữ liệu canon.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-hairline bg-obsidian/80 px-5 py-4 sm:flex-row sm:justify-between">
          {step === 'select' && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-hairline-strong bg-charcoal px-4 py-2 text-xs font-medium text-ink-secondary hover:text-ink-primary"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={!canProceedToReview}
                onClick={() => setStep('review')}
                className={[
                  'inline-flex items-center justify-center gap-2 rounded border px-5 py-2 text-xs font-semibold transition-colors',
                  canProceedToReview
                    ? 'border-brass bg-brass text-obsidian hover:bg-brass-soft'
                    : 'cursor-not-allowed border-hairline bg-charcoal text-ink-muted',
                ].join(' ')}
              >
                Rà soát lựa chọn
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          {step === 'review' && (
            <>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  resetSubmit();
                  clientRequestIdRef.current = `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
                  setStep('select');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded border border-hairline-strong bg-charcoal px-4 py-2 text-xs font-medium text-ink-primary hover:border-brass/60 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Chỉnh sửa lựa chọn
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmSubmit}
                className="inline-flex items-center justify-center gap-2 rounded border border-[#C85454] bg-[#A33B3B] px-5 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#B84A4A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {isSubmitting
                  ? 'Đang gửi kết quả...'
                  : 'Xác nhận gửi kết quả (Xem trước)'}
              </button>
            </>
          )}

          {step === 'confirmed' && (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto rounded border border-brass bg-brass px-5 py-2 text-xs font-semibold text-obsidian hover:bg-brass-soft"
            >
              Quay lại bảng điều tra
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

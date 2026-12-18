import { useState } from 'react';
import { CheckCircle2, Lightbulb, Send, X } from 'lucide-react';
import type { PlayerEvidenceDTO } from '@/types/domain';
import type { PlayerTaskView } from '@/services/playerSessionRepository';

interface MissionAnswerModalProps {
  task: PlayerTaskView;
  evidenceItems: readonly PlayerEvidenceDTO[];
  onClose: () => void;
  onSubmit: (
    choice: string,
    evidenceIds: readonly string[],
  ) => Promise<{ correct: boolean; wrongMessage?: string }>;
  onRequestHint: () => Promise<void>;
  score: number;
  onCorrectComplete: () => void;
}

export function MissionAnswerModal({
  task,
  evidenceItems,
  onClose,
  onSubmit,
  onRequestHint,
  score,
  onCorrectComplete,
}: MissionAnswerModalProps) {
  const [choice, setChoice] = useState('');
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRequestingHint, setIsRequestingHint] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answerTone, setAnswerTone] = useState<'wrong' | 'correct' | null>(null);
  const availableEvidence = evidenceItems.filter((item) => item.status !== 'LOCKED');
  const canSubmit =
    Boolean(choice) &&
    (!task.requiresEvidence || evidenceIds.length === task.minEvidence);

  const toggleEvidence = (id: string) => {
    setFeedback(null);
    setEvidenceIds((current) =>
      current.includes(id)
        ? current.filter((evidenceId) => evidenceId !== id)
        : current.length < 2
          ? [...current, id]
          : current,
    );
  };

  const handleSubmit = async () => {
    if (!canSubmit || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const outcome = await onSubmit(choice, evidenceIds);
      if (outcome.correct) {
        setAnswerTone('correct');
        setFeedback(null);
        window.setTimeout(() => {
          onCorrectComplete();
          onClose();
        }, 4000);
      } else {
        setAnswerTone('wrong');
        setFeedback(
          outcome.wrongMessage ?? 'Chưa chính xác. Hãy đối chiếu lại hồ sơ rồi thử lại.',
        );
        window.setTimeout(() => setAnswerTone(null), 3500);
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Không thể gửi câu trả lời. Vui lòng thử lại.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestHint = async () => {
    if (isRequestingHint || task.hintsLeft <= 0) return;
    setIsRequestingHint(true);
    setError(null);
    try {
      await onRequestHint();
    } catch (hintError) {
      setError(
        hintError instanceof Error
          ? hintError.message
          : 'Không thể tải gợi ý. Vui lòng thử lại.',
      );
    } finally {
      setIsRequestingHint(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Trả lời nhiệm vụ điều tra"
      onClick={isSubmitting ? undefined : onClose}
    >
      {answerTone && (
        <div
          className={[
            'pointer-events-none fixed inset-0 z-[80] flex items-start justify-center pt-16',
            answerTone === 'wrong' ? 'answer-wrong-flash' : 'answer-correct-flash',
          ].join(' ')}
          aria-live="assertive"
        >
          <div
            className={[
              'mx-4 flex max-w-md items-center gap-3 rounded-lg border px-5 py-4 shadow-2xl backdrop-blur-md',
              answerTone === 'wrong'
                ? 'border-[#F58A8A]/70 bg-[#491818]/95 text-[#FFE2E2]'
                : 'border-[#75C9F0]/70 bg-[#12384A]/95 text-[#E1F5FF]',
            ].join(' ')}
          >
            {answerTone === 'wrong' ? (
              <X className="h-5 w-5 shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            )}
            <div>
              <p className="font-serif text-base font-semibold">
                {answerTone === 'wrong' ? 'Câu trả lời chưa khớp' : 'Lập luận đã được xác nhận'}
              </p>
              <p className="mt-1 text-xs leading-relaxed opacity-80">
                {answerTone === 'wrong'
                  ? 'Một điểm dữ kiện vẫn chưa khớp. Hãy mở lại hồ sơ và đối chiếu.'
                  : 'Chứng cứ đang được mở khóa cho chặng điều tra tiếp theo.'}
              </p>
            </div>
          </div>
        </div>
      )}
      <section
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-hairline-strong bg-charcoal shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-hairline bg-obsidian/90 px-5 py-4">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-brass uppercase">
              Mission hiện tại
            </p>
            <h2 className="mt-1 font-serif text-lg font-semibold text-ink-primary">
              {task.question}
            </h2>
            <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
              Điểm điều tra: <span className="font-semibold text-brass-soft">{score.toLocaleString('vi-VN')}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded border border-hairline-strong bg-charcoal p-1.5 text-ink-secondary hover:text-ink-primary disabled:opacity-40"
            aria-label="Đóng nhiệm vụ"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <section className="space-y-2.5">
            {task.options?.map((option) => (
              <label
                key={option.id}
                className={[
                  'flex cursor-pointer items-start gap-3 rounded-md border p-3.5 text-sm transition-colors',
                  choice === option.id
                    ? 'border-brass bg-brass/15 text-ink-primary'
                    : 'border-hairline-strong bg-obsidian/70 text-ink-secondary hover:border-brass/50',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="mission-choice"
                  value={option.id}
                  checked={choice === option.id}
                  onChange={() => {
                    setChoice(option.id);
                    setFeedback(null);
                  }}
                  className="mt-1 accent-[#D6A75F]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </section>

          {task.requiresEvidence && (
            <section>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="font-mono text-xs font-semibold tracking-wider text-brass-soft uppercase">
                  Vật chứng hỗ trợ · chọn đúng {task.minEvidence}
                </h3>
                <span className="font-mono text-[11px] text-ink-muted">
                  {evidenceIds.length} đã chọn
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {availableEvidence
                  .filter((item) => item.category !== 'character')
                  .map((item) => {
                    const selected = evidenceIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleEvidence(item.id)}
                        className={[
                          'rounded-md border p-3 text-left transition-colors',
                          selected
                            ? 'border-brass bg-brass/15'
                            : 'border-hairline-strong bg-obsidian/70 hover:border-brass/50',
                        ].join(' ')}
                      >
                        <span className="font-mono text-[10px] font-semibold text-brass-soft">
                          {item.code}
                        </span>
                        <span className="mt-1 block text-xs font-medium text-ink-primary">
                          {item.title}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </section>
          )}

          {(task.hints.length > 0 || task.hintsLeft > 0) && (
            <section className="rounded border border-hairline bg-obsidian/70 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-mono text-xs font-semibold text-brass-soft">
                  <Lightbulb className="h-4 w-4" />
                  Gợi ý điều tra
                </h3>
                <button
                  type="button"
                  disabled={task.hintsLeft <= 0 || isRequestingHint}
                  onClick={() => void handleRequestHint()}
                  className="inline-flex items-center gap-1.5 rounded border border-brass/50 px-2.5 py-1.5 text-[11px] font-semibold text-brass-soft hover:bg-brass/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {isRequestingHint ? 'Đang tải…' : `Mở gợi ý (${task.hintsLeft})`}
                </button>
              </div>
              {task.hintsLeft > 0 && (
                <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
                  Mỗi gợi ý trừ điểm điều tra theo quy tắc của vụ án. Chỉ mở khi cần kiểm tra hướng suy luận.
                </p>
              )}
              {task.hints.length > 0 && (
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                  {task.hints.map((hint, index) => <li key={index}>{hint}</li>)}
                </ul>
              )}
            </section>
          )}

          {feedback && (
            <p role="status" className="rounded border border-[#C85454]/50 bg-[#702D2A]/30 px-3 py-2 text-xs text-[#F4B4B4]">
              {feedback}
            </p>
          )}
          {error && (
            <p role="alert" className="rounded border border-[#C85454]/50 bg-[#702D2A]/30 px-3 py-2 text-xs text-[#F4B4B4]">
              {error}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-hairline bg-obsidian/80 px-5 py-4">
          <span className="font-mono text-[11px] text-ink-muted">
            {task.requiresEvidence
              ? `Cần chọn ${task.minEvidence} vật chứng`
              : 'Đáp án sẽ được xác thực trên máy chủ'}
          </span>
          <button
            type="button"
            disabled={!canSubmit || isSubmitting}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-2 rounded border border-brass bg-brass px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-brass-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSubmitting ? <CheckCircle2 className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            {isSubmitting ? 'Đang xác thực…' : 'Gửi câu trả lời'}
          </button>
        </footer>
      </section>
    </div>
  );
}

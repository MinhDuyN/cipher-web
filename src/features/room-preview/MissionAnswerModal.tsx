import { useState } from 'react';
import { CheckCircle2, Lightbulb, Send, Trophy, X } from 'lucide-react';
import { AnswerFeedbackStamp } from '@/features/room-preview/AnswerFeedbackStamp';
import type { PlayerEvidenceDTO } from '@/types/domain';
import type { PlayerTaskView } from '@/services/playerSessionRepository';

interface MissionAnswerModalProps {
  task: PlayerTaskView;
  evidenceItems: readonly PlayerEvidenceDTO[];
  onClose: () => void;
  onUnlockPassword: (password: string) => Promise<void>;
  onPasswordUnlocked: () => void;
  onSubmit: (
    choice: string,
    evidenceIds: readonly string[],
  ) => Promise<{ correct: boolean; wrongMessage?: string; explain?: string }>;
  onRequestHint: () => Promise<void>;
  score: number;
  onCorrectComplete: () => void;
}

export function MissionAnswerModal({
  task,
  evidenceItems,
  onClose,
  onUnlockPassword,
  onPasswordUnlocked,
  onSubmit,
  onRequestHint,
  score,
  onCorrectComplete,
}: MissionAnswerModalProps) {
  const [choice, setChoice] = useState('');
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [isRequestingHint, setIsRequestingHint] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [verifiedExplain, setVerifiedExplain] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answerTone, setAnswerTone] = useState<'wrong' | null>(null);
  const availableEvidence = evidenceItems.filter((item) => item.status !== 'LOCKED');
  const needsPassword = task.requiresPassword && !task.passwordUnlocked;
  const evidenceCount = task.type === 'confront' ? 1 : task.minEvidence;
  const canSubmit =
    !needsPassword &&
    task.type !== 'password' &&
    (task.type === 'confront'
      ? evidenceIds.length === 1
      : Boolean(choice) &&
        (!task.requiresEvidence || evidenceIds.length === task.minEvidence));

  const toggleEvidence = (id: string) => {
    setFeedback(null);
    setEvidenceIds((current) =>
      current.includes(id)
        ? current.filter((evidenceId) => evidenceId !== id)
        : current.length < evidenceCount
          ? [...current, id]
          : current,
    );
  };

  const handleUnlockPassword = async () => {
    if (!password.trim() || isUnlocking) return;
    setIsUnlocking(true);
    setError(null);
    setFeedback(null);
    try {
      await onUnlockPassword(password);
      setPassword('');
      if (task.type === 'password') onCorrectComplete();
      else if (task.requiresEvidence) onPasswordUnlocked();
      else setFeedback('Mật khẩu chính xác. Nhiệm vụ đã được mở khóa.');
    } catch (unlockError) {
      setError(
        unlockError instanceof Error
          ? unlockError.message
          : 'Không thể xác thực mật khẩu. Vui lòng thử lại.',
      );
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const outcome = await onSubmit(choice, evidenceIds);
      if (outcome.correct) {
        if (outcome.explain) {
          setVerifiedExplain(outcome.explain);
        } else {
          onCorrectComplete();
        }
      } else {
        setAnswerTone('wrong');
        setFeedback(
          outcome.wrongMessage ?? 'Chưa chính xác. Hãy đối chiếu lại hồ sơ rồi thử lại.',
        );
        window.setTimeout(() => setAnswerTone(null), 3600);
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

  const handleDismiss = () => {
    if (isSubmitting) return;
    if (verifiedExplain) {
      setVerifiedExplain(null);
      setChoice('');
      setEvidenceIds([]);
      onCorrectComplete();
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Trả lời nhiệm vụ điều tra"
      onClick={handleDismiss}
    >
      {answerTone && <AnswerFeedbackStamp tone={answerTone} />}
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
            <p
              key={score}
              className="score-bump mt-2 inline-flex items-center gap-2 rounded-md border-2 border-brass bg-gradient-to-br from-[#3A2C14] to-obsidian px-2.5 py-1 font-mono text-xs text-brass-soft"
            >
              <Trophy className="h-3.5 w-3.5 text-brass" />
              Điểm điều tra:
              <span className="text-base font-bold text-[#F3D08E]">{score.toLocaleString('vi-VN')}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDismiss}
            className="rounded border border-hairline-strong bg-charcoal p-1.5 text-ink-secondary hover:text-ink-primary disabled:opacity-40"
            aria-label="Đóng nhiệm vụ"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {task.statement && (
            <section className="rounded-md border border-brass/40 bg-obsidian/80 p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-brass-soft uppercase">
                Đối chất {task.statement.index}/{task.statement.count} · {task.statement.source}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-primary">
                “{task.statement.text}”
              </p>
            </section>
          )}

          {needsPassword && (
            <section className="rounded-md border border-brass/40 bg-obsidian/80 p-4">
              <label
                htmlFor="mission-password"
                className="block font-mono text-xs font-semibold tracking-wider text-brass-soft uppercase"
              >
                Nhập mật khẩu để mở khóa
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="mission-password"
                  type="password"
                  autoComplete="off"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') void handleUnlockPassword();
                  }}
                  className="min-w-0 flex-1 rounded border border-hairline-strong bg-charcoal px-3 py-2 text-sm text-ink-primary focus:border-brass focus:outline-none"
                />
                <button
                  type="button"
                  disabled={!password.trim() || isUnlocking}
                  onClick={() => void handleUnlockPassword()}
                  className="rounded border border-brass bg-brass px-3 py-2 text-xs font-semibold text-obsidian disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isUnlocking ? 'Đang kiểm tra…' : 'Mở khóa'}
                </button>
              </div>
            </section>
          )}

          {!needsPassword && task.type !== 'confront' && task.type !== 'password' && (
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
          )}

          {!needsPassword && (task.requiresEvidence || task.type === 'confront') && (
            <section>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="font-mono text-xs font-semibold tracking-wider text-brass-soft uppercase">
                  {task.type === 'confront'
                    ? 'Chọn chứng cứ bác bỏ lời khai'
                    : `Vật chứng hỗ trợ · chọn đúng ${task.minEvidence}`}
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

          {verifiedExplain && (
            <section
              role="status"
              className="rounded-md border border-emerald-500/45 bg-emerald-950/35 p-4 text-sm text-emerald-100"
            >
              <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Đã xác minh
              </p>
              <p className="mt-2 leading-relaxed text-emerald-50/95">{verifiedExplain}</p>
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
            {verifiedExplain
              ? 'Nhấn Tiếp tục để chuyển sang bước kế tiếp'
              : needsPassword
                ? 'Mở khóa trước khi trả lời'
                : task.type === 'confront'
                  ? 'Cần chọn 1 chứng cứ'
                  : task.requiresEvidence
                    ? `Cần chọn ${task.minEvidence} vật chứng`
                    : 'Đáp án sẽ được xác thực trên máy chủ'}
          </span>
          {verifiedExplain ? (
            <button
              type="button"
              onClick={() => {
                setVerifiedExplain(null);
                setChoice('');
                setEvidenceIds([]);
                onCorrectComplete();
              }}
              className="inline-flex items-center gap-2 rounded border border-emerald-400/70 bg-emerald-500 px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              Tiếp tục
            </button>
          ) : (
            <button
              type="button"
              disabled={!canSubmit || isSubmitting}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-2 rounded border border-brass bg-brass px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-brass-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSubmitting ? <CheckCircle2 className="h-4 w-4" /> : <Send className="h-4 w-4" />}
              {isSubmitting ? 'Đang xác thực…' : 'Gửi câu trả lời'}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}

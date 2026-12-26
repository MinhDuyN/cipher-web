import { useState, type FormEvent, type ReactNode } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { AnswerFeedbackStamp, STAMP_DURATION_MS } from '@/features/room-preview/AnswerFeedbackStamp';
import { EvidenceSlots } from '@/features/room-preview/EvidenceSeal';
import { TaskHintSection } from '@/features/room-preview/TaskHintSection';
import type { PlayerTaskView } from '@/services/playerSessionRepository';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import type { PreviewSuspectOption } from '@/types/roomPreview';

/** Lựa chọn đang dở. Trang giữ hộ để đóng khung ra xem bảng rồi quay lại vẫn còn. */
export interface AnswerDraft {
  readonly choice: string;
  readonly suspectId: string;
  readonly evidenceIds: readonly string[];
  readonly note: string;
}

export const EMPTY_ANSWER_DRAFT: AnswerDraft = {
  choice: '',
  suspectId: '',
  evidenceIds: [],
  note: '',
};

export interface AnswerOutcome {
  readonly correct: boolean;
  /** Lời giải thích của máy chủ, chỉ có khi trả lời đúng. */
  readonly explain?: string;
}

/** Số chứng cứ câu này cần: đối chất luôn là một, nộp kết luận theo vụ án. */
export const requiredEvidenceCount = (task: PlayerTaskView): number =>
  task.type === 'confront' ? 1 : task.requiresEvidence ? task.minEvidence : 0;

interface AnswerPanelProps {
  task: PlayerTaskView;
  score: number;
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  suspectOptions: readonly PreviewSuspectOption[];
  draft: AnswerDraft;
  onDraftChange: (draft: AnswerDraft) => void;
  onUnlockPassword: (password: string) => Promise<void>;
  onSubmit: (draft: AnswerDraft) => Promise<AnswerOutcome>;
  onRequestHint: () => Promise<void>;
  onReadEvidence: (id: string) => void;
  /** Đóng khung, ra bảng tìm tài liệu cho ô này. */
  onPickEvidence: (slot: number) => void;
  /** Đi tiếp sau khi trả lời đúng. */
  onContinue: () => void;
  onClose: () => void;
}

function ChoiceGroup({
  legend,
  name,
  options,
  value,
  columns = false,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { id: string; label: string; note?: string }[];
  value: string;
  /** Nhãn ngắn thì xếp hai cột cho đỡ phải cuộn. */
  columns?: boolean;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-base font-semibold text-ink-primary">{legend}</legend>
      <div className={`grid gap-2 ${columns ? 'sm:grid-cols-2' : ''}`}>
        {options.map((option) => (
          <label
            key={option.id}
            className={[
              'flex min-h-12 cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 text-base leading-6 transition-colors',
              value === option.id
                ? 'border-brass bg-brass/15 text-ink-primary'
                : 'border-hairline-strong bg-charcoal text-ink-primary hover:border-brass',
            ].join(' ')}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-brass"
            />
            <span>
              {option.label}
              {option.note && <span className="block text-sm text-ink-muted">{option.note}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Vì sao đáp án vừa rồi đúng. Rời màn này bằng cách nào cũng là đi tiếp. */
export function AnswerExplanation({
  eyebrow,
  question,
  explain,
  onContinue,
}: {
  eyebrow: string;
  question: string;
  explain: string;
  onContinue: () => void;
}) {
  return (
    <Dialog
      size="lg"
      eyebrow={eyebrow}
      title={question}
      closeLabel="Đóng lời giải thích và đi tiếp"
      onClose={onContinue}
      footer={<Button onClick={onContinue}>Tiếp tục</Button>}
    >
      <p className="text-sm font-semibold text-success">Chính xác</p>
      <p className="mt-2 text-base leading-[26px] whitespace-pre-line text-ink-primary">{explain}</p>
    </Dialog>
  );
}

/** Hộp trả lời giữa màn hình, chung cho mọi loại nhiệm vụ. Đóng ra xem bảng thì lựa chọn vẫn còn. */
export function AnswerPanel({
  task,
  score,
  evidence,
  suspectOptions,
  draft,
  onDraftChange,
  onUnlockPassword,
  onSubmit,
  onRequestHint,
  onReadEvidence,
  onPickEvidence,
  onContinue,
  onClose,
}: AnswerPanelProps) {
  const [password, setPassword] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isWrong, setIsWrong] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stamp, setStamp] = useState<{ id: number; tone: 'correct' | 'wrong' } | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);

  const isConfront = task.type === 'confront';
  const needsPassword = (task.requiresPassword || task.type === 'password') && !task.passwordUnlocked;
  const evidenceCount = requiredEvidenceCount(task);
  const options = isConfront ? [] : task.options ?? [];

  const missing: string[] = [];
  if (task.requiresSuspect && !draft.suspectId) missing.push('người chịu trách nhiệm');
  if (options.length > 0 && !draft.choice) missing.push('một đáp án');
  if (draft.evidenceIds.length < evidenceCount) {
    missing.push(`${evidenceCount - draft.evidenceIds.length} chứng cứ`);
  }

  const update = (patch: Partial<AnswerDraft>) => {
    setIsWrong(false);
    setError(null);
    onDraftChange({ ...draft, ...patch });
  };

  const run = async (action: () => Promise<void>, fallback: string) => {
    if (isBusy) return;
    setIsBusy(true);
    setError(null);
    setIsWrong(false);
    try {
      await action();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : fallback);
    } finally {
      setIsBusy(false);
    }
  };

  /** Đóng dấu xong mới đi tiếp, để dấu không đè lên lời dẫn hay câu sau. */
  const finishCorrect = async (explain?: string) => {
    setStamp({ id: Date.now(), tone: 'correct' });
    await new Promise((resolve) => window.setTimeout(resolve, STAMP_DURATION_MS));
    if (explain) setExplanation(explain);
    else onContinue();
  };

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault();
    if (!password.trim()) return;
    void run(async () => {
      await onUnlockPassword(password);
      setPassword('');
      if (task.type === 'password') await finishCorrect();
    }, 'Không thể kiểm tra mật khẩu. Vui lòng thử lại.');
  };

  const handleSubmit = () => {
    if (missing.length > 0) return;
    void run(async () => {
      const outcome = await onSubmit(draft);
      if (outcome.correct) {
        await finishCorrect(outcome.explain);
        return;
      }
      setIsWrong(true);
      setStamp({ id: Date.now(), tone: 'wrong' });
    }, 'Không thể gửi câu trả lời. Vui lòng thử lại.');
  };

  const handleClose = () => {
    if (!isBusy) onClose();
  };

  const eyebrow = `${task.requiresEvidence ? 'Nộp kết luận' : 'Trả lời'} · Câu ${task.index}/${task.count}`;

  if (explanation) {
    return (
      <AnswerExplanation
        eyebrow={eyebrow}
        question={task.question}
        explain={explanation}
        onContinue={onContinue}
      />
    );
  }

  let status: ReactNode = null;
  if (error) {
    status = <p role="alert" className="text-danger">{error}</p>;
  } else if (isWrong) {
    // Chỉ báo sai và điểm trừ. Manh mối chỉ có ở phần Gợi ý.
    status = (
      <p role="alert" className="font-semibold text-danger">
        Chưa chính xác{task.wrongPenalty === undefined ? '' : `, đã trừ ${task.wrongPenalty} điểm`}.
      </p>
    );
  }

  const isLastChance = task.wrongPenalty !== undefined && task.wrongPenalty >= score;

  return (
    <>
      {stamp && (
        <AnswerFeedbackStamp key={stamp.id} tone={stamp.tone} onDone={() => setStamp(null)} />
      )}
      <Dialog
        size="lg"
        eyebrow={eyebrow}
        title={task.question}
        closeLabel="Đóng khung trả lời"
        onClose={handleClose}
        footer={
          <div className="w-full space-y-3 text-sm leading-[22px]">
            {status}
            {needsPassword ? (
              <p className="text-ink-secondary">Nhập sai mật khẩu không bị trừ điểm.</p>
            ) : (
              <>
                <p className="flex flex-wrap justify-between gap-x-4 text-ink-secondary">
                  <span className={isLastChance ? 'font-semibold text-danger' : ''}>
                    {task.wrongPenalty === undefined
                      ? 'Trả lời sai bị trừ điểm'
                      : isLastChance
                        ? `Sai trừ ${task.wrongPenalty} điểm: sẽ thua vụ án`
                        : `Sai trừ ${task.wrongPenalty} điểm`}
                  </span>
                  <span>
                    Đang có{' '}
                    <span className="font-mono font-semibold text-brass-soft">
                      {score.toLocaleString('vi-VN')}
                    </span>{' '}
                    điểm
                  </span>
                </p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button variant="secondary" disabled={isBusy} onClick={handleClose}>
                    Xem lại bảng
                  </Button>
                  <Button
                    variant="seal"
                    className="flex-1"
                    disabled={missing.length > 0 || isBusy}
                    onClick={handleSubmit}
                  >
                    {missing.length === 0 && <Send className="h-4 w-4" aria-hidden="true" />}
                    {isBusy
                      ? 'Đang kiểm tra…'
                      : missing.length > 0
                        ? `Còn thiếu ${missing.join(', ')}`
                        : 'Gửi câu trả lời'}
                  </Button>
                </div>
              </>
            )}
          </div>
        }
      >
        <div className="space-y-6">
          {task.statement && (
            <blockquote className="rounded-[10px] border border-brass/50 bg-obsidian p-4">
              <p className="text-sm text-brass-soft">
                Lời khai {task.statement.index}/{task.statement.count} · {task.statement.source}
              </p>
              <p className="mt-2 text-base leading-[26px] text-ink-primary">“{task.statement.text}”</p>
            </blockquote>
          )}

          {needsPassword && (
            <form onSubmit={handleUnlock}>
              <label htmlFor="mission-password" className="block text-base font-semibold text-ink-primary">
                Mật khẩu
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="mission-password"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError(null);
                  }}
                  className="min-h-11 min-w-0 flex-1 rounded-md border border-control bg-obsidian px-3 font-mono text-base text-ink-primary"
                />
                <Button type="submit" className="shrink-0" disabled={!password.trim() || isBusy}>
                  {isBusy ? 'Đang kiểm tra…' : 'Mở khóa'}
                </Button>
              </div>
            </form>
          )}

          {!needsPassword && task.requiresSuspect && (
            <ChoiceGroup
              legend="Người chịu trách nhiệm"
              name="answer-suspect"
              options={suspectOptions.map(({ id, label, roleNote }) => ({ id, label, note: roleNote }))}
              value={draft.suspectId}
              columns
              onChange={(suspectId) => update({ suspectId })}
            />
          )}

          {!needsPassword && options.length > 0 && (
            <ChoiceGroup
              legend={task.requiresEvidence ? 'Kết luận' : 'Chọn một đáp án'}
              name="answer-choice"
              options={options}
              value={draft.choice}
              onChange={(choice) => update({ choice })}
            />
          )}

          {!needsPassword && evidenceCount > 0 && (
            <EvidenceSlots
              title={isConfront ? 'Chứng cứ bác lời khai' : 'Chứng cứ chứng minh'}
              count={evidenceCount}
              evidenceIds={draft.evidenceIds}
              evidence={evidence}
              onPick={onPickEvidence}
              onRead={onReadEvidence}
              onRemove={(slot) =>
                onDraftChange({
                  ...draft,
                  evidenceIds: draft.evidenceIds.filter((_, index) => index !== slot),
                })
              }
            />
          )}

          <TaskHintSection
            hints={task.hints}
            hintsLeft={task.hintsLeft}
            penalty={task.hintPenalty}
            score={score}
            onRequestHint={onRequestHint}
          />

          {!needsPassword && task.requiresEvidence && (
            <div>
              <label htmlFor="answer-note" className="block text-base font-semibold text-ink-primary">
                Ghi chú lập luận <span className="font-normal text-ink-muted">(không bắt buộc)</span>
              </label>
              <textarea
                id="answer-note"
                rows={2}
                value={draft.note}
                onChange={(event) => update({ note: event.target.value })}
                className="mt-2 w-full rounded-md border border-control bg-obsidian px-3 py-2 text-base text-ink-primary"
              />
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}

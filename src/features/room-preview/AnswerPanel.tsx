import { useState, type FormEvent, type ReactNode } from 'react';
import { BookOpenText, Check, CheckCircle2, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SidePanel } from '@/components/ui/SidePanel';
import { AnswerFeedbackStamp } from '@/features/room-preview/AnswerFeedbackStamp';
import { EvidenceThumb } from '@/features/room-preview/EvidenceThumb';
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
  readonly message?: string;
  /** Vụ án kết thúc sau câu này. */
  readonly done?: boolean;
}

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
  /** Đi tiếp sau khi trả lời đúng. */
  onContinue: () => void;
  onClose: () => void;
}

function ChoiceGroup({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { id: string; label: string; note?: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-base font-semibold text-ink-primary">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.id}
          className={[
            'flex min-h-12 cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 text-base leading-6 transition-colors',
            value === option.id
              ? 'border-brass bg-brass/15 text-ink-primary'
              : 'border-hairline-strong bg-slate-panel text-ink-secondary hover:border-brass',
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
    </fieldset>
  );
}

/** Khung trả lời chung cho mọi loại nhiệm vụ. Không che bảng trên máy tính. */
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
  onContinue,
  onClose,
}: AnswerPanelProps) {
  const [password, setPassword] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stampVisible, setStampVisible] = useState(false);
  const [verified, setVerified] = useState<AnswerOutcome | null>(null);

  const isConfront = task.type === 'confront';
  const needsPassword = (task.requiresPassword || task.type === 'password') && !task.passwordUnlocked;
  const evidenceCount = isConfront ? 1 : task.requiresEvidence ? task.minEvidence : 0;
  const options = isConfront ? [] : task.options ?? [];

  const missing: string[] = [];
  if (task.requiresSuspect && !draft.suspectId) missing.push('người chịu trách nhiệm');
  if (options.length > 0 && !draft.choice) missing.push('một đáp án');
  if (draft.evidenceIds.length < evidenceCount) {
    missing.push(`${evidenceCount - draft.evidenceIds.length} chứng cứ`);
  }

  const update = (patch: Partial<AnswerDraft>) => {
    setWrongMessage(null);
    setError(null);
    onDraftChange({ ...draft, ...patch });
  };

  const toggleEvidence = (id: string) => {
    const current = draft.evidenceIds;
    if (current.includes(id)) update({ evidenceIds: current.filter((entry) => entry !== id) });
    else if (evidenceCount === 1) update({ evidenceIds: [id] });
    else if (current.length < evidenceCount) update({ evidenceIds: [...current, id] });
  };

  const run = async (action: () => Promise<void>, fallback: string) => {
    if (isBusy) return;
    setIsBusy(true);
    setError(null);
    setWrongMessage(null);
    try {
      await action();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : fallback);
    } finally {
      setIsBusy(false);
    }
  };

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault();
    if (!password.trim()) return;
    void run(async () => {
      await onUnlockPassword(password);
      setPassword('');
      if (task.type === 'password') onContinue();
    }, 'Không thể kiểm tra mật khẩu. Vui lòng thử lại.');
  };

  const handleSubmit = () => {
    if (missing.length > 0) return;
    void run(async () => {
      const outcome = await onSubmit(draft);
      if (outcome.correct) {
        if (outcome.message) setVerified(outcome);
        else onContinue();
        return;
      }
      setWrongMessage(outcome.message ?? 'Chưa chính xác. Hãy đối chiếu lại hồ sơ.');
      setStampVisible(true);
      window.setTimeout(() => setStampVisible(false), 3600);
    }, 'Không thể gửi câu trả lời. Vui lòng thử lại.');
  };

  const handleClose = () => {
    if (isBusy) return;
    if (verified) onContinue();
    else onClose();
  };

  const eyebrow = `Câu ${task.index}/${task.count}`;

  if (verified) {
    return (
      <SidePanel
        side="right"
        eyebrow={eyebrow}
        title="Đã xác minh"
        closeLabel="Tiếp tục"
        modal
        onClose={handleClose}
        footer={
          <Button className="w-full" onClick={onContinue}>
            {verified.done ? 'Xem phần kết' : 'Tiếp tục'}
          </Button>
        }
      >
        <div role="status" className="rounded-[10px] border border-success/60 bg-obsidian p-4">
          <p className="flex items-center gap-2 text-base font-semibold text-success">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            Chính xác
          </p>
          <p className="mt-2 text-base leading-[26px] whitespace-pre-line text-ink-primary">
            {verified.message}
          </p>
        </div>
      </SidePanel>
    );
  }

  let status: ReactNode = null;
  if (error) {
    status = <p role="alert" className="text-danger">{error}</p>;
  } else if (wrongMessage) {
    status = (
      <div role="alert" className="max-h-40 overflow-y-auto">
        <p className="font-semibold text-danger">
          Chưa chính xác{task.wrongPenalty === undefined ? '' : `, trừ ${task.wrongPenalty} điểm`}.
        </p>
        <p className="mt-1 text-ink-primary">{wrongMessage}</p>
      </div>
    );
  }

  const isLastChance = task.wrongPenalty !== undefined && task.wrongPenalty >= score;

  return (
    <>
      {stampVisible && <AnswerFeedbackStamp tone="wrong" />}
      <SidePanel
        side="right"
        eyebrow={eyebrow}
        title={task.requiresEvidence ? 'Nộp kết luận' : 'Trả lời'}
        closeLabel="Đóng khung trả lời"
        onClose={handleClose}
        footer={
          <div className="space-y-3 text-sm leading-[22px]">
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
                <Button
                  variant="seal"
                  className="w-full"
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
              </>
            )}
          </div>
        }
      >
        <div className="space-y-6">
          <p className="font-serif text-xl leading-[30px] font-semibold text-ink-primary">
            {task.question}
          </p>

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
            <section>
              <h3 className="text-base font-semibold text-ink-primary">
                {isConfront ? 'Chứng cứ bác lời khai' : 'Chứng cứ chứng minh'}
              </h3>
              <p aria-live="polite" className="mt-1 text-sm text-ink-secondary">
                Đã chọn {draft.evidenceIds.length}/{evidenceCount}.
                {evidenceCount > 1 && draft.evidenceIds.length === evidenceCount &&
                  ' Muốn đổi thì bỏ chọn một tài liệu trước.'}
              </p>
              <ul className="mt-3 space-y-2">
                {evidence.map((item) => {
                  const selected = draft.evidenceIds.includes(item.id);
                  return (
                    <li
                      key={item.id}
                      className={[
                        'flex items-stretch rounded-[10px] border transition-colors',
                        selected
                          ? 'border-brass bg-brass/15'
                          : 'border-hairline-strong bg-slate-panel hover:border-brass',
                      ].join(' ')}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleEvidence(item.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-l-[10px] p-2.5 text-left"
                      >
                        <span
                          className={[
                            'flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                            selected ? 'border-brass bg-brass text-on-brass' : 'border-control',
                          ].join(' ')}
                        >
                          {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                        </span>
                        <EvidenceThumb item={item} />
                        <span className="min-w-0">
                          <span className="block font-mono text-xs text-ink-muted">{item.code}</span>
                          <span className="block text-base leading-6 font-medium text-ink-primary">
                            {item.title}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onReadEvidence(item.id)}
                        aria-label={`Đọc lại ${item.title}`}
                        className="flex w-18 shrink-0 flex-col items-center justify-center gap-1 rounded-r-[10px] border-l border-hairline text-xs font-medium text-ink-secondary transition-colors hover:bg-slate-hover hover:text-ink-primary"
                      >
                        <BookOpenText className="h-5 w-5" aria-hidden="true" />
                        Đọc lại
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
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
      </SidePanel>
    </>
  );
}

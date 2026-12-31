import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, BookOpenText, CheckCircle2, MessageCircleQuestion, MessageSquareWarning, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { AnswerFeedbackStamp, STAMP_DURATION_MS } from '@/features/room-preview/AnswerFeedbackStamp';
import { CheckMark } from '@/features/room-preview/devices/WindowsLock';
import { EvidenceSlots, placeInSlot } from '@/features/room-preview/EvidenceSeal';
import { ExcerptPinBoard } from '@/features/room-preview/mission-views/ExcerptPinBoard';
import { LaptopAnswerSheet } from '@/features/room-preview/mission-views/LaptopAnswerSheet';
import { LaptopChoices, LaptopEvidence, LaptopExcerpts, LaptopFill, LaptopPeople, LaptopStatement, LaptopTimeline, LaptopVerdicts } from '@/features/room-preview/mission-views/LaptopAnswerViews';
import { MissionReferenceDrawer } from '@/features/room-preview/mission-views/MissionReferenceDrawer';
import { TimelineSlotBoard } from '@/features/room-preview/mission-views/TimelineSlotBoard';
import { VerdictStampSheet } from '@/features/room-preview/mission-views/VerdictStampSheet';
import { VerificationFormSheet } from '@/features/room-preview/mission-views/VerificationFormSheet';
import { SuspectCardGrid } from '@/features/room-preview/SuspectCardGrid';
import { TaskHintSection } from '@/features/room-preview/TaskHintSection';
import type { VerdictValue } from '@/services/gameApi';
import type { PlayerTaskView } from '@/services/playerSessionRepository';
import { playStampSound, playUnlockSound } from '@/services/roomAudio';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import type { PreviewSuspectOption } from '@/types/roomPreview';

/** Lựa chọn đang dở. Trang giữ hộ để đóng khung ra xem bảng rồi quay lại vẫn còn. */
export interface AnswerDraft {
  readonly choice: string;
  readonly suspectId: string;
  readonly evidenceIds: readonly string[];
  readonly note: string;
  readonly verdicts?: Readonly<Record<string, VerdictValue>>;
  readonly placements?: Readonly<Record<string, string>>;
  readonly fields?: Readonly<Record<string, string>>;
  readonly confirmFinal?: boolean;
}

export const EMPTY_ANSWER_DRAFT: AnswerDraft = {
  choice: '',
  suspectId: '',
  evidenceIds: [],
  note: '',
  verdicts: {},
  placements: {},
  fields: {},
};

export interface AnswerOutcome {
  readonly correct: boolean;
  readonly wrongMessage?: string;
  readonly explain?: string;
  readonly stageCleared?: number;
  readonly done?: boolean;
}

/** Số chứng cứ câu này cần: đối chất luôn là một, nộp kết luận theo vụ án. */
export const requiredEvidenceCount = (task: PlayerTaskView): number =>
  task.type === 'confront' ? 1 : task.requiresEvidence ? task.minEvidence : 0;

const CHECKING_MIN_MS = 420;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

interface AnswerPanelProps {
  task: PlayerTaskView;
  score: number;
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  /** Toàn bộ tài liệu đã mở (gồm cả nhân vật) để tra cứu song song; nếu thiếu thì dùng `evidence`. */
  referenceEvidence?: readonly UnlockedPlayerEvidenceDTO[];
  sealedFoldersCount?: number;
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
  /** Nút đóng khung để đi xem lại tài liệu. */
  backLabel?: string;
  /** Chơi trong laptop thì đọc tài liệu ngay trong máy, không có ngăn hồ sơ bên cạnh. */
  inLaptop?: boolean;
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
                ? 'border-accent bg-accent/15 text-ink-primary'
                : 'border-hairline-strong bg-charcoal text-ink-primary hover:border-accent',
            ].join(' ')}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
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

const leadCostText = ({ hintPenalty, leadFree }: PlayerTaskView): string => {
  if (!hintPenalty) return '';
  return leadFree
    ? ` Lần đầu nghe được điều có ích thì không mất điểm. Từ lần sau, mỗi lần mất ${hintPenalty} điểm.`
    : ` Mỗi lần nghe được điều có ích, bạn mất ${hintPenalty} điểm.`;
};

/** Hộp trả lời giữa màn hình, chung cho mọi loại nhiệm vụ. Đóng ra xem bảng thì lựa chọn vẫn còn. */
export function AnswerPanel({
  task,
  score,
  evidence,
  referenceEvidence,
  sealedFoldersCount = 0,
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
  backLabel = 'Xem lại bảng',
  inLaptop = false,
}: AnswerPanelProps) {
  const [password, setPassword] = useState('');
  const [phase, setPhase] = useState<'idle' | 'checking' | 'verified'>('idle');
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [isWrong, setIsWrong] = useState(false);
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);
  const [verifiedExplain, setVerifiedExplain] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stamp, setStamp] = useState<{ id: number; tone: 'correct' | 'wrong' } | null>(null);
  const [confirmingFinal, setConfirmingFinal] = useState(false);

  const isBusy = phase === 'checking';
  const isVerified = phase === 'verified';
  const isConfront = task.type === 'confront';
  const isPersonTask = task.type === 'person';
  const isVerdictTask = task.type === 'verdict' && Boolean(task.verdict);
  const isTimelineTask = task.type === 'timeline' && Boolean(task.timeline);
  const isFillTask = task.type === 'fill' && Boolean(task.fill);
  const isExcerptTask = task.type === 'excerpt' && Boolean(task.excerpts?.length);
  const needsPassword = (task.requiresPassword || task.type === 'password') && !task.passwordUnlocked;
  const evidenceCount = requiredEvidenceCount(task);
  const options = isConfront || isVerdictTask || isTimelineTask || isFillTask || isExcerptTask ? [] : task.options ?? [];

  const verdicts = draft.verdicts ?? {};
  const placements = draft.placements ?? {};
  const fillFields = draft.fields ?? {};

  const missing: string[] = [];
  if (task.requiresSuspect && !draft.suspectId) missing.push('người chịu trách nhiệm');
  if (options.length > 0 && !draft.choice) missing.push(isPersonTask ? (inLaptop ? 'một người' : 'một nghi phạm') : 'một đáp án');
  if (isVerdictTask && task.verdict) {
    const remaining = task.verdict.claims.filter((claim) => !verdicts[claim.id]).length;
    if (remaining > 0) missing.push(inLaptop ? `${remaining} câu chưa chọn` : `${remaining} nhận định chưa đóng dấu`);
  }
  if (isTimelineTask && task.timeline) {
    const remaining = task.timeline.slots.filter((slot) => !placements[slot.id]).length;
    if (remaining > 0) missing.push(`${remaining} khung giờ chưa xếp`);
  }
  if (isFillTask && task.fill) {
    const remaining = task.fill.fields.filter((field) => !fillFields[field.id]?.trim()).length;
    if (remaining > 0) missing.push(`${remaining} mục chưa điền`);
  }
  if (isExcerptTask && !draft.choice) {
    missing.push(inLaptop ? 'một câu' : 'một trích đoạn');
  }
  if (draft.evidenceIds.length < evidenceCount) {
    missing.push(`${evidenceCount - draft.evidenceIds.length} ${inLaptop ? 'tài liệu' : 'chứng cứ'}`);
  }

  const submitLabel = confirmingFinal
    ? 'Xác nhận khóa hồ sơ'
    : isVerdictTask
      ? 'Ký & trình phiếu'
      : isTimelineTask
        ? 'Gửi trục thời gian'
        : isFillTask
          ? 'Gửi yêu cầu xác minh'
          : 'Gửi câu trả lời';

  const update = (patch: Partial<AnswerDraft>) => {
    setIsWrong(false);
    setWrongMessage(null);
    setError(null);
    setConfirmingFinal(false);
    onDraftChange({ ...draft, ...patch });
  };

  const run = async (action: () => Promise<void>, fallback: string) => {
    if (isBusy) return;
    setPhase('checking');
    setError(null);
    setIsWrong(false);
    setWrongMessage(null);
    try {
      await action();
    } catch (caught) {
      setPhase('idle');
      setError(caught instanceof Error ? caught.message : fallback);
    }
  };

  /** Trong laptop thì kêu như lúc mở khóa, ngoài bàn hồ sơ thì là tiếng đóng dấu. */
  const playResult = (tone: 'correct' | 'wrong') => (inLaptop ? playUnlockSound(tone === 'correct') : playStampSound(tone));

  /** Đóng dấu xong mới hiện thẻ giải thích hoặc chuyển câu để không đè lên nhau. */
  const finishCorrect = async (outcome?: AnswerOutcome) => {
    playResult('correct');
    setStamp({ id: Date.now(), tone: 'correct' });
    const stampWait = prefersReducedMotion() ? 0 : STAMP_DURATION_MS;
    await new Promise((resolve) => window.setTimeout(resolve, stampWait));
    const shouldHoldInsight =
      Boolean(outcome?.explain) && (inLaptop || (outcome?.stageCleared === undefined && !outcome?.done));
    if (shouldHoldInsight && outcome?.explain) {
      setReferenceOpen(false);
      setVerifiedExplain(outcome.explain);
      setPhase('verified');
      return;
    }
    setPhase('idle');
    onContinue();
  };

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault();
    if (!password.trim()) return;
    void run(async () => {
      await onUnlockPassword(password);
      setPassword('');
      if (task.type === 'password') {
        await finishCorrect();
        return;
      }
      setPhase('idle');
    }, 'Không thể kiểm tra mật khẩu. Vui lòng thử lại.');
  };

  const handleSubmit = () => {
    if (missing.length > 0) return;
    if (task.finalDecision && !confirmingFinal) {
      setConfirmingFinal(true);
      return;
    }
    setConfirmingFinal(false);
    void run(async () => {
      const delayMs = prefersReducedMotion() ? 0 : CHECKING_MIN_MS;
      const [outcome] = await Promise.all([
        onSubmit(task.finalDecision ? { ...draft, confirmFinal: true } : draft),
        new Promise((resolve) => window.setTimeout(resolve, delayMs)),
      ]);
      if (outcome.correct || outcome.done) {
        await finishCorrect(outcome);
        return;
      }
      playResult('wrong');
      setPhase('idle');
      setIsWrong(true);
      setWrongMessage(outcome.wrongMessage ?? null);
      setStamp({ id: Date.now(), tone: 'wrong' });
    }, 'Không thể gửi câu trả lời. Vui lòng thử lại.');
  };

  const handleClose = () => {
    if (isBusy) return;
    if (isVerified) {
      onContinue();
      return;
    }
    onClose();
  };

  const eyebrow = `${task.requiresEvidence ? 'Nộp kết luận' : 'Trả lời'} · Câu ${task.index}/${task.count}`;

  let status: ReactNode = null;
  if (error) {
    status = <p role="alert" className="text-danger">{error}</p>;
  } else if (isBusy) {
    status = (
      <p
        role="status"
        className="checking-scan rounded-md border border-accent/50 bg-obsidian px-3 py-2 text-center font-medium text-accent-soft"
      >
        Đã tiếp nhận báo cáo · Đang đối chiếu hồ sơ…
      </p>
    );
  } else if (confirmingFinal) {
    status = (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-md border border-accent/70 bg-accent/10 px-3.5 py-2.5 text-ink-primary"
      >
        <MessageSquareWarning className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold text-accent-soft">Xác nhận khóa hồ sơ?</p>
          <p className="text-sm text-ink-secondary">
            Kết luận này sẽ khép lại vụ án và không thể sửa. Bấm <strong>Xác nhận khóa hồ sơ</strong> nếu bạn đã chắc chắn.
          </p>
        </div>
      </div>
    );
  } else if (isWrong) {
    status = (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-md border border-seal bg-seal/15 px-3.5 py-2.5 text-ink-primary"
      >
        <MessageSquareWarning className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold text-danger">
            Chưa khớp{task.wrongPenalty === undefined ? '' : ` · trừ ${task.wrongPenalty} điểm`}
          </p>
          {wrongMessage && (
            <p className="mt-0.5 text-sm leading-[22px] text-ink-primary">
              “{wrongMessage}”
            </p>
          )}
        </div>
      </div>
    );
  }

  const hitsZeroFloor = task.wrongPenalty !== undefined && task.wrongPenalty >= score;
  const drawerDocs = referenceEvidence ?? evidence;
  const canOpenReference = !inLaptop && !isVerified && !needsPassword && drawerDocs.length > 0;

  const passwordForm = needsPassword && (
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
  );

  if (inLaptop) {
    return (
      <LaptopAnswerSheet
        question={task.question}
        index={task.index}
        count={task.count}
        score={score}
        wide={isTimelineTask && !isVerified}
        flash={stamp?.tone ?? null}
        flashMs={STAMP_DURATION_MS}
        onFlashDone={() => setStamp(null)}
        onClose={handleClose}
        footer={
          isVerified ? (
            <div className="flex justify-end">
              <Button variant="primary" autoFocus onClick={onContinue}>
                {task.index === task.count ? 'Đi tiếp' : 'Câu tiếp theo'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {error && <p role="alert" className="text-[15px] leading-[22px] font-semibold text-danger">{error}</p>}
              {isWrong && (
                <div role="alert" className="flex items-center gap-3 rounded-[8px] bg-[#fdecea] px-3.5 py-3">
                  <CheckMark state="wrong" className="h-9 w-9" />
                  <p className="text-base leading-6 text-ink-primary">
                    <span className="font-semibold text-danger">Chưa đúng{task.wrongPenalty === undefined ? '.' : `, trừ ${task.wrongPenalty} điểm.`}</span>{' '}
                    {wrongMessage}
                  </p>
                </div>
              )}
              {confirmingFinal && (
                <p role="alert" className="rounded-[8px] bg-[#fdf3e0] px-3.5 py-3 text-base leading-6 text-ink-primary">
                  <span className="font-semibold">Đây là câu cuối cùng.</span> Gửi rồi thì không sửa được nữa.
                </p>
              )}
              <div className="flex items-center gap-x-4 gap-y-3 max-sm:flex-wrap">
                <p aria-live="polite" className="min-w-0 flex-1 text-[15px] leading-[22px] text-ink-secondary max-sm:basis-full">
                  {needsPassword
                    ? 'Nhập sai mật khẩu không bị trừ điểm.'
                    : missing.length > 0
                      ? `${missing.every((entry) => entry.includes('chưa')) ? 'Còn' : 'Còn thiếu'} ${missing.join(', ')}.`
                      : task.wrongPenalty === undefined ? 'Trả lời sai bị trừ điểm.' : `Trả lời sai trừ ${task.wrongPenalty} điểm.`}
                </p>
                <Button variant="secondary" className="max-sm:flex-1" disabled={isBusy} onClick={handleClose}>{backLabel}</Button>
                {!needsPassword && (
                  <Button className="ans-send max-sm:flex-1" disabled={missing.length > 0 || isBusy} onClick={handleSubmit}>
                    {isBusy && <CheckMark state="busy" className="h-5 w-5" />}
                    {isBusy ? 'Đang kiểm tra…' : confirmingFinal ? 'Chốt' : 'Trả lời'}
                  </Button>
                )}
              </div>
            </div>
          )
        }
      >
        {isVerified ? (
          <div className="story-line-enter flex items-start gap-5 py-3 max-sm:flex-col">
            <CheckMark state="right" />
            <div className="min-w-0">
              <p className="text-base font-semibold text-success">{task.index === task.count ? 'Chính xác' : 'Đúng rồi'}</p>
              <p className="mt-1.5 max-w-[60ch] text-lg leading-[31px] whitespace-pre-line text-ink-primary">{verifiedExplain}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {task.statement && <LaptopStatement statement={task.statement} evidence={drawerDocs} />}
            {passwordForm}
            {!needsPassword && (
              <>
                {options.length > 0 && !isPersonTask && <LaptopChoices name="answer-choice" options={options} value={draft.choice} onChange={(choice) => update({ choice })} />}
                {options.length > 0 && isPersonTask && <LaptopPeople legend="Chọn một người" name="answer-choice" options={options} value={draft.choice} evidence={drawerDocs} onChange={(choice) => update({ choice })} />}
                {task.requiresSuspect && (
                  <LaptopPeople
                    legend="Người chịu trách nhiệm"
                    name="answer-suspect"
                    options={suspectOptions.map(({ id, label, roleNote }) => ({ id, label, note: roleNote }))}
                    value={draft.suspectId}
                    evidence={drawerDocs}
                    onChange={(suspectId) => update({ suspectId })}
                  />
                )}
                {isVerdictTask && task.verdict && <LaptopVerdicts verdict={task.verdict} value={verdicts} onChange={(next) => update({ verdicts: next })} />}
                {isTimelineTask && task.timeline && <LaptopTimeline timeline={task.timeline} value={placements} onChange={(next) => update({ placements: next })} />}
                {isFillTask && task.fill && <LaptopFill fill={task.fill} value={fillFields} onChange={(next) => update({ fields: next })} />}
                {isExcerptTask && task.excerpts && <LaptopExcerpts name="answer-excerpt" excerpts={task.excerpts} value={draft.choice} onChange={(choice) => update({ choice })} />}
                {evidenceCount > 0 && (
                  <LaptopEvidence
                    title={isConfront ? 'Tài liệu nói khác' : 'Tài liệu đem theo'}
                    count={evidenceCount}
                    evidenceIds={draft.evidenceIds}
                    evidence={evidence}
                    onPick={onPickEvidence}
                    onRead={onReadEvidence}
                    onRemove={(slot) => update({ evidenceIds: draft.evidenceIds.filter((_, index) => index !== slot) })}
                  />
                )}
              </>
            )}
            {Boolean(task.leadsLeft) && (
              <p className="flex items-start gap-2.5 text-[15px] leading-6 text-ink-secondary">
                <MessageCircleQuestion className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <span className="max-w-[68ch]">
                  Chưa chắc thì cứ để đó, nhắn cho ai biết chuyện hoặc lên mạng đọc thêm rồi quay lại.
                  {leadCostText(task)}
                </span>
              </p>
            )}
            <TaskHintSection hints={task.hints} hintsLeft={task.hintsLeft} penalty={task.hintPenalty} score={score} onRequestHint={onRequestHint} />
          </div>
        )}
      </LaptopAnswerSheet>
    );
  }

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
        headerActions={
          canOpenReference ? (
            <Button
              variant={referenceOpen ? 'primary' : 'secondary'}
              className="min-h-10! px-3! text-xs!"
              aria-pressed={referenceOpen}
              onClick={() => setReferenceOpen((open) => !open)}
            >
              <BookOpenText className="h-4 w-4" aria-hidden="true" />
              <span className="max-sm:hidden">{referenceOpen ? 'Ẩn hồ sơ' : 'Xem hồ sơ'}</span>
              <span className="sm:hidden">{referenceOpen ? 'Ẩn' : 'Hồ sơ'}</span>
            </Button>
          ) : undefined
        }
        sidePane={
          referenceOpen && canOpenReference ? (
            <MissionReferenceDrawer
              evidence={drawerDocs}
              canAddEvidence={evidenceCount > 0}
              maxEvidence={evidenceCount}
              selectedEvidenceIds={draft.evidenceIds}
              sealedFoldersCount={sealedFoldersCount}
              onAddEvidence={(id) => {
                const nextSlot =
                  draft.evidenceIds.length < evidenceCount
                    ? draft.evidenceIds.length
                    : Math.max(0, evidenceCount - 1);
                update({ evidenceIds: placeInSlot(draft.evidenceIds, nextSlot, id) });
              }}
              onRemoveEvidence={(slot) =>
                update({
                  evidenceIds: draft.evidenceIds.filter((_, index) => index !== slot),
                })
              }
            />
          ) : undefined
        }
        footer={
          isVerified ? (
            <div className="flex w-full justify-end">
              <Button variant="primary" autoFocus onClick={onContinue}>
                Câu tiếp theo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <div className="w-full space-y-3 text-sm leading-[22px]">
              {status}
              {needsPassword ? (
                <p className="text-ink-secondary">Nhập sai mật khẩu không bị trừ điểm.</p>
              ) : (
                <>
                  <p className="flex flex-wrap justify-between gap-x-4 text-ink-secondary">
                    <span className={hitsZeroFloor ? 'font-semibold text-warning' : ''}>
                      {task.wrongPenalty === undefined
                        ? 'Trả lời sai bị trừ điểm'
                        : hitsZeroFloor
                          ? `Sai trừ ${task.wrongPenalty} điểm · dừng ở sàn 0, vẫn tiếp tục được`
                          : `Sai trừ ${task.wrongPenalty} điểm`}
                    </span>
                    <span>
                      Đang có{' '}
                      <span className="font-mono font-semibold text-accent-soft">
                        {score.toLocaleString('vi-VN')}
                      </span>{' '}
                      điểm
                    </span>
                  </p>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <Button variant="secondary" disabled={isBusy} onClick={handleClose}>
                      {backLabel}
                    </Button>
                    <Button
                      variant="seal"
                      className="flex-1"
                      disabled={missing.length > 0 || isBusy}
                      onClick={handleSubmit}
                    >
                      {missing.length === 0 && <Send className="h-4 w-4" aria-hidden="true" />}
                      {isBusy
                        ? 'Đang đối chiếu…'
                        : missing.length > 0
                          ? `Còn thiếu ${missing.join(', ')}`
                          : submitLabel}
                    </Button>
                  </div>
                </>
              )}
            </div>
          )
        }
      >
        {isVerified ? (
          <div className="story-line-enter space-y-4 rounded-[10px] border border-success/60 bg-obsidian p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-success">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                Nhận định đã được xác nhận
              </p>
              <span className="ev-seal -rotate-3 rounded-[3px] border-2 border-success px-2.5 py-0.5 font-display text-xs font-bold tracking-widest text-success uppercase">
                Trùng khớp
              </span>
            </div>
            <p className="font-display text-lg leading-[30px] whitespace-pre-line text-ink-primary">
              {verifiedExplain}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {task.statement && (
              <blockquote className="rounded-[10px] border border-accent/50 bg-obsidian p-4">
                <p className="text-sm text-accent-soft">
                  Lời khai {task.statement.index}/{task.statement.count} · {task.statement.source}
                </p>
                <p className="mt-2 text-base leading-[26px] text-ink-primary">“{task.statement.text}”</p>
              </blockquote>
            )}

            {passwordForm}

            {!needsPassword && task.requiresSuspect && (
              <SuspectCardGrid
                legend="Người chịu trách nhiệm"
                name="answer-suspect"
                options={suspectOptions.map(({ id, label, roleNote }) => ({ id, label, note: roleNote }))}
                value={draft.suspectId}
                evidence={drawerDocs}
                onChange={(suspectId) => update({ suspectId })}
              />
            )}

            {!needsPassword && isVerdictTask && task.verdict && (
              <VerdictStampSheet
                verdict={task.verdict}
                value={verdicts}
                onChange={(nextVerdicts) => update({ verdicts: nextVerdicts })}
              />
            )}

            {!needsPassword && isTimelineTask && task.timeline && (
              <TimelineSlotBoard
                timeline={task.timeline}
                value={placements}
                evidence={drawerDocs}
                onChange={(nextPlacements) => update({ placements: nextPlacements })}
              />
            )}

            {!needsPassword && isFillTask && task.fill && (
              <VerificationFormSheet
                fill={task.fill}
                value={fillFields}
                onChange={(nextFields) => update({ fields: nextFields })}
              />
            )}

            {!needsPassword && isExcerptTask && task.excerpts && (
              <ExcerptPinBoard
                name="answer-excerpt"
                excerpts={task.excerpts}
                value={draft.choice}
                onChange={(choice) => update({ choice })}
              />
            )}

            {!needsPassword && options.length > 0 && (
              isPersonTask ? (
                <SuspectCardGrid
                  legend="Chọn nghi phạm"
                  name="answer-choice"
                  options={options}
                  value={draft.choice}
                  evidence={drawerDocs}
                  onChange={(choice) => update({ choice })}
                />
              ) : (
                <ChoiceGroup
                  legend={task.requiresEvidence ? 'Kết luận' : 'Chọn một đáp án'}
                  name="answer-choice"
                  options={options}
                  value={draft.choice}
                  onChange={(choice) => update({ choice })}
                />
              )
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

            {Boolean(task.leadsLeft) && (
              <p className="rounded-[10px] border border-hairline bg-obsidian p-4 text-base leading-[26px] text-ink-secondary">
                Chưa chắc thì cứ để đó, nhắn cho ai biết chuyện hoặc lên mạng đọc thêm rồi quay lại.
                {leadCostText(task)}
              </p>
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
        )}
      </Dialog>
    </>
  );
}

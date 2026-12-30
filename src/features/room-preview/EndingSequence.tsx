import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, Clock, FileText, HelpCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { voiceUrlOf } from '@/features/room-preview/devices/LaptopIntro';
import { TypedLine, useSpokenCurves } from '@/features/room-preview/devices/TypedLine';
import { StageReviewButton } from '@/features/room-preview/StageReview';
import { StoryFrame } from '@/features/room-preview/StoryFrame';
import type { SessionStats, StageRecap } from '@/services/playerSessionRepository';
import type { PlayerAssetRef } from '@/types/domain/asset';

interface EndingEntry {
  title: string;
  text: string;
}

interface EndingBeat extends EndingEntry {
  sectionIndex: number;
  sectionBeat: number;
  sectionBeatCount: number;
}

export interface EpilogueDossierItem {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly summary?: string;
}

interface EndingSequenceProps {
  entries: readonly EndingEntry[];
  endingMeta?: { readonly id: string; readonly label: string; readonly tone?: 'secret' | 'true' | 'bittersweet' | 'bad' } | null;
  asset?: PlayerAssetRef;
  /** `<vụ>_ending_03.mp3` là giọng đọc của trang thứ 3. Trang nào có giọng thì chữ gõ theo giọng rồi tự lật. */
  audio?: readonly PlayerAssetRef[];
  score: number;
  stats?: SessionStats;
  topRankTitle?: string;
  recaps: readonly StageRecap[];
  epilogueItems?: readonly EpilogueDossierItem[];
  onReadEpilogue?: (evidenceId: string) => void;
  /** Đóng màn kết, xem lại bảng chứng cứ. */
  onFinish: () => void;
  onExit: () => void;
  finishLabel?: string;
}

const MAX_BEAT_CHARACTERS = 430;
const MAX_BEAT_SENTENCES = 5;
const AFTER_VOICE_MS = 1100;

export function computeDetectiveRank(
  score: number,
  stats?: SessionStats,
  topRankTitle = 'Điều tra viên xuất sắc',
): { title: string; grade: 'S' | 'A' | 'B' | 'C' } {
  const wrong = stats?.wrongCount ?? 0;
  const hints = stats?.hintsUsed ?? 0;
  if (score > 0 && wrong === 0 && hints === 0) {
    return { grade: 'S', title: topRankTitle };
  }
  if (score > 0 && wrong <= 2 && hints <= 1) {
    return { grade: 'A', title: 'Điều tra viên giỏi' };
  }
  if (score > 0 && wrong <= 5) {
    return { grade: 'B', title: 'Điều tra viên vững vàng' };
  }
  return { grade: 'C', title: 'Điều tra viên kiên trì' };
}

export function formatPlayDuration(
  startedAt: number | null | undefined,
  finishedAt: number | null | undefined,
): string | null {
  if (typeof startedAt !== 'number' || typeof finishedAt !== 'number' || finishedAt < startedAt) {
    return null;
  }
  const totalMinutes = Math.max(1, Math.round((finishedAt - startedAt) / 60_000));
  if (totalMinutes < 60) return `${totalMinutes} phút`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `${hours} giờ` : `${hours} giờ ${minutes} phút`;
}

/** Mỗi đoạn văn (cách nhau một dòng trống) mở một trang mới; đoạn quá dài thì tách tiếp theo câu. */
export function splitEndingText(value: string): string[] {
  return value.split(/\r?\n\s*\n/u).flatMap(splitParagraph);
}

function splitParagraph(value: string): string[] {
  const text = value.trim();
  if (!text) return [];

  const sentences = text
    .split(/(?<=[.!?…])\s+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const beats: string[] = [];
  let current: string[] = [];
  let currentLength = 0;

  for (const sentence of sentences) {
    const nextLength = currentLength + (current.length ? 1 : 0) + sentence.length;
    if (
      current.length > 0 &&
      (current.length >= MAX_BEAT_SENTENCES || nextLength > MAX_BEAT_CHARACTERS)
    ) {
      beats.push(current.join(' '));
      current = [];
      currentLength = 0;
    }

    current.push(sentence);
    currentLength += (current.length > 1 ? 1 : 0) + sentence.length;
  }

  if (current.length) beats.push(current.join(' '));
  return beats;
}

export function EndingSequence({
  entries,
  endingMeta,
  asset,
  audio,
  score,
  stats,
  topRankTitle,
  recaps,
  epilogueItems,
  onReadEpilogue,
  onFinish,
  onExit,
  finishLabel = 'Xem lại bảng',
}: EndingSequenceProps) {
  const [activeBeat, setActiveBeat] = useState(0);
  const beats = useMemo<EndingBeat[]>(
    () => entries.flatMap((entry, sectionIndex) => {
      const sectionBeats = splitEndingText(entry.text);
      return sectionBeats.map((text, index) => ({
        title: entry.title,
        text,
        sectionIndex,
        sectionBeat: index,
        sectionBeatCount: sectionBeats.length,
      }));
    }),
    [entries],
  );
  const current = beats[activeBeat];
  const isLastBeat = activeBeat >= beats.length - 1;
  const rank = computeDetectiveRank(score, stats, topRankTitle);
  const durationLabel = formatPlayDuration(stats?.startedAt, stats?.finishedAt);

  const curves = useSpokenCurves(beats.map((_, order) => voiceUrlOf(audio, order)));
  const voiceUrl = voiceUrlOf(audio, activeBeat);
  const playerRef = useRef<HTMLAudioElement>(null);
  const [failedBeat, setFailedBeat] = useState(-1);
  const voiced = Boolean(voiceUrl) && failedBeat !== activeBeat;
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !voiceUrl) return;
    let timer: number | undefined;
    const fail = () => setFailedBeat(activeBeat);
    const handleEnded = () => {
      if (!isLastBeat) timer = window.setTimeout(() => setActiveBeat(activeBeat + 1), AFTER_VOICE_MS);
    };
    player.addEventListener('ended', handleEnded);
    player.addEventListener('error', fail);
    player.src = voiceUrl;
    player.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) fail();
    });
    return () => {
      window.clearTimeout(timer);
      player.removeEventListener('ended', handleEnded);
      player.removeEventListener('error', fail);
      player.pause();
    };
    // Địa chỉ tệp được ký lại giữa chừng thì vẫn phát tiếp tệp đã tải.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBeat]);

  if (!current) return null;

  return (
    <StoryFrame
      eyebrow={`${endingMeta?.label ?? 'Kết án'} · Phần ${current.sectionIndex + 1}/${entries.length}`}
      title={current.title}
      asset={asset}
      footer={
        <>
          {activeBeat > 0 && (
            <Button
              variant="ghost"
              className="mr-auto max-sm:px-2!"
              aria-label="Trước"
              onClick={() => setActiveBeat((beat) => beat - 1)}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="max-sm:hidden">Trước</span>
            </Button>
          )}
          {isLastBeat && (
            <Button variant="secondary" autoFocus onClick={onFinish}>
              {finishLabel}
            </Button>
          )}
          {/* Khóa riêng cho nút cuối để bấm đúp không đóng luôn màn kết. */}
          {isLastBeat ? (
            <Button key="close" variant="seal" onClick={onExit}>
              Khép hồ sơ
            </Button>
          ) : (
            <Button key="next" autoFocus onClick={() => setActiveBeat((beat) => beat + 1)}>
              Đọc tiếp
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </>
      }
    >
      <div
        className="mt-3 flex gap-1.5"
        role="progressbar"
        aria-label="Tiến trình phần kết"
        aria-valuemin={1}
        aria-valuemax={beats.length}
        aria-valuenow={activeBeat + 1}
      >
        {beats.map((beat, index) => (
          <span
            key={`${beat.sectionIndex}-${beat.sectionBeat}`}
            className={`h-1 flex-1 ${index <= activeBeat ? 'bg-accent' : 'bg-control/50'}`}
          />
        ))}
      </div>
      <audio ref={playerRef} preload="auto" className="sr-only" />
      <div aria-live="polite">
        <p className={`mt-4 whitespace-pre-line ${audio?.length ? 'film-font text-[23px] leading-[34px]' : 'font-display text-lg leading-[30px]'}`}>
          {voiced ? <TypedLine key={activeBeat} text={current.text} playerRef={playerRef} voiced curve={curves[activeBeat]} silentMs={0} paused={false} /> : current.text}
        </p>
        {isLastBeat && (
          <section
            aria-label="Tổng kết vụ án"
            className="mt-6 rounded-[8px] border border-accent/55 bg-obsidian/90 p-4 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-accent bg-accent/15 font-display text-lg font-bold text-accent-soft">
                  {rank.grade}
                </span>
                <div>
                  <p className="text-xs text-ink-muted">Xếp hạng</p>
                  <p className="flex items-center gap-1.5 font-display text-base font-semibold text-ink-primary">
                    <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                    {rank.title}
                  </p>
                </div>
              </div>
              <span className="ev-seal -rotate-6 rounded-[4px] border-2 border-paper-stamp bg-paper-white/90 px-2.5 py-0.5 font-sans text-xs font-extrabold tracking-widest text-paper-stamp uppercase">
                Đã khép án
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-ink-muted">Điểm điều tra</dt>
                <dd className="font-mono text-2xl leading-8 font-semibold text-accent-soft">
                  {score.toLocaleString('vi-VN')}
                </dd>
              </div>
              {durationLabel && (
                <div>
                  <dt className="flex items-center gap-1 text-xs text-ink-muted">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Thời gian
                  </dt>
                  <dd className="font-mono text-lg leading-8 font-semibold text-ink-primary">
                    {durationLabel}
                  </dd>
                </div>
              )}
              {stats && (
                <>
                  <div>
                    <dt className="flex items-center gap-1 text-xs text-ink-muted">
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Lần sai
                    </dt>
                    <dd className="font-mono text-lg leading-8 font-semibold text-ink-primary">
                      {stats.wrongCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1 text-xs text-ink-muted">
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Gợi ý
                    </dt>
                    <dd className="font-mono text-lg leading-8 font-semibold text-ink-primary">
                      {stats.hintsUsed}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </section>
        )}
        {isLastBeat && epilogueItems && epilogueItems.length > 0 && onReadEpilogue && (
          <section
            aria-label="Hồ sơ hậu truyện"
            className="mt-4 rounded-[8px] border border-accent/50 bg-kraft/10 p-4 shadow-card"
          >
            <p className="font-sans text-xs font-semibold tracking-wider text-accent-soft uppercase">
              Hồ sơ hậu truyện
            </p>
            <div className="mt-2.5 space-y-2">
              {epilogueItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onReadEpilogue(item.id)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md border border-accent/45 bg-obsidian/80 px-3 py-2 text-left transition-colors hover:border-accent hover:bg-slate-hover"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block font-mono text-xs text-accent-soft">{item.code}</span>
                      <span className="block truncate font-display text-sm font-semibold text-ink-primary">
                        {item.title}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-sans text-xs font-semibold text-accent-soft">
                    Mở đọc
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
      {isLastBeat && (
        <div className="mt-2 -ml-4">
          <StageReviewButton recaps={recaps} label="Xem giải thích từng câu" />
        </div>
      )}
    </StoryFrame>
  );
}

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Award, Clock, FileText, HelpCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { voiceUrlOf } from '@/features/room-preview/devices/LaptopIntro';
import { readingMs } from '@/features/room-preview/devices/filmTimeline';
import { TypedLine, useSpokenCurves } from '@/features/room-preview/devices/TypedLine';
import { StageReviewButton } from '@/features/room-preview/StageReview';
import { EpilogueReader } from '@/features/room-preview/EpilogueReader';
import { StoryFrame } from '@/features/room-preview/StoryFrame';
import { shotMarks, StoryShots, type StoryShot } from '@/features/room-preview/StoryShots';
import type { SessionStats, StageRecap } from '@/services/playerSessionRepository';
import type { PlayerAssetRef } from '@/types/domain/asset';

interface EndingEntry {
  title: string;
  text: string;
  /** Hình nền của phần này, lấy tấm đầu tiên đang có, ví dụ `ending-2` rồi tới `transition-1`. */
  images?: readonly string[];
  /** Tài liệu đọc được ngay ở trang đầu của phần này. */
  read?: string;
  /** Hình đổi theo từng nhịp của lời kể. */
  shots?: readonly StoryShot[];
  /** Phần báo hậu quả sau khi chuyện đã kể xong: trang ngay trước đứng lại, chờ bấm mới sang. */
  coda?: boolean;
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
  /** Các hình mà từng phần được chọn làm nền. */
  assets?: readonly PlayerAssetRef[];
  /** `<vụ>_ending_03.mp3` là giọng đọc của trang thứ 3. Trang nào có giọng thì chữ gõ theo giọng rồi tự lật. */
  audio?: readonly PlayerAssetRef[];
  score: number;
  stats?: SessionStats;
  topRankTitle?: string;
  recaps: readonly StageRecap[];
  epilogueItems?: readonly EpilogueDossierItem[];
  onReadEpilogue?: (evidenceId: string) => void;
  /** Tài liệu vừa được mở ngay trong màn kết. */
  onEpilogueOpened?: (evidenceId: string) => void;
  /** Có thì tài liệu mở ngay trong màn kết, đọc xong quay lại đúng trang. */
  renderEpilogue?: (evidenceId: string) => ReactNode;
  /** Đóng màn kết, xem lại bảng chứng cứ. */
  onFinish: () => void;
  onExit: () => void;
  finishLabel?: string;
  /** Vụ chơi trong laptop: câu cuối đứng một mình, bấm nữa mới tới bảng điểm, và không dùng chữ kết án. */
  inLaptop?: boolean;
}

const MAX_BEAT_CHARACTERS = 430;
const MAX_BEAT_SENTENCES = 5;
const AFTER_VOICE_MS = 1100;

const CASE_RANKS = { A: 'Điều tra viên giỏi', B: 'Điều tra viên vững vàng', C: 'Điều tra viên kiên trì' };
const PLAIN_RANKS = { A: 'Người tinh ý', B: 'Người chịu khó', C: 'Người không bỏ cuộc' };

/** Câu cuối cùng của đoạn văn xuống một dòng riêng. */
export const lastSentenceAlone = (text: string): string => text.replace(/([.!?…])\s+([^.!?…]+[.!?…]+)$/u, '$1\n$2');

export function computeDetectiveRank(
  score: number,
  stats?: SessionStats,
  topRankTitle = 'Điều tra viên xuất sắc',
  titles = CASE_RANKS,
): { title: string; grade: 'S' | 'A' | 'B' | 'C' } {
  const wrong = stats?.wrongCount ?? 0;
  const hints = stats?.hintsUsed ?? 0;
  if (score > 0 && wrong === 0 && hints === 0) {
    return { grade: 'S', title: topRankTitle };
  }
  if (score > 0 && wrong <= 2 && hints <= 1) {
    return { grade: 'A', title: titles.A };
  }
  if (score > 0 && wrong <= 5) {
    return { grade: 'B', title: titles.B };
  }
  return { grade: 'C', title: titles.C };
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
  assets = [],
  audio,
  score,
  stats,
  topRankTitle,
  recaps,
  epilogueItems,
  onReadEpilogue,
  onEpilogueOpened,
  renderEpilogue,
  onFinish,
  onExit,
  finishLabel = 'Xem lại bảng',
  inLaptop = false,
}: EndingSequenceProps) {
  const [activeBeat, setActiveBeat] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [readingId, setReadingId] = useState<string | null>(null);
  /** Trang đã rời đi để đọc tài liệu; quay lại thì hiện đủ chữ, không đọc lại từ đầu. */
  const [leftBeat, setLeftBeat] = useState(-1);
  /** Tài liệu đã mở đọc trong màn kết này. */
  const [readIds, setReadIds] = useState<readonly string[]>([]);
  /** Vừa đọc xong tài liệu của trang này: chờ chừng đó rồi tự sang trang sau. */
  const [resume, setResume] = useState<{ beat: number; wait: number } | null>(null);
  const beats = useMemo<EndingBeat[]>(
    () => entries.flatMap((entry, sectionIndex) => {
      const sectionBeats = splitEndingText(entry.text);
      return sectionBeats.map((text, index) => ({
        title: entry.title,
        text,
        images: entry.images,
        shots: entry.shots,
        coda: entry.coda,
        read: index === 0 ? entry.read : undefined,
        sectionIndex,
        sectionBeat: index,
        sectionBeatCount: sectionBeats.length,
      }));
    }),
    [entries],
  );
  const current = beats[activeBeat];
  const isLastBeat = activeBeat >= beats.length - 1;
  /** Trang khép lại câu chuyện: đứng lại, câu cuối xuống dòng riêng. */
  const isStoryEnd = current?.coda ? false : isLastBeat || Boolean(beats[activeBeat + 1]?.coda);
  const showsSummary = inLaptop ? summaryOpen : isLastBeat;
  const rank = computeDetectiveRank(score, stats, topRankTitle, inLaptop ? PLAIN_RANKS : CASE_RANKS);
  const durationLabel = formatPlayDuration(stats?.startedAt, stats?.finishedAt);

  const curves = useSpokenCurves(beats.map((_, order) => voiceUrlOf(audio, order)));
  const voiceUrl = voiceUrlOf(audio, activeBeat);
  const playerRef = useRef<HTMLAudioElement>(null);
  const readable = renderEpilogue ? epilogueItems?.find((item) => item.id === current?.read) : undefined;
  const unread = Boolean(readable) && !readIds.includes(readable!.id);
  const [failedBeat, setFailedBeat] = useState(-1);
  const voiced = Boolean(voiceUrl) && failedBeat !== activeBeat && leftBeat !== activeBeat;
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !voiceUrl || summaryOpen || readingId || leftBeat === activeBeat) return;
    let timer: number | undefined;
    const fail = () => setFailedBeat(activeBeat);
    const handleEnded = () => {
      // Trang có tài liệu chưa đọc thì đứng lại, chờ người chơi đọc hoặc tự bấm đi tiếp.
      if (!isLastBeat && !isStoryEnd && !unread) timer = window.setTimeout(() => setActiveBeat(activeBeat + 1), AFTER_VOICE_MS);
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
  }, [activeBeat, summaryOpen, readingId]);

  useEffect(() => {
    if (!resume || readingId || summaryOpen || isLastBeat || resume.beat !== activeBeat) return;
    const timer = window.setTimeout(() => setActiveBeat(resume.beat + 1), resume.wait);
    return () => {
      window.clearTimeout(timer);
      // Lật trang bằng tay rồi quay lại thì không tự nhảy nữa.
      setResume(null);
    };
  }, [resume, readingId, summaryOpen, isLastBeat, activeBeat]);

  // Hình của các nhịp trong phần này: hình nào chưa có tệp thì giữ hình của nhịp trước.
  const marks = current?.shots ? shotMarks(entries[current.sectionIndex]!.text, current.text, current.shots, (id) => assets.some((entry) => entry.assetId === id)) : [];
  const [shot, setShot] = useState({ beat: 0, letters: 0 });
  const letters = shot.beat === activeBeat ? shot.letters : 0;
  // Trang không có giọng thì hình đổi theo tốc độ đọc.
  const markKey = marks.map((mark) => mark.at).join();
  useEffect(() => {
    if (voiced || summaryOpen || readingId || !current || !markKey) return;
    const pace = readingMs(current.text) / [...current.text].length;
    const timers = marks.map(({ at }) => window.setTimeout(() => setShot({ beat: activeBeat, letters: at }), at * pace));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBeat, voiced, summaryOpen, readingId, markKey]);

  if (!current) return null;
  const text = inLaptop && isStoryEnd ? lastSentenceAlone(current.text) : current.text;
  const epilogueTitle = inLaptop ? (leftBeat >= 0 ? 'Đọc lại' : 'Còn một thứ chưa đọc') : 'Hồ sơ hậu truyện';
  const backdrop = (current.images ?? []).map((id) => assets.find((entry) => entry.assetId === id)).find(Boolean) ?? asset;
  const shotAsset = marks.filter((mark) => mark.at <= letters).at(-1)?.image;
  const openReader = (id: string) => {
    // Nghe hết lời kể rồi thì đọc xong đi tiếp ngay; mở giữa chừng thì để đủ giờ đọc nốt chữ của trang.
    if (!summaryOpen && id === readable?.id) {
      setResume({ beat: activeBeat, wait: playerRef.current?.ended || leftBeat === activeBeat ? AFTER_VOICE_MS : readingMs(current.text) });
    }
    setLeftBeat(activeBeat);
    setReadIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    setReadingId(id);
    onEpilogueOpened?.(id);
  };

  if (readingId && renderEpilogue) {
    return (
      <EpilogueReader title={epilogueItems?.find((item) => item.id === readingId)?.title ?? ''} onClose={() => setReadingId(null)}>
        {renderEpilogue(readingId)}
      </EpilogueReader>
    );
  }

  return (
    <StoryFrame
      eyebrow={inLaptop ? (summaryOpen ? 'Hết' : `Phần ${current.sectionIndex + 1}/${entries.length}`) : `${endingMeta?.label ?? 'Kết án'} · Phần ${current.sectionIndex + 1}/${entries.length}`}
      title={summaryOpen ? 'Cảm ơn bạn đã ở lại tới cuối' : current.title}
      asset={backdrop}
      backdrop={shotAsset && <StoryShots assets={assets.filter((entry) => current.shots!.some((item) => item.image === entry.assetId))} active={shotAsset} />}
      footer={
        <>
          {activeBeat > 0 && (
            <Button
              variant="ghost"
              className="mr-auto max-sm:px-2!"
              aria-label="Trước"
              onClick={() => (summaryOpen ? setSummaryOpen(false) : setActiveBeat((beat) => beat - 1))}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="max-sm:hidden">Trước</span>
            </Button>
          )}
          {showsSummary && (
            <Button variant="secondary" autoFocus onClick={onFinish}>
              {finishLabel}
            </Button>
          )}
          {/* Khóa riêng cho nút cuối để bấm đúp không đóng luôn màn kết. */}
          {showsSummary ? (
            <Button key="close" variant={inLaptop ? 'primary' : 'seal'} onClick={onExit}>
              {inLaptop ? 'Gập máy lại' : 'Khép hồ sơ'}
            </Button>
          ) : (
            <Button key="next" autoFocus onClick={() => (isLastBeat ? setSummaryOpen(true) : setActiveBeat((beat) => beat + 1))}>
              {isLastBeat ? 'Tiếp' : 'Đọc tiếp'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </>
      }
    >
      {!summaryOpen && <div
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
      </div>}
      <audio ref={playerRef} preload="auto" className="sr-only" />
      <div aria-live="polite">
        {!summaryOpen && <p className={`mt-4 whitespace-pre-line ${audio?.length ? 'film-font text-[23px] leading-[34px]' : 'font-display text-lg leading-[30px]'}`}>
          {voiced ? <TypedLine key={activeBeat} text={text} playerRef={playerRef} voiced curve={curves[activeBeat]} silentMs={0} paused={false} onTyped={marks.length > 1 ? (count) => {
            // Chỉ vẽ lại khi tới nhịp có hình mới.
            const at = marks.filter((mark) => mark.at <= count).at(-1)?.at ?? 0;
            if (at !== letters) setShot({ beat: activeBeat, letters: at });
          } : undefined} /> : text}
        </p>}
        {!summaryOpen && readable && (
          <Button variant="secondary" className={`mt-5 ${unread ? 'read-me' : ''}`} onClick={() => openReader(readable.id)}>
            <FileText className="h-4 w-4" aria-hidden="true" />
            {!unread ? 'Đọc lại tờ lời khai' : 'Đọc tờ lời khai'}
          </Button>
        )}
        {showsSummary && (
          <section
            aria-label={inLaptop ? 'Kết quả của bạn' : 'Tổng kết vụ án'}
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
              {!inLaptop && <span className="ev-seal -rotate-6 rounded-[4px] border-2 border-paper-stamp bg-paper-white/90 px-2.5 py-0.5 font-sans text-xs font-extrabold tracking-widest text-paper-stamp uppercase">
                Đã khép án
              </span>}
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-ink-muted">{inLaptop ? 'Điểm' : 'Điểm điều tra'}</dt>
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
        {showsSummary && epilogueItems && epilogueItems.length > 0 && (onReadEpilogue || renderEpilogue) && (
          <section
            aria-label={epilogueTitle}
            className="mt-4 rounded-[8px] border border-accent/50 bg-kraft/10 p-4 shadow-card"
          >
            <p className={`font-sans font-semibold text-accent-soft ${inLaptop ? 'text-sm' : 'text-xs tracking-wider uppercase'}`}>
              {epilogueTitle}
            </p>
            <div className="mt-2.5 space-y-2">
              {epilogueItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => (renderEpilogue ? openReader(item.id) : onReadEpilogue?.(item.id))}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md border border-accent/45 bg-obsidian/80 px-3 py-2 text-left transition-colors hover:border-accent hover:bg-slate-hover"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="min-w-0">
                      {!inLaptop && <span className="block font-mono text-xs text-accent-soft">{item.code}</span>}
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
      {showsSummary && (
        <div className="mt-2 -ml-4">
          <StageReviewButton recaps={recaps} label="Xem giải thích từng câu" tabbed={inLaptop} />
        </div>
      )}
    </StoryFrame>
  );
}

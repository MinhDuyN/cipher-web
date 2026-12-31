import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { IntroLine } from '@/services/gameApi';
import { playLidSound, startRainSound, type RainSound } from '@/services/roomAudio';
import type { DesktopSetup, PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import type { PlayerAssetRef, PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { FilmBubbles, FilmDesktop, type FilmMachine } from './FilmDesktop';
import { FilmScene } from './FilmScene';
import { PhoneSnap } from './FilmExtras';
import { clockLeadMs, clockStop, FOLD_LID_MS, LENS_LEAD_MS, LID_SHUT_AT, lineMs, readingMs } from './filmTimeline';
import { FlipClock } from './FlipClock';
import { FilmStepButtons } from './FilmReview';
import { voiceUrlOf } from './LaptopIntro';
import { TypedLine, useSpokenCurves } from './TypedLine';

/** Màn hình vẽ lại mỗi chừng này là đủ mượt; chuyển động đã có CSS lo. */
const TICK_MS = 40;
const GAP_AFTER_VOICE_MS = 450;

/** Giờ gần nhất trước câu này. */
const timeBefore = (lines: readonly IntroLine[], index: number) => [...lines.slice(0, index)].reverse().find((entry) => entry.at)?.at;

/** Thời gian đã trôi trong câu đang chiếu. Tạm dừng, hoặc chuyển sang thẻ khác, thì đứng lại. */
function useFilmClock(index: number, paused: boolean): [number, (t: number) => void] {
  const [clock, setClock] = useState({ index, t: 0 });
  const timeRef = useRef({ index, t: 0 });
  useEffect(() => {
    if (timeRef.current.index !== index) timeRef.current = { index, t: 0 };
    if (paused) return;
    let last = performance.now();
    let shown = timeRef.current.t;
    let frame = 0;
    const tick = (now: number) => {
      const time = timeRef.current;
      time.t += Math.min(600, now - last);
      last = now;
      if (time.t - shown >= TICK_MS) {
        shown = time.t;
        setClock({ ...time });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, paused]);
  const jump = (t: number) => {
    timeRef.current = { index, t };
    setClock({ index, t });
  };
  return [clock.index === index ? clock.t : 0, jump];
}

interface ChapterFilmProps {
  sessionId: string;
  title: string;
  /** Số thứ tự chặng trong tên tệp giọng đọc: `<vụ>_stage2_01.mp3` là câu đầu của phim vào chặng 2. */
  chapter: number;
  lines: readonly IntroLine[];
  audio?: readonly PlayerAssetRef[];
  roomAsset?: PublicPlayerAssetRef;
  /** Mọi ảnh chuyển cảnh, cho câu có `place`. */
  places?: readonly PublicPlayerAssetRef[];
  desktop: DesktopSetup;
  items: readonly UnlockedPlayerEvidenceDTO[];
  locks: readonly PlayerDevice[];
  onDone: () => void;
}

/** Phim chuyển chặng. Mọi hình đều vẽ theo `t`, nên tạm dừng ở đâu cũng đứng đúng chỗ đó. */
export function ChapterFilm({ sessionId, title, chapter, lines, audio: allAudio, roomAsset, places, desktop, items, locks, onDone }: ChapterFilmProps) {
  const audio = useMemo(() => allAudio?.filter((asset) => asset.assetId.startsWith(`stage${chapter}-`)), [allAudio, chapter]);
  const curves = useSpokenCurves(lines.map((_, order) => voiceUrlOf(audio, order)));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const gapRef = useRef<number | undefined>(undefined);
  const frameRef = useDialogFocus<HTMLDivElement>(onDone);
  const [roomUrl] = useState(() => (roomAsset ? getValidatedAssetDeliveryUrl(roomAsset) : null));
  const [placeUrls] = useState(() => [...new Set(lines.flatMap((entry) => entry.place ?? []))].map((place) => {
    const asset = places?.find((entry) => entry.assetId === `transition-${place}`);
    return { place, url: asset ? getValidatedAssetDeliveryUrl(asset) : null };
  }).filter(({ url }) => url));
  const [stops] = useState(() => [...new Set(lines.flatMap((entry, order) => {
    const from = timeBefore(lines, order);
    const stop = clockStop(from, entry);
    // Chữ ghi "21 phút sau" tính từ mốc ngay trước, nên mốc đó phải có trên vạch.
    return stop ? [...(from?.slice(0, 10) === stop.slice(0, 10) ? [from] : []), stop] : [];
  }))]);
  const [elapsed, jump] = useFilmClock(index, paused);

  const line = lines[index]!;
  const isLast = index === lines.length - 1;
  const length = lineMs(line);
  const clock = timeBefore(lines, index + 1);
  const before = timeBefore(lines, index);
  // Đồng hồ lật xong, hoặc kính lúp soi giờ xong, thì lời và giọng đọc mới chạy.
  const lens = Boolean(line.act?.[0] && 'lens' in line.act[0]);
  const lead = lens ? LENS_LEAD_MS : clockLeadMs(before, clockStop(before, line));
  const flipping = elapsed < lead;
  const held = paused || flipping;
  const t = Math.max(0, elapsed - lead);
  const outside = (line.scene ?? 'room') === 'room' || line.over === 'room';
  // Chưa có ảnh riêng cho cảnh này thì dùng tạm ảnh của chặng.
  const place = placeUrls.some((entry) => entry.place === line.place) ? line.place : undefined;
  const hasToast = lens || line.scene === 'photo' || Boolean(line.act?.some((step) => 'toast' in step));
  const voiceUrl = voiceUrlOf(audio, index);
  const folding = Boolean(line.fold) && t >= length - FOLD_LID_MS;
  const lastShot = [...lines.slice(0, index + 1)].reverse().find((entry) => entry.shot && !entry.place)?.shot;
  const spoken = t >= length && !speaking;
  const shut = folding && t >= length - FOLD_LID_MS + LID_SHUT_AT;
  useEffect(() => {
    if (shut) playLidSound();
  }, [shut]);

  const machine = useMemo((): FilmMachine => ({
    sessionId, desktop, items, locks,
    personOf: (id) => {
      const card = items.find((item) => item.id === `char-${id}`);
      const face = card?.assets[0];
      return { name: card?.title.split(' · ')[0] ?? '', avatar: face ? getValidatedAssetDeliveryUrl(face) : null };
    },
  }), [sessionId, desktop, items, locks]);

  const goTo = (next: number) => {
    setPaused(false);
    setSpeaking(false);
    setIndex(next);
  };
  const goNext = () => {
    if (!isLast) goTo(index + 1);
  };
  useEffect(() => {
    if (spoken) goNext();
  }, [spoken]);

  // Mưa chỉ nghe ở cảnh ngoài đời. Câu cuối Yên đeo tai nghe vô thì mưa to hẳn lên.
  const rain = lines[0]?.set?.rain ?? 0;
  const rainRef = useRef<RainSound | null>(null);
  useEffect(() => {
    if (rain <= 0) return;
    rainRef.current = startRainSound();
    return () => {
      rainRef.current?.stop();
      rainRef.current = null;
    };
  }, [rain]);
  const rainLevel = !outside || paused ? 0 : rain * (isLast ? 1 : 0.5);
  useEffect(() => {
    rainRef.current?.setLevel(rainLevel);
  }, [rain, rainLevel]);

  // Có tệp giọng đọc thì phát kèm và chờ đọc xong mới sang câu.
  useEffect(() => {
    const player = audioRef.current;
    if (!player || !voiceUrl) return;
    player.src = voiceUrl;
    setSpeaking(true);
    return () => {
      window.clearTimeout(gapRef.current);
      player.pause();
    };
    // Địa chỉ tệp được ký lại giữa chừng thì vẫn phát tiếp tệp đã tải.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  useEffect(() => {
    const player = audioRef.current;
    if (!player || !voiceUrl || player.ended) return;
    if (held) player.pause();
    else {
      player.play().catch((error: unknown) => {
        // Vừa phát đã bấm dừng hoặc sang câu thì không phải là hỏng tệp.
        if (!(error instanceof DOMException && error.name === 'AbortError')) setSpeaking(false);
      });
    }
  }, [index, held]);

  return (
    <div
      ref={frameRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Chuyển chặng: ${title}`}
      tabIndex={-1}
      className={`fixed inset-0 z-[70] overflow-hidden bg-black text-white outline-none ${paused ? 'film-paused' : ''}`}
    >
      <audio ref={audioRef} preload="auto" className="sr-only" onEnded={() => {
        gapRef.current = window.setTimeout(() => setSpeaking(false), GAP_AFTER_VOICE_MS);
      }} onError={() => setSpeaking(false)} />

      <div className={`film-outside absolute inset-0 ${outside ? '' : 'film-outside-gone'}`}>
        <FilmScene url={roomUrl} set={lines[0]?.set} shot={lastShot} seconds={length / 1000} running={outside && !place && !paused} />
        {placeUrls.map(({ place: own, url }) => (
          <div key={own} className={`absolute inset-0 bg-black ${place === own ? '' : 'invisible'}`}>
            <FilmScene url={url} set={lines.find((entry) => entry.place === own)?.set} shot={lines.find((entry) => entry.place === own)?.shot} seconds={length / 1000} running={place === own && !paused} />
            {place === own && line.snap && <PhoneSnap url={url} at={line.snap} t={t} />}
          </div>
        ))}
      </div>
      {!outside && (
        <div className={`absolute inset-0 ${folding ? 'lid-room' : ''}`}>
          <div className={folding ? 'lid-table' : 'contents'}>
            {folding && <div className="lid-base" aria-hidden="true"><span className="lid-keys" /><span className="lid-pad" /></div>}
            <div className={folding ? 'lid-top' : 'contents'}>
              <div className={folding ? 'lid-screen' : 'contents'}>
          <FilmDesktop key={index} machine={machine} line={line} earlier={line.scene === 'photo' ? lines.slice(0, index).filter((entry) => entry.scene === 'photo') : []} t={t} lead={elapsed} lensPaused={paused} clock={clock} paused={held} />
              </div>
              {folding && <div className="lid-back" aria-hidden="true" />}
            </div>
          </div>
        </div>
      )}

      <div className={`intro-shade pointer-events-none absolute inset-x-0 bottom-0 h-[46%] ${hasToast ? 'film-shade-toast' : ''} ${lens && flipping ? 'invisible' : ''}`} aria-hidden="true" />
      <div className={`film-bar top-0 ${outside ? '' : '-translate-y-full'}`} aria-hidden="true" />
      <div className={`film-bar bottom-0 ${outside ? '' : 'translate-y-full'}`} aria-hidden="true" />

      {line.over === 'room' && line.scene === 'chat' && (
        <div className="film-aside absolute top-[16%] right-[7%] flex h-[46%] w-[min(86%,430px)] flex-col justify-end">
          <FilmBubbles key={index} line={line} person={machine.personOf(line.person)} t={t} loud={false} />
        </div>
      )}
      {index === 0 && (
        <h1 className="film-name pointer-events-none absolute inset-x-6 top-[30%] film-font text-center text-[50px] leading-tight font-medium text-balance sm:text-[92px]">
          {title.split(' ').map((word, order) => <span key={order} className="film-word inline-block whitespace-pre" style={{ animationDelay: `${300 + order * 190}ms` }}>{word} </span>)}
        </h1>
      )}

      {flipping && !lens && line.at && <FlipClock key={index} from={before} to={line.at} stops={stops} ms={elapsed} lead={lead} />}

      {/* Bấm vào đâu cũng sang câu kế; đồng hồ đang lật thì vào cảnh luôn. */}
      {!isLast && <button type="button" onClick={flipping ? () => jump(lead) : goNext} aria-label="Sang câu kế" className="absolute inset-0 cursor-pointer" />}
      <div className="absolute top-3 right-3 flex gap-2">
        {!isLast && (
          <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Phát tiếp' : 'Tạm dừng'} className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 hover:bg-black">
            {paused ? <Play className="h-5 w-5 pl-0.5" aria-hidden="true" /> : <Pause className="h-5 w-5" aria-hidden="true" />}
          </button>
        )}
        <button type="button" onClick={onDone} className="flex h-11 items-center gap-2 rounded-full bg-black/70 px-4 text-[15px] font-semibold hover:bg-black">
          Bỏ qua
          <SkipForward className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <FilmStepButtons index={index} count={lines.length} file={`stage${chapter}_${String(index + 1).padStart(2, '0')}`} voiced={Boolean(voiceUrl)} onGo={goTo} />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-5 px-5 pb-16 sm:pb-20">
        <p key={index} aria-live="polite" className={`intro-subtitle ${flipping ? 'invisible' : ''} max-w-[860px] text-center text-[24px] leading-[34px] font-medium text-balance sm:text-[33px] sm:leading-[45px]`}>
          <TypedLine text={line.text} playerRef={audioRef} voiced={Boolean(voiceUrl) && speaking} curve={curves[index]} silentMs={readingMs(line.text)} paused={held} />
        </p>
        {isLast && spoken && (
          <Button autoFocus className="film-rise pointer-events-auto" onClick={onDone}>
            Mở máy
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}

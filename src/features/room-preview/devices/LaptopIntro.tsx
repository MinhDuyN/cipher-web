import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Headphones, Pause, Play, SkipForward } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { IntroLine } from '@/services/gameApi';
import { loadBgmVolume, playClickSound, playNoticeSound, setBgmVolume } from '@/services/roomAudio';
import type { DesktopSetup, PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import type { PlayerAssetRef, PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { readingMs } from './filmTimeline';
import { FilmStepButtons } from './FilmReview';
import { RoomCamera, roomLayersOf } from './RoomCamera';
import type { ShotName } from './roomPath';
import { TypedLine, useSpokenCurves } from './TypedLine';
import { WindowsDesktop } from './WindowsDesktop';
import { WindowsIcon } from './windowsIcons';

/** Nhạc nền nhỏ lại khi có người đọc. */
const DUCKED_BGM = 0.1;
const GAP_AFTER_VOICE_MS = 450;
/** Nghe tiếng tách của nút trước, rồi tin nhắn thoại mới phát. */
const AFTER_CLICK_MS = 220;

/** Tệp `<vụ>_intro_04.mp3` (hoặc `<vụ>_stage2_04.mp3`) là giọng đọc của câu thứ 4. Thiếu tệp nào thì riêng câu đó chạy bằng chữ. */
export function voiceForLine(
  audio: readonly PlayerAssetRef[] | undefined,
  index: number,
): PlayerAssetRef | undefined {
  return audio?.find((asset) => Number(/-(\d+)$/.exec(asset.assetId)?.[1]) === index + 1);
}

export function voiceUrlOf(audio: readonly PlayerAssetRef[] | undefined, index: number): string | null {
  const asset = voiceForLine(audio, index);
  return asset ? getValidatedAssetDeliveryUrl(asset) : null;
}

export const isCinematicIntro = (lines: readonly IntroLine[]): boolean => lines.some((line) => line.scene);

/** Mấy chữ người chơi không nên đọc lướt. */
const NOTICE_KEY = 'hư cấu';
const GATE_NOTICE_MS = 1500;
const GATE_WORD_MS = 70;

/** Lời báo hiện từng chữ, rồi một vệt màu quét qua chữ quan trọng. */
function GateNotice({ text }: { text: string }) {
  let order = 0;
  const words = (part: string) => part.split(/(\s+)/).map((word, index) =>
    word.trim() === '' ? word : <span key={index} className="gate-word" style={{ animationDelay: `${GATE_NOTICE_MS + order++ * GATE_WORD_MS}ms` }}>{word}</span>);
  const at = text.indexOf(NOTICE_KEY);
  return (
    <p className="mt-7 max-w-[30em] text-xl leading-8 text-balance sm:text-2xl sm:leading-9">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {at < 0 ? words(text) : (
          <>
            {words(text.slice(0, at))}
            <strong className="gate-key">{words(NOTICE_KEY)}</strong>
            {words(text.slice(at + NOTICE_KEY.length))}
          </>
        )}
      </span>
    </p>
  );
}

const clockLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.max(1, Math.round(seconds)) % 60).padStart(2, '0')}`;

/** Câu 1 còn ngoài mưa, câu 2 lùi vào phòng, câu 3 lướt vai Yên, câu 4 dừng gần máy, rồi vào hẳn màn hình. */
const INTRO_SHOTS: readonly (readonly [ShotName, number])[] = [['window', 6500], ['room', 5200], ['shoulder', 6500], ['near', 9000]];
const FLY_IN_MS = 2300;

const WAVE = [5, 9, 14, 8, 18, 24, 15, 10, 20, 27, 17, 9, 13, 22, 28, 19, 11, 7, 16, 23, 14, 9, 6, 12, 8];

function VoiceMessage({
  name,
  avatarUrl,
  heard,
  playing,
  seconds,
  onPlay,
}: {
  name: string;
  avatarUrl: string | null;
  heard: boolean;
  playing: boolean;
  seconds: number;
  onPlay: () => void;
}) {
  return (
    <div className="intro-pop relative z-10 w-[min(92vw,400px)] rounded-[22px] bg-[#f4f6fa] p-6 text-center font-sans text-[#1b1f24] shadow-[0_30px_80px_rgb(0_0_0/0.65)]">
      <span className={`relative mx-auto block h-28 w-28 rounded-full ${heard ? '' : 'intro-ring'}`}>
        <AssetImage
          src={avatarUrl}
          alt=""
          className="h-28 w-28 rounded-full object-cover object-top"
          fallback={
            <span className="flex h-28 w-28 items-center justify-center rounded-full bg-[#4d6d8f] text-4xl font-semibold text-white">
              {name.charAt(0)}
            </span>
          }
        />
      </span>
      <p className="mt-4 text-xl leading-7 font-semibold">{name}</p>
      <p className="text-[15px] leading-[22px] text-[#4f5a66]">vừa gửi một tin nhắn thoại</p>
      <button
        type="button"
        autoFocus
        onClick={onPlay}
        disabled={playing}
        aria-label={`Nghe tin nhắn thoại của ${name}`}
        className="mt-5 flex w-full items-center gap-3 rounded-full bg-[#1674e8] px-3 py-2.5 text-white hover:bg-[#0f64cd] disabled:hover:bg-[#1674e8]"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#1674e8]">
          {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5 pl-0.5" aria-hidden="true" />}
        </span>
        <span className="flex h-8 min-w-0 flex-1 items-center gap-[3px]" aria-hidden="true">
          {WAVE.map((height, index) => (
            <span
              key={index}
              className={`w-[3px] flex-1 rounded-full bg-white ${playing ? 'intro-wave' : heard ? '' : 'opacity-55'}`}
              style={{ height, animationDelay: `${(index % 7) * 90}ms` }}
            />
          ))}
        </span>
        <span className="shrink-0 pr-2 text-sm tabular-nums">{clockLabel(seconds)}</span>
      </button>
      {!heard && <p className="mt-3 text-[15px] leading-[22px] text-[#4f5a66]">Bấm để nghe</p>}
    </div>
  );
}

function PhotoWindow({ url, title, order, fresh }: { url: string | null; title: string; order: number; fresh: boolean }) {
  return (
    <figure
      className={`${fresh ? 'intro-photo' : ''} absolute flex h-[min(62vh,560px)] w-[min(78vw,430px)] flex-col overflow-hidden rounded-[8px] bg-[#eaeef3] font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_24px_60px_rgb(0_0_0/0.55)]`}
      style={{ left: `calc(50% + ${(order - 1) * 21 - 1}vw)`, top: `${5 + order * 4}%`, translate: '-50% 0' }}
    >
      <figcaption className="flex h-9 shrink-0 items-center gap-2 px-3 text-sm">
        <WindowsIcon name="photos" className="h-4.5 w-4.5" />
        <span className="truncate">Điện thoại đã kết nối – Ảnh</span>
      </figcaption>
      <AssetImage
        src={url}
        alt={title}
        className="min-h-0 w-full flex-1 bg-black object-cover"
        fallback={<span className="flex flex-1 items-center justify-center bg-black text-white">{title}</span>}
      />
    </figure>
  );
}

interface LaptopIntroProps {
  sessionId: string;
  title: string;
  lines: readonly IntroLine[];
  audio?: readonly PlayerAssetRef[];
  roomAsset?: PublicPlayerAssetRef;
  /** Ảnh phòng đã tách lớp, để máy quay bay được từ ngoài mưa vào màn hình. */
  roomAssets?: readonly PublicPlayerAssetRef[];
  desktop: DesktopSetup;
  /** Tài liệu trong máy, để màn hình trong phim giống hệt màn hình lúc chơi. */
  items: readonly UnlockedPlayerEvidenceDTO[];
  locks: readonly PlayerDevice[];
  characters: readonly UnlockedPlayerEvidenceDTO[];
  /** Người chơi vừa bấm: lúc này trình duyệt mới cho bật toàn màn hình. */
  /** Lời báo mọi thứ là hư cấu, đọc trước khi bấm Bắt đầu. */
  notice?: string;
  onStart?: () => void;
  onDone: () => void;
}

/** Mở đầu như phim: mỗi câu một cảnh, có giọng đọc và phụ đề, rồi vào thẳng màn hình laptop. */
export function LaptopIntro({
  sessionId,
  title,
  lines,
  audio,
  roomAsset,
  roomAssets,
  desktop,
  items,
  locks,
  characters,
  notice,
  onStart,
  onDone,
}: LaptopIntroProps) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [voiceOpened, setVoiceOpened] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState<number | null>(null);
  /** Câu có giọng nhưng không phát được: gõ chữ theo giờ. */
  const [failedIndex, setFailedIndex] = useState(-1);
  /** Câu đã nói xong. */
  const [spokenIndex, setSpokenIndex] = useState(-1);
  const curves = useSpokenCurves(lines.map((_, order) => voiceUrlOf(audio, order)));
  const audioRef = useRef<HTMLAudioElement>(null);
  const loadedRef = useRef(-1);
  const frameRef = useDialogFocus<HTMLDivElement>(onDone);
  const [roomUrl] = useState(() => (roomAsset ? getValidatedAssetDeliveryUrl(roomAsset) : null));

  const [layers, setLayers] = useState(() => roomLayersOf(roomAssets));

  const line = lines[index]!;
  const scene = line.scene ?? 'room';
  const isLast = index === lines.length - 1;
  const waiting = scene === 'voice' && !voiceOpened;
  const voiceUrl = voiceUrlOf(audio, index);

  const goTo = (next: number) => {
    setPaused(false);
    setVoiceOpened(false);
    setVoiceSeconds(null);
    setFailedIndex(-1);
    setSpokenIndex(-1);
    setIndex(next);
  };
  const goNext = () => {
    if (!isLast && !waiting) goTo(index + 1);
  };
  const goNextRef = useRef(goNext);
  useEffect(() => {
    goNextRef.current = goNext;
  });

  useEffect(() => {
    if (!started) return;
    setBgmVolume(Math.min(loadBgmVolume(), DUCKED_BGM));
    return () => setBgmVolume(loadBgmVolume());
  }, [started]);

  useEffect(() => {
    if (started && (scene === 'photo' || scene === 'voice')) playNoticeSound();
  }, [started, index, scene]);

  // Có giọng đọc thì chờ đọc xong; không có hoặc hỏng tệp thì chờ theo độ dài câu.
  useEffect(() => {
    const player = audioRef.current;
    if (!started || waiting || paused || !player) return;
    let timer: number | undefined;
    const nextAfter = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setSpokenIndex(index);
        goNextRef.current();
      }, ms);
    };
    let startTimer: number | undefined;
    const readInstead = () => {
      setFailedIndex(index);
      nextAfter(readingMs(line.text));
    };
    const handleEnded = () => nextAfter(GAP_AFTER_VOICE_MS);
    if (voiceUrl) {
      player.addEventListener('ended', handleEnded);
      player.addEventListener('error', readInstead);
      const fresh = loadedRef.current !== index;
      if (fresh) {
        loadedRef.current = index;
        player.src = voiceUrl;
      }
      const speak = () => {
        player.play().catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === 'AbortError')) readInstead();
        });
      };
      if (fresh && scene === 'voice') startTimer = window.setTimeout(speak, AFTER_CLICK_MS);
      else speak();
    } else {
      readInstead();
    }
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(startTimer);
      player.removeEventListener('ended', handleEnded);
      player.removeEventListener('error', readInstead);
      player.pause();
    };
    // Địa chỉ tệp được ký lại giữa chừng thì vẫn phát tiếp tệp đã tải.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, index, waiting, paused]);

  const photos = lines.slice(0, index + 1).filter((entry) => entry.scene === 'photo');
  const photoOf = (entry: IntroLine) => {
    const asset = items.find((item) => item.id === entry.evidence)?.assets[(entry.photo ?? 1) - 1];
    return { url: asset ? getValidatedAssetDeliveryUrl(asset) : null, title: asset?.altText ?? 'Ảnh mới' };
  };
  const clock = [...lines.slice(0, index + 1)].reverse().find((entry) => entry.at)?.at;
  const nextClock = lines.find((entry) => entry.at)?.at;
  const newDay = scene === 'photo' && photos.length > 1;
  const onLaptop = scene === 'desktop' || scene === 'photo';
  const sender = characters.find((item) => item.id === `char-${line.person}`)?.assets[0];

  const laptopScreen = (
    <>
      <WindowsDesktop
        fullBleed
        sessionId={sessionId}
        setup={{ ...desktop, clock: clock ?? nextClock ?? desktop.clock, goals: [], notices: [] }}
        items={items}
        locks={locks}
        openItem={null}
        activeLockId={null}
        lockForm={null}
        isUnread={() => false}
        onOpenItem={() => {}}
        onOpenLock={() => {}}
        onCloseLock={() => {}}
        onShutDown={() => {}}
      />
      {photos.map((entry, order) => (
        <PhotoWindow
          key={`${entry.evidence}-${entry.photo}`}
          {...photoOf(entry)}
          order={order}
          fresh={entry === line}
        />
      ))}
      {scene === 'photo' && <div key={index} className="intro-flash absolute inset-0 bg-white" />}
      {newDay && <div key={`day-${index}`} className="intro-day absolute inset-0 bg-black" />}
    </>
  );

  return (
    <div
      ref={frameRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Mở đầu: ${title}`}
      tabIndex={-1}
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-black text-white outline-none"
    >
      <audio
        ref={audioRef}
        preload="auto"
        className="sr-only"
        onLoadedMetadata={(event) => setVoiceSeconds(event.currentTarget.duration)}
      />

      {layers && (
        <RoomCamera
          layers={layers}
          startAt="rain"
          shot={!started ? 'rain' : onLaptop ? 'screen' : (INTRO_SHOTS[Math.min(index, INTRO_SHOTS.length - 1)]![0])}
          ms={onLaptop ? FLY_IN_MS : INTRO_SHOTS[Math.min(index, INTRO_SHOTS.length - 1)]![1]}
          paused={paused}
          rain
          onError={() => setLayers(null)}
        >
          {started && (onLaptop || scene === 'voice') && laptopScreen}
        </RoomCamera>
      )}

      {!layers && !onLaptop && (
        <AssetImage
          src={roomUrl}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-[62%_30%] ${started ? 'intro-push' : ''}`}
          fallback={null}
        />
      )}

      {!layers && started && onLaptop && <div inert className="intro-boot absolute inset-0 flex">{laptopScreen}</div>}

      {/* Đáy màn hình tối dần để phụ đề đọc rõ mà không cần khung. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 ${onLaptop ? 'intro-shade h-[46%]' : 'h-1/2 bg-gradient-to-t from-black via-black/60 to-transparent'}`}
        aria-hidden="true"
      />

      {!started ? (
        <div className="relative z-10 flex h-full flex-col items-center justify-center bg-black/55 px-6 text-center">
          <h1 className="gate-title film-font text-[50px] leading-tight font-medium sm:text-[84px]">{title}</h1>
          <p className="gate-sound mt-5 flex items-center gap-3 text-xl leading-7 font-semibold sm:text-2xl sm:leading-8">
            <span className="gate-ring relative flex h-11 w-11 items-center justify-center rounded-full bg-accent text-obsidian">
              <Headphones className="h-6 w-6" aria-hidden="true" />
            </span>
            Nên đeo tai nghe
          </p>
          {notice && <GateNotice text={notice} />}
          <div className="gate-actions mt-9 flex flex-col items-center gap-2">
            <Button autoFocus onClick={() => {
                playClickSound();
                // Phát ngay trong cú bấm, trình duyệt khó tính mới cho giọng đọc chạy.
                const player = audioRef.current;
                if (player && voiceUrl) {
                  loadedRef.current = 0;
                  player.src = voiceUrl;
                  player.play().catch(() => {
                    // Lỗi thật thì lần phát bên dưới xử lý.
                  });
                }
                onStart?.();
                setStarted(true);
              }}>
              <Play className="h-4 w-4" aria-hidden="true" />
              Bắt đầu
            </Button>
            <Button variant="ghost" className="text-white/85!" onClick={() => {
                onStart?.();
                onDone();
              }}>
              Bỏ qua, vào máy luôn
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Bấm vào đâu cũng sang câu kế. */}
          {!isLast && !waiting && (
            <button type="button" onClick={goNext} aria-label="Sang câu kế" className="absolute inset-0 z-[5] cursor-pointer" />
          )}
          <div className="absolute top-3 right-3 z-20 flex gap-2">
            {!waiting && !isLast && (
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? 'Phát tiếp' : 'Tạm dừng'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 hover:bg-black"
              >
                {paused ? <Play className="h-5 w-5 pl-0.5" aria-hidden="true" /> : <Pause className="h-5 w-5" aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              onClick={onDone}
              className="flex h-11 items-center gap-2 rounded-full bg-black/70 px-4 text-[15px] font-semibold hover:bg-black"
            >
              Bỏ qua
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <FilmStepButtons index={index} count={lines.length} file={`intro_${String(index + 1).padStart(2, '0')}`} voiced={Boolean(voiceUrl)} onGo={goTo} />

          {scene === 'voice' && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 pb-24 [&>*]:pointer-events-auto">
              <VoiceMessage
                name={line.speaker}
                avatarUrl={sender ? getValidatedAssetDeliveryUrl(sender) : null}
                heard={voiceOpened}
                playing={voiceOpened && !paused}
                seconds={voiceSeconds ?? readingMs(line.text) / 1000}
                onPlay={() => {
                  playClickSound();
                  setVoiceOpened(true);
                }}
              />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-5 px-5 pb-16 sm:pb-20">
            <p
              key={index}
              aria-live="polite"
              className="intro-subtitle max-w-[860px] text-center text-[24px] leading-[34px] font-medium text-balance empty:hidden sm:text-[33px] sm:leading-[45px]"
            >
              {!waiting && (
                <TypedLine
                  text={line.text}
                  playerRef={audioRef}
                  voiced={Boolean(voiceUrl) && failedIndex !== index}
                  curve={curves[index]}
                  silentMs={readingMs(line.text)}
                  paused={paused}
                />
              )}
            </p>
            {isLast && spokenIndex === index && (
              <Button autoFocus className="film-rise pointer-events-auto" onClick={onDone}>
                Mở máy
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

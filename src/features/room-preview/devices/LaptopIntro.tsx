import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Headphones, Pause, Play, Search, SkipForward } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { IntroLine } from '@/services/gameApi';
import { loadBgmVolume, playNoticeSound, setBgmVolume } from '@/services/roomAudio';
import type { DesktopSetup, PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { WindowsDesktop } from './WindowsDesktop';
import { WindowsIcon } from './windowsIcons';

/** Nhạc nền nhỏ lại khi có người đọc. */
const DUCKED_BGM = 0.1;
const GAP_AFTER_VOICE_MS = 450;
const TYPING_MS = 1400;

/** Chưa có tệp giọng đọc thì phụ đề đứng đủ lâu để đọc hết. */
export const readingMs = (text: string): number => Math.max(2600, 1100 + text.length * 62);

/** Tệp `<vụ>_intro_04.mp3` là giọng đọc của câu thứ 4. Thiếu tệp nào thì riêng câu đó chạy bằng chữ. */
export function voiceForLine(
  audio: readonly PublicPlayerAssetRef[] | undefined,
  index: number,
): PublicPlayerAssetRef | undefined {
  return audio?.find((asset) => Number(/-(\d+)$/.exec(asset.assetId)?.[1]) === index + 1);
}

export const isCinematicIntro = (lines: readonly IntroLine[]): boolean => lines.some((line) => line.scene);

const clockLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.max(1, Math.round(seconds)) % 60).padStart(2, '0')}`;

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
        <span className="truncate">Điện thoại của Thư – Ảnh</span>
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

function SearchWindow({ query, result }: { query: string; result?: UnlockedPlayerEvidenceDTO }) {
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(
      () => setTyped((count) => Math.min(query.length, count + 1)),
      TYPING_MS / query.length,
    );
    return () => window.clearInterval(timer);
  }, [query]);
  return (
    <div className="intro-pop absolute inset-x-[4%] top-[6%] mx-auto flex h-[70%] max-w-[900px] flex-col overflow-hidden rounded-[8px] bg-white font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_24px_60px_rgb(0_0_0/0.55)]">
      <p className="flex h-10 shrink-0 items-center gap-2 bg-[#eaeef3] px-3 text-sm">
        <WindowsIcon name="web" className="h-4.5 w-4.5" />
        Tìm kiếm – Trình duyệt
      </p>
      <div className="p-5 sm:p-8">
        <p className="flex min-h-12 items-center gap-3 rounded-full border border-[#b9c1ca] px-5 text-lg">
          <Search className="h-5 w-5 shrink-0 text-[#4f5a66]" aria-hidden="true" />
          <span className="truncate">
            {query.slice(0, typed)}
            <span className="intro-caret ml-px inline-block h-5 w-0.5 translate-y-1 bg-[#0067c0]" />
          </span>
        </p>
        {typed >= query.length && result && (
          <div className="story-line-enter mt-7">
            <p className="text-sm text-[#4f5a66]">{String((result.templateData as { url?: unknown } | undefined)?.url ?? '')}</p>
            <p className="mt-0.5 text-[22px] leading-8 text-[#1a4fb4]">{result.title}: {query}</p>
            <p className="mt-1 text-base leading-6">{result.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface LaptopIntroProps {
  sessionId: string;
  title: string;
  lines: readonly IntroLine[];
  audio?: readonly PublicPlayerAssetRef[];
  roomAsset?: PublicPlayerAssetRef;
  posterAsset?: PublicPlayerAssetRef;
  desktop: DesktopSetup;
  /** Tài liệu trong máy, để màn hình trong phim giống hệt màn hình lúc chơi. */
  items: readonly UnlockedPlayerEvidenceDTO[];
  locks: readonly PlayerDevice[];
  characters: readonly UnlockedPlayerEvidenceDTO[];
  /** Người chơi vừa bấm: lúc này trình duyệt mới cho bật toàn màn hình. */
  onStart: () => void;
  onDone: () => void;
}

/** Mở đầu như phim: mỗi câu một cảnh, có giọng đọc và phụ đề, rồi vào thẳng màn hình laptop. */
export function LaptopIntro({
  sessionId,
  title,
  lines,
  audio,
  roomAsset,
  posterAsset,
  desktop,
  items,
  locks,
  characters,
  onStart,
  onDone,
}: LaptopIntroProps) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [voiceOpened, setVoiceOpened] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const loadedRef = useRef(-1);
  const frameRef = useDialogFocus<HTMLDivElement>(onDone);
  const [roomUrl] = useState(() => (roomAsset ? getValidatedAssetDeliveryUrl(roomAsset) : null));
  const [posterUrl] = useState(() => (posterAsset ? getValidatedAssetDeliveryUrl(posterAsset) : null));

  const line = lines[index]!;
  const scene = line.scene ?? 'room';
  const isLast = index === lines.length - 1;
  const waiting = scene === 'voice' && !voiceOpened;
  const voice = voiceForLine(audio, index);
  const voiceUrl = voice ? getValidatedAssetDeliveryUrl(voice) : null;

  const goNext = () => {
    if (isLast || waiting) return;
    setPaused(false);
    setVoiceOpened(false);
    setVoiceSeconds(null);
    setIndex(index + 1);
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
      timer = window.setTimeout(() => goNextRef.current(), ms);
    };
    const readInstead = () => nextAfter(readingMs(line.text));
    const handleEnded = () => nextAfter(GAP_AFTER_VOICE_MS);
    if (voiceUrl) {
      player.addEventListener('ended', handleEnded);
      player.addEventListener('error', readInstead);
      if (loadedRef.current !== index) {
        loadedRef.current = index;
        player.src = voiceUrl;
      }
      player.play().catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) readInstead();
      });
    } else {
      readInstead();
    }
    return () => {
      window.clearTimeout(timer);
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
  const newDay = scene === 'photo' && photos.length > 1;
  const onLaptop = scene === 'desktop' || scene === 'photo' || scene === 'search';
  const sender = characters.find((item) => item.id === `char-${line.person}`)?.assets[0];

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

      {!onLaptop && (
        <AssetImage
          key={scene === 'poster' ? 'poster' : 'room'}
          src={scene === 'poster' ? posterUrl : roomUrl}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${scene === 'poster' ? 'intro-push-poster object-[78%_30%]' : started ? 'intro-push object-[62%_30%]' : 'object-[62%_30%]'}`}
          fallback={null}
        />
      )}

      {started && onLaptop && (
        <div inert className="intro-boot absolute inset-0 flex">
          <WindowsDesktop
            fullBleed
            sessionId={sessionId}
            setup={{ ...desktop, clock: clock ?? desktop.clock, goals: [], notices: [] }}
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
          {scene !== 'search' &&
            photos.map((entry, order) => (
              <PhotoWindow
                key={`${entry.evidence}-${entry.photo}`}
                {...photoOf(entry)}
                order={order}
                fresh={entry === line}
              />
            ))}
          {scene === 'search' && (
            <SearchWindow query={line.query ?? ''} result={items.find((item) => item.id === line.evidence)} />
          )}
          {scene === 'photo' && <div key={index} className="intro-flash absolute inset-0 bg-white" />}
          {newDay && <div key={`day-${index}`} className="intro-day absolute inset-0 bg-black" />}
        </div>
      )}

      {!onLaptop && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/60 to-transparent"
          aria-hidden="true"
        />
      )}

      {!started ? (
        <div className="relative z-10 flex h-full flex-col items-center justify-center bg-black/55 px-6 text-center">
          <h1 className="font-display text-[44px] leading-tight font-semibold sm:text-[64px]">{title}</h1>
          <p className="mt-4 flex items-center gap-2 text-base text-white/85">
            <Headphones className="h-5 w-5" aria-hidden="true" />
            Nên đeo tai nghe
          </p>
          <div className="mt-8 flex flex-col items-center gap-2">
            <Button autoFocus onClick={() => {
                onStart();
                setStarted(true);
              }}>
              <Play className="h-4 w-4" aria-hidden="true" />
              Bắt đầu
            </Button>
            <Button variant="ghost" className="text-white/85!" onClick={() => {
                onStart();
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

          {scene === 'voice' && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 pb-24 [&>*]:pointer-events-auto">
              <VoiceMessage
                name={line.speaker}
                avatarUrl={sender ? getValidatedAssetDeliveryUrl(sender) : null}
                heard={voiceOpened}
                playing={voiceOpened && !paused}
                seconds={voiceSeconds ?? readingMs(line.text) / 1000}
                onPlay={() => setVoiceOpened(true)}
              />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-5 px-5 pb-16 sm:pb-20">
            <p
              key={index}
              aria-live="polite"
              className="story-line-enter max-w-[820px] rounded-[6px] bg-black/75 px-4 py-2 text-center text-xl leading-8 text-balance empty:hidden sm:text-2xl sm:leading-9"
            >
              {waiting ? '' : line.text}
            </p>
            {isLast && (
              <Button autoFocus className="pointer-events-auto" onClick={onDone}>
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

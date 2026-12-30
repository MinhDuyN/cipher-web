import { useRef, useState } from 'react';
import { FileAudio, Maximize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';

const RATES = [0.75, 1, 1.25, 1.5];
const SKIP_S = 10;
const clock = (seconds: number) => {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
};
const toSeconds = (text: string) => text.split(':').map(Number).reduce((total, part) => total * 60 + (part || 0), 0);

/** Trình phát của Windows: ghi âm có lời bên cạnh, phim thì chiếm trọn khung. */
export function MediaPlayer({ name, asset, record }: {
  name: string;
  asset?: PlayerAssetRef;
  /** Bản ghi âm có gỡ băng; phim gửi trong tin nhắn thì không có. */
  record?: any;
}) {
  const mediaRef = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [length, setLength] = useState(0);
  const [rate, setRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const url = asset ? getValidatedAssetDeliveryUrl(asset) : null;
  const ready = Boolean(url) && !failed;
  const audio = record && record.kind !== 'video';
  const lines: unknown[][] = Array.isArray(record?.lines) ? record.lines : [];
  /** Bản nghe đã cắt bớt thì vị trí thật nằm ở phần tử thứ năm. */
  const startOf = (line: unknown[]) => (typeof line[4] === 'number' ? line[4] : toSeconds(String(line[0] ?? '')));
  const current = now > 0 ? lines.filter((line) => startOf(line) <= now + 0.05).length - 1 : -1;

  const seek = (seconds: number, play = false) => {
    const media = mediaRef.current;
    if (!media) return;
    media.currentTime = Math.max(0, Math.min(seconds, media.duration || seconds));
    setNow(media.currentTime);
    if (play) void media.play().catch(() => setFailed(true));
  };
  const toggle = () => {
    const media = mediaRef.current;
    if (!media) return;
    if (media.paused) void media.play().catch(() => setFailed(true));
    else media.pause();
  };
  const nextRate = () => {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length]!;
    setRate(next);
    if (mediaRef.current) mediaRef.current.playbackRate = next;
  };
  const changeVolume = (value: number, off: boolean) => {
    setVolume(value);
    setMuted(off);
    if (mediaRef.current) {
      mediaRef.current.volume = value;
      mediaRef.current.muted = off;
    }
  };
  const events = {
    ref: mediaRef,
    src: url ?? undefined,
    preload: 'metadata',
    onLoadedMetadata: () => setLength(mediaRef.current?.duration || 0),
    onTimeUpdate: () => setNow(mediaRef.current?.currentTime ?? 0),
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onError: () => setFailed(true),
  };
  const tool = 'flex h-11 min-w-11 shrink-0 items-center justify-center rounded-[6px] px-2 text-[15px] hover:bg-black/8 disabled:opacity-40';
  const slider = 'h-6 cursor-pointer accent-[#0067c0]';

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#f3f3f3] font-sans text-[#1b1f24]">
      {audio ? (
        <div className="flex min-h-0 flex-1 flex-col @2xl:flex-row">
          <div className="flex shrink-0 items-center gap-4 p-4 @2xl:w-[270px] @2xl:flex-col @2xl:items-start @2xl:p-6">
            {ready && <audio {...events} className="sr-only" />}
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[8px] bg-[linear-gradient(140deg,#8a5cc4,#4d2f86)] text-white shadow-[0_6px_16px_rgb(0_0_0/0.25)] @2xl:h-[222px] @2xl:w-[222px]">
              <FileAudio className="h-9 w-9 @2xl:h-20 @2xl:w-20" strokeWidth={1.4} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-lg leading-6 font-semibold break-words">{ht(name)}</h3>
              {record.device && <p className="mt-1.5 text-sm leading-5 text-[#4f5a66]">{ht(record.device)}</p>}
              {record.dur && <p className="mt-1.5 text-sm leading-5 text-[#4f5a66] tabular-nums">{ready && record.clipNote ? 'Tệp gốc dài' : 'Thời lượng'} {ht(record.dur)}</p>}
            </div>
          </div>
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-white px-3 py-4 @2xl:rounded-tl-[8px] @2xl:px-6">
            {ready && record.clipNote && <p className="mb-3 px-2 text-[15px] leading-[22px] text-[#4f5a66]">{ht(record.clipNote)}</p>}
            {!ready && <p className="mb-3 rounded-[6px] bg-[#fff4ce] px-3 py-2 text-[15px] leading-[22px]">Không phát được tệp này. Bên dưới là lời ghi lại.</p>}
            <ol>
              {lines.map((line, index) => {
                const time = String(line[0] ?? '');
                return (
                  <li key={index} aria-current={index === current ? 'true' : undefined} className={`flex items-start gap-2 rounded-[6px] px-2 py-1.5 text-base leading-[26px] ${index === current ? 'bg-[#e1eefb]' : ''}`}>
                    <button type="button" disabled={!ready || !time} onClick={() => seek(startOf(line), true)} aria-label={`Phát từ ${time}`} className="-my-2 h-11 w-14 shrink-0 rounded-[6px] text-left text-sm text-[#005aa8] tabular-nums enabled:hover:underline">{time}</button>
                    <p className={`min-w-0 flex-1 ${line[3] ? 'text-[#4f5a66]' : ''}`}>
                      {Boolean(line[1]) && <span className="mr-2 font-semibold">{ht(String(line[1]))}</span>}
                      {ht(String(line[2] ?? ''))}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center bg-black">
          {ready
            ? <video {...events} autoPlay playsInline onClick={toggle} className="max-h-full max-w-full" />
            : <p className="p-6 text-center text-white">Không phát được đoạn phim này.</p>}
        </div>
      )}
      <div className="shrink-0 border-t border-black/10 bg-[#f9f9f9] px-3 pt-2 pb-1.5">
        <div className="flex items-center gap-3 text-sm tabular-nums">
          <span>{clock(now)}</span>
          <input type="range" min={0} max={length || 1} step={0.1} value={now} disabled={!ready} onChange={(event) => seek(Number(event.target.value))} aria-label="Tua" aria-valuetext={clock(now)} className={`min-w-0 flex-1 ${slider}`} />
          <span>{length ? clock(length) : '--:--'}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-1 items-center">
            <button type="button" className={tool} disabled={!ready} onClick={() => changeVolume(volume, !muted)} aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}>
              {muted || volume === 0 ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
            </button>
            <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume} disabled={!ready} onChange={(event) => changeVolume(Number(event.target.value), false)} aria-label="Âm lượng" className={`w-24 @max-md:hidden ${slider}`} />
          </div>
          <button type="button" className={tool} disabled={!ready} onClick={() => seek(now - SKIP_S)} aria-label={`Lùi ${SKIP_S} giây`} title={`Lùi ${SKIP_S} giây`}><RotateCcw className="h-5 w-5" aria-hidden="true" /></button>
          <button type="button" disabled={!ready} onClick={toggle} aria-label={playing ? 'Tạm dừng' : 'Phát'} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0067c0] text-white hover:bg-[#005aa8] disabled:bg-[#a3acb5]">
            {playing ? <Pause className="h-5 w-5 fill-current" aria-hidden="true" /> : <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />}
          </button>
          <button type="button" className={tool} disabled={!ready} onClick={() => seek(now + SKIP_S)} aria-label={`Tới ${SKIP_S} giây`} title={`Tới ${SKIP_S} giây`}><RotateCw className="h-5 w-5" aria-hidden="true" /></button>
          <div className="flex flex-1 items-center justify-end">
            <button type="button" className={`${tool} tabular-nums`} disabled={!ready} onClick={nextRate} aria-label={`Tốc độ phát ${rate} lần`} title="Tốc độ phát">{String(rate).replace('.', ',')}×</button>
            {!audio && <button type="button" className={tool} disabled={!ready} onClick={() => void mediaRef.current?.requestFullscreen?.().catch(() => {})} aria-label="Xem toàn màn hình"><Maximize className="h-4.5 w-4.5" aria-hidden="true" /></button>}
          </div>
        </div>
      </div>
    </div>
  );
}

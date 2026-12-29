import { useContext, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Heart, Info, MoreHorizontal, Pause, Play, Share2, Trash2 } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { getPhotoFrame } from '../detectiveWorkspaceUtils';
import { SwipeHint } from './DocTable';
import { ht } from './highlight';
import { PreviewContext } from './paper';
import { PhotoInspector } from './PhotoInspector';

const DARK_FRAME =
  'overflow-hidden rounded-[6px] border border-hairline-strong bg-charcoal font-sans text-base leading-[26px] text-ink-primary shadow-paper';

function MissingImage({ text, className = 'text-ink-secondary' }: { text: string; className?: string }) {
  return (
    <div className={`flex aspect-[4/3] items-center justify-center p-6 text-center ${className}`}>
      {text}
    </div>
  );
}

/** Ảnh đang mở trong album của điện thoại. */
function PhoneScreen({ time, children }: { time?: string; children: ReactNode }) {
  return (
    <div className="rounded-[30px] border border-[#4a4d52] bg-[#0b0b0c] p-2 shadow-paper sm:p-2.5">
      <div className="overflow-hidden rounded-[22px] bg-black text-white">
        <span className="mx-auto mt-2 block h-2.5 w-2.5 rounded-full bg-[#26282b]" aria-hidden="true" />
        <div className="flex min-h-12 items-center gap-3 px-3 py-2 sm:px-4">
          <ChevronLeft className="h-6 w-6 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-center text-sm leading-5 font-medium tabular-nums">{ht(time)}</p>
          <MoreHorizontal className="h-6 w-6 shrink-0" aria-hidden="true" />
        </div>
        {children}
        <div className="flex justify-around px-4 pt-4 pb-3 text-white/80" aria-hidden="true">
          {[Share2, Heart, Info, Trash2].map((Icon, index) => (
            <Icon key={index} className="h-5 w-5" />
          ))}
        </div>
        <span className="mx-auto mb-2 block h-1 w-28 rounded-full bg-white/60" aria-hidden="true" />
      </div>
    </div>
  );
}

/** Ảnh lồng khung gỗ mặt kính, treo bằng dây trên vách nhà. */
function WallFrame({ children }: { children: ReactNode }) {
  const cord = 'M30 100 L50 14 L70 100';
  return (
    <div className="@container">
      <div className="photo-wall px-[6%] pt-5 pb-[9%]">
        <div className="relative h-10 sm:h-12" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
            {[
              { stroke: 'rgb(20 12 4 / 0.28)', width: 4, transform: 'translate(0.5 9)' },
              { stroke: '#4c3a24', width: 3 },
              { stroke: '#a58a5e', width: 1.6, dash: '3 2.5' },
            ].map(({ stroke, width, dash, transform }) => (
              <path
                key={stroke}
                d={cord}
                stroke={stroke}
                strokeWidth={width}
                strokeDasharray={dash}
                transform={transform}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          <span className="absolute top-0.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_28%,#d9d5cc,#77716a_45%,#3a3631)] shadow-[2px_5px_5px_rgb(20_12_4/0.55)]" />
        </div>
        <div className="photo-wood photo-hung">
          <div className="photo-mat relative p-[4.5%]">
            <div className="photo-print">{children}</div>
            <span className="photo-glass" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Ảnh in viền trắng; `frame` trong dữ liệu đổi thành khung treo tường hoặc màn hình điện thoại.
 * `tags` chỉ là ghi chú cho người viết vụ án, không hiện: người chơi tự nhìn ảnh.
 */
export function Photo({ data, assetUrl }: { data: any; assetUrl?: string | null }) {
  const photo = data?.p ?? data;
  const frame = getPhotoFrame(photo);
  const rawImage = (
    <AssetImage
      src={assetUrl ?? null}
      alt={photo?.desc ?? photo?.title ?? 'Ảnh hiện trường'}
      className="block h-auto w-full"
      fallback={
        <MissingImage
          text={photo?.desc ?? 'Ảnh tư liệu hiện không khả dụng'}
          className={frame === 'dien-thoai' ? 'text-white/80' : 'bg-paper-white text-paper-ink-soft'}
        />
      }
    />
  );
  const image = (
    <PhotoInspector
      exif={photo?.exif}
      inspectable={photo?.inspectable}
      revealOverlay={photo?.revealOverlay}
    >
      {rawImage}
    </PhotoInspector>
  );

  if (frame) {
    const isPhone = frame === 'dien-thoai';
    return (
      <figure className="space-y-3 font-sans text-base leading-[26px]">
        {isPhone ? <PhoneScreen time={photo?.time}>{image}</PhoneScreen> : <WallFrame>{image}</WallFrame>}
        <figcaption className="rounded-[2px] bg-paper-white px-4 py-3 text-paper-ink shadow-card">
          <p className="font-semibold">{ht(photo?.title)}</p>
          {!isPhone && photo?.time && (
            <p className="font-mono text-sm text-paper-ink-soft">{ht(photo.time)}</p>
          )}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="rounded-[2px] bg-paper-white p-2.5 font-sans text-base leading-[26px] text-paper-ink shadow-paper sm:p-4">
      <div className="bg-paper-ink/10">{image}</div>
      <figcaption className="px-1.5 pt-4 pb-2 sm:px-2">
        <p className="font-semibold">{ht(photo?.title)}</p>
        {photo?.time && (
          <p className="font-mono text-sm text-paper-ink-soft tabular-nums">{ht(photo.time)}</p>
        )}
      </figcaption>
    </figure>
  );
}

/** Một khung hình camera: giờ và tên camera nằm trên hình như đầu ghi xuất ra. */
export function CctvImage({
  src,
  cam,
  time,
  alt = `${cam ?? ''} · ${time ?? ''}`,
  className = 'block h-auto w-full',
}: {
  src: string | null;
  cam?: string;
  time?: string;
  alt?: string;
  className?: string;
}) {
  return (
    <div className="ev-cctv">
      <AssetImage
        src={src}
        alt={alt}
        className={className}
        fallback={<MissingImage text="Không có tín hiệu hình" className="font-mono text-white/75" />}
      />
      <span className="ev-osd top-[3cqw] left-[3cqw] tabular-nums">{ht(time)}</span>
      <span className="ev-osd right-16 bottom-[3cqw] left-[3cqw]">{ht(cam)}</span>
    </div>
  );
}

/** Vị trí của giờ `HH:MM` trên thanh 24 giờ, tính theo phần trăm. */
function dayPercent(time: unknown): number | null {
  const match = /\b(\d{1,2}):(\d{2})/.exec(String(time ?? ''));
  return match ? ((Number(match[1]) * 60 + Number(match[2])) / 1440) * 100 : null;
}

function DayTimeline({ times }: { times: readonly unknown[] }) {
  const marks = times.map(dayPercent).filter((value): value is number => value !== null);
  if (marks.length === 0) return null;
  return (
    <div className="border-t border-white/15 px-5 pt-3 pb-2" aria-hidden="true">
      <div className="relative h-4 bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.45)_0_1px,transparent_1px_calc(100%/24))] bg-white/10">
        {marks.map((left, index) => (
          <span
            key={index}
            className="absolute -top-1 h-6 w-0.5 -translate-x-1/2 bg-[#ffb52e]"
            style={{ left: `${left}%` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between font-mono text-xs text-white/70 tabular-nums select-none">
        {['00:00', '06:00', '12:00', '18:00', '24:00'].map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export function CameraFrames({
  data,
  assets,
  activePage,
  expandedFrames,
}: {
  data: any;
  assets: readonly PlayerAssetRef[];
  activePage?: number | null;
  expandedFrames?: boolean;
}) {
  const record = data?.data ?? data;
  const camera = record?.cam ?? record;
  const blocks: any[] = camera?.blocks ?? [];
  const allFrames = blocks
    .filter((block) => block.t === 'frame')
    .map((frame, index) => ({ frame, asset: assets[index], index }));
  const logs = blocks.filter((block) => block.t === 'log');
  const single = typeof activePage === 'number' ? allFrames[activePage] : undefined;
  const frames = single ? [single] : allFrames;
  const showLogs = !single || activePage === allFrames.length - 1;

  return (
    <section className="overflow-hidden rounded-[6px] border border-[#33383d] bg-[#101315] font-sans text-base leading-[26px] text-[#eceff1] shadow-paper">
      <header className="flex flex-wrap items-center justify-between gap-x-4 bg-[#1d2226] px-4 py-2 text-sm leading-[22px]">
        <span className="font-semibold">{ht(camera?.app ?? 'Đầu ghi camera')}</span>
        <span className="text-white/75">Xem lại · {allFrames.length} khung hình</span>
      </header>
      <div
        className={
          expandedFrames || frames.length === 1
            ? 'space-y-1 bg-black'
            : 'grid items-start gap-1 bg-black sm:grid-cols-2'
        }
      >
        {frames.map(({ frame, asset, index }) => (
          <figure key={index} className="h-full bg-[#101315]">
            <PhotoInspector
              exif={frame.exif}
              inspectable={frame.inspectable}
              revealOverlay={frame.revealOverlay}
            >
              <CctvImage src={getValidatedAssetDeliveryUrl(asset)} cam={frame.cam} time={frame.time} />
            </PhotoInspector>
            {frame.corner && <figcaption className="px-4 py-3">{ht(frame.corner)}</figcaption>}
          </figure>
        ))}
      </div>
      <DayTimeline times={frames.map(({ frame }) => frame.time)} />
      {showLogs &&
        logs.map((log, logIndex) => (
          <section key={logIndex} className="border-t border-white/15">
            <h3 className="bg-[#1d2226] px-4 py-2.5 font-semibold">{ht(log.title)}</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left">
                <tbody>
                  {log.rows?.map((row: string[], rowIndex: number) => (
                    <tr key={rowIndex} className="border-b border-white/10">
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className={`px-4 py-2 align-top ${
                            cellIndex === 0 ? 'font-mono text-[15px] whitespace-nowrap tabular-nums' : ''
                          }`}
                        >
                          {ht(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 pb-3">
              <SwipeHint />
              {log.note && <p className="pt-3 text-white/75">{ht(log.note)}</p>}
            </div>
          </section>
        ))}
    </section>
  );
}

/** Phần lớn điện thoại và máy quay ghi 25–30 hình một giây. */
const VIDEO_FRAME_SECONDS = 1 / 25;
const SLOW_RATE = 0.25;
const SPEED_RATES = [0.75, 1, 1.25] as const;
const WAVEFORM_BARS = [
  24, 42, 65, 38, 78, 92, 54, 40, 72, 86, 60, 32, 48, 84,
  96, 68, 44, 58, 76, 88, 52, 36, 64, 74, 46, 56, 38, 28,
] as const;
const VIDEO_TOOL =
  'inline-flex min-h-11 items-center gap-1.5 rounded-md border border-control px-3 text-sm font-medium hover:border-accent hover:bg-slate-hover';

function parseTranscriptSeconds(value: string): number {
  const parts = value.split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

function formatSeconds(value: number): string {
  const safe = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AudioVideoTranscript({
  data,
  assets,
}: {
  data: any;
  assets: readonly PlayerAssetRef[];
}) {
  const mediaRef = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rateIndex, setRateIndex] = useState(1);
  const [slow, setSlow] = useState(false);
  const isPreview = useContext(PreviewContext);
  const record = data?.m ?? data?.data?.m ?? data;
  const isVideo = record?.kind === 'video';
  const asset = assets.find((item) => item.category === 'audio') ?? assets[0];
  const url = asset ? getValidatedAssetDeliveryUrl(asset) : null;
  const playable = Boolean(url) && !failed;
  const lines: unknown[][] = Array.isArray(record?.lines) ? record.lines : [];
  const rate = SPEED_RATES[rateIndex] ?? 1;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  /** Bản nghe đã cắt bớt thì dòng ghi thêm vị trí thật (giây) ở phần tử thứ năm. */
  const startOf = (line: unknown[] | undefined): number =>
    typeof line?.[4] === 'number' ? line[4] : parseTranscriptSeconds(String(line?.[0] ?? ''));
  const currentLine = currentTime > 0 ? lines.filter((line) => startOf(line) <= currentTime + 0.05).length - 1 : -1;

  const playFrom = (seconds: number) => {
    const media = mediaRef.current;
    if (!media) return;
    media.currentTime = seconds;
    setCurrentTime(seconds);
    void media.play().catch(() => {});
  };

  /** Dừng lại rồi nhích đúng một khung hình, để soi lúc sự việc vừa bắt đầu. */
  const stepFrame = (direction: 1 | -1) => {
    const media = mediaRef.current;
    if (!media) return;
    media.pause();
    media.currentTime = Math.max(0, media.currentTime + direction * VIDEO_FRAME_SECONDS);
  };
  const toggleSlow = () => {
    if (mediaRef.current) mediaRef.current.playbackRate = slow ? 1 : SLOW_RATE;
    setSlow(!slow);
  };
  const togglePlay = () => {
    const media = mediaRef.current;
    if (!media) return;
    if (media.paused) void media.play().catch(() => {});
    else media.pause();
  };
  const handleScrub = (nextTime: number) => {
    setCurrentTime(nextTime);
    if (mediaRef.current) mediaRef.current.currentTime = nextTime;
  };
  const cycleSpeed = () => {
    const nextIndex = (rateIndex + 1) % SPEED_RATES.length;
    setRateIndex(nextIndex);
    if (mediaRef.current) mediaRef.current.playbackRate = SPEED_RATES[nextIndex] ?? 1;
  };

  const player = {
    ref: mediaRef,
    controls: true,
    preload: 'metadata',
    src: url ?? undefined,
    onError: () => setFailed(true),
  };

  return (
    <section className={`${DARK_FRAME} mx-auto w-full max-w-[680px]`}>
      <header className="space-y-3 border-b border-hairline-strong px-4 py-4 sm:px-6">
        <h2 className="font-semibold">{ht(record?.title)}</h2>
        {!isPreview && playable ? (
          isVideo ? (
            <>
              <video {...player} playsInline className="w-full rounded-[4px] bg-black" />
              <div role="group" aria-label="Tua chậm" className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => stepFrame(-1)} className={VIDEO_TOOL}>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Lùi 1 khung
                </button>
                <button type="button" onClick={() => stepFrame(1)} className={VIDEO_TOOL}>
                  Tới 1 khung
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={toggleSlow} aria-pressed={slow} className={`${VIDEO_TOOL} aria-pressed:border-accent aria-pressed:text-accent-soft`}>
                  Chậm 1/4
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-[6px] border border-hairline-strong bg-obsidian px-3 py-2.5 sm:px-4">
              <audio
                ref={mediaRef}
                preload="metadata"
                src={url ?? undefined}
                onError={() => setFailed(true)}
                onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                className="sr-only"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? 'Tạm dừng ghi âm' : 'Phát ghi âm'}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/70 bg-accent/15 text-accent-soft hover:bg-accent hover:text-on-accent"
                >
                  {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5 pl-0.5" aria-hidden="true" />}
                </button>
                <div className="relative flex h-11 min-w-[140px] flex-1 items-center gap-[3px]" aria-hidden="true">
                  {WAVEFORM_BARS.map((height, barIndex) => {
                    const threshold = ((barIndex + 1) / WAVEFORM_BARS.length) * 100;
                    const active = progressPct >= threshold - 1.5 && currentTime > 0;
                    return (
                      <span
                        key={barIndex}
                        className={`flex-1 rounded-full transition-colors ${active ? 'bg-accent' : 'bg-control/50'}`}
                        style={{ height: `${Math.max(18, Math.round(height * 0.85))}%` }}
                      />
                    );
                  })}
                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 100}
                    step={0.1}
                    value={duration > 0 ? currentTime : 0}
                    onChange={(event) => handleScrub(Number(event.target.value))}
                    aria-label="Tua đoạn ghi âm"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>
                <span className="shrink-0 font-mono text-xs text-ink-secondary tabular-nums">
                  {formatSeconds(currentTime)} / {duration > 0 ? formatSeconds(duration) : (record?.dur ?? '--:--')}
                </span>
                <button
                  type="button"
                  onClick={cycleSpeed}
                  aria-label="Tốc độ phát"
                  className="inline-flex min-h-11 min-w-12 shrink-0 items-center justify-center rounded-md border border-control px-2 font-mono text-xs font-semibold text-accent-soft hover:border-accent hover:bg-slate-hover"
                >
                  {rate}×
                </button>
              </div>
            </div>
          )
        ) : isPreview ? (
          // Thẻ thu nhỏ không tải tệp, nên chỉ vẽ khung phát thay vì báo thiếu tệp.
          <div className={`flex items-center justify-center rounded-[4px] bg-black text-white/80 ${isVideo ? 'aspect-video' : 'h-14'}`}>
            <Play className="h-12 w-12" aria-hidden="true" />
          </div>
        ) : (
          <p className="rounded-[4px] border border-hairline-strong bg-obsidian px-4 py-3 text-ink-secondary">
            {failed
              ? 'Tệp ghi không tải được. Hãy đọc bản gỡ băng bên dưới.'
              : 'Chưa có tệp phát. Hãy đọc bản gỡ băng bên dưới.'}
          </p>
        )}
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm leading-[22px]">
          {[
            [playable && record?.clipNote ? 'Tệp gốc dài' : 'Thời lượng', record?.dur],
            ['Nguồn', record?.device],
          ]
            .filter(([, value]) => Boolean(value))
            .map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <dt className="shrink-0 text-ink-muted">{label}</dt>
                <dd className="font-mono">{ht(value)}</dd>
              </div>
            ))}
        </dl>
        {playable && record?.clipNote && <p className="text-sm leading-[22px] text-ink-secondary">{ht(record.clipNote)}</p>}
      </header>
      <ol className="px-2 py-2 sm:px-4">
        {lines.map((line, index) => {
          const time = String(line?.[0] ?? '');
          const speaker = String(line?.[1] ?? '');
          const isNote = Boolean(line?.[3]);
          return (
            <li
              key={index}
              aria-current={index === currentLine ? 'true' : undefined}
              className={`flex items-start gap-1 rounded-md py-1.5 ${index === currentLine ? 'bg-accent/15' : ''}`}
            >
              {/* Chỉ mốc giờ là nút, để lời thoại vẫn bôi đen và tô sáng được. */}
              {!isPreview && playable && time ? (
                <button
                  type="button"
                  onClick={() => playFrom(startOf(line))}
                  aria-label={`Phát từ ${time}`}
                  className="-my-2 h-11 w-16 shrink-0 rounded-md font-mono text-sm text-accent-soft underline decoration-accent/50 underline-offset-4 hover:bg-slate-hover"
                >
                  {time}
                </button>
              ) : (
                <span className="w-16 shrink-0 text-center font-mono text-sm leading-[26px] text-accent-soft">
                  {ht(time)}
                </span>
              )}
              <div className="min-w-0 flex-1 pr-2">
                {speaker && <p className="text-sm leading-[26px] font-semibold text-accent-soft">{ht(speaker)}</p>}
                <p className={isNote ? 'text-ink-secondary italic' : ''}>{ht(line?.[2])}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

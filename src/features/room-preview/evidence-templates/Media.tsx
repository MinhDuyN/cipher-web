import { useRef, useState } from 'react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { SwipeHint } from './DocTable';
import { ht } from './highlight';

const DARK_FRAME =
  'overflow-hidden rounded-[6px] border border-hairline-strong bg-charcoal font-sans text-base leading-[26px] text-ink-primary shadow-paper';

function MissingImage({ text, className = 'text-ink-secondary' }: { text: string; className?: string }) {
  return (
    <div className={`flex aspect-[4/3] items-center justify-center p-6 text-center ${className}`}>
      {text}
    </div>
  );
}

/** Ảnh in viền trắng, thẻ số vàng kiểu thẻ hiện trường. */
export function Photo({ data, assetUrl }: { data: any; assetUrl?: string | null }) {
  const photo = data?.p ?? data;
  const tags = (Array.isArray(photo?.tags) ? photo.tags : []).map((tag: any) =>
    Array.isArray(tag)
      ? { n: tag[0], x: tag[1], y: tag[2], label: tag[3] }
      : { n: tag?.n, x: tag?.x, y: tag?.y, label: tag?.label },
  );
  const marker =
    'flex items-center justify-center rounded-[4px] border-2 border-black bg-[#f7cd16] font-mono font-bold text-black';
  return (
    <figure className="rounded-[2px] bg-paper-white p-2.5 font-sans text-base leading-[26px] text-paper-ink shadow-paper sm:p-4">
      <div className="relative bg-paper-ink/10">
        <AssetImage
          src={assetUrl ?? null}
          alt={photo?.desc ?? photo?.title ?? 'Ảnh hiện trường'}
          className="block h-auto w-full"
          fallback={
            <MissingImage
              text={photo?.desc ?? 'Ảnh tư liệu hiện không khả dụng'}
              className="text-paper-ink-soft"
            />
          }
        />
        {tags.map((tag: any, index: number) => (
          <span
            key={index}
            className={`absolute h-7 min-w-7 -translate-x-1/2 -translate-y-1/2 px-1 text-sm shadow-card ${marker}`}
            style={{ left: `${tag.x}%`, top: `${tag.y}%` }}
          >
            {tag.n}
          </span>
        ))}
      </div>
      <figcaption className="space-y-3 px-1.5 pt-4 pb-2 sm:px-2">
        <div className="border-b border-paper-ink/25 pb-3">
          <p className="font-semibold">{ht(photo?.title)}</p>
          {photo?.time && (
            <p className="font-mono text-sm text-paper-ink-soft tabular-nums">{ht(photo.time)}</p>
          )}
        </div>
        {tags.length > 0 && (
          <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {tags.map((tag: any, index: number) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className={`mt-px h-6 min-w-6 shrink-0 px-1 text-xs ${marker}`}>{tag.n}</span>
                <span className="min-w-0">{ht(tag.label)}</span>
              </li>
            ))}
          </ol>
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
            <CctvImage src={getValidatedAssetDeliveryUrl(asset)} cam={frame.cam} time={frame.time} />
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

function parseTranscriptSeconds(value: string): number {
  const parts = value.split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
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
  const record = data?.m ?? data?.data?.m ?? data;
  const isVideo = record?.kind === 'video';
  const asset = assets.find((item) => item.category === 'audio') ?? assets[0];
  const url = asset ? getValidatedAssetDeliveryUrl(asset) : null;
  const playable = Boolean(url) && !failed;
  const lines: unknown[][] = Array.isArray(record?.lines) ? record.lines : [];

  const playFrom = (time: string) => {
    const media = mediaRef.current;
    if (!media) return;
    media.currentTime = parseTranscriptSeconds(time);
    void media.play().catch(() => {});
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
        {playable ? (
          isVideo ? (
            <video {...player} className="w-full rounded-[4px] bg-black" />
          ) : (
            <audio {...player} className="w-full" />
          )
        ) : (
          <p className="rounded-[4px] border border-hairline-strong bg-obsidian px-4 py-3 text-ink-secondary">
            {failed
              ? 'Tệp ghi không tải được. Hãy đọc bản gỡ băng bên dưới.'
              : 'Chưa có tệp phát. Hãy đọc bản gỡ băng bên dưới.'}
          </p>
        )}
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm leading-[22px]">
          {[
            ['Thời lượng', record?.dur],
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
      </header>
      <ol className="px-2 py-2 sm:px-4">
        {lines.map((line, index) => {
          const time = String(line?.[0] ?? '');
          const speaker = String(line?.[1] ?? '');
          const isNote = Boolean(line?.[3]);
          return (
            <li key={index} className="flex items-start gap-1 py-1.5">
              {/* Chỉ mốc giờ là nút, để lời thoại vẫn bôi đen và tô sáng được. */}
              {playable && time ? (
                <button
                  type="button"
                  onClick={() => playFrom(time)}
                  aria-label={`Phát từ ${time}`}
                  className="-my-2 h-11 w-16 shrink-0 rounded-md font-mono text-sm text-brass-soft underline decoration-brass/50 underline-offset-4 hover:bg-slate-hover"
                >
                  {time}
                </button>
              ) : (
                <span className="w-16 shrink-0 text-center font-mono text-sm leading-[26px] text-brass-soft">
                  {ht(time)}
                </span>
              )}
              <div className="min-w-0 flex-1 pr-2">
                {speaker && <p className="text-sm leading-[26px] font-semibold text-brass-soft">{ht(speaker)}</p>}
                <p className={isNote ? 'text-ink-secondary italic' : ''}>{ht(line?.[2])}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

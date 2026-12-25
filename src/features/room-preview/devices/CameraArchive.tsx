import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Minus, Pause, Pin, Play, Plus, SkipBack, SkipForward } from 'lucide-react';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { CctvImage } from '../evidence-templates/Media';
import { ht } from '../evidence-templates/highlight';
import { eventAt, formatMinute, readCameraArchive } from './deviceData';

const PLAY_STEP_MS = 1800;
const ZOOMS = [1, 1.5, 2, 3];

interface CameraArchiveProps {
  data: unknown;
  assets: readonly PlayerAssetRef[];
  isPinned: boolean;
  /** Ghim cả tài liệu camera lên bảng. */
  onSaveFrame: () => void;
}

/** Kho camera: chọn camera, chọn ngày, kéo thanh giờ, phát từng mốc và phóng to khung hình. */
export function CameraArchive({ data, assets, isPinned, onSaveFrame }: CameraArchiveProps) {
  const { app, channels } = readCameraArchive(data);
  const [channelIndex, setChannelIndex] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [minute, setMinute] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(0);
  const screenRef = useRef<HTMLDivElement>(null);

  const channel = channels[channelIndex];
  const day = channel?.days.find((entry) => entry.date === date) ?? channel?.days[0];
  const events = day?.events ?? [];
  const first = events[0]?.minute ?? 0;
  const last = events.at(-1)?.minute ?? 0;
  const start = Math.max(0, first - 15);
  const end = Math.min(1439, last + 15);
  const now = minute ?? start;
  const index = eventAt(events, now);
  const event = events[index];

  useEffect(() => {
    if (!playing) return;
    const next = events[index + 1];
    if (!next) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setMinute(next.minute), PLAY_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, events]);

  if (!channel || !day) {
    return <p className="p-6 text-white/80">Kho camera chưa có dữ liệu.</p>;
  }

  const jump = (target: number) => {
    setPlaying(false);
    const next = events[target];
    if (next) setMinute(next.minute);
  };
  const choose = (nextChannel: number, nextDate: string | null) => {
    setPlaying(false);
    setChannelIndex(nextChannel);
    setDate(nextDate);
    setMinute(null);
    setZoom(0);
  };
  const percent = (value: number) => ((value - start) / Math.max(1, end - start)) * 100;
  const chip = (active: boolean) =>
    `min-h-11 rounded-md border px-3 text-left text-[15px] leading-5 ${active ? 'border-[#ffb52e] bg-[#ffb52e] font-semibold text-[#14181d]' : 'border-white/30 text-white hover:border-white/70 hover:bg-white/10'}`;
  const tool =
    'flex h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-white hover:bg-white/15 disabled:opacity-40';

  return (
    <div className="flex min-h-full flex-col bg-[#101315] font-sans text-base leading-6 text-[#eceff1] lg:h-full lg:min-h-0 lg:flex-row">
      <aside className="shrink-0 space-y-4 border-b border-white/15 bg-[#171b1e] p-4 lg:w-[250px] lg:overflow-y-auto lg:border-r lg:border-b-0">
        <h2 className="text-sm leading-5 font-semibold text-white/80">{app}</h2>
        <div role="group" aria-label="Chọn camera" className="grid gap-2">
          {channels.map((entry, entryIndex) => (
            <button
              key={entry.name}
              type="button"
              aria-pressed={entryIndex === channelIndex}
              onClick={() => choose(entryIndex, null)}
              className={chip(entryIndex === channelIndex)}
            >
              {entry.name}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Chọn ngày" className="flex flex-wrap gap-2">
          {channel.days.map((entry) => (
            <button
              key={entry.date}
              type="button"
              aria-pressed={entry === day}
              onClick={() => choose(channelIndex, entry.date)}
              className={`${chip(entry === day)} tabular-nums`}
            >
              {entry.date}
            </button>
          ))}
        </div>
        {day.note && <p className="text-sm leading-[22px] text-white/75">{ht(day.note)}</p>}
      </aside>

      <section aria-label="Màn hình phát" className="flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-y-auto">
        <div ref={screenRef} className="max-h-[56dvh] shrink-0 overflow-auto bg-black">
          <div style={{ width: `${(ZOOMS[zoom] ?? 1) * 100}%` }}>
            {event?.frame !== undefined ? (
              <CctvImage
                src={getValidatedAssetDeliveryUrl(assets[event.frame])}
                cam={channel.name}
                time={`${day.date} ${event.clock}`}
                className="block aspect-video h-auto w-full object-cover"
              />
            ) : (
              <div className="flex aspect-video items-center justify-center p-6 text-center font-mono text-[15px] text-white/75">
                {event ? 'Mốc này chỉ còn nhật ký, không còn hình.' : 'Kéo thanh giờ hoặc bấm phát để xem.'}
              </div>
            )}
          </div>
        </div>

        <div className="px-4 pt-3">
          <p aria-live="polite" className="min-h-[52px] text-[15px] leading-[26px]">
            <span className="mr-3 font-mono font-semibold text-[#ffb52e] tabular-nums">{event?.clock ?? formatMinute(now)}</span>
            {event ? ht(event.scene || event.text) : 'Chưa có chuyển động.'}
            {event?.note && <span className="text-white/75"> · {ht(event.note)}</span>}
          </p>
          <div className="relative mt-1">
            <div className="relative h-3 rounded-[2px] bg-white/15" aria-hidden="true">
              {events.map((entry) => (
                <span
                  key={entry.minute}
                  className={`absolute top-0 h-3 w-1 -translate-x-1/2 rounded-[1px] ${entry.frame === undefined ? 'bg-white/60' : 'bg-[#ffb52e]'}`}
                  style={{ left: `${percent(entry.minute)}%` }}
                />
              ))}
            </div>
            <input
              type="range"
              min={start}
              max={end}
              value={now}
              onChange={(change) => {
                setPlaying(false);
                setMinute(Number(change.target.value));
              }}
              aria-label="Thanh giờ"
              aria-valuetext={formatMinute(now)}
              className="h-11 w-full accent-[#ffb52e]"
            />
            <div className="-mt-1 flex justify-between font-mono text-[13px] text-white/75 tabular-nums" aria-hidden="true">
              <span>{formatMinute(start)}</span>
              <span>{formatMinute(end)}</span>
            </div>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1 border-b border-white/15 pb-3">
            <button type="button" className={tool} onClick={() => jump(index - 1)} disabled={index <= 0} aria-label="Mốc trước">
              <SkipBack className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={tool}
              onClick={() => {
                if (!playing && index >= events.length - 1) setMinute(start);
                setPlaying((value) => !value);
              }}
              aria-label={playing ? 'Dừng' : 'Phát từng mốc'}
            >
              {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              className={tool}
              onClick={() => jump(index + 1)}
              disabled={index >= events.length - 1}
              aria-label="Mốc sau"
            >
              <SkipForward className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="mx-1 h-6 w-px bg-white/25" aria-hidden="true" />
            <button type="button" className={tool} onClick={() => setZoom((value) => Math.max(0, value - 1))} disabled={zoom === 0} aria-label="Thu nhỏ hình">
              <Minus className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="min-w-12 text-center font-mono text-sm tabular-nums">{(ZOOMS[zoom] ?? 1) * 100}%</span>
            <button
              type="button"
              className={tool}
              onClick={() => setZoom((value) => Math.min(ZOOMS.length - 1, value + 1))}
              disabled={zoom === ZOOMS.length - 1}
              aria-label="Phóng to hình"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
            {event?.frame !== undefined && (
              <button type="button" className={`${tool} ml-auto border border-white/40 px-4 font-semibold`} onClick={onSaveFrame} disabled={isPinned}>
                <Pin className="h-4 w-4" aria-hidden="true" />
                {isPinned ? 'Đã ghim' : 'Lưu khung'}
              </button>
            )}
          </div>
        </div>

        <ol className="px-2 py-2">
          {events.map((entry, entryIndex) => (
            <li key={entry.minute}>
              <button
                type="button"
                onClick={() => {
                  jump(entryIndex);
                  screenRef.current?.scrollIntoView({ block: 'nearest' });
                }}
                aria-current={entryIndex === index ? 'true' : undefined}
                className={`flex min-h-11 w-full items-baseline gap-4 rounded-md px-3 py-2 text-left text-[15px] leading-[22px] ${entryIndex === index ? 'bg-white/15' : 'hover:bg-white/10'}`}
              >
                <span className="shrink-0 font-mono text-[#ffb52e] tabular-nums">{entry.clock}</span>
                <span className="min-w-0">
                  {entry.text || 'Chuyển động'}
                  {entry.note && <span className="text-white/75"> · {entry.note}</span>}
                </span>
                {entry.frame !== undefined && (
                  <span className="ml-auto flex shrink-0 items-center gap-1.5 self-center text-sm text-white/75">
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    Có hình
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

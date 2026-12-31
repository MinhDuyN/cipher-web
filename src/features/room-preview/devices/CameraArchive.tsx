import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Minus, Pause, Pin, Play, Plus, SkipBack, SkipForward } from 'lucide-react';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { CctvImage } from '../evidence-templates/Media';
import { ht } from '../evidence-templates/highlight';
import { eventAt, formatMinute, readCameraArchive } from './deviceData';

const PLAY_STEP_MS = 1800;
export const ZOOMS = [1, 1.5, 2, 3];

interface CameraArchiveProps {
  data: unknown;
  assets: readonly PlayerAssetRef[];
  isPinned: boolean;
  /** Ghim cả tài liệu camera lên bảng. Vụ không có bảng thì không có nút này. */
  onSaveFrame?: () => void;
}

/** Camera, ngày và phút đang xem. Phát thì nhảy lần lượt qua từng mốc. */
export function useCameraPlayback(data: unknown) {
  const { app, channels } = readCameraArchive(data);
  const [channelIndex, setChannelIndex] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [minute, setMinute] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(0);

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
  const togglePlay = () => {
    if (!playing && index >= events.length - 1) setMinute(start);
    setPlaying((value) => !value);
  };
  const seek = (target: number) => {
    setPlaying(false);
    setMinute(target);
  };
  const percent = (value: number) => ((value - start) / Math.max(1, end - start)) * 100;
  return { app, channels, channel, channelIndex, day, events, event, index, start, end, now, playing, zoom, setZoom, jump, choose, togglePlay, seek, percent };
}

/** Kho camera: chọn camera, chọn ngày, kéo thanh giờ, phát từng mốc và phóng to khung hình. */
export function CameraArchive({ data, assets, isPinned, onSaveFrame }: CameraArchiveProps) {
  const { app, channels, channel, channelIndex, day, events, event, index, start, end, now, playing, zoom, setZoom, jump, choose, togglePlay, seek, percent } = useCameraPlayback(data);
  const screenRef = useRef<HTMLDivElement>(null);
  if (!channel || !day) {
    return <p className="p-6 text-white/80">Kho camera chưa có dữ liệu.</p>;
  }

  const chip = (active: boolean) =>
    `min-h-11 rounded-[4px] border px-3 text-left font-mono text-sm leading-5 ${active ? 'border-[#ffb52e] bg-[#ffb52e] font-semibold text-[#14181d]' : 'border-white/30 text-white hover:border-white/70 hover:bg-white/10'}`;
  /** Nút bấm nổi trên mặt đầu ghi. */
  const tool =
    'flex h-11 min-w-11 items-center justify-center gap-2 rounded-[6px] border border-black/60 bg-[linear-gradient(#5a6169,#383e44)] px-2 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_2px_3px_rgb(0_0_0/0.5)] hover:brightness-125 active:translate-y-px active:shadow-none disabled:opacity-40 disabled:hover:brightness-100';
  const stamp = `${day.date} ${event?.clock ?? formatMinute(now)}`;
  const scale = ZOOMS[zoom] ?? 1;

  return (
    <div className="flex h-full min-h-0 flex-col font-sans text-base leading-6 text-[#eceff1]">
      <div className="min-h-0 flex-1 overflow-y-auto border-[6px] border-[#16191c] bg-[#0c0f10] shadow-[0_0_0_2px_#5c636b] md:rounded-[10px] md:border-[14px] lg:flex lg:overflow-hidden">
        <section aria-label="Màn hình phát" className="flex min-w-0 flex-col lg:min-h-0 lg:flex-1">
          <div
            ref={screenRef}
            className="aspect-video shrink-0 overflow-auto bg-black [container-type:size] lg:aspect-auto lg:min-h-0 lg:flex-1 lg:shrink"
          >
            <div className="mx-auto" style={{ width: `calc(min(100cqw, 177.78cqh) * ${scale})` }}>
              {event?.frame !== undefined ? (
                <CctvImage
                  src={getValidatedAssetDeliveryUrl(assets[event.frame])}
                  cam={channel.name}
                  time={stamp}
                  className="block aspect-video h-auto w-full object-cover"
                />
              ) : (
                <div className="relative flex aspect-video items-center justify-center bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.05)_0_1px,transparent_1px_4px),radial-gradient(#23292c,#0a0c0d)] p-6 text-center font-mono text-[15px] text-white/85">
                  <span className="absolute top-3 left-4 text-sm">{channel.name}</span>
                  <span className="absolute right-4 bottom-3 text-sm tabular-nums">{stamp}</span>
                  {event ? 'Mốc này chỉ còn nhật ký, không còn hình.' : 'Kéo thanh giờ hoặc bấm phát để xem.'}
                </div>
              )}
            </div>
          </div>
          <div className="px-4 pt-3">
            <p aria-live="polite" className="min-h-[52px] text-[15px] lg:min-h-[78px] leading-[26px]">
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
                onChange={(change) => seek(Number(change.target.value))}
                aria-label="Thanh giờ"
                aria-valuetext={formatMinute(now)}
                className="h-11 w-full accent-[#ffb52e]"
              />
              <div className="-mt-1 flex justify-between font-mono text-[13px] text-white/75 tabular-nums" aria-hidden="true">
                <span>{formatMinute(start)}</span>
                <span>{formatMinute(end)}</span>
              </div>
            </div>
          </div>
        </section>
        <aside className="border-t border-white/15 bg-[#12171a] lg:flex lg:w-[300px] lg:shrink-0 lg:flex-col lg:border-t-0 lg:border-l">
          <div className="space-y-3 p-3">
            <h2 className="text-sm leading-5 font-semibold text-white/85">{app}</h2>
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
            {day.note && <p className="text-sm leading-[22px] text-white/85">{ht(day.note)}</p>}
          </div>
          <ol className="border-t border-white/15 p-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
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
        </aside>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 bg-[linear-gradient(#444a51,#24282c)] px-3 py-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] md:mx-6 md:mt-2 md:rounded-[6px] md:px-5">
        <span className="mr-3 hidden items-center gap-3 text-[13px] leading-5 text-white/90 md:flex" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4be07c] shadow-[0_0_8px_#4be07c]" />
          Nguồn
          <span className={`h-2.5 w-2.5 rounded-full ${playing ? 'bg-[#ff5247] shadow-[0_0_8px_#ff5247]' : 'bg-[#5b2b28]'}`} />
          Phát
        </span>
        <button type="button" className={tool} onClick={() => jump(index - 1)} disabled={index <= 0} aria-label="Mốc trước">
          <SkipBack className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={tool}
          onClick={togglePlay}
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
        {event?.frame !== undefined && onSaveFrame && (
          <button type="button" className={`${tool} ml-auto px-4 font-semibold`} onClick={onSaveFrame} disabled={isPinned}>
            <Pin className="h-4 w-4" aria-hidden="true" />
            {isPinned ? 'Đã ghim' : 'Lưu khung'}
          </button>
        )}
      </div>
    </div>
  );
}

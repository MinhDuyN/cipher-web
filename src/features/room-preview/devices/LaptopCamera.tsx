import { useRef } from 'react';
import { Pause, Play, SkipBack, SkipForward, Video, ZoomIn, ZoomOut } from 'lucide-react';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { CctvImage } from '../evidence-templates/Media';
import { ht } from '../evidence-templates/highlight';
import { useCameraPlayback, ZOOMS } from './CameraArchive';
import { formatMinute } from './deviceData';

const TOOL = 'flex h-11 min-w-11 items-center justify-center rounded-[6px] px-2.5 hover:bg-black/8 disabled:opacity-40 disabled:hover:bg-transparent md:h-10 md:min-w-10';

/** Camera trong laptop: cùng nền sáng, nút phẳng và màu xanh như các app khác trong máy. */
export function LaptopCamera({ data, assets }: { data: unknown; assets: readonly PlayerAssetRef[] }) {
  const { app, channels, channel, channelIndex, day, events, event, index, start, end, now, playing, zoom, setZoom, jump, choose, togglePlay, seek, percent } = useCameraPlayback(data);
  const screenRef = useRef<HTMLDivElement>(null);
  if (!channel || !day) return <p className="p-6 text-[#1b1f24]">Chưa có đoạn ghi nào.</p>;
  const clock = event?.clock ?? formatMinute(now);
  const stamp = `${day.date} ${clock}`;
  const scale = ZOOMS[zoom] ?? 1;
  const choice = (active: boolean) =>
    `flex min-h-10 w-full items-center gap-2.5 rounded-[6px] px-3 py-1.5 text-left text-[15px] leading-5 max-md:min-h-11 ${active ? 'bg-white font-semibold shadow-[0_0_0_1px_rgb(0_0_0/0.08)]' : 'hover:bg-white/70'}`;

  return (
    <div className="@container flex h-full min-h-0 flex-col bg-[#f3f6fa] font-sans text-[#1b1f24]">
      <div className="flex min-h-0 flex-1 @max-3xl:flex-col @max-3xl:overflow-y-auto">
        <aside className="shrink-0 p-2 @3xl:flex @3xl:w-[272px] @3xl:flex-col">
          <h2 className="px-3 pt-2 pb-2 text-[15px] leading-5 font-semibold">{app}</h2>
          <div role="group" aria-label="Chọn camera">
            {channels.map((entry, order) => (
              <button key={entry.name} type="button" aria-pressed={order === channelIndex} onClick={() => choose(order, null)} className={choice(order === channelIndex)}>
                <Video className="h-4.5 w-4.5 shrink-0 text-[#0067c0]" aria-hidden="true" />
                {entry.name}
              </button>
            ))}
          </div>
          {channel.days.length > 1 && (
            <div role="group" aria-label="Chọn ngày" className="mt-2 border-t border-[#d5dce4] pt-2">
              {channel.days.map((entry) => (
                <button key={entry.date} type="button" aria-pressed={entry === day} onClick={() => choose(channelIndex, entry.date)} className={`${choice(entry === day)} tabular-nums`}>{entry.date}</button>
              ))}
            </div>
          )}
          <h3 className="mt-3 px-3 pb-1 text-sm leading-5 text-[#4f5a66]">Chuyển động ngày {day.date}</h3>
          <ol className="@3xl:min-h-0 @3xl:flex-1 @3xl:overflow-y-auto">
            {events.map((entry, order) => (
              <li key={entry.minute}>
                <button
                  type="button"
                  aria-current={order === index ? 'true' : undefined}
                  onClick={() => {
                    jump(order);
                    screenRef.current?.scrollIntoView({ block: 'nearest' });
                  }}
                  className={`flex min-h-10 w-full items-baseline gap-3 rounded-[6px] px-3 py-2 text-left text-[15px] leading-[22px] max-md:min-h-11 ${order === index ? 'bg-[#dbe9fe]' : 'hover:bg-white/70'}`}
                >
                  <span className="shrink-0 font-semibold tabular-nums">{entry.clock}</span>
                  <span className="min-w-0 flex-1">{entry.text || 'Chuyển động'}{entry.note && ` · ${entry.note}`}</span>
                  {entry.frame !== undefined && <Video className="h-4 w-4 shrink-0 self-center text-[#0067c0]" role="img" aria-label="Có hình" />}
                </button>
              </li>
            ))}
          </ol>
          {day.note && <p className="px-3 py-2 text-sm leading-[21px] text-[#4f5a66]">{ht(day.note)}</p>}
        </aside>

        <section aria-label="Màn hình phát" className="flex min-h-0 min-w-0 flex-1 flex-col bg-white @max-3xl:order-first @max-3xl:flex-none">
          <div ref={screenRef} className="aspect-video shrink-0 overflow-auto bg-black [container-type:size] @3xl:aspect-auto @3xl:min-h-0 @3xl:flex-1 @3xl:shrink">
            <div className="flex min-h-full items-center">
              <div className="mx-auto shrink-0" style={{ width: `calc(min(100cqw, 177.78cqh) * ${scale})` }}>
                {event?.frame !== undefined ? (
                  <CctvImage src={getValidatedAssetDeliveryUrl(assets[event.frame])} cam={channel.name} time={stamp} className="block aspect-video h-auto w-full object-cover" />
                ) : (
                  <div className="flex aspect-video items-center justify-center bg-[#16191d] p-6 text-center text-[15px] text-white/85">
                    {event ? 'Lúc này máy chỉ ghi lại một dòng, không lưu hình.' : 'Kéo thanh giờ hoặc bấm phát để xem.'}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="shrink-0 px-4 pt-3 pb-2">
            <p aria-live="polite" className="min-h-[72px] text-[15px] leading-6">
              <span className="mr-2.5 font-semibold tabular-nums">{clock}</span>
              {event ? ht(event.scene || event.text) : 'Chưa có chuyển động.'}
              {event?.note && <span className="text-[#4f5a66]"> · {ht(event.note)}</span>}
            </p>
            <div className="relative mt-1">
              <div className="relative mx-2 h-1.5" aria-hidden="true">
                {events.map((entry) => (
                  <span key={entry.minute} className={`absolute top-0 h-1.5 w-1 -translate-x-1/2 rounded-full ${entry.frame === undefined ? 'bg-[#8a94a0]' : 'bg-[#0067c0]'}`} style={{ left: `${percent(entry.minute)}%` }} />
                ))}
              </div>
              <input type="range" min={start} max={end} value={now} onChange={(change) => seek(Number(change.target.value))} aria-label="Thanh giờ" aria-valuetext={formatMinute(now)} className="h-7 w-full accent-[#0067c0]" />
            </div>
            <div role="toolbar" aria-label="Điều khiển" className="flex items-center gap-1">
              <span className="w-14 text-sm text-[#4f5a66] tabular-nums">{formatMinute(start)}</span>
              <div className="mx-auto flex items-center gap-1">
                <button type="button" className={TOOL} onClick={() => jump(index - 1)} disabled={index <= 0} aria-label="Mốc trước" title="Mốc trước"><SkipBack className="h-5 w-5" aria-hidden="true" /></button>
                <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0067c0] text-white hover:bg-[#005aa8]" onClick={togglePlay} aria-label={playing ? 'Dừng' : 'Phát từng mốc'} title={playing ? 'Dừng' : 'Phát'}>
                  {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5 pl-0.5" aria-hidden="true" />}
                </button>
                <button type="button" className={TOOL} onClick={() => jump(index + 1)} disabled={index >= events.length - 1} aria-label="Mốc sau" title="Mốc sau"><SkipForward className="h-5 w-5" aria-hidden="true" /></button>
                <span className="mx-1.5 h-5 w-px bg-[#d5dce4]" aria-hidden="true" />
                <button type="button" className={TOOL} onClick={() => setZoom((value) => Math.max(0, value - 1))} disabled={zoom === 0} aria-label="Thu nhỏ hình" title="Thu nhỏ"><ZoomOut className="h-5 w-5" aria-hidden="true" /></button>
                <span className="w-12 text-center text-sm tabular-nums">{scale * 100}%</span>
                <button type="button" className={TOOL} onClick={() => setZoom((value) => Math.min(ZOOMS.length - 1, value + 1))} disabled={zoom === ZOOMS.length - 1} aria-label="Phóng to hình" title="Phóng to"><ZoomIn className="h-5 w-5" aria-hidden="true" /></button>
              </div>
              <span className="w-14 text-right text-sm text-[#4f5a66] tabular-nums">{formatMinute(end)}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

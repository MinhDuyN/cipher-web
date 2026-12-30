import { useState, type ReactNode } from 'react';
import { ArrowLeft, Info, Monitor, Volume2, Wifi } from 'lucide-react';
import { BGM_ENABLED } from '@/services/roomAudio';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { ht } from '../evidence-templates/highlight';
import { shownTitle } from './deviceData';

export const SETTINGS_PAGES = [
  { id: 'wifi', name: 'Wi-Fi' },
  { id: 'display', name: 'Màn hình' },
  { id: 'sound', name: 'Âm thanh' },
  { id: 'about', name: 'Giới thiệu máy' },
] as const;
const PAGE_ICON = { wifi: Wifi, display: Monitor, sound: Volume2, about: Info };

/** Một trang nhật ký trong Cài đặt: các mục đang bật và một bảng có dòng đầu là tên cột. */
function SettingsLog({ data }: { data: any }) {
  const log = data?.data ?? data ?? {};
  const cards: [string, string][] = Array.isArray(log.cards) ? log.cards : [];
  const [head = [], ...rows]: string[][] = Array.isArray(log.rows) ? log.rows : [];
  const panel = 'rounded-[8px] bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.1)]';
  return (
    <div className="min-h-full bg-[#f3f5f8] p-4 font-sans text-base leading-6 text-[#1b1f24] sm:p-6">
      <div className="mx-auto max-w-[860px] space-y-4">
        <div>
          <h3 className="text-[22px] leading-8 font-semibold">{ht(log.app)}</h3>
          {log.device && <p className="text-[15px] leading-[22px] text-[#4f5a66]">{ht(log.device)}</p>}
        </div>
        <dl className={`divide-y divide-[#e2e6ea] px-4 ${panel}`}>
          {cards.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3">
              <dt>{ht(label)}</dt>
              <dd className="text-right text-[#4f5a66]">{ht(value)}</dd>
            </div>
          ))}
        </dl>
        <div className={`overflow-x-auto ${panel}`}>
          <table className="w-full text-left text-[15px] leading-[22px] tabular-nums">
            <thead>
              <tr className="border-b border-[#d5dae0] text-[#4f5a66]">
                {head.map((cell) => (
                  <th key={cell} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-b border-[#e9ecef] last:border-0">
                  {row.map((cell, column) => (
                    <td key={column} className="px-3 py-2.5 align-top">
                      {ht(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {log.foot && <p className="text-[15px] leading-[22px] text-[#4f5a66]">{ht(log.foot)}</p>}
      </div>
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-[6px] bg-white px-5 py-3 shadow-[0_0_0_1px_rgb(0_0_0/0.08)]">{children}</div>;
}

/** Cài đặt như Windows: cột mục bên trái. Nhật ký của vụ án là một mục trong đó. */
export function WindowsSettings({ page, items, user, fullscreen, onFullscreen, noticeSound, onNoticeSound, volume, onVolumeChange, onPage }: {
  /** Mã trang có sẵn, mã của một nhật ký, hoặc rỗng khi màn hẹp đang xem danh sách. */
  page: string;
  items: readonly UnlockedPlayerEvidenceDTO[];
  user: string;
  fullscreen: boolean;
  onFullscreen: () => void;
  noticeSound: boolean;
  onNoticeSound: (on: boolean) => void;
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  onPage: (page: string) => void;
}) {
  const [listing, setListing] = useState(false);
  const log = items.find((item) => item.id === page);
  const button = 'min-h-11 rounded-[4px] bg-[#0067c0] px-5 text-[15px] font-semibold text-white hover:bg-[#005aa8]';
  const link = (id: string, name: string, icon: ReactNode) => (
    <li key={id}>
      <button type="button" onClick={() => { setListing(false); onPage(id); }} aria-current={id === page ? 'true' : undefined} className={`relative flex min-h-11 w-full items-center gap-3 rounded-[4px] px-3 text-left text-[15px] ${id === page ? 'bg-black/6 font-semibold before:absolute before:left-0 before:h-4 before:w-[3px] before:rounded-full before:bg-[#0067c0]' : 'hover:bg-black/5'}`}>
        {icon}
        {name}
      </button>
    </li>
  );
  return (
    <div className="flex h-full min-h-0 bg-[#f3f5f8] font-sans text-base leading-6 text-[#1b1f24]">
      <nav aria-label="Các mục cài đặt" className={`shrink-0 overflow-y-auto p-3 @max-2xl:w-full @2xl:block @2xl:w-[250px] ${listing ? '' : '@max-2xl:hidden'}`}>
        <p className="flex items-center gap-3 px-2 pt-1 pb-4 font-semibold">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#4d6d8f] text-xl text-white" aria-hidden="true">{user.trim().charAt(0).toUpperCase()}</span>
          {user}
        </p>
        <ul className="space-y-0.5">
          {SETTINGS_PAGES.map(({ id, name }) => {
            const Icon = PAGE_ICON[id];
            return link(id, name, <Icon className="h-5 w-5 shrink-0 text-[#1674b8]" aria-hidden="true" />);
          })}
          {items.map((item) => link(item.id, shownTitle(item), <Wifi className="h-5 w-5 shrink-0 text-[#1674b8]" aria-hidden="true" />))}
        </ul>
      </nav>
      <div className={`min-w-0 flex-1 overflow-y-auto ${listing ? '@max-2xl:hidden' : ''}`}>
        <button type="button" onClick={() => setListing(true)} className="m-2 flex min-h-11 items-center gap-2 rounded-[4px] px-3 text-[15px] hover:bg-black/5 @2xl:hidden">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Tất cả cài đặt
        </button>
        {log ? <SettingsLog data={log.templateData} /> : (
          <div className="mx-auto max-w-[860px] space-y-2 p-4 @2xl:p-6">
            <h3 className="pb-3 text-[26px] leading-9 font-semibold">{SETTINGS_PAGES.find((entry) => entry.id === page)?.name}</h3>
            {page === 'wifi' && <Card><span>Wi-Fi</span><span className="text-[#4f5a66]">Đang bật, đã kết nối</span></Card>}
            {page === 'wifi' && items.map((item) => (
              <Card key={item.id}><span>{shownTitle(item)}</span><button type="button" onClick={() => onPage(item.id)} className={button}>Xem</button></Card>
            ))}
            {page === 'display' && (
              <Card><span>Toàn màn hình</span><button type="button" onClick={onFullscreen} className={button}>{fullscreen ? 'Thoát toàn màn hình' : 'Mở toàn màn hình'}</button></Card>
            )}
            {page === 'sound' && (
              <Card>
                <label htmlFor="laptop-notice-sound" className="flex-1">Âm báo khi có thông báo</label>
                <input id="laptop-notice-sound" type="checkbox" role="switch" checked={noticeSound} onChange={(event) => onNoticeSound(event.target.checked)} className="h-6 w-6 accent-[#0067c0]" />
              </Card>
            )}
            {page === 'sound' && BGM_ENABLED && onVolumeChange && (
              <Card>
                <label htmlFor="laptop-music">Nhạc nền</label>
                <input id="laptop-music" type="range" min={0} max={100} value={Math.round((volume ?? 0) * 100)} onChange={(event) => onVolumeChange(Number(event.target.value) / 100)} className="h-6 w-48 accent-[#0067c0]" />
              </Card>
            )}
            {page === 'about' && <Card><span>Người dùng</span><span className="text-[#4f5a66]">{user}</span></Card>}
            {page === 'about' && <Card><span>Hệ điều hành</span><span className="text-[#4f5a66]">Windows 11</span></Card>}
          </div>
        )}
      </div>
    </div>
  );
}

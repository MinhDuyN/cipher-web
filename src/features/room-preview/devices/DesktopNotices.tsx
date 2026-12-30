import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { DesktopNotice } from '@/types/domain';
import { WINDOWS_APP } from './windowsRegistry';
import { WindowsIcon } from './windowsIcons';

const TOAST_STAY_MS = 6000;
const keyOf = (notice: DesktopNotice) => `${notice.at}-${notice.title}`;

function NoticeCard({ notice, isNew = false, roomForClose = false, onOpen }: {
  notice: DesktopNotice;
  isNew?: boolean;
  roomForClose?: boolean;
  onOpen: () => void;
}) {
  return (
    <button type="button" onClick={onOpen} className="block w-full rounded-[8px] bg-[#fbfcfd] px-4 py-3 text-left font-sans text-[#1b1f24] hover:bg-white">
      <span className={`flex items-center gap-2 text-[13px] leading-[18px] text-[#4f5a66] tabular-nums ${roomForClose ? 'pr-8' : ''}`}>
        <WindowsIcon name={notice.app} className="h-4 w-4" />
        {WINDOWS_APP[notice.app]}
        <span className="ml-auto">{notice.at}</span>
      </span>
      <span className="mt-1.5 flex items-center gap-2 text-[15px] leading-[22px] font-semibold">
        {isNew && <span className="h-2 w-2 shrink-0 rounded-full bg-[#0067c0]" aria-hidden="true" />}
        {notice.title}
      </span>
      <span className="block text-[15px] leading-[22px]">{notice.text}</span>
    </button>
  );
}

/** Mỗi thông báo hiện khoảng 6 giây; đang rê chuột hoặc đang chọn bằng phím thì đứng lại. */
function Toast({ notice, onOpen, onDismiss }: { notice: DesktopNotice; onOpen: () => void; onDismiss: () => void }) {
  const [held, setHeld] = useState(false);
  const leftRef = useRef(TOAST_STAY_MS);
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  });
  useEffect(() => {
    if (held) return;
    const since = Date.now();
    const timer = window.setTimeout(() => dismissRef.current(), leftRef.current);
    return () => {
      window.clearTimeout(timer);
      leftRef.current = Math.max(1500, leftRef.current - (Date.now() - since));
    };
  }, [held]);
  return (
    <li
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="pointer-events-auto relative animate-[windows-toast_320ms_cubic-bezier(0.1,0.9,0.2,1)] rounded-[8px] shadow-[0_0_0_1px_rgb(0_0_0/0.15),0_10px_28px_rgb(0_0_0/0.4)]"
    >
      <NoticeCard notice={notice} onOpen={onOpen} roomForClose />
      <button type="button" onClick={onDismiss} aria-label={`Bỏ qua thông báo ${notice.at}`} className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-[8px] text-[#4f5a66] hover:bg-black/10">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}

export function ToastStack({ toasts, onOpen, onDismiss }: {
  toasts: readonly DesktopNotice[];
  onOpen: (notice: DesktopNotice) => void;
  onDismiss: (notice: DesktopNotice) => void;
}) {
  return (
    <ul role="status" aria-label="Thông báo mới" className="pointer-events-none absolute right-2 bottom-2 left-2 z-[70] ml-auto max-w-[364px] space-y-2">
      {toasts.map((notice) => <Toast key={keyOf(notice)} notice={notice} onOpen={() => onOpen(notice)} onDismiss={() => onDismiss(notice)} />)}
    </ul>
  );
}

export function NoticeCenter({ notices, isNew, onOpen }: {
  notices: readonly DesktopNotice[];
  isNew: (notice: DesktopNotice) => boolean;
  onOpen: (notice: DesktopNotice) => void;
}) {
  return (
    <section data-layer aria-label="Trung tâm thông báo" className="absolute right-2 bottom-2 left-2 z-[80] ml-auto flex max-h-[calc(100%-1rem)] max-w-[380px] flex-col overflow-hidden rounded-[10px] bg-[#f1f4f9] font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_16px_40px_rgb(0_0_0/0.45)]">
      <h3 className="px-4 pt-3 pb-1 text-[15px] leading-6 font-semibold">Thông báo</h3>
      <ul className="min-h-0 space-y-2 overflow-y-auto p-3">
        {[...notices].reverse().map((notice) => (
          <li key={keyOf(notice)}><NoticeCard notice={notice} isNew={isNew(notice)} onOpen={() => onOpen(notice)} /></li>
        ))}
        {notices.length === 0 && <li className="px-1 pb-2 text-[15px] text-[#4f5a66]">Chưa có thông báo nào.</li>}
      </ul>
    </section>
  );
}

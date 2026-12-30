import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useFileSize } from './fileSize';
import { DOWNLOADS, pathOf, useLaptopLayer, viewerOf, type LaptopFile, type LaptopFolder, type MenuEntry } from './laptopFiles';
import { WindowsIcon } from './windowsIcons';

export interface OpenMenu {
  readonly x: number;
  readonly y: number;
  readonly entries: readonly MenuEntry[];
}

/** Menu chuột phải của máy, thay cho menu của trình duyệt. */
export function DesktopMenu({ menu, onClose }: { menu: OpenMenu; onClose: () => void }) {
  const ref = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ x: menu.x, y: menu.y });
  useLaptopLayer(onClose);
  useLayoutEffect(() => {
    const box = ref.current!;
    const desk = box.parentElement!;
    setAt({ x: Math.max(4, Math.min(menu.x, desk.clientWidth - box.offsetWidth - 4)), y: Math.max(4, Math.min(menu.y, desk.clientHeight - box.offsetHeight - 4)) });
  }, [menu]);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.querySelector('button')?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, [menu]);
  const move = (by: number) => {
    const buttons = [...ref.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    buttons[(buttons.indexOf(document.activeElement as HTMLButtonElement) + by + buttons.length) % buttons.length]?.focus();
  };
  return (
    <ul
      ref={ref}
      role="menu"
      data-layer
      style={{ left: at.x, top: at.y }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        move(event.key === 'ArrowDown' ? 1 : -1);
      }}
      className="absolute z-[90] min-w-[220px] rounded-[8px] bg-[#f9f9f9] p-1 font-sans text-[15px] leading-5 text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.14),0_10px_28px_rgb(0_0_0/0.35)]"
    >
      {menu.entries.map((entry, index) => entry ? (
        <li key={entry.label} role="none">
          <button
            type="button"
            role="menuitem"
            disabled={entry.off}
            onClick={() => {
              onClose();
              entry.run();
            }}
            className={`flex min-h-9 w-full items-center rounded-[4px] px-3 text-left hover:bg-black/6 focus-visible:bg-black/6 disabled:text-[#8b95a1] max-md:min-h-11 ${entry.strong ? 'font-semibold' : ''}`}
          >
            {entry.label}
          </button>
        </li>
      ) : <li key={`line-${index}`} role="separator" className="my-1 h-px bg-black/10" />)}
    </ul>
  );
}

/** Thuộc tính của một tệp. */
export function PropertiesDialog({ file, folders, user, onClose }: { file: LaptopFile; folders: readonly LaptopFolder[]; user: string; onClose: () => void }) {
  const viewer = viewerOf(file.name);
  const size = useFileSize(file);
  const closeRef = useRef<HTMLButtonElement>(null);
  useLaptopLayer(onClose);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus({ preventScroll: true });
  }, []);
  const rows = [
    ['Loại tệp', viewer.type],
    ['Mở bằng', viewer.label],
    ['Nằm ở', pathOf(file, folders, user)],
    ...(size ? [['Kích thước', size]] : []),
    [file.folder === DOWNLOADS ? 'Ngày tải về' : 'Ngày sửa đổi', file.at],
  ];
  return (
    <div role="dialog" aria-label={`Thuộc tính của ${file.name}`} data-layer className="absolute top-[12%] left-1/2 z-[85] w-[400px] max-w-[calc(100%-1rem)] -translate-x-1/2 rounded-[8px] bg-[#f3f5f8] font-sans text-[15px] leading-[22px] text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_20px_50px_rgb(0_0_0/0.5)]">
      <header className="flex items-center">
        <p className="min-w-0 flex-1 truncate pl-4 text-sm">Thuộc tính</p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Đóng thuộc tính" className="flex h-11 w-12 items-center justify-center rounded-tr-[8px] hover:bg-[#c42b1c] hover:text-white"><X className="h-4.5 w-4.5" aria-hidden="true" /></button>
      </header>
      <div className="mx-3 mb-3 rounded-[6px] bg-white p-4">
        <p className="flex items-center gap-3 border-b border-[#e2e6ea] pb-4 font-semibold">
          <WindowsIcon name={viewer.glyph} className="h-10 w-10 shrink-0" />
          <span className="min-w-0 break-words">{file.name}</span>
        </p>
        <dl className="mt-3 space-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-3">
              <dt className="w-28 shrink-0 text-[#4f5a66]">{label}</dt>
              <dd className="min-w-0 break-words tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

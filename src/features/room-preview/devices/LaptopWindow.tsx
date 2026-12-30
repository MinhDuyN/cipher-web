import { createContext, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { WindowsIcon } from './windowsIcons';
import { defaultRect, fitRect, halfRect, PHONE_W, resizeRect, snapAt, type Area, type LaptopWin, type Rect, type Snap } from './windowManager';

const TITLE_BUTTON = 'flex h-11 w-11 items-center justify-center hover:bg-black/10 md:h-9 md:w-12';
const EDGES = [
  ['n', 'inset-x-3 -top-1 h-2 cursor-ns-resize'],
  ['s', 'inset-x-3 -bottom-1 h-2 cursor-ns-resize'],
  ['w', 'inset-y-3 -left-1 w-2 cursor-ew-resize'],
  ['e', 'inset-y-3 -right-1 w-2 cursor-ew-resize'],
  ['nw', '-top-1 -left-1 h-4 w-4 cursor-nwse-resize'],
  ['se', '-right-1 -bottom-1 h-4 w-4 cursor-nwse-resize'],
  ['ne', '-top-1 -right-1 h-4 w-4 cursor-nesw-resize'],
  ['sw', '-bottom-1 -left-1 h-4 w-4 cursor-nesw-resize'],
] as const;

/** Cửa sổ đang hẹp thì ứng dụng xếp một cột, dù màn hình ngoài rộng. */
export const NarrowWindowContext = createContext(false);
const NARROW_W = 672;

interface Drag {
  readonly edge: string | null;
  readonly px: number;
  readonly py: number;
  readonly start: Rect;
  moved: boolean;
}

/** Khung một cửa sổ: kéo, đổi cỡ, dính mép, phóng to. Nội dung giữ nguyên khi thu nhỏ hay chuyển sang cửa sổ khác. */
export function LaptopWindow({ win, area, active, order, title, appName, onFocus, onMinimize, onMaximize, onPlace, onClose, onTitleMenu, children }: {
  win: LaptopWin;
  /** Chưa đo được màn hình thì để trống; khi đó cửa sổ phủ kín. */
  area: Area | null;
  active: boolean;
  /** Thứ tự chồng lên nhau. */
  order: number;
  title: string;
  appName: string;
  onFocus: () => void;
  onMinimize: () => void;
  onMaximize: (max: boolean) => void;
  onPlace: (rect: Rect, max?: boolean) => void;
  onClose: () => void;
  onTitleMenu: (event: MouseEvent) => void;
  children: ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [live, setLive] = useState<Rect | null>(null);
  const [snap, setSnap] = useState<Snap>(null);
  const phone = area !== null && area.w < PHONE_W;
  const full = !area || phone || (win.max && !live);
  const rect = live ?? (area ? (win.rect ? fitRect(win.rect, area) : defaultRect(win.slot, area)) : null);
  const width = full ? area?.w ?? 1200 : rect!.w;

  // Cửa sổ vừa lên trên thì nhận bàn phím, trừ khi ô nhập bên trong đã nhận rồi.
  useEffect(() => {
    if (active && !sectionRef.current?.contains(document.activeElement)) sectionRef.current?.focus({ preventScroll: true });
  }, [active]);

  const begin = (event: PointerEvent<HTMLElement>, edge: string | null) => {
    if (event.button !== 0 || !area || phone || (edge === null && (event.target as HTMLElement).closest('button'))) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { edge, px: event.clientX, py: event.clientY, start: rect!, moved: false };
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || !area) return;
    const dx = event.clientX - drag.px;
    const dy = event.clientY - drag.py;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    const desk = sectionRef.current!.parentElement!.getBoundingClientRect();
    const x = event.clientX - desk.left;
    const y = event.clientY - desk.top;
    if (drag.edge) {
      drag.moved = true;
      setLive(resizeRect(drag.start, drag.edge, dx, dy, area));
      return;
    }
    if (!drag.moved && win.max) {
      // Kéo cửa sổ đang phủ kín thì nó nhỏ lại ngay dưới con trỏ.
      const start = { ...drag.start, x: x - (drag.start.w * x) / area.w, y: 0 };
      dragRef.current = { ...drag, start, px: event.clientX, py: event.clientY, moved: true };
      setLive(fitRect(start, area));
      return;
    }
    drag.moved = true;
    setLive(fitRect({ ...drag.start, x: drag.start.x + dx, y: drag.start.y + dy }, area));
    setSnap(snapAt(x, y, area));
  };
  const end = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.moved && live && area) {
      if (snap === 'max') onPlace(drag.start, true);
      else onPlace(snap ? halfRect(snap, area) : live);
    }
    setLive(null);
    setSnap(null);
  };
  const cancel = () => {
    dragRef.current = null;
    setLive(null);
    setSnap(null);
  };
  const preview = snap && area ? (snap === 'max' ? { x: 0, y: 0, w: area.w, h: area.h } : halfRect(snap, area)) : null;

  return (
    <>
      {preview && (
        <div aria-hidden="true" className="absolute rounded-[10px] border border-white/60 bg-white/35" style={{ left: preview.x + 6, top: preview.y + 6, width: preview.w - 12, height: preview.h - 12, zIndex: order }} />
      )}
      <section
        ref={sectionRef}
        tabIndex={-1}
        inert={win.min}
        aria-label={`${appName}: ${title}`}
        onPointerDownCapture={() => { if (!active) onFocus(); }}
        style={{ zIndex: order, ...(full ? {} : { left: rect!.x, top: rect!.y, width: rect!.w, height: rect!.h }) }}
        className={`laptop-window absolute flex flex-col bg-[#eaeef3] font-sans text-[#1b1f24] outline-none [color-scheme:light] [scrollbar-color:#a3acb5_transparent] [&_*]:[scrollbar-width:thin] ${win.min ? 'laptop-window-min' : ''} ${full ? 'inset-0' : `rounded-[8px] ${active ? 'shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_20px_50px_rgb(0_0_0/0.5)]' : 'shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_8px_20px_rgb(0_0_0/0.3)]'}`}`}
      >
        <header
          onPointerDown={(event) => begin(event, null)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={cancel}
          onDoubleClick={(event) => { if (!phone && !(event.target as HTMLElement).closest('button')) onMaximize(!win.max); }}
          onContextMenu={onTitleMenu}
          className={`flex shrink-0 touch-none items-center select-none ${active ? '' : 'text-[#4f5a66]'}`}
        >
          <WindowsIcon name={win.app} className="mr-2.5 ml-3 h-5 w-5" />
          <p className="min-w-0 flex-1 truncate text-sm leading-5">
            {title}
            {title !== appName && <span className="text-[#4f5a66]"> – {appName}</span>}
          </p>
          <button type="button" className={TITLE_BUTTON} onClick={onMinimize} aria-label="Thu nhỏ">
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" className={`${TITLE_BUTTON} max-md:hidden`} onClick={() => onMaximize(!win.max)} aria-label={win.max ? 'Thu cửa sổ lại' : 'Phóng to cửa sổ'}>
            {win.max ? <Copy className="h-3.5 w-3.5 -scale-x-100" aria-hidden="true" /> : <Square className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
          <button type="button" className={`${TITLE_BUTTON} hover:bg-[#c42b1c] hover:text-white ${full ? '' : 'rounded-tr-[8px]'}`} onClick={onClose} aria-label="Đóng cửa sổ">
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </header>
        <div className={`@container flex min-h-0 flex-1 flex-col overflow-hidden ${full ? '' : 'rounded-b-[8px]'}`}>
          <NarrowWindowContext.Provider value={width < NARROW_W}>{children}</NarrowWindowContext.Provider>
        </div>
        {!full && EDGES.map(([edge, className]) => (
          <div key={edge} aria-hidden="true" onPointerDown={(event) => begin(event, edge)} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} className={`absolute touch-none ${className}`} />
        ))}
      </section>
    </>
  );
}

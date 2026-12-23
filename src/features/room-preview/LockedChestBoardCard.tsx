import { useRef } from 'react';

export interface LockedBoardFolder {
  id: string;
  code: string;
  title: string;
  description?: string;
  passwordHint?: string;
  isNew?: boolean;
}

export interface BoardPosition {
  x: number;
  y: number;
}

interface LockedChestBoardCardProps {
  folder: LockedBoardFolder;
  position: BoardPosition;
  zoom: number;
  onMove: (folderId: string, position: BoardPosition) => void;
  onOpen: (folderId: string) => void;
}

export function LockedChestBoardCard({
  folder,
  position,
  zoom,
  onMove,
  onOpen,
}: LockedChestBoardCardProps) {
  const isPhoneLock = /điện thoại/i.test(`${folder.title} ${folder.description ?? ''}`);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  return (
    <button
      type="button"
      data-board-card="true"
      data-locked-folder-id={folder.id}
      aria-label={`${folder.code}, ${folder.title}. ${isPhoneLock ? 'Kéo điện thoại để di chuyển, nhấn để nhập mã.' : 'Kéo để di chuyển, nhấn để thử mở khóa.'}`}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          originX: position.x,
          originY: position.y,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        drag.moved = true;
        onMove(folder.id, {
          x: Math.round(drag.originX + dx / zoom),
          y: Math.round(drag.originY + dy / zoom),
        });
      }}
      onPointerUp={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        suppressClickRef.current = drag.moved;
        dragRef.current = null;
        if (drag.moved) window.setTimeout(() => { suppressClickRef.current = false; }, 100);
      }}
      onPointerCancel={() => { dragRef.current = null; }}
      onClick={() => {
        if (suppressClickRef.current) return;
        onOpen(folder.id);
      }}
      style={{
        left: position.x,
        top: position.y,
        transform: 'rotate(-1.5deg)',
        touchAction: 'none',
      }}
      className={`group absolute z-10 flex cursor-grab flex-col items-center text-left transition-[filter,box-shadow] hover:z-20 hover:brightness-110 active:cursor-grabbing ${folder.isNew ? 'ring-2 ring-amber-300/80 animate-pulse' : ''} ${isPhoneLock ? 'w-[190px] rounded-[26px] border border-[#89939b] bg-[linear-gradient(145deg,#303941,#151a1f_70%)] px-3 pt-3 pb-4 shadow-[0_24px_42px_rgba(0,0,0,.62),inset_0_1px_rgba(255,255,255,.16)] hover:shadow-[0_28px_48px_rgba(0,0,0,.72),0_0_0_1px_rgba(180,198,208,.4)]' : 'w-[270px] rounded-[5px] border border-[#a98859] bg-[linear-gradient(145deg,#302014,#17110d_70%)] px-4 pt-3 pb-4 shadow-[0_20px_35px_rgba(0,0,0,.58),inset_0_1px_rgba(255,226,176,.16)] hover:shadow-[0_24px_42px_rgba(0,0,0,.68),0_0_0_1px_rgba(205,163,99,.4)]'}`}
    >
      <span className={`mb-2 flex w-full items-center justify-between border-b pb-2 font-mono text-[9px] font-semibold tracking-[0.14em] ${isPhoneLock ? 'border-white/10 text-[#b9c7d0]' : 'border-[#b99561]/30 text-[#d6b577]'}`}>
        <span>{folder.code} · {isPhoneLock ? 'ĐIỆN THOẠI KHÓA' : 'TRÁP KHÓA'}</span>
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${isPhoneLock ? 'bg-[#87c9a8] shadow-[0_0_8px_#87c9a8]' : 'bg-[#d8b26f] shadow-[0_0_8px_#d8b26f]'}`} />
      </span>
      {isPhoneLock ? (
        <span className="relative block h-[174px] w-[94px] rounded-[21px] border border-[#aab2b8] bg-[linear-gradient(110deg,#414951,#12171b_24%,#252c32_68%,#0e1216)] p-[5px] shadow-[0_10px_20px_rgba(0,0,0,.65),inset_1px_1px_2px_rgba(255,255,255,.32)]">
          <span className="absolute -right-[3px] top-[42px] h-7 w-[3px] rounded-r bg-[#7b858d]" />
          <span className="relative flex h-full flex-col items-center overflow-hidden rounded-[16px] border border-[#080b0e] bg-[radial-gradient(ellipse_at_50%_5%,#293a48,#101820_65%,#090d11)] px-2 pt-2 text-[#e6edf1]">
            <span className="flex w-full justify-between font-mono text-[7px] text-white/80"><span>22:03</span><span>● ▰</span></span>
            <span className="mt-3 text-[9px] text-[#d8e1e8]">▣</span>
            <span className="mt-1 font-mono text-[7px] tracking-wide text-white/75">Nhập mã khóa</span>
            <span className="mt-2 flex gap-1">
              {Array.from({ length: 6 }, (_, i) => <span key={i} className="h-1 w-1 rounded-full bg-[#d8e1e8]/70" />)}
            </span>
            <span className="mt-3 grid grid-cols-3 gap-x-2 gap-y-1.5">
              {['1','2','3','4','5','6','7','8','9'].map((digit) => <span key={digit} className="flex h-[14px] w-[14px] items-center justify-center rounded-full border border-white/10 bg-white/[0.08] font-mono text-[6px]">{digit}</span>)}
            </span>
            <span className="mt-1 flex h-[14px] w-[14px] items-center justify-center rounded-full border border-white/10 bg-white/[0.08] font-mono text-[6px]">0</span>
            <span className="absolute bottom-1 h-[2px] w-7 rounded-full bg-white/60" />
          </span>
        </span>
      ) : (
      <span className="relative block h-[126px] w-full overflow-hidden rounded-[4px] border border-[#654327] bg-[linear-gradient(155deg,#6b4426_0%,#422817_40%,#28180f_100%)] shadow-[inset_0_7px_14px_rgba(255,209,145,.08),inset_0_-14px_18px_rgba(0,0,0,.42)]">
        <span className="absolute inset-x-0 top-0 h-[14px] border-b border-[#93633a] bg-[linear-gradient(#82552e,#50321d)] shadow-md" />
        <span className="absolute inset-x-3 top-[17px] bottom-[12px] rounded-[2px] border border-[#92633e]/55 bg-[repeating-linear-gradient(174deg,transparent_0px,transparent_13px,rgba(19,10,5,.28)_14px,rgba(154,103,59,.18)_16px,transparent_18px)]" />
        <span className="absolute top-[18px] bottom-[12px] left-[17px] w-1 rounded bg-[#bb8c55]/30 shadow-[1px_0_3px_rgba(0,0,0,.8)]" />
        <span className="absolute top-[18px] bottom-[12px] right-[17px] w-1 rounded bg-[#bb8c55]/30 shadow-[1px_0_3px_rgba(0,0,0,.8)]" />
        <span className="absolute top-[47px] left-1/2 flex h-[49px] w-[48px] -translate-x-1/2 flex-col items-center justify-center rounded-[4px] border border-[#bd9b68] bg-[linear-gradient(105deg,#423426,#8d744f_45%,#463727)] shadow-[0_4px_8px_rgba(0,0,0,.75),inset_0_1px_rgba(255,255,255,.18)]">
          <span className="mb-1 h-1 w-5 rounded-full bg-[#1a1713] shadow-[0_1px_1px_rgba(255,255,255,.35)]" />
          <span className="flex gap-[2px] rounded-sm border border-[#171512] bg-[#171512] p-[2px] font-mono text-[9px] font-bold text-[#eee2c9] shadow-inner">
            <span className="rounded-[1px] bg-[#ded0b2] px-[2px] text-[#302419]">0</span>
            <span className="rounded-[1px] bg-[#ded0b2] px-[2px] text-[#302419]">0</span>
            <span className="rounded-[1px] bg-[#ded0b2] px-[2px] text-[#302419]">0</span>
            <span className="rounded-[1px] bg-[#ded0b2] px-[2px] text-[#302419]">0</span>
          </span>
        </span>
        <span className="absolute bottom-0 left-0 right-0 h-[8px] bg-[linear-gradient(#382114,#170e09)]" />
      </span>
      )}
      <span className="mt-3 block w-full truncate font-serif text-sm font-semibold text-[#f1e3cb]">{folder.title}</span>
      <span className={`mt-1 block w-full text-[10px] ${isPhoneLock ? 'text-[#b7c2c9]' : 'text-[#c9b89d]'}`}>{isPhoneLock ? 'Kéo để đặt điện thoại · Nhấn để nhập mã' : 'Kéo để đặt trên bàn · Nhấn để xoay khóa số'}</span>
      {!isPhoneLock && <span aria-hidden="true" className="pointer-events-none absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-[#d8c39d] bg-[radial-gradient(circle_at_35%_30%,#f0d68e,#a86436_55%,#58291b)] shadow-[0_3px_6px_rgba(0,0,0,.7)]" />}
    </button>
  );
}

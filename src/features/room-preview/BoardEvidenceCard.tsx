import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  Camera,
  Clock,
  Cpu,
  Eye,
  FileSearch,
  FileText,
  Link2,
  PinOff,
  Tag,
  UserRound,
} from 'lucide-react';
import type {
  EvidenceCategory,
  SessionEvidenceState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface BoardEvidenceCardProps {
  item: UnlockedPlayerEvidenceDTO;
  sessionState: SessionEvidenceState;
  isSelected: boolean;
  isLinkSource: boolean;
  hasLinkSource: boolean;
  showPinRotation: boolean;
  onPointerDownDrag: (e: ReactPointerEvent<HTMLDivElement>, id: string) => void;
  onCardClick: (e: ReactMouseEvent<HTMLDivElement>, id: string) => void;
  onOpenViewer: (id: string) => void;
  onStartQuickLink: (id: string) => void;
  onUnpin: (id: string) => void;
}

const CATEGORY_ICON: Record<EvidenceCategory, typeof FileText> = {
  character: UserRound,
  documents_records: FileText,
  forensic_exam: FileSearch,
  logs_timeline: Clock,
  scene_photos: Camera,
  technical_docs: Cpu,
  other: Tag,
};

export const BOARD_CARD_WIDTH = 272;
export const BOARD_CARD_HEIGHT = 252;

export function BoardEvidenceCard({
  item,
  sessionState,
  isSelected,
  isLinkSource,
  hasLinkSource,
  showPinRotation,
  onPointerDownDrag,
  onCardClick,
  onOpenViewer,
  onStartQuickLink,
  onUnpin,
}: BoardEvidenceCardProps) {
  const Icon = CATEGORY_ICON[item.category];
  const rotation = showPinRotation ? sessionState.boardPosition.rotation : 0;
  const primaryAsset = item.assets[0] ?? null;
  const primaryAssetUrl = primaryAsset
    ? getValidatedAssetDeliveryUrl(primaryAsset)
    : null;

  return (
    <div
      data-board-card="true"
      onPointerDown={(e) => onPointerDownDrag(e, item.id)}
      onClick={(e) => onCardClick(e, item.id)}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (!e.shiftKey) {
          onOpenViewer(item.id);
        }
      }}
      style={{
        width: `${BOARD_CARD_WIDTH}px`,
        transform: `translate3d(${sessionState.boardPosition.x}px, ${sessionState.boardPosition.y}px, 0) rotate(${rotation}deg)`,
      }}
      className={[
        'group absolute top-0 left-0 select-none rounded-md border bg-[#171B23] shadow-[0_14px_34px_rgba(0,0,0,0.58)] transition-shadow',
        hasLinkSource ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing',
        isLinkSource
          ? 'z-30 border-[#D26464] ring-2 ring-[#D26464]/50 shadow-[0_18px_42px_rgba(184,74,74,0.28)]'
          : isSelected
            ? 'z-20 border-brass ring-2 ring-brass/40 shadow-[0_18px_40px_rgba(0,0,0,0.72)]'
            : 'z-10 border-hairline-strong hover:border-brass/75 hover:shadow-[0_18px_38px_rgba(0,0,0,0.68)]',
      ].join(' ')}
    >
      {/* Physical archival pinhead */}
      <div
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center justify-center"
        aria-hidden="true"
      >
        <span
          className={[
            'h-4 w-4 rounded-full border shadow-[0_3px_6px_rgba(0,0,0,0.75)]',
            isLinkSource
              ? 'border-[#F5B4B4] bg-[#C85252]'
              : 'border-[#E8CCA4] bg-brass',
          ].join(' ')}
        />
      </div>

      {/* Archival visual thumbnail plate */}
      <div className="relative m-2.5 mb-2 flex h-24 flex-col justify-between overflow-hidden rounded-sm border border-white/[0.08] bg-gradient-to-br from-[#1F242E] via-[#141820] to-[#0C0E13] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-[0.15em] text-brass-soft uppercase">
            {item.code}
          </span>
          <div className="flex items-center gap-1">
            {isLinkSource && (
              <span className="rounded bg-[#B84A4A] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-white uppercase">
                Nguồn nối
              </span>
            )}
            {sessionState.status === 'NEW' && (
              <span className="rounded bg-[#B84A4A] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-white uppercase">
                MỚI
              </span>
            )}
            {sessionState.status === 'PINNED' && (
              <span className="rounded border border-brass/50 bg-brass/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-brass-soft uppercase">
                ĐÃ GHIM
              </span>
            )}
          </div>
        </div>

        {primaryAssetUrl ? (
          <img
            src={primaryAssetUrl}
            alt={item.title}
            className="mt-1 h-12 w-full rounded-sm object-cover opacity-90"
            draggable={false}
          />
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-hairline-strong bg-obsidian/80 text-brass">
              <Icon className="h-4 w-4" />
            </div>
            <p className="line-clamp-2 font-mono text-[10px] leading-snug text-ink-secondary">
              {item.documentTypeLabel}
            </p>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="px-3 pb-3">
        <h3 className="line-clamp-2 font-serif text-sm font-semibold leading-snug text-ink-primary">
          {item.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
          {item.summary}
        </p>

        <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-hairline pt-2.5">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onOpenViewer(item.id);
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-hairline-strong bg-obsidian px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:border-brass/70 hover:text-brass-soft"
          >
            <Eye className="h-3.5 w-3.5 text-brass" />
            Xem tài liệu
          </button>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onStartQuickLink(item.id);
            }}
            className={[
              'inline-flex items-center justify-center rounded border p-1.5 transition-colors',
              isLinkSource
                ? 'border-[#C85252] bg-[#B84A4A]/25 text-[#F4B4B4]'
                : 'border-hairline-strong bg-obsidian text-ink-secondary hover:border-brass/60 hover:text-brass-soft',
            ].join(' ')}
            title="Chọn để nối liên kết (hoặc giữ Shift + nhấp hai thẻ)"
            aria-label={`Nối liên kết từ ${item.code}`}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onUnpin(item.id);
            }}
            className="inline-flex items-center justify-center rounded border border-hairline-strong bg-obsidian p-1.5 text-ink-secondary transition-colors hover:border-[#B84A4A]/60 hover:text-[#F0A8A8]"
            title="Gỡ ghim khỏi bảng"
            aria-label={`Gỡ ghim ${item.code}`}
          >
            <PinOff className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

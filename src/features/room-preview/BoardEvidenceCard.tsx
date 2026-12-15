import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  Camera,
  Clock,
  Cpu,
  Eye,
  FileSearch,
  FileText,
  Link2,
  Tag,
  UserRound,
} from 'lucide-react';
import type {
  EvidenceCategory,
  SessionEvidenceState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { EvidenceTemplateDocument } from './EvidenceTemplateDocument';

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
export const BOARD_CARD_HEIGHT = 320;
export const BOARD_CHARACTER_CARD_HEIGHT = 252;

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
}: BoardEvidenceCardProps) {
  const Icon = CATEGORY_ICON[item.category];
  const isCharacter = item.category === 'character';
  const primaryAsset = item.assets[0] ?? null;
  const primaryAssetUrl = primaryAsset
    ? getValidatedAssetDeliveryUrl(primaryAsset)
    : null;
  const previewScale =
    item.template === 'mau-tin-nhan-chat' || item.template === 'mau-cuoc-goi-sms'
      ? 0.7
      : item.template === 'mau-anh-hien-truong'
        ? 0.62
        : item.templateData
          ? 0.65
          : 1;

  return (
    <div
      data-board-card="true"
      onPointerDown={(event) => onPointerDownDrag(event, item.id)}
      onClick={(event) => onCardClick(event, item.id)}
      onDoubleClick={(event) => {
        event.stopPropagation();
        if (!event.shiftKey) onOpenViewer(item.id);
      }}
      style={{
        width: `${BOARD_CARD_WIDTH}px`,
        height: `${isCharacter ? BOARD_CHARACTER_CARD_HEIGHT : BOARD_CARD_HEIGHT}px`,
        transform: `translate3d(${sessionState.boardPosition.x}px, ${sessionState.boardPosition.y}px, 0) rotate(${showPinRotation ? sessionState.boardPosition.rotation : 0}deg)`,
      }}
      className={[
        'group absolute top-0 left-0 select-none overflow-hidden rounded-md border bg-[#171B23] p-2 shadow-[0_14px_34px_rgba(0,0,0,0.58)] transition-[border-color,box-shadow,filter]',
        hasLinkSource ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing',
        isLinkSource
          ? 'z-30 border-[#FF7F72] ring-2 ring-[#FF7F72]/75 shadow-[0_18px_42px_rgba(184,74,74,0.42)]'
          : isSelected
            ? 'z-20 border-[#F2C66D] ring-2 ring-[#F2C66D]/70 shadow-[0_18px_42px_rgba(242,198,109,0.28)]'
            : 'z-10 border-[#536174] hover:z-40 hover:border-[#F2C66D] hover:ring-2 hover:ring-[#F2C66D]/65 hover:brightness-110 hover:shadow-[0_18px_42px_rgba(242,198,109,0.25)]',
      ].join(' ')}
    >
      <div
        className={[
          'pointer-events-none absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2 transition-opacity',
          isSelected || isLinkSource
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100',
        ].join(' ')}
        aria-hidden="true"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded border border-white/20 bg-[#090C11]/95 px-2 py-1 font-mono text-[9px] font-bold tracking-wider text-[#F2C66D] shadow-lg">
          {hasLinkSource && !isLinkSource ? (
            <Link2 className="h-3 w-3 shrink-0" />
          ) : isCharacter ? (
            <UserRound className="h-3 w-3 shrink-0" />
          ) : (
            <Eye className="h-3 w-3 shrink-0" />
          )}
          <span className="truncate">{item.code}</span>
        </span>
      </div>

      {!isCharacter && (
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
      )}

      {isCharacter ? (
        <div className="flex h-full items-center justify-center overflow-hidden rounded-sm bg-gradient-to-br from-[#1F242E] via-[#141820] to-[#0C0E13]">
          <div className="relative h-full aspect-[3/4]">
            <AssetImage
              src={primaryAssetUrl}
              alt={primaryAsset?.altText ?? item.title}
              className="h-full w-full object-contain"
              fallback={
                <div className="flex h-full w-full items-center justify-center text-brass">
                  <Icon className="h-10 w-10" aria-hidden="true" />
                </div>
              }
            />
            {item.isVictim && (
              <span
                role="img"
                aria-label="Nạn nhân"
                className="pointer-events-none absolute right-1 bottom-2 rotate-[-3deg] border-2 border-[#a3332c] bg-[#f7f4ed]/95 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#a3332c] shadow-md"
              >
                NẠN NHÂN
              </span>
            )}
          </div>
        </div>
      ) : (
        <figure className="mx-1 my-1 flex h-[286px] flex-col overflow-hidden rounded-sm">
          <div className="relative min-h-0 flex-1 overflow-hidden border border-[#52565a] bg-[#f7f4ed]">
            {item.template && item.templateData ? (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                    width: `${100 / previewScale}%`,
                    minHeight: `${100 / previewScale}%`,
                  }}
                >
                  <EvidenceTemplateDocument item={item} assetUrl={primaryAssetUrl} />
                </div>
              </div>
            ) : primaryAssetUrl ? (
              <AssetImage
                src={primaryAssetUrl}
                alt={primaryAsset?.altText ?? item.title}
                className="h-full w-full bg-[#f7f4ed] object-contain"
                fallback={
                  <div className="flex h-full w-full items-center justify-center p-4 text-center font-serif text-sm text-[#45515d]">
                    {item.title}
                  </div>
                }
              />
            ) : (
              <div className="h-full overflow-hidden p-4 text-[#17202a]">
                <p className="font-serif text-center text-sm font-bold">{item.title}</p>
                <p className="mt-3 line-clamp-8 font-serif text-xs leading-relaxed">
                  {item.summary}
                </p>
              </div>
            )}
            {sessionState.status === 'NEW' && (
              <span className="absolute top-2 right-2 rotate-6 bg-[#B84A4A] px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-white uppercase shadow">
                MỚI
              </span>
            )}
          </div>
          <figcaption className="flex h-9 shrink-0 items-center gap-2 border-t border-[#C69C6D] bg-[#10151D] px-2 font-mono text-[10px] text-white">
            <span className="shrink-0 rounded border border-[#F08A7B]/60 bg-[#702D2A] px-1.5 py-0.5 font-bold text-[#FFE0D9] shadow-sm">
              {item.code}
            </span>
            <span className="truncate font-sans font-semibold tracking-normal text-[#F1F4F8]">
              {item.title}
            </span>
          </figcaption>
        </figure>
      )}
    </div>
  );
}

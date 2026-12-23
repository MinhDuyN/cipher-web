import {
  memo,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Camera,
  Clock,
  Cpu,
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
import {
  extractCharacterPortraitMeta,
  getEvidenceInternalPageInfo,
} from './detectiveWorkspaceUtils';

interface BoardEvidenceCardProps {
  item: UnlockedPlayerEvidenceDTO;
  sessionState: SessionEvidenceState;
  isSelected: boolean;
  isLinkSource: boolean;
  hasLinkSource: boolean;
  showPinRotation: boolean;
  onPointerDownDrag: (e: ReactPointerEvent<HTMLDivElement>, id: string) => void;
  onCardClick: (e: ReactMouseEvent<HTMLDivElement>, id: string) => void;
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

export function getNaturalPinRotation(rotation: number, evidenceId: string): number {
  if (Math.abs(rotation) >= 2) return rotation;
  if (rotation !== 0) return Math.sign(rotation) * 2;
  const checksum = [...evidenceId].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return checksum % 2 === 0 ? -2 : 2;
}

export const BOARD_CARD_WIDTH = 272;
export const BOARD_CARD_HEIGHT = 328;
export const BOARD_CHARACTER_CARD_HEIGHT = 282;

function RedPushpin({ isLinkSource }: { isLinkSource: boolean }) {
  return (
    <div
      className="pointer-events-none absolute -top-2 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center"
      aria-hidden="true"
    >
      <span
        className={[
          'h-[18px] w-[18px] rounded-full border shadow-[0_4px_8px_rgba(0,0,0,0.65)] transition-transform group-hover:scale-105',
          isLinkSource
            ? 'border-[#ffe4e1] ring-2 ring-[#ff8b80]'
            : 'border-[#7a130e]/70',
        ].join(' ')}
        style={{
          background:
            'radial-gradient(circle at 34% 30%, #ff857a 0%, #dc2f26 52%, #86150f 100%)',
        }}
      />
    </div>
  );
}

function BoardEvidenceCardInner({
  item,
  sessionState,
  isSelected,
  isLinkSource,
  hasLinkSource,
  showPinRotation,
  onPointerDownDrag,
  onCardClick,
}: BoardEvidenceCardProps) {
  const Icon = CATEGORY_ICON[item.category];
  const isCharacter = item.category === 'character';
  const primaryAsset = item.assets[0] ?? null;
  const primaryAssetUrl = primaryAsset
    ? getValidatedAssetDeliveryUrl(primaryAsset)
    : null;

  const isPhotoCard =
    !isCharacter &&
    (item.template === 'mau-anh-hien-truong' ||
      item.template === 'mau-camera-giam-sat' ||
      (Boolean(primaryAssetUrl) && !item.templateData));

  const pageInfo = getEvidenceInternalPageInfo(item);
  const characterMeta = isCharacter ? extractCharacterPortraitMeta(item) : null;

  const previewScale =
    item.template === 'mau-tin-nhan-chat' || item.template === 'mau-cuoc-goi-sms'
      ? 0.56
      : item.template === 'mau-nhat-ky-he-thong' ||
          item.template === 'mau-sao-ke-ngan-hang' ||
          item.template === 'mau-email'
        ? 0.46
        : 0.42;

  const selectionFrameClass = isLinkSource
    ? 'ring-2 ring-[#FF7F72] shadow-[0_18px_42px_rgba(220,47,38,0.45)]'
    : isSelected
      ? 'ring-2 ring-[#F2C66D] shadow-[0_18px_42px_rgba(242,198,109,0.34)]'
      : 'group-hover:ring-2 group-hover:ring-[#F2C66D]/75';

  return (
    <div
      data-board-card="true"
      data-card-id={item.id}
      onPointerDown={(event) => onPointerDownDrag(event, item.id)}
      onClick={(event) => onCardClick(event, item.id)}
      style={{
        width: `${BOARD_CARD_WIDTH}px`,
        height: `${isCharacter ? BOARD_CHARACTER_CARD_HEIGHT : BOARD_CARD_HEIGHT}px`,
        transform: `translate3d(${sessionState.boardPosition.x}px, ${sessionState.boardPosition.y}px, 0) rotate(${showPinRotation ? getNaturalPinRotation(sessionState.boardPosition.rotation, item.id) : 0}deg)`,
        willChange: 'transform',
      }}
      className={[
        'group absolute top-0 left-0 select-none pt-1',
        hasLinkSource ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing',
        isLinkSource
          ? 'z-30'
          : isSelected
            ? 'z-20'
            : 'z-10 hover:z-40',
      ].join(' ')}
    >
      <RedPushpin isLinkSource={isLinkSource} />

      {/* Link mode floating hint */}
      {hasLinkSource && !isLinkSource && (
        <div
          className="pointer-events-none absolute top-3 left-1/2 z-40 -translate-x-1/2 opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        >
          <span className="inline-flex items-center gap-1 rounded bg-[#090C11]/95 px-2 py-0.5 font-mono text-[9.5px] font-bold text-[#F2C66D] shadow-lg">
            <Link2 className="h-3 w-3" />
            Nối dây
          </span>
        </div>
      )}

      {isCharacter && characterMeta ? (
        <div className="flex h-full flex-col items-center">
          {/* Polaroid white-bordered portrait */}
          <div
            className={[
              'relative w-[178px] rounded-[2px] border border-[#ddd7ca] bg-[#faf8f3] p-2 pb-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.62)] transition-shadow',
              selectionFrameClass,
            ].join(' ')}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#e4e0d7]">
              <AssetImage
                src={primaryAssetUrl}
                alt={primaryAsset?.altText ?? characterMeta.name}
                className="h-full w-full object-cover"
                fallback={
                  <div className="flex h-full w-full items-center justify-center text-[#7a7468]">
                    <Icon className="h-10 w-10" aria-hidden="true" />
                  </div>
                }
              />
              {characterMeta.isVictim && (
                <span
                  role="img"
                  aria-label="Nạn nhân"
                  className="pointer-events-none absolute inset-x-2.5 bottom-2.5 rotate-[-2deg] border-2 border-[#b3261e] bg-[#fbf9f3]/95 py-0.5 text-center font-mono text-[10.5px] font-extrabold tracking-[0.16em] text-[#b3261e] shadow-md"
                >
                  NẠN NHÂN
                </span>
              )}
              {characterMeta.role === 'Cán bộ điều tra' && (
                <span className="pointer-events-none absolute top-2 left-2 border border-[#1a1917] bg-[#f4efe4]/95 px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-wide text-[#1a1917] shadow-sm">
                  CÁN BỘ ĐIỀU TRA
                </span>
              )}
            </div>
          </div>

          {/* Detached dossiervn-style paper name & age strip */}
          <div className="mt-1.5 w-[206px] rounded-[2px] border border-[#d5cebf] bg-[#f4efe4] px-2.5 py-1 text-center shadow-[0_5px_14px_rgba(0,0,0,0.5)]">
            <p className="truncate text-[12px] leading-tight">
              <span
                className={
                  characterMeta.isVictim
                    ? 'font-bold text-[#b3261e]'
                    : 'font-bold text-[#1a1917]'
                }
              >
                {characterMeta.name}
              </span>
              {characterMeta.age && (
                <span className="font-medium text-[#524e46]">
                  {' '}
                  · {characterMeta.age}
                </span>
              )}
            </p>
          </div>
        </div>
      ) : isPhotoCard ? (
        <figure className="flex h-full flex-col justify-start pt-1">
          {/* White-bordered landscape photo print */}
          <div
            className={[
              'relative w-full rounded-[2px] border border-[#ddd7ca] bg-[#faf8f3] p-2 shadow-[0_14px_30px_rgba(0,0,0,0.62)] transition-shadow',
              selectionFrameClass,
            ].join(' ')}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#d0cbc0] bg-[#1e232a]">
              <AssetImage
                src={primaryAssetUrl}
                alt={primaryAsset?.altText ?? item.title}
                className="h-full w-full object-cover"
                fallback={
                  <div className="flex h-full w-full items-center justify-center p-3 text-center text-xs text-[#9aa5b1]">
                    {item.title}
                  </div>
                }
              />
              {pageInfo.shortBadge && (
                <span className="absolute right-1.5 bottom-1.5 rounded-[2px] bg-[#16181d]/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow">
                  {pageInfo.shortBadge}
                </span>
              )}
            </div>

            {sessionState.status === 'NEW' && (
              <span className="absolute -top-1.5 -right-1 rotate-3 rounded-[2px] bg-[#c92a2a] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold tracking-wider text-white uppercase shadow-md">
                MỚI
              </span>
            )}
          </div>

          {/* Detached paper label strip */}
          <figcaption className="mt-2 flex items-center gap-1.5 rounded-[2px] border border-[#d5cebf] bg-[#f4efe4] px-2.5 py-1.5 shadow-[0_5px_14px_rgba(0,0,0,0.5)]">
            <span className="shrink-0 font-mono text-[11px] font-extrabold text-[#b92b27]">
              {item.code}
            </span>
            <span className="truncate text-[12px] font-semibold text-[#1c1b18]">
              {item.title}
            </span>
          </figcaption>
        </figure>
      ) : (
        <figure className="mx-auto flex h-full w-[236px] flex-col">
          {/* Pinned miniature A4 document sheet */}
          <div
            className={[
              'relative min-h-0 flex-1 overflow-hidden rounded-[2px] border border-[#d7d0c2] bg-[#f6f3ec] shadow-[0_14px_30px_rgba(0,0,0,0.62)] transition-shadow',
              selectionFrameClass,
            ].join(' ')}
          >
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
                  <EvidenceTemplateDocument
                    item={item}
                    assetUrl={primaryAssetUrl}
                    activePage={0}
                  />
                </div>
              </div>
            ) : (
              <div
                className="h-full overflow-hidden p-4 text-[#1c1b18]"
                style={{ fontFamily: 'var(--font-dossier)' }}
              >
                <p className="border-b border-[#ccc5b6] pb-2 text-center text-xs font-bold uppercase">
                  {item.title}
                </p>
                <p className="mt-2.5 line-clamp-9 text-[11px] leading-relaxed text-[#33302b]">
                  {item.summary}
                </p>
              </div>
            )}

            {sessionState.status === 'NEW' && (
              <span className="absolute top-1.5 right-1.5 rotate-3 rounded-[2px] bg-[#c92a2a] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold tracking-wider text-white uppercase shadow-md">
                MỚI
              </span>
            )}

            {pageInfo.shortBadge && (
              <span className="absolute right-2 bottom-2 rounded-[2px] bg-[#1c1e22]/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow">
                {pageInfo.shortBadge}
              </span>
            )}
          </div>

          {/* Detached paper label strip */}
          <figcaption className="mt-2 flex shrink-0 items-center gap-1.5 rounded-[2px] border border-[#d5cebf] bg-[#f4efe4] px-2.5 py-1.5 shadow-[0_5px_14px_rgba(0,0,0,0.5)]">
            <span className="shrink-0 font-mono text-[11px] font-extrabold text-[#b92b27]">
              {item.code}
            </span>
            <span className="truncate text-[12px] font-semibold text-[#1c1b18]">
              {item.title}
            </span>
          </figcaption>
        </figure>
      )}
    </div>
  );
}

export const BoardEvidenceCard = memo(BoardEvidenceCardInner);

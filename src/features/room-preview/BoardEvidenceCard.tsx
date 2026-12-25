import {
  memo,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Check, ImageOff, Link2, Stamp, UserRound } from 'lucide-react';
import type { SessionEvidenceState, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { DocumentPreview, isPhoneTemplate } from './DocumentPreview';
import { CctvImage } from './evidence-templates/Media';
import {
  extractCharacterPortraitMeta,
  getEvidenceInternalPageInfo,
  getPhotoFrame,
  isUnread,
} from './detectiveWorkspaceUtils';

interface BoardEvidenceCardProps {
  item: UnlockedPlayerEvidenceDTO;
  sessionState: SessionEvidenceState;
  isSelected: boolean;
  isLinkSource: boolean;
  /** Đang ở chế độ nối dây: bấm thẻ là chọn, không mở tài liệu. */
  isLinking: boolean;
  /** Đang tìm chứng cứ để nộp: `candidate` là chọn được, `chosen` là đã đóng dấu. */
  pick?: 'candidate' | 'chosen' | null;
  showPinRotation: boolean;
  onPointerDownDrag: (e: ReactPointerEvent<HTMLDivElement>, id: string) => void;
  onActivate: (
    e: ReactMouseEvent<HTMLDivElement> | ReactKeyboardEvent<HTMLDivElement>,
    id: string,
  ) => void;
}

export function getNaturalPinRotation(rotation: number, evidenceId: string): number {
  if (Math.abs(rotation) >= 2) return rotation;
  if (rotation !== 0) return Math.sign(rotation) * 2;
  const checksum = [...evidenceId].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return checksum % 2 === 0 ? -2 : 2;
}

/** Viền thẻ theo nơi tấm ảnh vốn nằm: khung gỗ, màn hình điện thoại, hoặc ảnh in viền trắng. */
const PHOTO_CARD_CLASS = {
  'treo-tuong': 'photo-wood p-1.5',
  'dien-thoai': 'rounded-[18px]! bg-[#0b0b0c] px-1.5 py-5',
  in: 'bg-paper-white p-2',
};

export const BOARD_CARD_WIDTH = 272;
export const BOARD_CARD_HEIGHT = 328;
export const BOARD_CHARACTER_CARD_HEIGHT = 282;

function Pushpin() {
  return (
    <span
      className="pointer-events-none absolute -top-2 left-1/2 z-30 h-[18px] w-[18px] -translate-x-1/2 rounded-full border border-[#7a130e]/70 shadow-[0_4px_8px_rgb(0_0_0/0.65)]"
      style={{ background: 'radial-gradient(circle at 34% 30%, #ff857a 0%, #dc2f26 52%, #86150f 100%)' }}
      aria-hidden="true"
    />
  );
}

function BoardEvidenceCardInner({
  item,
  sessionState,
  isSelected,
  isLinkSource,
  isLinking,
  pick = null,
  showPinRotation,
  onPointerDownDrag,
  onActivate,
}: BoardEvidenceCardProps) {
  const isCharacter = item.category === 'character';
  const primaryAsset = item.assets[0] ?? null;
  const primaryAssetUrl = primaryAsset ? getValidatedAssetDeliveryUrl(primaryAsset) : null;
  const isCamera = item.template === 'mau-camera-giam-sat';
  const isPhone = isPhoneTemplate(item.template);
  const isPhotoCard =
    item.template === 'mau-anh-hien-truong' ||
    (Boolean(primaryAssetUrl) && !item.templateData);
  const { shortBadge } = getEvidenceInternalPageInfo(item);
  const camera = (item.templateData as any)?.data ?? item.templateData;
  const firstFrame = isCamera
    ? (camera?.cam ?? camera)?.blocks?.find((block: any) => block.t === 'frame')
    : undefined;
  const isNew = isUnread(item, sessionState);
  const photoFrame = isPhotoCard ? getPhotoFrame(item.templateData) : null;

  const paperClass = [
    'relative overflow-hidden shadow-paper transition-shadow duration-150',
    isPhone ? 'rounded-[18px] border-b-4 border-[#0b0b0c]' : 'rounded-[2px]',
    pick === 'chosen'
      ? 'ring-4 ring-success'
      : pick
        ? 'ring-2 ring-brass/60 group-hover:ring-4 group-hover:ring-brass group-focus-visible:ring-4 group-focus-visible:ring-brass'
      : isLinkSource || isSelected
      ? 'ring-4 ring-brass'
      : 'ring-1 ring-black/20 group-hover:ring-2 group-hover:ring-brass',
  ].join(' ');

  const newTag = isNew && (
    <>
      <span className="new-flash pointer-events-none absolute inset-0 rounded-[2px]" aria-hidden="true" />
      <span className="absolute -top-2 -right-3 z-10 rotate-3 bg-seal px-2 text-sm leading-6 font-bold text-on-seal shadow-card">
        MỚI
      </span>
    </>
  );
  const tags = (
    <>
      {newTag}
      {shortBadge && (
        <span className="absolute right-0 bottom-0 bg-obsidian/85 px-2 text-sm leading-6 font-medium text-ink-primary">
          {shortBadge}
        </span>
      )}
    </>
  );
  const label = (
    <p className="mt-1.5 line-clamp-2 max-w-[260px] rounded-[2px] bg-paper px-2.5 py-1 text-[15px] leading-5 font-semibold text-paper-ink shadow-card">
      <span className="mr-2 font-mono text-paper-stamp">{item.code}</span>
      {item.title}
    </p>
  );

  let face;
  if (isCharacter) {
    const { name, role, age, isVictim } = extractCharacterPortraitMeta(item);
    const detail = [role, age].filter(Boolean).join(' · ');
    face = (
      <div className="flex flex-col items-center">
        <div className="relative">
          <div className={`${paperClass} w-[166px] bg-paper-white p-2`}>
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-kraft">
              <AssetImage
                src={primaryAssetUrl}
                alt=""
                className="h-full w-full object-cover"
                fallback={
                  <span className="flex h-full w-full items-center justify-center text-paper-ink-soft">
                    <UserRound className="h-12 w-12" aria-hidden="true" />
                  </span>
                }
              />
              {isVictim && (
                <span className="absolute inset-x-2 bottom-2 -rotate-2 border-2 border-paper-stamp bg-paper-white/95 text-center font-mono text-sm leading-6 font-semibold text-paper-stamp">
                  NẠN NHÂN
                </span>
              )}
            </div>
          </div>
          {newTag}
        </div>
        <div className="mt-1.5 w-[248px] rounded-[2px] bg-paper px-2 py-1 text-center shadow-card">
          <p className="truncate text-base leading-5 font-semibold text-paper-ink">{name}</p>
          {detail && <p className="truncate text-sm leading-[18px] text-paper-ink-soft">{detail}</p>}
        </div>
      </div>
    );
  } else {
    face = (
      <div className="flex flex-col items-center">
        <div className="relative">
          {isCamera ? (
            <div className={`${paperClass} w-[260px] bg-[#101315] p-1`}>
              <CctvImage
                src={primaryAssetUrl}
                cam={firstFrame?.cam}
                time={firstFrame?.time}
                alt=""
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          ) : isPhotoCard ? (
            <div className={`${paperClass} w-[260px] ${PHOTO_CARD_CLASS[photoFrame ?? 'in']}`}>
              <div
                className={`aspect-[4/3] w-full overflow-hidden bg-kraft`}
              >
                <AssetImage
                  src={primaryAssetUrl}
                  alt=""
                  className="h-full w-full object-cover"
                  fallback={
                    <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-paper-ink-soft">
                      <ImageOff className="h-10 w-10" aria-hidden="true" />
                      Chưa có ảnh
                    </span>
                  }
                />
              </div>
            </div>
          ) : (
            <div className={paperClass}>
              <DocumentPreview item={item} />
            </div>
          )}
          {tags}
        </div>
        {label}
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={[
        isLinking ? 'Nối dây:' : pick === 'candidate' ? 'Chọn làm chứng cứ:' : 'Mở',
        `${item.code}, ${item.title}`,
        isNew ? '(mới)' : '',
        pick === 'chosen' ? '(đã niêm phong)' : '',
      ].join(' ').trim()}
      aria-pressed={isLinking ? isLinkSource : undefined}
      data-board-card="true"
      data-card-id={item.id}
      onPointerDown={(event) => onPointerDownDrag(event, item.id)}
      onClick={(event) => onActivate(event, item.id)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        onActivate(event, item.id);
      }}
      style={{
        width: `${BOARD_CARD_WIDTH}px`,
        height: `${isCharacter ? BOARD_CHARACTER_CARD_HEIGHT : BOARD_CARD_HEIGHT}px`,
        transform: `translate3d(${sessionState.boardPosition.x}px, ${sessionState.boardPosition.y}px, 0) rotate(${showPinRotation ? getNaturalPinRotation(sessionState.boardPosition.rotation, item.id) : 0}deg)`,
        willChange: 'transform',
      }}
      className={[
        'group absolute top-0 left-0 scroll-m-6 rounded-md pt-1 select-none focus-visible:z-40',
        isLinking ? 'cursor-crosshair' : pick ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing',
        isLinkSource || isSelected ? 'z-20' : 'z-10 hover:z-30',
      ].join(' ')}
    >
      <Pushpin />
      {isLinkSource && (
        <span className="pointer-events-none absolute top-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-brass px-3 py-1 text-sm font-semibold whitespace-nowrap text-on-brass shadow-card">
          <Link2 className="h-4 w-4" aria-hidden="true" />
          Thẻ thứ nhất
        </span>
      )}
      {pick && (
        <span
          className={[
            'pointer-events-none absolute top-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-base font-semibold whitespace-nowrap shadow-dialog transition-opacity duration-150',
            pick === 'chosen'
              ? 'bg-success text-obsidian'
              : 'bg-brass text-on-brass opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100',
          ].join(' ')}
        >
          {pick === 'chosen' ? (
            <Check className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Stamp className="h-5 w-5" aria-hidden="true" />
          )}
          {pick === 'chosen' ? 'Đã niêm phong' : 'Chọn làm chứng cứ'}
        </span>
      )}
      <div className={`transition-transform duration-150 ${pick ? 'group-hover:-translate-y-2' : 'group-hover:-translate-y-0.5'}`}>
        {face}
      </div>
    </div>
  );
}

export const BoardEvidenceCard = memo(BoardEvidenceCardInner);

import { useState } from 'react';
import { Clock, UserRound, X } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { GameViewTaskTimeline } from '@/services/gameApi';
import { playPaperSound } from '@/services/roomAudio';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface TimelineSlotBoardProps {
  timeline: GameViewTaskTimeline;
  value: Readonly<Record<string, string>>;
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  onChange: (next: Record<string, string>) => void;
}

const normalizeKey = (raw: string) =>
  raw.trim().toLowerCase().replace(/[^a-z0-9]/g, '');

function findPersonPortrait(
  personId: string | undefined,
  evidence: readonly UnlockedPlayerEvidenceDTO[],
): string | null {
  if (!personId) return null;
  const key = normalizeKey(personId);
  const match = evidence.find(
    (item) =>
      item.category === 'character' &&
      (normalizeKey(item.id) === key || normalizeKey(item.code) === key),
  );
  const asset = match?.assets[0];
  return asset ? getValidatedAssetDeliveryUrl(asset) : null;
}

/**
 * Trục thời gian vụ án: hỗ trợ kéo–thả thẻ trên máy tính hoặc chạm thẻ → chạm khung giờ trên điện thoại.
 */
export function TimelineSlotBoard({
  timeline,
  value,
  evidence,
  onChange,
}: TimelineSlotBoardProps) {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [dragCardId, setDragCardId] = useState<string | null>(null);
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);

  const placedCardIds = new Set(Object.values(value));
  const placedCount = timeline.slots.filter((slot) => Boolean(value[slot.id])).length;

  const placeCardInSlot = (slotId: string, cardId: string) => {
    const next: Record<string, string> = {};
    for (const [existingSlot, existingCard] of Object.entries(value)) {
      if (existingCard !== cardId && existingSlot !== slotId) {
        next[existingSlot] = existingCard;
      }
    }
    next[slotId] = cardId;
    playPaperSound();
    setSelectedCardId(null);
    setDragCardId(null);
    setHoveredSlotId(null);
    onChange(next);
  };

  const removeFromSlot = (slotId: string) => {
    const next = { ...value };
    delete next[slotId];
    onChange(next);
  };

  const cardById = new Map(timeline.cards.map((card) => [card.id, card]));

  return (
    <section aria-label="Trục thời gian vụ án" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-xs font-semibold tracking-wider text-accent-soft uppercase">
          {timeline.subtitle ?? 'Trục thời gian đối chiếu'}
        </p>
        <p className="text-xs text-ink-secondary">
          Đã xếp {placedCount}/{timeline.slots.length} khung giờ
        </p>
      </div>
      <p className="text-sm text-ink-secondary">
        Kéo thẻ vào khung giờ, hoặc chạm thẻ rồi chạm khung giờ cần đặt.
      </p>

      {/* Khay thẻ chờ xếp */}
      <div
        role="group"
        aria-label="Khay thẻ sự kiện"
        className="flex flex-wrap gap-2 rounded-[8px] border border-hairline-strong bg-obsidian p-3"
      >
        {timeline.cards.map((card) => {
          const isPlaced = placedCardIds.has(card.id);
          const isSelected = selectedCardId === card.id;
          const portrait = findPersonPortrait(card.personId, evidence);
          return (
            <button
              key={card.id}
              type="button"
              draggable
              aria-pressed={isSelected}
              onDragStart={() => {
                setDragCardId(card.id);
                setSelectedCardId(card.id);
              }}
              onDragEnd={() => {
                setDragCardId(null);
                setHoveredSlotId(null);
              }}
              onClick={() => setSelectedCardId(isSelected ? null : card.id)}
              className={[
                'flex min-h-12 max-w-full cursor-grab items-center gap-2.5 rounded-[5px] border px-2.5 py-2 text-left transition-all active:cursor-grabbing',
                isSelected
                  ? 'border-accent bg-accent/20 text-ink-primary ring-2 ring-accent'
                  : isPlaced
                    ? 'border-hairline bg-charcoal/60 text-ink-muted opacity-65'
                    : 'border-paper-ink/25 bg-paper text-paper-ink shadow-card hover:-translate-y-0.5 hover:border-accent',
              ].join(' ')}
            >
              {card.personId && (
                <span className="h-9 w-7 shrink-0 overflow-hidden rounded-[2px] bg-kraft">
                  <AssetImage
                    src={portrait}
                    alt=""
                    className="h-full w-full object-cover"
                    fallback={
                      <span className="flex h-full w-full items-center justify-center text-paper-ink-soft">
                        <UserRound className="h-4 w-4" aria-hidden="true" />
                      </span>
                    }
                  />
                </span>
              )}
              <span className="min-w-0">
                <span className="block text-sm leading-5 font-semibold">{card.label}</span>
                {card.detail && (
                  <span className="block text-xs leading-4 opacity-80">{card.detail}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Trục mốc giờ */}
      <ol className="relative space-y-3 border-l-2 border-accent/50 pl-5">
        {timeline.slots.map((slot) => {
          const placedCard = value[slot.id] ? cardById.get(value[slot.id]!) : undefined;
          const isDropHot = hoveredSlotId === slot.id;
          const canTapPlace = Boolean(selectedCardId);
          return (
            <li key={slot.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-3 -left-[27px] h-3 w-3 rounded-full border-2 border-obsidian bg-accent"
              />
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setHoveredSlotId(slot.id);
                }}
                onDragLeave={() => setHoveredSlotId(null)}
                onDrop={(event) => {
                  event.preventDefault();
                  const incoming = dragCardId ?? selectedCardId;
                  if (incoming) placeCardInSlot(slot.id, incoming);
                }}
                className={[
                  'flex flex-col gap-2 rounded-[8px] border-2 p-3 transition-colors sm:flex-row sm:items-center sm:justify-between',
                  isDropHot
                    ? 'border-accent bg-accent/15'
                    : placedCard
                      ? 'border-success/60 bg-charcoal'
                      : canTapPlace
                        ? 'border-dashed border-accent bg-accent/5'
                        : 'border-dashed border-control bg-obsidian',
                ].join(' ')}
              >
                <div className="shrink-0">
                  <p className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-accent-soft">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {slot.time}
                  </p>
                  {slot.source && (
                    <p className="font-mono text-xs text-ink-muted">{slot.source}</p>
                  )}
                </div>

                {placedCard ? (
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-[5px] border border-hairline-strong bg-paper px-3 py-2 text-paper-ink shadow-card sm:max-w-[340px]">
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">{placedCard.label}</span>
                      {placedCard.detail && (
                        <span className="block text-xs text-paper-ink-soft">{placedCard.detail}</span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromSlot(slot.id)}
                      aria-label={`Gỡ thẻ khỏi mốc ${slot.time}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-paper-ink-soft hover:bg-black/10 hover:text-paper-stamp"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!selectedCardId}
                    onClick={() => {
                      if (selectedCardId) placeCardInSlot(slot.id, selectedCardId);
                    }}
                    className="min-h-11 flex-1 rounded-[5px] px-3 text-left text-sm text-ink-secondary transition-colors hover:text-accent-soft disabled:cursor-default sm:max-w-[340px] sm:text-right"
                  >
                    {selectedCardId ? 'Chạm để đặt thẻ đang chọn vào đây' : 'Kéo hoặc chọn thẻ để đặt…'}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

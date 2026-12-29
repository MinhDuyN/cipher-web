import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  PackageOpen,
  Search,
  Stamp,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EvidenceTemplateDocument } from '@/features/room-preview/EvidenceTemplateDocument';
import { playPaperSound } from '@/services/roomAudio';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface MissionReferenceDrawerProps {
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  /** Có khi nhiệm vụ cho phép chọn chứng cứ (confront hoặc submitEvidence). */
  canAddEvidence: boolean;
  maxEvidence: number;
  selectedEvidenceIds: readonly string[];
  sealedFoldersCount?: number;
  onAddEvidence: (evidenceId: string) => void;
  onRemoveEvidence: (slotIndex: number) => void;
}

const toSearchKey = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();

/**
 * Ngăn đọc hồ sơ song song ngay trong hộp nhiệm vụ, giúp đối chiếu tài liệu và
 * đưa chứng cứ vào khay nộp chỉ với một chạm mà không phải đóng/mở hộp liên tục.
 */
export function MissionReferenceDrawer({
  evidence,
  canAddEvidence,
  maxEvidence,
  selectedEvidenceIds,
  sealedFoldersCount = 0,
  onAddEvidence,
  onRemoveEvidence,
}: MissionReferenceDrawerProps) {
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(() => evidence[0]?.id ?? null);
  const [listVisible, setListVisible] = useState<boolean>(true);

  const searchKey = toSearchKey(query.trim());
  const filtered = useMemo(
    () =>
      evidence.filter((item) =>
        toSearchKey(`${item.code} ${item.title}`).includes(searchKey),
      ),
    [evidence, searchKey],
  );

  const currentIndex = filtered.findIndex((item) => item.id === activeId);
  const currentItem = currentIndex >= 0 ? filtered[currentIndex] : filtered[0] ?? null;
  const activeIdx = currentItem ? filtered.findIndex((item) => item.id === currentItem.id) : -1;

  const isCharacter = currentItem?.category === 'character';
  const usedSlot = currentItem ? selectedEvidenceIds.indexOf(currentItem.id) : -1;
  const primaryAsset = currentItem?.assets[0] ?? null;
  const primaryAssetUrl = primaryAsset ? getValidatedAssetDeliveryUrl(primaryAsset) : null;

  const pickDoc = (id: string) => {
    setActiveId(id);
    setListVisible(false);
    playPaperSound();
  };

  return (
    <aside
      aria-label="Hồ sơ tham chiếu"
      className="flex h-full min-h-[320px] flex-col bg-obsidian"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Button
            variant="ghost"
            className="min-h-9! px-2.5! text-xs!"
            onClick={() => setListVisible((show) => !show)}
          >
            <List className="h-4 w-4" aria-hidden="true" />
            {listVisible ? 'Đang mở mục lục' : 'Mục lục'}
          </Button>
          {currentItem && !listVisible && (
            <span className="truncate font-mono text-xs text-accent-soft">
              {currentItem.code}
            </span>
          )}
        </div>

        {filtered.length > 1 && !listVisible && (
          <div className="flex items-center gap-1">
            <Button
              variant="icon"
              className="h-9! w-9!"
              disabled={activeIdx <= 0}
              aria-label="Tài liệu trước"
              onClick={() => {
                const prev = filtered[activeIdx - 1];
                if (prev) setActiveId(prev.id);
              }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="font-mono text-xs text-ink-muted">
              {activeIdx + 1}/{filtered.length}
            </span>
            <Button
              variant="icon"
              className="h-9! w-9!"
              disabled={activeIdx < 0 || activeIdx >= filtered.length - 1}
              aria-label="Tài liệu tiếp"
              onClick={() => {
                const next = filtered[activeIdx + 1];
                if (next) setActiveId(next.id);
              }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>

      {sealedFoldersCount > 0 && (
        <p className="flex items-center gap-2 border-b border-hairline bg-[#261f16] px-3 py-1.5 text-xs text-accent-soft">
          <PackageOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Trên bàn còn {sealedFoldersCount} túi giấy kraft chưa bóc niêm phong.
        </p>
      )}

      {listVisible || !currentItem ? (
        <div className="flex min-h-0 flex-1 flex-col p-3">
          <label className="relative mb-2 block shrink-0">
            <span className="sr-only">Tìm tài liệu tham chiếu</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm mã hoặc tên tài liệu..."
              className="h-10 w-full rounded-md border border-control bg-charcoal pr-3 pl-8 text-sm text-ink-primary placeholder:text-ink-muted"
            />
          </label>
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-secondary">
              Chưa có tài liệu nào khớp tìm kiếm.
            </p>
          ) : (
            <ul className="min-h-0 flex-1 divide-y divide-hairline overflow-y-auto rounded-md border border-hairline bg-charcoal">
              {filtered.map((item) => {
                const isSelected = selectedEvidenceIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => pickDoc(item.id)}
                      className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-slate-hover"
                    >
                      <span className="min-w-0">
                        <span className="mr-2 font-mono text-xs text-accent-soft">{item.code}</span>
                        <span className="text-sm text-ink-primary">{item.title}</span>
                      </span>
                      {isSelected && (
                        <span className="shrink-0 rounded-full bg-success px-2 py-0.5 text-[11px] font-bold text-obsidian">
                          Đã chọn
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <header className="mb-3 border-b border-hairline pb-2">
              <p className="font-mono text-xs text-accent-soft">{currentItem.code}</p>
              <h3 className="font-display text-base font-semibold text-ink-primary">
                {currentItem.title}
              </h3>
            </header>
            {currentItem.templateData ? (
              <div className="origin-top">
                <EvidenceTemplateDocument
                  item={currentItem}
                  assetUrl={primaryAssetUrl}
                />
              </div>
            ) : (
              <p className="text-sm leading-6 whitespace-pre-line text-ink-secondary">
                {currentItem.contentMarkdown || currentItem.summary || 'Tài liệu chưa có nội dung xem trước.'}
              </p>
            )}
          </div>

          {canAddEvidence && !isCharacter && (
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-seal bg-slate-panel px-3 py-2">
              {usedSlot >= 0 ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Đã chọn ở ô {usedSlot + 1}/{maxEvidence}
                  </span>
                  <Button
                    variant="danger"
                    className="min-h-9! px-3! text-xs!"
                    onClick={() => onRemoveEvidence(usedSlot)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Gỡ
                  </Button>
                </>
              ) : (
                <>
                  <span className="truncate text-xs text-ink-secondary">
                    Đã chọn {selectedEvidenceIds.length}/{maxEvidence} chứng cứ
                  </span>
                  <Button
                    variant="seal"
                    className="min-h-9! shrink-0 px-3! text-xs!"
                    onClick={() => {
                      playPaperSound();
                      onAddEvidence(currentItem.id);
                    }}
                  >
                    <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                    Đưa vào chứng cứ
                  </Button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </aside>
  );
}

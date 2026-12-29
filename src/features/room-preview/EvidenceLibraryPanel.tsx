import { Fragment, useMemo, useState } from 'react';
import { Check, Lock, PackageOpen, Pin, Search, Stamp } from 'lucide-react';
import { SidePanel } from '@/components/ui/SidePanel';
import { EVIDENCE_CATEGORY_META } from '@/constants/evidenceCategories';
import { isUnread } from '@/features/room-preview/detectiveWorkspaceUtils';
import { EvidenceThumb } from '@/features/room-preview/EvidenceThumb';
import type { SealedFolderItem } from '@/services/playerSessionRepository';
import type {
  PlayerEvidenceDTO,
  SessionEvidenceState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';

interface EvidenceLibraryPanelProps {
  /** Mọi tài liệu của phiên, kèm các mục còn khóa. */
  evidenceItems: readonly PlayerEvidenceDTO[];
  /** Mã các tài liệu đang ở trên bảng: xếp nhóm riêng, không tính là mới. */
  onBoardIds: readonly string[];
  evidenceStates: Readonly<Record<string, SessionEvidenceState>>;
  /** Tiến độ đọc tài liệu của chặng hiện tại. */
  progress?: { readonly viewed: number; readonly total: number };
  /** Túi hồ sơ giấy kraft chưa bóc niêm phong. */
  sealedFolders?: readonly SealedFolderItem[];
  onOpenSealedFolder?: (folderId: string) => void;
  /** Các chứng cứ đã đóng dấu khi đang tìm chứng cứ; `null` là chơi bình thường. */
  pickedIds?: readonly string[] | null;
  onOpenViewer: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}

type LibraryFilter = 'all' | 'new';

const FILTERS: readonly { key: LibraryFilter; label: string; empty: string }[] = [
  { key: 'all', label: 'Tất cả', empty: 'Chưa có tài liệu nào được mở.' },
  { key: 'new', label: 'Mới', empty: 'Mọi tài liệu đều đã đọc hoặc đang ở trên bảng.' },
];

/** Bỏ dấu để gõ "so truc" vẫn ra "Sổ trực". */
const toSearchKey = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();

export function EvidenceLibraryPanel({
  evidenceItems,
  onBoardIds,
  evidenceStates,
  progress,
  sealedFolders = [],
  onOpenSealedFolder,
  pickedIds = null,
  onOpenViewer,
  onTogglePin,
  onClose,
}: EvidenceLibraryPanelProps) {
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [query, setQuery] = useState('');

  const isOnBoard = (item: UnlockedPlayerEvidenceDTO) => onBoardIds.includes(item.id);
  const isNew = (item: UnlockedPlayerEvidenceDTO) =>
    !isOnBoard(item) && isUnread(item, evidenceStates[item.id]);

  const unlocked = useMemo(
    () =>
      evidenceItems.filter(
        (item): item is UnlockedPlayerEvidenceDTO => item.status !== 'LOCKED',
      ),
    [evidenceItems],
  );
  const lockedCount = evidenceItems.length - unlocked.length;

  const byFilter: Record<LibraryFilter, UnlockedPlayerEvidenceDTO[]> = {
    all: unlocked,
    new: unlocked.filter(isNew),
  };

  const searchKey = toSearchKey(query.trim());
  const visible = byFilter[filter].filter((item) =>
    toSearchKey(`${item.code} ${item.title}`).includes(searchKey),
  );

  // Tài liệu chưa đọc lên đầu, rồi xếp theo loại, cuối cùng là nhóm trên bảng; nhóm trống không hiện.
  const sections = [
    { key: 'new', label: 'Chưa đọc', items: visible.filter(isNew) },
    ...EVIDENCE_CATEGORY_META.map((category) => ({
      key: category.key,
      label: category.label,
      items: visible.filter(
        (item) => item.category === category.key && !isNew(item) && !isOnBoard(item),
      ),
    })),
    { key: 'board', label: 'Trên bảng', items: visible.filter(isOnBoard) },
  ].filter((section) => section.items.length > 0);

  return (
    <SidePanel side="right" title="Hồ sơ" closeLabel="Đóng hồ sơ" onClose={onClose}>
      <div className="space-y-3">
        {progress && progress.total > 0 && (
          <p className="flex items-center justify-between rounded-md border border-hairline bg-obsidian px-3 py-2 text-sm text-ink-secondary">
            <span>Tiến độ đọc hồ sơ</span>
            <span className="font-mono font-semibold text-accent-soft">
              Đã xem {progress.viewed}/{progress.total} tài liệu
            </span>
          </p>
        )}

        {sealedFolders.length > 0 && onOpenSealedFolder && (
          <section aria-label="Túi hồ sơ chưa bóc" className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-accent-soft uppercase">
              Túi giấy chưa bóc ({sealedFolders.length})
            </h3>
            {sealedFolders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => onOpenSealedFolder(folder.id)}
                className="kraft-pouch flex w-full items-center justify-between gap-3 rounded-[6px] border border-[#846437] px-3 py-2.5 text-left text-[#21180d] transition-transform hover:-translate-y-0.5 hover:ring-2 hover:ring-accent"
              >
                <span className="min-w-0">
                  <span className="block font-mono text-xs font-bold text-[#4f3818]">
                    {folder.code} · {folder.sealed} tài liệu
                  </span>
                  <span className="block truncate font-display text-[15px] font-bold">
                    {folder.title}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-paper-stamp bg-paper-white/65 px-2 py-1 text-xs font-bold text-paper-stamp">
                  <PackageOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Bóc túi
                </span>
              </button>
            ))}
          </section>
        )}

        <label className="relative block">
          <span className="sr-only">Tìm theo mã hoặc tên tài liệu</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm theo mã hoặc tên"
            className="h-11 w-full rounded-md border border-control bg-obsidian pr-3 pl-10 text-base text-ink-primary placeholder:text-ink-muted"
          />
        </label>

        <div role="group" aria-label="Lọc tài liệu" className="grid grid-cols-2 gap-1 rounded-md bg-obsidian p-1">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={[
                'min-h-11 rounded-md px-2 text-sm font-medium transition-colors',
                filter === key
                  ? 'bg-accent text-on-accent'
                  : 'text-ink-secondary hover:bg-slate-hover hover:text-ink-primary',
              ].join(' ')}
            >
              {label} ({byFilter[key].length})
            </button>
          ))}
        </div>
      </div>

      {sections.length === 0 ? (
        <p role="status" className="py-10 text-center text-base text-ink-secondary">
          {searchKey
            ? `Không có tài liệu nào khớp “${query.trim()}” trong Hồ sơ.`
            : FILTERS.find((entry) => entry.key === filter)?.empty}
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {sections.map((section) => (
            <Fragment key={section.key}>
              <li className="pt-3 first:pt-0">
                <h3
                  className={[
                    'text-sm font-semibold',
                    section.key === 'new' ? 'text-accent-soft' : 'text-ink-muted',
                  ].join(' ')}
                >
                  {section.label} ({section.items.length})
                </h3>
              </li>
              {section.items.map((item) => (
                <LibraryRow
                  key={item.id}
                  item={item}
                  isNew={section.key === 'new'}
                  isOnBoard={section.key === 'board'}
                  pick={
                    !pickedIds || item.category === 'character'
                      ? null
                      : pickedIds.includes(item.id)
                        ? 'chosen'
                        : 'candidate'
                  }
                  onOpenViewer={onOpenViewer}
                  onTogglePin={onTogglePin}
                />
              ))}
            </Fragment>
          ))}
        </ul>
      )}

      {onBoardIds.length > 0 && (
        <p className="mt-5 flex items-start gap-2 text-sm text-ink-muted">
          <Pin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {onBoardIds.length} tài liệu đang ở trên bảng. Mở ra rồi bấm “Bỏ ghim” để gỡ khỏi bảng.
        </p>
      )}
      {lockedCount > 0 && (
        <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          Còn {lockedCount} tài liệu chưa mở.
        </p>
      )}
    </SidePanel>
  );
}

interface LibraryRowProps {
  item: UnlockedPlayerEvidenceDTO;
  isNew: boolean;
  isOnBoard: boolean;
  pick: 'candidate' | 'chosen' | null;
  onOpenViewer: (id: string) => void;
  onTogglePin: (id: string) => void;
}

function LibraryRow({ item, isNew, isOnBoard, pick, onOpenViewer, onTogglePin }: LibraryRowProps) {
  const isCharacter = item.category === 'character';

  return (
    <li
      className={[
        'group relative flex items-stretch rounded-[10px] border bg-slate-panel transition-colors hover:border-accent',
        pick ? 'hover:bg-slate-hover hover:outline-2 hover:outline-accent' : '',
        isNew ? 'new-flash border-danger' : 'border-hairline',
      ].join(' ')}
    >
      {isNew && (
        <span className="pointer-events-none absolute -top-2 right-14 z-10 rounded-[3px] bg-seal px-2 text-xs leading-5 font-bold text-on-seal shadow-card">
          MỚI
        </span>
      )}
      <button
        type="button"
        onClick={() => onOpenViewer(item.id)}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-l-[10px] p-3 text-left"
      >
        <EvidenceThumb item={item} />
        <span className="min-w-0 flex-1">
          <span className="block font-mono text-xs text-ink-muted">{item.code}</span>
          <span className="block text-base leading-6 font-semibold text-ink-primary">{item.title}</span>
          {!isCharacter && item.summary && (
            <span className="mt-0.5 line-clamp-2 text-sm leading-[21px] text-ink-secondary">
              {item.summary}
            </span>
          )}
          {pick && (
            <span
              className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
                pick === 'chosen'
                  ? 'bg-success text-obsidian'
                  : 'border border-accent text-accent-soft group-hover:bg-accent group-hover:text-on-accent'
              }`}
            >
              {pick === 'chosen' ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Stamp className="h-4 w-4" aria-hidden="true" />
              )}
              {pick === 'chosen' ? 'Đã niêm phong' : 'Chọn làm chứng cứ'}
            </span>
          )}
        </span>
        {isOnBoard && (
          <span className="shrink-0 rounded-full border border-hairline-strong px-2.5 py-0.5 text-xs leading-5 text-ink-secondary">
            Trên bảng
          </span>
        )}
      </button>
      {!isOnBoard && (
        <button
          type="button"
          onClick={() => onTogglePin(item.id)}
          aria-label={`Ghim ${item.title} lên bảng`}
          title="Ghim lên bảng"
          className="flex w-12 shrink-0 items-center justify-center rounded-r-[10px] border-l border-hairline text-ink-secondary transition-colors hover:bg-slate-hover hover:text-accent"
        >
          <Pin className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

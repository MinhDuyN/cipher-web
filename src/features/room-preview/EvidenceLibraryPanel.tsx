import { Fragment, useMemo, useState } from 'react';
import { Lock, Pin, PinOff, Search } from 'lucide-react';
import { SidePanel } from '@/components/ui/SidePanel';
import { EVIDENCE_CATEGORY_META } from '@/constants/evidenceCategories';
import { EvidenceThumb } from '@/features/room-preview/EvidenceThumb';
import type {
  PlayerEvidenceDTO,
  SessionEvidenceState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';

interface EvidenceLibraryPanelProps {
  evidenceItems: readonly PlayerEvidenceDTO[];
  evidenceStates: Readonly<Record<string, SessionEvidenceState>>;
  onOpenViewer: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}

type LibraryFilter = 'all' | 'new' | 'pinned';

const FILTERS: readonly { key: LibraryFilter; label: string; empty: string }[] = [
  { key: 'all', label: 'Tất cả', empty: 'Chưa có tài liệu nào.' },
  { key: 'new', label: 'Mới', empty: 'Bạn đã đọc hết tài liệu mới.' },
  { key: 'pinned', label: 'Đã ghim', empty: 'Chưa ghim tài liệu nào lên bảng.' },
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
  evidenceStates,
  onOpenViewer,
  onTogglePin,
  onClose,
}: EvidenceLibraryPanelProps) {
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [query, setQuery] = useState('');

  const statusOf = (item: UnlockedPlayerEvidenceDTO) =>
    evidenceStates[item.id]?.status ?? item.status;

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
    new: unlocked.filter((item) => statusOf(item) === 'NEW'),
    pinned: unlocked.filter((item) => statusOf(item) === 'PINNED'),
  };

  const searchKey = toSearchKey(query.trim());
  const visible = byFilter[filter].filter((item) =>
    toSearchKey(`${item.code} ${item.title}`).includes(searchKey),
  );

  // Tài liệu chưa đọc lên đầu, phần còn lại xếp theo loại; loại trống không hiện.
  const sections = [
    { key: 'new', label: 'Chưa đọc', items: visible.filter((item) => statusOf(item) === 'NEW') },
    ...EVIDENCE_CATEGORY_META.map((category) => ({
      key: category.key,
      label: category.label,
      items: visible.filter(
        (item) => item.category === category.key && statusOf(item) !== 'NEW',
      ),
    })),
  ].filter((section) => section.items.length > 0);

  return (
    <SidePanel side="right" title="Hồ sơ" closeLabel="Đóng hồ sơ" onClose={onClose}>
      <div className="space-y-3">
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

        <div role="group" aria-label="Lọc tài liệu" className="grid grid-cols-3 gap-1 rounded-md bg-obsidian p-1">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={[
                'min-h-11 rounded-md px-2 text-sm font-medium transition-colors',
                filter === key
                  ? 'bg-brass text-on-brass'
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
            ? `Không có tài liệu nào khớp “${query.trim()}”.`
            : FILTERS.find((entry) => entry.key === filter)?.empty}
        </p>
      ) : (
        // Một danh sách phẳng: tài liệu vừa đọc đổi chỗ mà nút của nó không bị tạo lại, giữ được tiêu điểm.
        <ul className="mt-5 space-y-2">
          {sections.map((section) => (
            <Fragment key={section.key}>
              <li className="pt-3 first:pt-0">
                <h3
                  className={[
                    'text-sm font-semibold',
                    section.key === 'new' ? 'text-brass-soft' : 'text-ink-muted',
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
                  isPinned={statusOf(item) === 'PINNED'}
                  onOpenViewer={onOpenViewer}
                  onTogglePin={onTogglePin}
                />
              ))}
            </Fragment>
          ))}
        </ul>
      )}

      {lockedCount > 0 && (
        <p className="mt-5 flex items-center gap-2 text-sm text-ink-muted">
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
  isPinned: boolean;
  onOpenViewer: (id: string) => void;
  onTogglePin: (id: string) => void;
}

function LibraryRow({ item, isNew, isPinned, onOpenViewer, onTogglePin }: LibraryRowProps) {
  const isCharacter = item.category === 'character';

  return (
    <li
      className={[
        'flex items-stretch rounded-[10px] border bg-slate-panel transition-colors hover:border-brass',
        isNew ? 'border-brass/60' : 'border-hairline',
      ].join(' ')}
    >
      <button
        type="button"
        onClick={() => onOpenViewer(item.id)}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-l-[10px] p-3 text-left"
      >
        <EvidenceThumb item={item} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-xs text-ink-muted">
            <span className="font-mono">{item.code}</span>
            {isNew && (
              <span className="rounded-full bg-seal px-2 font-semibold text-on-seal">Mới</span>
            )}
          </span>
          <span className="block text-base leading-6 font-semibold text-ink-primary">{item.title}</span>
          {!isCharacter && item.summary && (
            <span className="mt-0.5 line-clamp-2 text-sm leading-[21px] text-ink-secondary">
              {item.summary}
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        onClick={() => onTogglePin(item.id)}
        aria-label={isPinned ? `Gỡ ${item.title} khỏi bảng` : `Ghim ${item.title} lên bảng`}
        title={isPinned ? 'Gỡ khỏi bảng' : 'Ghim lên bảng'}
        className={[
          'flex w-12 shrink-0 items-center justify-center rounded-r-[10px] border-l border-hairline transition-colors hover:bg-slate-hover',
          isPinned ? 'text-brass' : 'text-ink-secondary',
        ].join(' ')}
      >
        {isPinned ? (
          <PinOff className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Pin className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </li>
  );
}

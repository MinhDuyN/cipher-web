import { useState } from 'react';
import { ChevronDown, FileStack, PackageOpen } from 'lucide-react';
import type { SealedFolderItem } from '@/services/playerSessionRepository';

interface SealedEnvelopeDockProps {
  folders: readonly SealedFolderItem[];
  onSelect: (folderId: string) => void;
}

/**
 * Chồng túi giấy kraft niêm phong đặt ở góc trên phải bàn điều tra.
 * Người chơi chủ động chạm vào từng túi để kéo xé niêm phong thay vì đổ hết tài liệu ra một lượt.
 */
export function SealedEnvelopeDock({ folders, onSelect }: SealedEnvelopeDockProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (folders.length === 0) return null;

  const totalDocs = folders.reduce((sum, folder) => sum + folder.sealed, 0);

  return (
    <nav
      aria-label="Túi hồ sơ niêm phong"
      data-board-hud="true"
      className="absolute top-3 right-3 z-30 flex flex-col items-end gap-2"
    >
      {/* Điện thoại: gộp thành một nút gọn để không che mặt bảng hẹp. */}
      <div className="sm:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          className="kraft-pouch new-flash flex min-h-11 items-center gap-2 rounded-[8px] border border-[#7c5d32] px-3 py-2 text-left text-[#2b1f10] shadow-dialog"
        >
          <PackageOpen className="h-4 w-4 shrink-0 text-paper-stamp" aria-hidden="true" />
          <span className="text-sm font-bold whitespace-nowrap">
            Phong bì ({folders.length})
          </span>
          <span className="rounded-full bg-paper-stamp px-1.5 font-mono text-xs font-bold text-on-seal">
            {totalDocs}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform ${mobileOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {mobileOpen && (
          <ul className="mt-2 w-[264px] space-y-2 rounded-[10px] border border-hairline-strong bg-slate-panel/95 p-2 shadow-dialog backdrop-blur-xs">
            {folders.map((folder) => (
              <li key={folder.id}>
                <EnvelopeChip
                  folder={folder}
                  compact
                  onClick={() => {
                    setMobileOpen(false);
                    onSelect(folder.id);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Màn hình rộng: xếp chồng các túi giấy kraft thật ở góc bàn. */}
      <div className="hidden sm:flex sm:flex-col sm:items-end sm:gap-2.5">
        <p className="rounded-full border border-hairline-strong bg-obsidian/90 px-2.5 py-0.5 text-xs font-medium text-brass-soft shadow-card">
          Chạm để bóc · {folders.length} túi ({totalDocs} tờ)
        </p>
        <ul className="flex max-h-[52vh] flex-col items-end gap-2.5 overflow-y-auto pr-1 pb-2 pl-2">
          {folders.map((folder, index) => (
            <li
              key={folder.id}
              className="transition-transform duration-150 hover:-translate-x-1 hover:-translate-y-0.5"
              style={{ transform: `rotate(${index % 2 === 0 ? -1.4 : 1.1}deg)` }}
            >
              <EnvelopeChip folder={folder} onClick={() => onSelect(folder.id)} />
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function EnvelopeChip({
  folder,
  compact = false,
  onClick,
}: {
  folder: SealedFolderItem;
  compact?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Bóc túi hồ sơ ${folder.code}, ${folder.title}, ${folder.sealed} tài liệu`}
      className={[
        'kraft-pouch group relative flex flex-col overflow-hidden rounded-[6px] border border-[#846437] text-left text-[#2b1f10] transition-shadow hover:ring-2 hover:ring-brass',
        compact ? 'w-full px-3 py-2.5' : 'w-[228px] px-3.5 pt-4 pb-3 new-flash',
      ].join(' ')}
    >
      {/* Nắp gập tam giác nhẹ phía trên túi giấy. */}
      {!compact && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-5 border-b border-[#8d6b3b]/45 bg-black/[0.04]"
          style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
        />
      )}
      <span className="relative flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold tracking-wide text-[#4f3818]">
          {folder.code}
        </span>
        <span className="ev-seal -rotate-3 rounded-[3px] border border-paper-stamp bg-paper-white/45 px-1.5 py-0.5 font-sans text-[11px] leading-none font-bold tracking-wide text-paper-stamp uppercase">
          {folder.supplement ? 'Bổ sung' : 'Niêm phong'}
        </span>
      </span>
      <span className="relative mt-1.5 line-clamp-2 font-serif text-[15px] leading-5 font-bold text-[#21180d]">
        {folder.title}
      </span>
      <span className="relative mt-2 flex items-center justify-between gap-2 border-t border-[#7a5b2f]/30 pt-1.5 text-xs font-semibold text-[#513b1b]">
        <span className="inline-flex items-center gap-1">
          <FileStack className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {folder.sealed} tài liệu
        </span>
        <span className="text-paper-stamp group-hover:underline">Bóc túi →</span>
      </span>
    </button>
  );
}

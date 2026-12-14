import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link2, Trash2, X } from 'lucide-react';
import type { SessionBoardConnection } from '@/types/domain';

interface ConnectionEditorModalProps {
  connection: SessionBoardConnection;
  fromCode: string;
  toCode: string;
  labelPresets: readonly string[];
  onSaveLabel: (connectionId: string, label: string) => void;
  onDelete: (connectionId: string) => void;
  onClose: () => void;
}

export function ConnectionEditorModal({
  connection,
  fromCode,
  toCode,
  labelPresets,
  onSaveLabel,
  onDelete,
  onClose,
}: ConnectionEditorModalProps) {
  const [label, setLabel] = useState(connection.label);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim() || `${fromCode} ↔ ${toCode}`;
    onSaveLabel(connection.id, trimmed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Chỉnh sửa liên kết chứng cứ"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-lg border border-hairline-strong bg-charcoal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-hairline bg-obsidian/90 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-brass" />
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-brass uppercase">
                Chỉnh sửa liên kết
              </p>
              <p className="font-mono text-xs font-semibold text-ink-primary">
                {fromCode} ↔ {toCode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-hairline bg-charcoal p-1 text-ink-secondary hover:text-ink-primary"
            aria-label="Đóng bảng chỉnh sửa liên kết"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label
              htmlFor="connection-label-input"
              className="block font-mono text-[11px] font-semibold tracking-wider text-ink-secondary uppercase"
            >
              Nhãn liên kết
            </label>
            <input
              id="connection-label-input"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={48}
              placeholder="Ví dụ: Khớp mốc thời gian"
              className="mt-2 w-full rounded border border-hairline-strong bg-obsidian px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none"
              autoFocus
            />
          </div>

          <div>
            <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
              Gợi ý nhanh
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {labelPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLabel(preset)}
                  className="rounded border border-hairline-strong bg-obsidian px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-brass/60 hover:text-brass-soft"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-hairline pt-4">
            <button
              type="button"
              onClick={() => {
                onDelete(connection.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded border border-[#B84A4A]/50 bg-[#B84A4A]/15 px-3 py-2 text-xs font-medium text-[#F0A8A8] transition-colors hover:bg-[#B84A4A]/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa liên kết
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-hairline-strong bg-obsidian px-3.5 py-2 text-xs font-medium text-ink-secondary hover:text-ink-primary"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded border border-brass bg-brass px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-brass-soft"
              >
                Lưu nhãn
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

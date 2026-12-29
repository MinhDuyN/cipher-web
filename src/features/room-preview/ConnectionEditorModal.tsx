import { useState } from 'react';
import type { FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim() || `${fromCode} ↔ ${toCode}`;
    onSaveLabel(connection.id, trimmed);
    onClose();
  };

  return (
    <Dialog
      eyebrow={`${fromCode} ↔ ${toCode}`}
      title="Sửa dây nối"
      closeLabel="Đóng bảng chỉnh sửa liên kết"
      onClose={onClose}
      footer={
        <>
          <Button
            variant="danger"
            className="mr-auto"
            onClick={() => {
              onDelete(connection.id);
              onClose();
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Xóa dây
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form="connection-label-form">
            Lưu nhãn
          </Button>
        </>
      }
    >
      <form id="connection-label-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="connection-label-input" className="block text-sm font-medium text-ink-secondary">
            Nhãn liên kết
          </label>
          <input
            id="connection-label-input"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={48}
            placeholder="Ví dụ: Khớp mốc thời gian"
            className="mt-2 min-h-11 w-full rounded-md border border-control bg-obsidian px-3 py-2 text-base text-ink-primary placeholder:text-ink-muted"
            autoFocus
          />
        </div>

        <div>
          <p className="text-sm text-ink-muted">Gợi ý nhanh</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {labelPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setLabel(preset)}
                className="min-h-11 rounded-md border border-hairline-strong bg-charcoal px-3 py-2 text-sm text-ink-secondary transition-colors hover:border-accent hover:text-ink-primary"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Dialog>
  );
}

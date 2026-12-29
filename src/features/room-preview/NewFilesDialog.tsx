import { FolderOpen, Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { EvidenceThumb } from '@/features/room-preview/EvidenceThumb';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';

/** Số trang giấy xòe ra; nhiều hơn thì chật khung trên điện thoại. */
const FAN_LIMIT = 5;

interface NewFilesDialogProps {
  items: readonly UnlockedPlayerEvidenceDTO[];
  /** Số hồ sơ khóa mật khẩu vừa hiện trên bảng. */
  lockedCount: number;
  /** Số thiết bị khóa vừa hiện ở góc bảng. */
  lockedDeviceCount?: number;
  onRead: (id: string) => void;
  onOpenLibrary: () => void;
  onClose: () => void;
}

/** Báo có tài liệu mới: giấy rơi xuống xòe ra, kèm danh sách để mở đọc ngay. */
export function NewFilesDialog({ items, lockedCount, lockedDeviceCount = 0, onRead, onOpenLibrary, onClose }: NewFilesDialogProps) {
  const fan = items.slice(0, FAN_LIMIT);
  const middle = (fan.length - 1) / 2;

  return (
    <Dialog
      eyebrow="Hồ sơ mới"
      title={`Có ${items.length} tài liệu mới để đọc`}
      closeLabel="Đóng thông báo hồ sơ mới"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Để sau
          </Button>
          <Button onClick={onOpenLibrary}>
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
            Mở Hồ sơ
          </Button>
        </>
      }
    >
      <div aria-hidden="true" className="flex h-32 items-center justify-center">
        {fan.map((item, index) => (
          <span
            key={item.id}
            className="file-drop -mx-1.5 block"
            style={{ animationDelay: `${index * 110}ms`, zIndex: index }}
          >
            <span
              className="block scale-125 rounded shadow-paper"
              style={{
                transform: `translateY(${Math.abs(index - middle) * 7}px) rotate(${(index - middle) * 8}deg)`,
              }}
            >
              <EvidenceThumb item={item} />
            </span>
          </span>
        ))}
      </div>
      <ul className="mt-3 max-h-56 divide-y divide-hairline overflow-y-auto rounded-[10px] border border-hairline bg-obsidian">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onRead(item.id)}
              className="flex min-h-11 w-full items-baseline gap-3 px-4 py-2.5 text-left hover:bg-slate-hover"
            >
              <span className="shrink-0 font-mono text-xs text-accent-soft">{item.code}</span>
              <span className="text-[15px] leading-[22px] text-ink-primary">{item.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {[
        lockedCount > 0 && `Trên bảng còn ${lockedCount} hồ sơ mới bị khóa, cần tìm mật khẩu.`,
        lockedDeviceCount > 0 && `Góc bảng có ${lockedDeviceCount} thiết bị đang khóa, cần tìm mật khẩu.`,
      ].map(
        (note) =>
          note && (
            <p key={note} className="mt-3 flex items-start gap-2 text-sm leading-[22px] text-ink-secondary">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
              {note}
            </p>
          ),
      )}
    </Dialog>
  );
}

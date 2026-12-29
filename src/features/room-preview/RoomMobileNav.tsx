import { useState } from 'react';
import {
  BookOpen,
  Compass,
  FolderOpen,
  HelpCircle,
  LogOut,
  MoreHorizontal,
  Send,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import type { TourTarget } from '@/features/room-preview/GuidedTour';
import type { ActiveRoomPanel } from '@/types/roomPreview';

interface RoomMobileNavProps {
  caseTitle: string;
  caseCode: string;
  activePanel: ActiveRoomPanel;
  newEvidenceCount: number;
  /** Vừa có tài liệu mới mà chưa mở Hồ sơ. */
  libraryAttention: boolean;
  notebookOpen: boolean;
  notebookCount: number;
  taskAvailable: boolean;
  submissionRequired: boolean;
  onTogglePanel: (panel: Exclude<ActiveRoomPanel, null>) => void;
  onToggleNotebook: () => void;
  onToggleSettings: () => void;
  onOpenSubmit: () => void;
  onOpenExit: () => void;
}

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  ariaLabel: string;
  expanded: boolean;
  badge?: number;
  /** Nháy cho tới khi được mở. */
  attention?: boolean;
  tour?: TourTarget;
  onClick: () => void;
}

function NavItem({ icon: Icon, label, ariaLabel, expanded, badge = 0, attention = false, tour, onClick }: NavItemProps) {
  return (
    <button
      type="button"
      data-tour={tour}
      onClick={onClick}
      aria-label={badge > 0 ? `${ariaLabel} (${badge})` : ariaLabel}
      aria-expanded={expanded}
      className={[
        'relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium',
        expanded ? 'text-accent-soft' : 'text-ink-secondary',
        attention ? 'new-flash z-10 rounded-md' : '',
      ].join(' ')}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {label}
      {badge > 0 && (
        <span className="absolute top-1 left-1/2 ml-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-seal px-1 text-xs font-semibold text-on-seal">
          {badge}
        </span>
      )}
    </button>
  );
}

/** Thanh dưới cho màn hình hẹp hơn 1024px; màn rộng hơn dùng nút trong CommandBar. */
export function RoomMobileNav({
  caseTitle,
  caseCode,
  activePanel,
  newEvidenceCount,
  libraryAttention,
  notebookOpen,
  notebookCount,
  taskAvailable,
  submissionRequired,
  onTogglePanel,
  onToggleNotebook,
  onToggleSettings,
  onOpenSubmit,
  onOpenExit,
}: RoomMobileNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const choose = (action: () => void) => () => {
    setMoreOpen(false);
    action();
  };

  return (
    <>
      <nav
        aria-label="Công cụ điều tra"
        className="grid shrink-0 grid-cols-5 border-t border-hairline-strong bg-charcoal pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <NavItem
          icon={Compass}
          label="Nhiệm vụ"
          ariaLabel="Mở bảng nhiệm vụ"
          expanded={activePanel === 'mission'}
          onClick={() => onTogglePanel('mission')}
        />
        <NavItem
          icon={FolderOpen}
          label="Hồ sơ"
          ariaLabel="Mở hồ sơ"
          tour="library"
          expanded={activePanel === 'library'}
          badge={newEvidenceCount}
          attention={libraryAttention}
          onClick={() => onTogglePanel('library')}
        />
        <button
          type="button"
          onClick={onOpenSubmit}
          disabled={!taskAvailable}
          aria-label={submissionRequired ? 'Nộp kết luận' : 'Trả lời nhiệm vụ'}
          className="m-1 flex flex-col items-center justify-center gap-0.5 rounded-md bg-seal text-xs font-semibold text-on-seal disabled:opacity-50"
        >
          <Send className="h-5 w-5" aria-hidden="true" />
          {submissionRequired ? 'Kết luận' : 'Trả lời'}
        </button>
        <NavItem
          icon={BookOpen}
          label="Sổ tay"
          ariaLabel="Mở sổ tay"
          tour="notebook"
          expanded={notebookOpen}
          badge={notebookCount}
          onClick={onToggleNotebook}
        />
        <NavItem
          icon={MoreHorizontal}
          label="Thêm"
          ariaLabel="Mở thêm lựa chọn"
          tour="help"
          expanded={moreOpen}
          onClick={() => setMoreOpen(true)}
        />
      </nav>

      {moreOpen && (
        <Dialog
          eyebrow={caseCode}
          title={caseTitle}
          closeLabel="Đóng thêm lựa chọn"
          onClose={() => setMoreOpen(false)}
        >
          <div className="grid gap-2.5">
            <Button variant="secondary" onClick={choose(() => onTogglePanel('operations'))}>
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
              Hướng dẫn thao tác
            </Button>
            <Button variant="secondary" onClick={choose(onToggleSettings)}>
              <Settings className="h-5 w-5" aria-hidden="true" />
              Cài đặt
            </Button>
            <Button variant="secondary" onClick={choose(onOpenExit)}>
              <LogOut className="h-5 w-5" aria-hidden="true" />
              Lưu và thoát
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}

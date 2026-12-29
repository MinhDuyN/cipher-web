import { useState } from 'react';
import {
  BookOpen,
  FolderOpen,
  HelpCircle,
  LogOut,
  Send,
  Settings,
  Target,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CipherMark } from '@/components/brand/CipherLogo';
import { Button } from '@/components/ui/Button';
import { SettingsPopover } from '@/features/room-preview/SettingsPopover';
import type { PlayerRoomCaseHeader, PlayerTaskView } from '@/services/playerSessionRepository';
import type { TourTarget } from '@/features/room-preview/GuidedTour';
import type { ActiveRoomPanel, RoomSettings } from '@/types/roomPreview';

interface CommandBarProps {
  caseHeader: PlayerRoomCaseHeader;
  task: Pick<PlayerTaskView, 'index' | 'count'> | null;
  newEvidenceCount: number;
  /** Vừa có tài liệu mới mà chưa mở Hồ sơ. */
  libraryAttention: boolean;
  /** Người chơi chưa bấm vào câu hỏi lần nào. */
  missionAttention: boolean;
  activePanel: ActiveRoomPanel;
  settingsOpen: boolean;
  settings: RoomSettings;
  onTogglePanel: (panel: Exclude<ActiveRoomPanel, null>) => void;
  onToggleSettings: () => void;
  onSettingsChange: (next: RoomSettings) => void;
  onResetView: () => void;
  onResetBoard: () => void;
  onOpenSubmit: () => void;
  onOpenExit: () => void;
  submissionRequired: boolean;
  score: number;
  progress?: { readonly viewed: number; readonly total: number };
  notebookOpen: boolean;
  notebookCount: number;
  onToggleNotebook: () => void;
}

interface ToolButtonProps {
  icon: LucideIcon;
  /** Bỏ trống thì nút chỉ có biểu tượng. */
  label?: string;
  ariaLabel: string;
  expanded?: boolean;
  badge?: number;
  /** Nháy cho tới khi được mở. */
  attention?: boolean;
  tour?: TourTarget;
  onClick: () => void;
}

function ToolButton({ icon: Icon, label, ariaLabel, expanded, badge = 0, attention = false, tour, onClick }: ToolButtonProps) {
  return (
    <button
      type="button"
      data-tour={tour}
      onClick={onClick}
      aria-label={badge > 0 ? `${ariaLabel} (${badge})` : ariaLabel}
      aria-expanded={expanded}
      title={ariaLabel}
      className={[
        'relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors',
        label ? 'xl:px-3' : '',
        attention ? 'new-flash' : '',
        expanded
          ? 'bg-accent/20 text-accent-soft'
          : 'text-ink-secondary hover:bg-slate-hover hover:text-ink-primary',
      ].join(' ')}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {label && <span className="hidden xl:inline">{label}</span>}
      {badge > 0 && (
        <span className="absolute top-0.5 right-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-seal px-1 text-xs font-semibold text-on-seal xl:static">
          {badge}
        </span>
      )}
    </button>
  );
}

/**
 * Thanh trên của phòng điều tra. Câu hỏi đang làm nằm trong khung nổi ở giữa, luôn hiện đủ,
 * nút trả lời nằm ngay cạnh; đổi câu thì khung sáng lên vài nhịp.
 * Dưới 1024px chỉ còn câu hỏi và điểm; công cụ nằm ở RoomMobileNav.
 */
export function CommandBar({
  caseHeader,
  task,
  newEvidenceCount,
  libraryAttention,
  missionAttention,
  activePanel,
  settingsOpen,
  settings,
  onTogglePanel,
  onToggleSettings,
  onSettingsChange,
  onResetView,
  onResetBoard,
  onOpenSubmit,
  onOpenExit,
  submissionRequired,
  score,
  progress,
  notebookOpen,
  notebookCount,
  onToggleNotebook,
}: CommandBarProps) {
  const progressLabel = task
    ? `${caseHeader.currentStageLabel} · Câu ${task.index}/${task.count}`
    : caseHeader.currentStageLabel;
  const questionKey = `${progressLabel}:${caseHeader.currentMissionTitle}`;
  // Câu đã được nhắc thì bấm vào là tắt hẳn, không nháy thêm nhịp báo đổi câu.
  const [remindedKey, setRemindedKey] = useState<string | null>(null);
  if (missionAttention && remindedKey !== questionKey) setRemindedKey(questionKey);
  const flashClass = missionAttention
    ? 'mission-remind'
    : remindedKey === questionKey
      ? ''
      : 'mission-callout';

  return (
    <header className="relative z-40 shrink-0 border-b border-hairline-strong bg-obsidian">
      <div className="flex min-h-16 items-center gap-3 px-3 py-2 lg:px-4 lg:py-1">
        <Link
          to="/"
          className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-primary transition-colors hover:bg-slate-hover lg:flex"
          title="Cipher — Trang chủ"
          aria-label="Cipher — Trang chủ"
        >
          <CipherMark />
        </Link>
        <div className="hidden w-44 shrink-0 xl:block">
          <p className="truncate font-display text-base leading-6 font-semibold text-ink-primary" title={caseHeader.caseTitle}>
            {caseHeader.caseTitle}
          </p>
          <p className="text-xs text-ink-muted">{caseHeader.caseCode}</p>
        </div>

        <div className="flex min-w-0 flex-1 justify-center">
          <div
            key={questionKey}
            data-tour="mission"
            className={`${flashClass} flex w-full max-w-[860px] items-center gap-3 rounded-md border-l-[6px] border-accent bg-[#2d2517] lg:pr-3`}
          >
            <button
              type="button"
              onClick={() => onTogglePanel('mission')}
              aria-expanded={activePanel === 'mission'}
              title="Mở bảng nhiệm vụ"
              className="min-w-0 flex-1 rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent/10 lg:px-4"
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-accent-soft max-lg:pr-20">
                <Target className="h-4 w-4 shrink-0" aria-hidden="true" />
                {task ? `Nhiệm vụ · ${progressLabel}` : progressLabel}
              </span>
              <span className="mt-0.5 block font-display text-[17px] leading-6 font-semibold text-ink-primary xl:text-xl xl:leading-7">
                {caseHeader.currentMissionTitle}
              </span>
            </button>
            {task && (
              <Button variant="seal" className="shrink-0 max-lg:hidden" onClick={onOpenSubmit}>
                <Send className="h-4 w-4" aria-hidden="true" />
                {submissionRequired ? 'Nộp kết luận' : 'Trả lời'}
              </Button>
            )}
          </div>
        </div>

        {progress && progress.total > 0 && (
          <p
            className="hidden shrink-0 items-center rounded-md border border-hairline-strong bg-charcoal px-2.5 py-1 font-mono text-xs font-medium text-ink-secondary lg:inline-flex"
            title="Tiến độ đọc tài liệu"
          >
            Đã xem {progress.viewed}/{progress.total}
          </p>
        )}

        <p
          key={score}
          className="score-bump flex shrink-0 items-center gap-1.5 rounded-md px-1 font-mono text-base leading-5 font-bold text-accent-soft max-lg:pointer-events-none max-lg:absolute max-lg:top-4 max-lg:right-5"
          title="Điểm điều tra"
        >
          <Trophy className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="sr-only">Điểm điều tra: </span>
          {score.toLocaleString('vi-VN')}
        </p>

        <div className="hidden shrink-0 items-center gap-1 lg:flex">
          <ToolButton
            icon={FolderOpen}
            label="Hồ sơ"
            ariaLabel="Mở hồ sơ"
            tour="library"
            expanded={activePanel === 'library'}
            badge={newEvidenceCount}
            attention={libraryAttention}
            onClick={() => onTogglePanel('library')}
          />
          <ToolButton
            icon={BookOpen}
            label="Sổ tay"
            ariaLabel="Mở sổ tay"
            tour="notebook"
            expanded={notebookOpen}
            badge={notebookCount}
            onClick={onToggleNotebook}
          />
          <ToolButton
            icon={HelpCircle}
            ariaLabel="Hướng dẫn thao tác"
            tour="help"
            expanded={activePanel === 'operations'}
            onClick={() => onTogglePanel('operations')}
          />
          <ToolButton
            icon={Settings}
            ariaLabel="Cài đặt"
            expanded={settingsOpen}
            onClick={onToggleSettings}
          />
          <ToolButton icon={LogOut} ariaLabel="Lưu và thoát" onClick={onOpenExit} />
        </div>
      </div>

      {settingsOpen && (
        <SettingsPopover
          settings={settings}
          onChange={onSettingsChange}
          onResetView={onResetView}
          onResetBoard={onResetBoard}
          onClose={onToggleSettings}
        />
      )}
    </header>
  );
}

import {
  BookOpen,
  Compass,
  FolderOpen,
  HelpCircle,
  LogOut,
  Send,
  Settings,
  Target,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SettingsPopover } from '@/features/room-preview/SettingsPopover';
import type { PlayerRoomCaseHeader } from '@/services/playerSessionRepository';
import type { ActiveRoomPanel, RoomSettings } from '@/types/roomPreview';

interface CommandBarProps {
  caseHeader: PlayerRoomCaseHeader;
  completedMissionsCount: number;
  totalMissionsCount: number;
  newEvidenceCount: number;
  activePanel: ActiveRoomPanel;
  settingsOpen: boolean;
  settings: RoomSettings;
  onTogglePanel: (panel: Exclude<ActiveRoomPanel, null>) => void;
  onToggleSettings: () => void;
  onSettingsChange: (next: RoomSettings) => void;
  onResetView: () => void;
  onResetBoard: () => void;
  onReopenFullscreenGuide: () => void;
  onOpenSubmit: () => void;
  onOpenExit: () => void;
  taskAvailable: boolean;
  submissionRequired: boolean;
  score: number;
  notebookOpen?: boolean;
  notebookCount?: number;
  onToggleNotebook?: () => void;
}

export function CommandBar({
  caseHeader,
  completedMissionsCount,
  totalMissionsCount,
  newEvidenceCount,
  activePanel,
  settingsOpen,
  settings,
  onTogglePanel,
  onToggleSettings,
  onSettingsChange,
  onResetView,
  onResetBoard,
  onReopenFullscreenGuide,
  onOpenSubmit,
  onOpenExit,
  taskAvailable,
  submissionRequired,
  score,
  notebookOpen = false,
  notebookCount = 0,
  onToggleNotebook,
}: CommandBarProps) {
  const progressPercent = Math.round(
    (completedMissionsCount / Math.max(totalMissionsCount, 1)) * 100,
  );

  return (
    <header className="relative z-40 shrink-0 border-b border-hairline-strong bg-obsidian/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
        {/* Left: Mini Cipher Logo + Case Identity */}
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-brass/60 bg-charcoal font-mono text-xs font-semibold text-brass transition-colors hover:border-brass"
            title="Cipher — Trang chủ"
          >
            C/
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-serif text-sm font-semibold text-ink-primary sm:text-base">
                {caseHeader.caseTitle}
              </span>
              <span className="hidden rounded border border-brass/40 bg-brass/12 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-brass-soft uppercase sm:inline-block">
                {caseHeader.currentStageLabel}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-ink-muted">
              <span>{caseHeader.caseCode}</span>
              <span>·</span>
              <span>PHÒNG ĐIỀU TRA</span>
            </div>
          </div>
        </div>

        {/* Center: Prominently Highlighted Current Mission + Progress */}
        <button
          type="button"
          onClick={() => onTogglePanel('mission')}
          className="order-3 flex w-full items-center justify-between gap-3 rounded-md border border-brass/55 bg-gradient-to-r from-brass/18 via-charcoal to-charcoal px-3 py-1.5 text-left transition-colors hover:border-brass xl:order-2 xl:w-auto xl:min-w-[360px] xl:max-w-lg"
          title="Mở bảng nhiệm vụ"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass/25 text-brass-soft">
              <Target className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-semibold tracking-[0.15em] text-brass-soft uppercase">
                Nhiệm vụ hiện tại · {caseHeader.currentStageLabel}
              </p>
              <p className="truncate text-xs font-semibold text-ink-primary">
                {caseHeader.currentMissionTitle}
              </p>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-obsidian">
              <div
                className="h-full rounded-full bg-brass transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-mono text-[11px] font-semibold text-ink-primary">
              {completedMissionsCount}/{totalMissionsCount}
            </span>
          </div>
        </button>

        {/* Right: Panel Toggles, Submit CTA, Settings, Exit */}
        <div className="order-2 flex flex-wrap items-center gap-1.5 sm:gap-2 xl:order-3">
          <div className="score-badge rounded-md">
            <div
              key={score}
              className="score-bump inline-flex items-center gap-2 rounded-md border-2 border-brass bg-gradient-to-br from-[#3A2C14] via-[#2A2010] to-obsidian px-3 py-1"
              title="Điểm điều tra hiện tại"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brass text-obsidian">
                <Trophy className="h-3.5 w-3.5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="hidden font-mono text-[9px] font-semibold tracking-[0.2em] text-brass-soft/80 uppercase sm:block">
                  Điểm
                </span>
                <span className="font-mono text-base font-bold text-[#F3D08E]">
                  {score.toLocaleString('vi-VN')}
                </span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onTogglePanel('mission')}
            className={[
              'inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors',
              activePanel === 'mission'
                ? 'border-brass bg-brass/20 text-brass-soft'
                : 'border-hairline-strong bg-charcoal text-ink-primary hover:border-brass/60',
            ].join(' ')}
            aria-label="Mở bảng nhiệm vụ"
            aria-expanded={activePanel === 'mission'}
          >
            <Compass className="h-3.5 w-3.5 text-brass" />
            <span className="hidden sm:inline">Nhiệm vụ</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePanel('library')}
            className={[
              'relative inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors',
              activePanel === 'library'
                ? 'border-brass bg-brass/20 text-brass-soft'
                : 'border-hairline-strong bg-charcoal text-ink-primary hover:border-brass/60',
            ].join(' ')}
            aria-label="Mở thư viện chứng cứ"
            aria-expanded={activePanel === 'library'}
          >
            <FolderOpen className="h-3.5 w-3.5 text-brass" />
            <span className="hidden sm:inline">Thư viện chứng cứ</span>
            {newEvidenceCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B84A4A] px-1 font-mono text-[10px] font-semibold text-white">
                {newEvidenceCount}
              </span>
            )}
          </button>

          {onToggleNotebook && (
            <button
              type="button"
              onClick={onToggleNotebook}
              className={[
                'relative inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors',
                notebookOpen
                  ? 'border-brass bg-brass/20 text-brass-soft'
                  : 'border-hairline-strong bg-charcoal text-ink-primary hover:border-brass/60',
              ].join(' ')}
              aria-label="Mở sổ tay thám tử"
              aria-expanded={notebookOpen}
            >
              <BookOpen className="h-3.5 w-3.5 text-brass" />
              <span className="hidden sm:inline">Sổ tay</span>
              {notebookCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 font-mono text-[10px] font-bold text-obsidian">
                  {notebookCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onTogglePanel('operations')}
            className={[
              'inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors',
              activePanel === 'operations'
                ? 'border-brass bg-brass/20 text-brass-soft'
                : 'border-hairline-strong bg-charcoal text-ink-primary hover:border-brass/60',
            ].join(' ')}
            aria-label="Mở bảng thao tác cơ bản"
            aria-expanded={activePanel === 'operations'}
          >
            <HelpCircle className="h-3.5 w-3.5 text-brass" />
            <span className="hidden md:inline">Thao tác cơ bản</span>
          </button>

          <button
            type="button"
            onClick={onOpenSubmit}
            disabled={!taskAvailable}
            className="inline-flex items-center gap-1.5 rounded border border-[#C85454] bg-[#A33B3B] px-3 py-1.5 text-xs font-semibold tracking-wide text-[#FAF7F2] transition-colors hover:bg-[#B84A4A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">
              {submissionRequired ? 'NỘP KẾT LUẬN' : 'TRẢ LỜI NHIỆM VỤ'}
            </span>
            <span className="lg:hidden">
              {submissionRequired ? 'Nộp kết luận' : 'Trả lời'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSettings}
            className={[
              'inline-flex h-8 w-8 items-center justify-center rounded border transition-colors',
              settingsOpen
                ? 'border-brass bg-brass/20 text-brass-soft'
                : 'border-hairline-strong bg-charcoal text-ink-secondary hover:border-brass/60 hover:text-ink-primary',
            ].join(' ')}
            aria-label="Cài đặt phòng chơi"
            aria-expanded={settingsOpen}
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenExit}
            className="inline-flex items-center gap-1.5 rounded border border-hairline-strong bg-charcoal px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass/50 hover:text-ink-primary"
            title="Lưu và thoát phiên điều tra"
            aria-label="Lưu và thoát phiên điều tra"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden 2xl:inline">Thoát</span>
          </button>
        </div>
      </div>

      {settingsOpen && (
        <SettingsPopover
          settings={settings}
          onChange={onSettingsChange}
          onResetView={onResetView}
          onResetBoard={onResetBoard}
          onReopenFullscreenGuide={onReopenFullscreenGuide}
          onClose={onToggleSettings}
        />
      )}
    </header>
  );
}

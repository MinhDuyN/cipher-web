import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { formatProgress, NEW_GAME_ENTRY, RESUME_ENTRY, roomPath } from '@/constants/caseEntry';
import type { SavedCaseProgress } from '@/services/playerSessionRepository';

interface InvestigationStartPanelProps {
  slug: string;
  playable: boolean;
  /** Vụ từng mở, đang tạm ngưng. */
  paused?: boolean;
  /** Phiên đang chơi dở của chính vụ này. */
  progress: SavedCaseProgress | null;
  /** Báo trước nội dung có thể gây sốc. */
  contentNotice?: string;
}

export function InvestigationStartPanel({
  slug,
  playable,
  paused = false,
  progress,
  contentNotice,
}: InvestigationStartPanelProps) {
  if (!playable) {
    return <p className="text-base text-ink-secondary">{paused ? 'Vụ án này đang tạm ngưng. Bạn quay lại sau nhé.' : 'Vụ án này chưa mở để chơi.'}</p>;
  }

  return (
    <div>
      {contentNotice && (
        <p className="mb-3 text-base leading-[26px] text-ink-primary">{contentNotice}</p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to={roomPath(slug)}
          state={progress ? RESUME_ENTRY : null}
          className={buttonClasses('primary')}
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {progress ? 'Chơi tiếp' : 'Bắt đầu điều tra'}
        </Link>
        {progress && (
          <Link to={roomPath(slug)} state={NEW_GAME_ENTRY} className={buttonClasses('secondary')}>
            Chơi mới…
          </Link>
        )}
      </div>
      <p className="mt-3 text-sm leading-[22px] text-ink-secondary">
        {progress
          ? `Đang dở: ${formatProgress(progress)}.`
          : 'Không cần đăng ký. Tiến trình được giữ trên trình duyệt này trong 30 ngày kể từ lần chơi gần nhất.'}
      </p>
    </div>
  );
}

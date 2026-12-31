import type { SavedCaseProgress } from '@/services/playerSessionRepository';
import type { CaseDifficulty, CaseStatus } from '@/types/case';

export const DIFFICULTY_LABELS: Record<CaseDifficulty, string> = {
  standard: 'Tiêu chuẩn',
  challenging: 'Thử thách',
  advanced: 'Nâng cao',
};

export const isPlayable = (status: CaseStatus): boolean => status !== 'coming_soon' && status !== 'paused';

/** `location.state` khi vào phòng điều tra từ trang ngoài. Không có thì hiện menu nếu đang có phiên. */
export interface RoomEntryState {
  /** Đã bấm "Chơi tiếp" ở trang ngoài: bỏ qua menu. */
  resume?: boolean;
  /** Đã bấm "Chơi mới": mở sẵn câu hỏi xác nhận. */
  confirmNew?: boolean;
}

export const RESUME_ENTRY: RoomEntryState = { resume: true };
export const NEW_GAME_ENTRY: RoomEntryState = { confirmNew: true };

export const casePath = (slug: string): string => `/cases/${encodeURIComponent(slug)}`;
export const roomPath = (slug: string): string => `/room-preview/${encodeURIComponent(slug)}`;

export const formatProgress = ({ stage, stageCount, task, score }: SavedCaseProgress): string =>
  [
    `Chặng ${stage}/${stageCount}`,
    ...(task ? [`Câu ${task.index}/${task.count}`] : []),
    `${score.toLocaleString('vi-VN')} điểm`,
  ].join(' · ');

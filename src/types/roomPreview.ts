import type {
  BoardPosition,
  EvidenceCategory,
  PlayerEvidenceProgressStatus,
} from '@/types/domain/evidence';
import type {
  MissionChecklistItem,
  PlayerMissionDTO,
} from '@/types/domain/mission';

/**
 * Room Preview UI types (Build 02.1 compatibility).
 * Reuses standardized domain enums and DTO shapes from '@/types/domain/*'.
 */
export type EvidenceStatus = PlayerEvidenceProgressStatus;
export type { EvidenceCategory, MissionChecklistItem };

/**
 * Build 02.1 UI Preview model (combines preview mock metadata + local board state).
 * Production gameplay separates EvidenceDefinition from SessionEvidenceState (see '@/types/domain/evidence').
 */
export interface PreviewEvidenceItem {
  id: string;
  code: string;
  title: string;
  category: EvidenceCategory;
  status: EvidenceStatus;
  summary: string;
  documentTypeLabel: string;
  timestampLabel: string;
  previewContent: string[];
  visualHint: string;
  boardPosition: BoardPosition;
}

export interface EvidenceConnection {
  id: string;
  fromId: string;
  toId: string;
  label: string;
}

/**
 * Discriminated mission union mirroring server-authorized payloads:
 * locked future chapters carry NO title, description, objectives, or puzzle details.
 */
export type PreviewMission = PlayerMissionDTO;

export interface PreviewSuspectOption {
  id: string;
  code: string;
  label: string;
  roleNote: string;
}

export interface PreviewConclusionOption {
  id: string;
  code: string;
  label: string;
  description: string;
}

export interface RoomSettings {
  showGrid: boolean;
  showConnections: boolean;
  showPinRotation: boolean;
  bgmVolume: number;
}

export type ActiveRoomPanel = 'mission' | 'library' | 'operations' | null;

/**
 * Player-safe & shared Domain Contracts barrel (Task A1).
 *
 * Security rule:
 * - Only PUBLIC and USER_PRIVATE player-facing DTOs / shared enums are exported here.
 * - OWNER_ONLY and SYSTEM_PRIVATE authoring types live exclusively in '@/types/domain/owner'.
 */

export type {
  AssetReviewStatus,
  AssetStorageClass,
  AssetVisibility,
  DataAccessActor,
  DataClassification,
  DataClassificationPolicy,
} from '@/types/domain/classification';

export type {
  CaseCatalogueStatus,
  CaseDifficulty,
  CaseMetrics,
  PublicCaseDetail,
  PublicCaseSummary,
  PublicCaseVersionRef,
  PublicationStatus,
} from '@/types/domain/case';

export type { PublicCharacterProfile } from '@/types/domain/character';

export type {
  BoardPosition,
  DeviceApp,
  DeviceKind,
  EvidenceCategory,
  PlayerDevice,
  DesktopNotice,
  DesktopSetup,
  PlayerEvidenceDTO,
  PlayerEvidenceProgressStatus,
  SessionEvidenceState,
} from '@/types/domain/evidence';

export type {
  MissionChecklistItem,
  MissionSubmissionMode,
  PlayerMissionDTO,
} from '@/types/domain/mission';

export type {
  AssetCategory,
  PlayerAssetDeliveryType,
  PlayerAssetRef,
  PrivatePlayerAssetRef,
  PublicPlayerAssetRef,
} from '@/types/domain/asset';

export type {
  AccountSoloPlaySession,
  GuestSoloPlaySession,
  MissionSubmissionOutcome,
  MissionSubmissionRequest,
  MissionSubmissionResponse,
  PlaySession,
  PlaySessionStatus,
  SessionBoardConnection,
  SessionBoardState,
  SessionPlayMode,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain/session';

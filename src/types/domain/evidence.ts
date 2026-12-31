import type { PlayerAssetRef } from '@/types/domain/asset';

/**
 * Evidence Player-Safe Domain Contracts (Task A1 / Isolated in A6.1 Remediation).
 *
 * Contains Player-safe runtime & session contracts only:
 * 1. SessionEvidenceState (USER_PRIVATE per-player / per-session runtime state)
 * 2. PlayerEvidenceDTO (discriminated union returned by Player API; locked items carry no payload)
 *
 * OWNER_ONLY authoring contract (EvidenceDefinition) lives exclusively in
 * '@/types/domain/ownerContracts' and '@/types/domain/owner'.
 */

export type EvidenceCategory =
  | 'character'
  | 'documents_records'
  | 'forensic_exam'
  | 'logs_timeline'
  | 'scene_photos'
  | 'technical_docs'
  | 'other';

export type DeviceKind = 'phone' | 'laptop' | 'dvr' | 'drive' | 'mailbox';

/** Ứng dụng chứa tài liệu khi mở nó từ trong thiết bị. */
export type DeviceApp =
  | 'social'
  | 'mail'
  | 'keyboard'
  | 'settings'
  | 'photos'
  | 'chat'
  | 'bank'
  | 'camera'
  | 'files'
  | 'web'
  /** Danh bạ: thẻ nhân vật, chỉ có khi cả vụ chơi trong laptop. */
  | 'people';

/** Một folder hiện thành thiết bị. Nội dung bên trong chỉ gửi xuống sau khi đã mở khóa. */
export interface PlayerDevice {
  id: string;
  code: string;
  title: string;
  device: DeviceKind;
  description?: string;
  locked: boolean;
  /** Máy chứa mục này, ví dụ hộp thư nằm trong laptop. */
  within?: string;
  /** Ứng dụng của mục nằm trong máy khác, để biết đặt ổ khóa vào đâu. */
  app?: DeviceApp;
  /** Mục còn khóa mà vụ án chưa tới lúc mở được. */
  pending?: boolean;
  /** Có thì máy hiện như Windows; không có thì dùng màn hình máy tính chung. */
  desktop?: DesktopSetup;
}

export interface DesktopNotice {
  stage: number;
  app: DeviceApp;
  /** Dạng "05/12/2026 21:14". */
  at: string;
  title: string;
  text: string;
  evidence?: string;
}

export interface DesktopSetup {
  user: string;
  wallpaper?: string;
  clock?: string;
  goals: string[];
  /** Tên tài khoản nhắn tin của người chơi. */
  chatUser?: string;
  /** Tài khoản nhắn tin của chủ cũ, tin còn đang tải. */
  oldChat?: { name: string; text: string };
  stage: number;
  notices: DesktopNotice[];
}

/** Per-session player interaction state for an evidence item. */
export type PlayerEvidenceProgressStatus = 'LOCKED' | 'NEW' | 'VIEWED' | 'PINNED';

export interface BoardPosition {
  x: number;
  y: number;
  rotation: number;
}

/**
 * USER_PRIVATE: Per-session player state for an evidence item.
 * Stored separately from EvidenceDefinition so one CaseVersion serves many play sessions.
 */
export interface SessionEvidenceState {
  sessionId: string;
  evidenceId: string;
  status: PlayerEvidenceProgressStatus;
  boardPosition: BoardPosition;
  unlockedAt: string | null;
  viewedAt: string | null;
  pinnedAt: string | null;
}

/**
 * USER_PRIVATE: Player API delivery DTO.
 * Locked evidence MUST NOT include summary, contentMarkdown, or asset URLs.
 */
export type PlayerEvidenceDTO =
  | {
      id: string;
      code: string;
      category: EvidenceCategory;
      status: 'LOCKED';
      genericNotice: string;
    }
  | {
      id: string;
      code: string;
      title: string;
      category: EvidenceCategory;
      status: 'NEW' | 'VIEWED' | 'PINNED';
      summary: string;
      documentTypeLabel: string;
      timestampLabel: string;
      contentMarkdown: string;
      isVictim?: boolean;
      epilogue?: boolean;
      template?: string;
      templateData?: unknown;
      /** Thiết bị chứa tài liệu và ứng dụng để mở nó; thiếu thì là giấy tờ thường. */
      deviceId?: string;
      app?: DeviceApp;
      /** Unified Player-safe asset delivery references (public_static or short-lived private_signed per DEC-003). */
      assets: readonly PlayerAssetRef[];
      /** Opaque references resolved through the Storage gateway only after authorization. */
      assetReferences?: readonly { assetId: string; category: 'evidence'; altText: string }[];
      boardPosition: BoardPosition;
    };

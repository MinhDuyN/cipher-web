/**
 * Mission Player-Safe Domain Contracts (Task A1 / Isolated in A6.1 Remediation).
 *
 * Contains Player-safe mission DTOs only:
 * - PlayerMissionDTO (discriminated union; locked chapters carry zero spoiler fields)
 *
 * OWNER_ONLY authoring contracts (MissionDefinition, OwnerMissionAnswerKey) live
 * exclusively in '@/types/domain/ownerContracts' and '@/types/domain/owner'.
 */

export interface MissionChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export type MissionSubmissionMode = 'structured_choice' | 'evidence_selection' | 'final_accusation';

/**
 * USER_PRIVATE: Player-safe discriminated union mirroring server-authorized mission payloads.
 * Locked chapters intentionally omit title, objective, checklist, and puzzle details.
 */
export type PlayerMissionDTO =
  | {
      id: string;
      stageNumber: number;
      stageLabel: string;
      status: 'completed';
      title: string;
      objective: string;
      completedNote: string;
      checklist: MissionChecklistItem[];
    }
  | {
      id: string;
      stageNumber: number;
      stageLabel: string;
      status: 'current';
      title: string;
      objective: string;
      checklist: MissionChecklistItem[];
    }
  | {
      id: string;
      stageNumber: number;
      status: 'locked';
      genericNotice: string;
    };

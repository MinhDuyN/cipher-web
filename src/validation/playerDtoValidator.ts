import type { PlayerAssetRef } from '@/types/domain/asset';
import type { EvidenceCategory, PlayerEvidenceDTO } from '@/types/domain/evidence';
import type {
  MissionChecklistItem,
  PlayerMissionDTO,
} from '@/types/domain/mission';
import type { MissionSubmissionRequest } from '@/types/domain/session';
import {
  validatePlayerAssetRef,
  type ValidatePlayerAssetRefOptions,
} from '@/validation/playerAssetValidator';
import {
  detectForbiddenKeys,
  isPlainObject,
  validateAllowlistKeys,
  validateIdentifier,
  validateNonEmptyString,
} from '@/validation/primitives';
import {
  createIssue,
  hasErrors,
  validationFailure,
  validationSuccess,
  type ValidationIssue,
  type ValidationResult,
} from '@/validation/validationTypes';

/**
 * Player-Safe DTO Boundary Validator (Isolated in Task A6.1 Remediation R2).
 *
 * Security design:
 * - Contains ONLY Player-safe DTO and request validators.
 * - Imports ZERO Owner-only contracts, projections, or forbidden-field lists.
 * - Enforces strict nested allowlists on every object/array (rejecting any unknown or
 *   Owner-only key without bundling Owner field names into Player code).
 * - Rejects prototype-pollution keys recursively.
 * - Returns brand-new detached objects & arrays at every level.
 */

export const MAX_SUBMISSION_EVIDENCE_IDS = 20;
export const MAX_SUBMISSION_NOTE_LENGTH = 2000;

const PROTOTYPE_POLLUTION_KEYS: readonly string[] = [
  '__proto__',
  'constructor',
  'prototype',
];

const VALID_EVIDENCE_CATEGORIES: ReadonlySet<EvidenceCategory> = new Set([
  'character',
  'documents_records',
  'forensic_exam',
  'logs_timeline',
  'scene_photos',
  'technical_docs',
  'other',
]);

const LOCKED_EVIDENCE_ALLOWLIST = [
  'id',
  'code',
  'category',
  'status',
  'genericNotice',
] as const;

const UNLOCKED_EVIDENCE_ALLOWLIST = [
  'id',
  'code',
  'title',
  'category',
  'status',
  'summary',
  'documentTypeLabel',
  'timestampLabel',
  'contentMarkdown',
  'assets',
  'boardPosition',
] as const;

const LOCKED_MISSION_ALLOWLIST = [
  'id',
  'stageNumber',
  'status',
  'genericNotice',
] as const;

const CURRENT_MISSION_ALLOWLIST = [
  'id',
  'stageNumber',
  'stageLabel',
  'status',
  'title',
  'objective',
  'checklist',
] as const;

const COMPLETED_MISSION_ALLOWLIST = [
  ...CURRENT_MISSION_ALLOWLIST,
  'completedNote',
] as const;

const CHECKLIST_ITEM_ALLOWLIST = ['id', 'label', 'done'] as const;

const SUBMISSION_REQUEST_ALLOWLIST = [
  'clientRequestId',
  'sessionId',
  'caseVersionId',
  'missionId',
  'suspectId',
  'conclusionId',
  'evidenceIds',
  'optionalNote',
  'confirmFinal',
] as const;

function joinPath(base: string, segment: string): string {
  return base ? `${base}.${segment}` : segment;
}

export interface ValidatePlayerEvidenceOptions {
  readonly nowMs?: number;
  readonly maxSignedTtlMs?: number;
}

/**
 * Validates PlayerEvidenceDTO with strict separation of LOCKED vs unlocked payloads.
 * - LOCKED items must NEVER carry title, summary, contentMarkdown, assets, or extra fields.
 * - Unlocked items validate every asset through validatePlayerAssetRef (enforcing expiry on private_signed).
 * - Returns a brand-new detached PlayerEvidenceDTO.
 */
export function validatePlayerEvidenceDTO(
  value: unknown,
  path = 'evidence',
  options?: ValidatePlayerEvidenceOptions,
): ValidationResult<PlayerEvidenceDTO> {
  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue('INVALID_PLAIN_OBJECT', 'error', path, 'Expected a PlayerEvidenceDTO object.'),
    ]);
  }

  const issues: ValidationIssue[] = [];

  const protoCheck = detectForbiddenKeys(value, PROTOTYPE_POLLUTION_KEYS, path, {
    recursive: true,
  });
  if (!protoCheck.valid) issues.push(...protoCheck.issues);

  const idCheck = validateIdentifier(value.id, joinPath(path, 'id'));
  if (!idCheck.valid) issues.push(...idCheck.issues);

  const codeCheck = validateIdentifier(value.code, joinPath(path, 'code'));
  if (!codeCheck.valid) issues.push(...codeCheck.issues);

  const category = value.category;
  if (
    typeof category !== 'string' ||
    !VALID_EVIDENCE_CATEGORIES.has(category as EvidenceCategory)
  ) {
    issues.push(
      createIssue(
        'INVALID_EVIDENCE_CATEGORY',
        'error',
        joinPath(path, 'category'),
        'Invalid EvidenceCategory value.',
      ),
    );
  }

  const status = value.status;
  if (status === 'LOCKED') {
    const allowCheck = validateAllowlistKeys(value, LOCKED_EVIDENCE_ALLOWLIST, path);
    if (!allowCheck.valid) issues.push(...allowCheck.issues);

    const noticeCheck = validateNonEmptyString(
      value.genericNotice,
      joinPath(path, 'genericNotice'),
    );
    if (!noticeCheck.valid) issues.push(...noticeCheck.issues);

    if (hasErrors(issues)) {
      return validationFailure(issues);
    }

    return validationSuccess({
      id: value.id as string,
      code: value.code as string,
      category: category as EvidenceCategory,
      status: 'LOCKED',
      genericNotice: value.genericNotice as string,
    });
  }

  if (status !== 'NEW' && status !== 'VIEWED' && status !== 'PINNED') {
    issues.push(
      createIssue(
        'INVALID_EVIDENCE_STATUS',
        'error',
        joinPath(path, 'status'),
        `Invalid PlayerEvidenceDTO status "${String(status)}".`,
      ),
    );
    return validationFailure(issues);
  }

  const allowCheck = validateAllowlistKeys(value, UNLOCKED_EVIDENCE_ALLOWLIST, path);
  if (!allowCheck.valid) issues.push(...allowCheck.issues);

  const titleCheck = validateNonEmptyString(value.title, joinPath(path, 'title'));
  if (!titleCheck.valid) issues.push(...titleCheck.issues);

  const summaryCheck = validateNonEmptyString(value.summary, joinPath(path, 'summary'));
  if (!summaryCheck.valid) issues.push(...summaryCheck.issues);

  const docTypeCheck = validateNonEmptyString(
    value.documentTypeLabel,
    joinPath(path, 'documentTypeLabel'),
  );
  if (!docTypeCheck.valid) issues.push(...docTypeCheck.issues);

  const tsCheck = validateNonEmptyString(
    value.timestampLabel,
    joinPath(path, 'timestampLabel'),
  );
  if (!tsCheck.valid) issues.push(...tsCheck.issues);

  const contentCheck = validateNonEmptyString(
    value.contentMarkdown,
    joinPath(path, 'contentMarkdown'),
  );
  if (!contentCheck.valid) issues.push(...contentCheck.issues);

  const rawAssets = value.assets;
  const validatedAssets: PlayerAssetRef[] = [];
  if (!Array.isArray(rawAssets)) {
    issues.push(
      createIssue(
        'INVALID_ASSETS_TYPE',
        'error',
        joinPath(path, 'assets'),
        'assets must be an array of PlayerAssetRef objects.',
      ),
    );
  } else {
    const assetOpts: ValidatePlayerAssetRefOptions | undefined = options
      ? { nowMs: options.nowMs, maxSignedTtlMs: options.maxSignedTtlMs }
      : undefined;
    for (let i = 0; i < rawAssets.length; i += 1) {
      const assetPath = `${joinPath(path, 'assets')}[${i}]`;
      const assetCheck = validatePlayerAssetRef(rawAssets[i], assetPath, assetOpts);
      if (!assetCheck.valid || !assetCheck.value) {
        issues.push(...assetCheck.issues);
      } else {
        validatedAssets.push(assetCheck.value);
      }
    }
  }

  const pos = value.boardPosition;
  if (!isPlainObject(pos)) {
    issues.push(
      createIssue(
        'INVALID_BOARD_POSITION',
        'error',
        joinPath(path, 'boardPosition'),
        'boardPosition must be a plain object with finite numeric x, y, and rotation.',
      ),
    );
  } else {
    const posAllow = validateAllowlistKeys(
      pos,
      ['x', 'y', 'rotation'],
      joinPath(path, 'boardPosition'),
    );
    if (!posAllow.valid) issues.push(...posAllow.issues);
    if (
      typeof pos.x !== 'number' ||
      !Number.isFinite(pos.x) ||
      typeof pos.y !== 'number' ||
      !Number.isFinite(pos.y) ||
      typeof pos.rotation !== 'number' ||
      !Number.isFinite(pos.rotation)
    ) {
      issues.push(
        createIssue(
          'INVALID_BOARD_POSITION',
          'error',
          joinPath(path, 'boardPosition'),
          'boardPosition must contain finite numeric x, y, and rotation.',
        ),
      );
    }
  }

  if (hasErrors(issues)) {
    return validationFailure(issues);
  }

  const validPos = pos as { x: number; y: number; rotation: number };
  return validationSuccess({
    id: value.id as string,
    code: value.code as string,
    title: value.title as string,
    category: category as EvidenceCategory,
    status,
    summary: value.summary as string,
    documentTypeLabel: value.documentTypeLabel as string,
    timestampLabel: value.timestampLabel as string,
    contentMarkdown: value.contentMarkdown as string,
    assets: validatedAssets,
    boardPosition: { x: validPos.x, y: validPos.y, rotation: validPos.rotation },
  });
}

/**
 * Validates PlayerMissionDTO with strict allowlist on top-level and every checklist[] item.
 * Constructs a brand-new detached PlayerMissionDTO without unsafe casts.
 */
export function validatePlayerMissionDTO(
  value: unknown,
  path = 'mission',
): ValidationResult<PlayerMissionDTO> {
  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue('INVALID_PLAIN_OBJECT', 'error', path, 'Expected a PlayerMissionDTO object.'),
    ]);
  }

  const issues: ValidationIssue[] = [];
  const protoCheck = detectForbiddenKeys(value, PROTOTYPE_POLLUTION_KEYS, path, {
    recursive: true,
  });
  if (!protoCheck.valid) issues.push(...protoCheck.issues);

  const idCheck = validateIdentifier(value.id, joinPath(path, 'id'));
  if (!idCheck.valid) issues.push(...idCheck.issues);

  if (
    typeof value.stageNumber !== 'number' ||
    !Number.isInteger(value.stageNumber) ||
    value.stageNumber < 1
  ) {
    issues.push(
      createIssue(
        'INVALID_STAGE_NUMBER',
        'error',
        joinPath(path, 'stageNumber'),
        'stageNumber must be a positive integer.',
      ),
    );
  }

  const status = value.status;
  if (status === 'locked') {
    const allowCheck = validateAllowlistKeys(value, LOCKED_MISSION_ALLOWLIST, path);
    if (!allowCheck.valid) issues.push(...allowCheck.issues);

    const noticeCheck = validateNonEmptyString(
      value.genericNotice,
      joinPath(path, 'genericNotice'),
    );
    if (!noticeCheck.valid) issues.push(...noticeCheck.issues);

    if (hasErrors(issues)) return validationFailure(issues);
    return validationSuccess({
      id: value.id as string,
      stageNumber: value.stageNumber as number,
      status: 'locked',
      genericNotice: value.genericNotice as string,
    });
  }

  if (status !== 'current' && status !== 'completed') {
    issues.push(
      createIssue(
        'INVALID_MISSION_STATUS',
        'error',
        joinPath(path, 'status'),
        `Invalid PlayerMissionDTO status "${String(status)}".`,
      ),
    );
    return validationFailure(issues);
  }

  const allowCheck = validateAllowlistKeys(
    value,
    status === 'completed' ? COMPLETED_MISSION_ALLOWLIST : CURRENT_MISSION_ALLOWLIST,
    path,
  );
  if (!allowCheck.valid) issues.push(...allowCheck.issues);

  const labelCheck = validateNonEmptyString(value.stageLabel, joinPath(path, 'stageLabel'));
  if (!labelCheck.valid) issues.push(...labelCheck.issues);
  const titleCheck = validateNonEmptyString(value.title, joinPath(path, 'title'));
  if (!titleCheck.valid) issues.push(...titleCheck.issues);
  const objCheck = validateNonEmptyString(value.objective, joinPath(path, 'objective'));
  if (!objCheck.valid) issues.push(...objCheck.issues);

  if (status === 'completed') {
    const noteCheck = validateNonEmptyString(
      value.completedNote,
      joinPath(path, 'completedNote'),
    );
    if (!noteCheck.valid) issues.push(...noteCheck.issues);
  }

  const validatedChecklist: MissionChecklistItem[] = [];
  if (!Array.isArray(value.checklist)) {
    issues.push(
      createIssue(
        'INVALID_CHECKLIST',
        'error',
        joinPath(path, 'checklist'),
        'checklist must be an array.',
      ),
    );
  } else {
    for (let i = 0; i < value.checklist.length; i += 1) {
      const itemPath = `${joinPath(path, 'checklist')}[${i}]`;
      const rawItem = value.checklist[i];
      if (!isPlainObject(rawItem)) {
        issues.push(
          createIssue(
            'INVALID_CHECKLIST_ITEM',
            'error',
            itemPath,
            'Checklist item must be a plain object.',
          ),
        );
        continue;
      }
      const itemAllow = validateAllowlistKeys(rawItem, CHECKLIST_ITEM_ALLOWLIST, itemPath);
      if (!itemAllow.valid) issues.push(...itemAllow.issues);

      const itemId = validateIdentifier(rawItem.id, joinPath(itemPath, 'id'));
      if (!itemId.valid) issues.push(...itemId.issues);

      const itemLabel = validateNonEmptyString(rawItem.label, joinPath(itemPath, 'label'));
      if (!itemLabel.valid) issues.push(...itemLabel.issues);

      if (typeof rawItem.done !== 'boolean') {
        issues.push(
          createIssue(
            'INVALID_CHECKLIST_DONE',
            'error',
            joinPath(itemPath, 'done'),
            'Checklist item "done" must be a boolean.',
          ),
        );
      }

      if (
        itemAllow.valid &&
        itemId.valid &&
        itemId.value &&
        itemLabel.valid &&
        itemLabel.value &&
        typeof rawItem.done === 'boolean'
      ) {
        validatedChecklist.push({
          id: itemId.value,
          label: itemLabel.value,
          done: rawItem.done,
        });
      }
    }
  }

  if (hasErrors(issues)) return validationFailure(issues);

  if (status === 'completed') {
    return validationSuccess({
      id: value.id as string,
      stageNumber: value.stageNumber as number,
      stageLabel: value.stageLabel as string,
      status: 'completed',
      title: value.title as string,
      objective: value.objective as string,
      completedNote: value.completedNote as string,
      checklist: validatedChecklist,
    });
  }

  return validationSuccess({
    id: value.id as string,
    stageNumber: value.stageNumber as number,
    stageLabel: value.stageLabel as string,
    status: 'current',
    title: value.title as string,
    objective: value.objective as string,
    checklist: validatedChecklist,
  });
}

/**
 * Validates MissionSubmissionRequest at the Player repository boundary.
 * Rejects unknown/Owner-only fields via strict allowlist without bundling Owner field names.
 */
export function validateMissionSubmissionRequest(
  value: unknown,
  path = 'submission',
): ValidationResult<MissionSubmissionRequest> {
  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        path,
        'Expected a MissionSubmissionRequest object.',
      ),
    ]);
  }

  const issues: ValidationIssue[] = [];

  const allowCheck = validateAllowlistKeys(value, SUBMISSION_REQUEST_ALLOWLIST, path);
  if (!allowCheck.valid) issues.push(...allowCheck.issues);

  for (const field of [
    'clientRequestId',
    'sessionId',
    'caseVersionId',
    'missionId',
    'suspectId',
    'conclusionId',
  ] as const) {
    const idCheck = validateIdentifier(value[field], joinPath(path, field));
    if (!idCheck.valid) issues.push(...idCheck.issues);
  }

  const rawEvidenceIds = value.evidenceIds;
  const validatedEvidenceIds: string[] = [];
  if (!Array.isArray(rawEvidenceIds)) {
    issues.push(
      createIssue(
        'INVALID_EVIDENCE_IDS_TYPE',
        'error',
        joinPath(path, 'evidenceIds'),
        'evidenceIds must be an array of identifiers.',
      ),
    );
  } else if (rawEvidenceIds.length === 0) {
    issues.push(
      createIssue(
        'EMPTY_EVIDENCE_IDS',
        'error',
        joinPath(path, 'evidenceIds'),
        'At least one supporting evidence ID is required.',
      ),
    );
  } else if (rawEvidenceIds.length > MAX_SUBMISSION_EVIDENCE_IDS) {
    issues.push(
      createIssue(
        'TOO_MANY_EVIDENCE_IDS',
        'error',
        joinPath(path, 'evidenceIds'),
        `evidenceIds must not exceed ${MAX_SUBMISSION_EVIDENCE_IDS} items.`,
      ),
    );
  } else {
    const seen = new Set<string>();
    for (let i = 0; i < rawEvidenceIds.length; i += 1) {
      const itemPath = `${joinPath(path, 'evidenceIds')}[${i}]`;
      const evCheck = validateIdentifier(rawEvidenceIds[i], itemPath);
      if (!evCheck.valid || !evCheck.value) {
        issues.push(...evCheck.issues);
      } else if (seen.has(evCheck.value)) {
        issues.push(
          createIssue(
            'DUPLICATE_EVIDENCE_ID',
            'error',
            itemPath,
            `Duplicate evidence ID "${evCheck.value}" in submission.`,
          ),
        );
      } else {
        seen.add(evCheck.value);
        validatedEvidenceIds.push(evCheck.value);
      }
    }
  }

  if (typeof value.optionalNote !== 'string') {
    issues.push(
      createIssue(
        'INVALID_OPTIONAL_NOTE_TYPE',
        'error',
        joinPath(path, 'optionalNote'),
        'optionalNote must be a string.',
      ),
    );
  } else if (value.optionalNote.length > MAX_SUBMISSION_NOTE_LENGTH) {
    issues.push(
      createIssue(
        'OPTIONAL_NOTE_TOO_LONG',
        'error',
        joinPath(path, 'optionalNote'),
        `optionalNote must not exceed ${MAX_SUBMISSION_NOTE_LENGTH} characters.`,
      ),
    );
  }

  if (hasErrors(issues)) {
    return validationFailure(issues);
  }

  return validationSuccess({
    clientRequestId: value.clientRequestId as string,
    sessionId: value.sessionId as string,
    caseVersionId: value.caseVersionId as string,
    missionId: value.missionId as string,
    suspectId: value.suspectId as string,
    conclusionId: value.conclusionId as string,
    evidenceIds: validatedEvidenceIds,
    optionalNote: value.optionalNote as string,
    ...(typeof value.confirmFinal === 'boolean' ? { confirmFinal: value.confirmFinal } : {}),
  });
}

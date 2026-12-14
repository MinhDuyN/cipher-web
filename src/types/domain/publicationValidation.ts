/**
 * Publication Validation Contracts (Task A2).
 *
 * Classification: OWNER_ONLY / SYSTEM_PRIVATE.
 *
 * Defines the structured pre-publish validation categories and report shape
 * evaluated before a CaseVersion may transition Review -> Published.
 * Actual runtime validators (Zod / server checks) belong to Task A5 & Backend Phase B.
 */

export type PublicationValidationCategory =
  | 'structural'
  | 'reference'
  | 'unlock_dependency'
  | 'asset_readiness'
  | 'security';

export type ValidationSeverity = 'error' | 'warning';

export type ValidatedEntityType =
  | 'case'
  | 'case_version'
  | 'character'
  | 'mission'
  | 'evidence'
  | 'unlock_rule'
  | 'asset'
  | 'owner_script'
  | 'snapshot';

export interface PublicationValidationIssue {
  readonly code: string;
  readonly category: PublicationValidationCategory;
  readonly severity: ValidationSeverity;
  readonly message: string;
  readonly entityType?: ValidatedEntityType;
  readonly entityId?: string;
  readonly fieldPath?: string;
}

export interface CategoryValidationSummary {
  readonly errors: number;
  readonly warnings: number;
}

export interface PublicationValidationReport {
  readonly caseVersionId: string;
  readonly validatedAt: string;
  /** True only when total error count across all categories is 0. */
  readonly canPublish: boolean;
  readonly summary: Readonly<
    Record<PublicationValidationCategory, CategoryValidationSummary>
  >;
  readonly issues: readonly PublicationValidationIssue[];
}

export interface PublicationValidationRuleSpec {
  readonly code: string;
  readonly category: PublicationValidationCategory;
  readonly defaultSeverity: ValidationSeverity;
  readonly status: 'baseline' | 'todo_owner_decision';
  readonly description: string;
}

/**
 * Declarative specification of pre-publish validation checks grouped by category.
 * Items marked 'todo_owner_decision' are explicitly deferred until Owner confirms business rules.
 */
export const PUBLICATION_VALIDATION_RULES: readonly PublicationValidationRuleSpec[] = [
  // 1. Structural validation
  {
    code: 'STRUCT_REQUIRED_CASE_METADATA',
    category: 'structural',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'CaseVersion must provide required public metadata (slug, code, title, teaser, publicBriefing).',
  },
  {
    code: 'STRUCT_UNIQUE_EVIDENCE_CODES',
    category: 'structural',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Every EvidenceDefinition within a CaseVersion must have a unique code (e.g., EV001–EV013).',
  },
  {
    code: 'STRUCT_UNIQUE_MISSION_STAGES',
    category: 'structural',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Mission stageNumber values within a CaseVersion must be positive and unique.',
  },
  {
    code: 'STRUCT_SNAPSHOT_BUILDABLE',
    category: 'structural',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'CaseVersion payload must serialize cleanly into PublishedSnapshotEnvelope under SNAPSHOT_SCHEMA_VERSION.',
  },
  {
    code: 'STRUCT_MIN_ENTITY_COUNTS',
    category: 'structural',
    defaultSeverity: 'warning',
    status: 'todo_owner_decision',
    description:
      'TODO(Owner): Confirm minimum required counts of characters/missions/evidence for general cases (e.g., >= 1 mission).',
  },

  // 2. Reference validation
  {
    code: 'REF_UNLOCK_RULE_TARGETS_EXIST',
    category: 'reference',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Every UnlockRuleDefinition.targetId and referenced missionId/evidenceCode must exist in the same CaseVersion.',
  },
  {
    code: 'REF_EVIDENCE_ASSETS_EXIST',
    category: 'reference',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Every assetId referenced by EvidenceDefinition or PublicCharacterProfile must resolve to an AssetRecord in the same CaseVersion.',
  },
  {
    code: 'REF_ANSWER_KEY_TARGETS_EXIST',
    category: 'reference',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Every OwnerMissionAnswerKey must reference an existing missionId, suspect IDs, and evidence codes in the same CaseVersion.',
  },

  // 3. Unlock dependency validation
  {
    code: 'UNLOCK_NO_DEPENDENCY_CYCLE',
    category: 'unlock_dependency',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'UnlockRule dependency graph must be acyclic (DAG); circular unlock dependencies block publication.',
  },
  {
    code: 'UNLOCK_CONDITION_BOUNDED_DEPTH',
    category: 'unlock_dependency',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Nested all_of/any_of UnlockCondition trees must stay within a server-defined maximum depth.',
  },
  {
    code: 'UNLOCK_REACHABILITY_POLICY',
    category: 'unlock_dependency',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Confirmed policy: required content unreachable from initial state blocks publication (error); optional/branch content unreachable produces a warning.',
  },

  // 4. Asset readiness validation
  {
    code: 'ASSET_DEC003_STORAGE_CLASS_MATCH',
    category: 'asset_readiness',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Mission-gated assets must use storageClass=private_object (DEC-003); owner_only assets must never use public_static.',
  },
  {
    code: 'ASSET_APPROVAL_GATE_POLICY',
    category: 'asset_readiness',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'Confirmed policy: Catalogue Preview allows placeholders (warning); Live Gameplay release requires all essential assets to be Ready + Approved (error).',
  },

  // 5. Security validation
  {
    code: 'SEC_NO_OWNER_FIELDS_IN_PUBLIC_SNAPSHOT',
    category: 'security',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'PublishedPublicSnapshot must contain zero OWNER_ONLY or SYSTEM_PRIVATE fields (OwnerMasterScript, answerKeys, hiddenMotive, isCulprit, unlockRules, storageKey).',
  },
  {
    code: 'SEC_DECLARATIVE_UNLOCK_ONLY',
    category: 'security',
    defaultSeverity: 'error',
    status: 'baseline',
    description:
      'UnlockCondition nodes must only use whitelisted declarative predicates; arbitrary scripts or expressions are forbidden.',
  },
] as const;

/**
 * Declarative UnlockRule Domain Contracts (Task A1).
 *
 * Security rule:
 * - UnlockRules are strictly declarative structured predicates.
 * - Arbitrary JavaScript expressions or dynamic code evaluation are FORBIDDEN.
 * - UnlockRules are OWNER_ONLY / SYSTEM_PRIVATE and evaluated exclusively on the server.
 */

export type UnlockTargetType = 'mission' | 'evidence' | 'ending';

/**
 * Bounded, declarative condition tree evaluated server-side.
 *
 * TODO(A2/B): Add schema validation (max nesting depth, cycle detection) in the validation layer.
 */
export type UnlockCondition =
  | { type: 'initial' }
  | { type: 'mission_completed'; missionId: string }
  | { type: 'evidence_viewed'; evidenceCode: string }
  | { type: 'all_of'; conditions: UnlockCondition[] }
  | { type: 'any_of'; conditions: UnlockCondition[] };

/**
 * OWNER_ONLY / SYSTEM_PRIVATE: Server-evaluated progression rule.
 * Must NEVER be shipped to Player clients.
 */
export interface UnlockRuleDefinition {
  id: string;
  caseVersionId: string;
  code: string;
  targetType: UnlockTargetType;
  targetId: string;
  condition: UnlockCondition;
  description?: string;
}

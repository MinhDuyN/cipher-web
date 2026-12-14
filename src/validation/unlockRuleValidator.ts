import type {
  EvidenceDefinition,
  MissionDefinition,
} from '@/types/domain/ownerContracts';
import type {
  UnlockCondition,
  UnlockRuleDefinition,
  UnlockTargetType,
} from '@/types/domain/unlockRule';
import {
  isPlainObject,
  validateAllowlistKeys,
  validateIdentifier,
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
 * Unlock Rule Runtime & Dependency Graph Validator (Task A5.3).
 *
 * Enforces:
 * - Strict declarative operator allowlist (no arbitrary JS / custom operators)
 * - Maximum depth = 5 (root depth = 1), maximum nodes = 50 per rule
 * - Non-empty composite conditions for all_of / any_of
 * - JavaScript circular object detection distinct from logical dependency cycles
 * - Reference validation (missionId by ID, evidenceCode by code, targetId by ID)
 * - Monotonic fixed-point reachability accounting for valid any_of alternatives
 * - Required unreachable = error; optional unreachable = warning (endings always required)
 */

export const MAX_UNLOCK_DEPTH = 5;
export const MAX_UNLOCK_NODES = 50;

const VALID_TARGET_TYPES: ReadonlySet<UnlockTargetType> = new Set([
  'mission',
  'evidence',
  'ending',
]);

const VALID_OPERATORS = new Set([
  'initial',
  'mission_completed',
  'evidence_viewed',
  'all_of',
  'any_of',
]);

function joinPath(base: string, segment: string): string {
  return base ? `${base}.${segment}` : segment;
}

export interface ConditionValidationMeta {
  readonly missionIds: string[];
  readonly evidenceCodes: string[];
  readonly nodeCount: number;
  readonly maxObservedDepth: number;
}

/**
 * Validates a single UnlockCondition tree at runtime.
 * Root depth = 1; counts both composite and leaf nodes up to MAX_UNLOCK_NODES = 50.
 */
export function validateUnlockCondition(
  value: unknown,
  path = 'condition',
): ValidationResult<{ condition: UnlockCondition; meta: ConditionValidationMeta }> {
  const issues: ValidationIssue[] = [];
  const missionIds: string[] = [];
  const evidenceCodes: string[] = [];
  const ancestors = new Set<object>();
  let nodeCount = 0;
  let maxObservedDepth = 0;
  let nodeLimitReported = false;

  function parseNode(node: unknown, nodePath: string, depth: number): UnlockCondition | null {
    if (!isPlainObject(node)) {
      issues.push(
        createIssue(
          'UNLOCK_INVALID_CONDITION_NODE',
          'error',
          nodePath,
          'UnlockCondition node must be a plain object.',
        ),
      );
      return null;
    }

    if (ancestors.has(node)) {
      issues.push(
        createIssue(
          'UNLOCK_CIRCULAR_OBJECT',
          'error',
          nodePath,
          'Circular JavaScript object reference detected in UnlockCondition.',
        ),
      );
      return null;
    }

    nodeCount += 1;
    if (nodeCount > MAX_UNLOCK_NODES) {
      if (!nodeLimitReported) {
        nodeLimitReported = true;
        issues.push(
          createIssue(
            'UNLOCK_MAX_NODES_EXCEEDED',
            'error',
            nodePath,
            `UnlockCondition exceeds maximum of ${MAX_UNLOCK_NODES} nodes per rule.`,
          ),
        );
      }
      return null;
    }

    if (depth > maxObservedDepth) {
      maxObservedDepth = depth;
    }

    if (depth > MAX_UNLOCK_DEPTH) {
      issues.push(
        createIssue(
          'UNLOCK_MAX_DEPTH_EXCEEDED',
          'error',
          nodePath,
          `UnlockCondition nesting exceeds maximum depth of ${MAX_UNLOCK_DEPTH} (root depth = 1).`,
        ),
      );
      return null;
    }

    const op = node.type;
    if (typeof op !== 'string' || !VALID_OPERATORS.has(op)) {
      issues.push(
        createIssue(
          'UNLOCK_UNKNOWN_OPERATOR',
          'error',
          joinPath(nodePath, 'type'),
          `Unsupported UnlockCondition operator "${String(op)}".`,
        ),
      );
      return null;
    }

    ancestors.add(node);
    try {
      if (op === 'initial') {
        const allowCheck = validateAllowlistKeys(node, ['type'], nodePath);
        if (!allowCheck.valid) issues.push(...allowCheck.issues);
        return { type: 'initial' };
      }

      if (op === 'mission_completed') {
        const allowCheck = validateAllowlistKeys(node, ['type', 'missionId'], nodePath);
        if (!allowCheck.valid) issues.push(...allowCheck.issues);
        const idCheck = validateIdentifier(node.missionId, joinPath(nodePath, 'missionId'));
        if (!idCheck.valid || !idCheck.value) {
          issues.push(...idCheck.issues);
          return null;
        }
        missionIds.push(idCheck.value);
        return { type: 'mission_completed', missionId: idCheck.value };
      }

      if (op === 'evidence_viewed') {
        const allowCheck = validateAllowlistKeys(node, ['type', 'evidenceCode'], nodePath);
        if (!allowCheck.valid) issues.push(...allowCheck.issues);
        const codeCheck = validateIdentifier(
          node.evidenceCode,
          joinPath(nodePath, 'evidenceCode'),
        );
        if (!codeCheck.valid || !codeCheck.value) {
          issues.push(...codeCheck.issues);
          return null;
        }
        evidenceCodes.push(codeCheck.value);
        return { type: 'evidence_viewed', evidenceCode: codeCheck.value };
      }

      // Composite: all_of | any_of
      const allowCheck = validateAllowlistKeys(node, ['type', 'conditions'], nodePath);
      if (!allowCheck.valid) issues.push(...allowCheck.issues);

      const rawChildren = node.conditions;
      if (!Array.isArray(rawChildren)) {
        issues.push(
          createIssue(
            'UNLOCK_INVALID_COMPOSITE_CONDITIONS',
            'error',
            joinPath(nodePath, 'conditions'),
            `Operator "${op}" requires a conditions array.`,
          ),
        );
        return null;
      }

      if (rawChildren.length === 0) {
        issues.push(
          createIssue(
            'UNLOCK_EMPTY_COMPOSITE',
            'error',
            joinPath(nodePath, 'conditions'),
            `Operator "${op}" must contain at least one child condition.`,
          ),
        );
        return null;
      }

      const parsedChildren: UnlockCondition[] = [];
      const seenDirectLeaves = new Set<string>();
      for (let i = 0; i < rawChildren.length; i += 1) {
        if (nodeCount >= MAX_UNLOCK_NODES && nodeLimitReported) {
          break;
        }
        const childPath = `${joinPath(nodePath, 'conditions')}[${i}]`;
        const child = parseNode(rawChildren[i], childPath, depth + 1);
        if (child) {
          parsedChildren.push(child);
          const leafKey =
            child.type === 'mission_completed'
              ? `mission:${child.missionId}`
              : child.type === 'evidence_viewed'
                ? `evidence:${child.evidenceCode}`
                : child.type === 'initial'
                  ? 'initial'
                  : null;
          if (leafKey !== null) {
            if (seenDirectLeaves.has(leafKey)) {
              issues.push(
                createIssue(
                  'UNLOCK_DUPLICATE_DEPENDENCY',
                  'warning',
                  childPath,
                  `Duplicate dependency "${leafKey}" inside "${op}" composite (advisory warning only).`,
                ),
              );
            } else {
              seenDirectLeaves.add(leafKey);
            }
          }
        }
      }

      return op === 'all_of'
        ? { type: 'all_of', conditions: parsedChildren }
        : { type: 'any_of', conditions: parsedChildren };
    } finally {
      ancestors.delete(node);
    }
  }

  const parsed = parseNode(value, path, 1);

  if (hasErrors(issues) || !parsed) {
    return validationFailure(issues);
  }

  return validationSuccess(
    {
      condition: parsed,
      meta: {
        missionIds,
        evidenceCodes,
        nodeCount,
        maxObservedDepth,
      },
    },
    issues,
  );
}

export interface UnlockGraphValidationInput {
  readonly rules: readonly unknown[];
  readonly missions: readonly Pick<MissionDefinition, 'id' | 'unlockRuleId' | 'isOptional'>[];
  readonly evidenceItems: readonly Pick<
    EvidenceDefinition,
    'id' | 'code' | 'unlockRuleId' | 'isOptional'
  >[];
  readonly endingIds?: readonly string[];
}

export interface UnlockGraphValidationOutput {
  readonly validatedRules: readonly UnlockRuleDefinition[];
  readonly reachableMissionIds: ReadonlySet<string>;
  readonly reachableEvidenceIds: ReadonlySet<string>;
  readonly reachableEndingIds: ReadonlySet<string>;
}

function evaluateCondition(
  condition: UnlockCondition,
  reachableMissions: ReadonlySet<string>,
  reachableEvidenceCodes: ReadonlySet<string>,
): boolean {
  switch (condition.type) {
    case 'initial':
      return true;
    case 'mission_completed':
      return reachableMissions.has(condition.missionId);
    case 'evidence_viewed':
      return reachableEvidenceCodes.has(condition.evidenceCode);
    case 'all_of':
      return condition.conditions.every((child) =>
        evaluateCondition(child, reachableMissions, reachableEvidenceCodes),
      );
    case 'any_of':
      return condition.conditions.some((child) =>
        evaluateCondition(child, reachableMissions, reachableEvidenceCodes),
      );
  }
}

function collectConditionDependencyKeys(
  condition: UnlockCondition,
  evidenceCodeToId: ReadonlyMap<string, string>,
  out: Set<string>,
): void {
  switch (condition.type) {
    case 'initial':
      return;
    case 'mission_completed':
      out.add(`mission:${condition.missionId}`);
      return;
    case 'evidence_viewed': {
      const evId = evidenceCodeToId.get(condition.evidenceCode);
      if (evId) out.add(`evidence:${evId}`);
      return;
    }
    case 'all_of':
    case 'any_of':
      for (const child of condition.conditions) {
        collectConditionDependencyKeys(child, evidenceCodeToId, out);
      }
  }
}

/**
 * Validates all UnlockRuleDefinitions for a CaseVersion, including:
 * - Runtime structure, operator allowlist, depth/node bounds, circular JS objects
 * - Reference integrity against missions (ID), evidence (code), and targets (ID)
 * - Monotonic fixed-point reachability supporting valid any_of alternatives
 * - Deadlock cycle detection on unreachable nodes
 * - Required unreachable = error; optional unreachable = warning
 */
export function validateUnlockRulesForCaseVersion(
  input: UnlockGraphValidationInput,
  basePath = 'unlockRules',
): ValidationResult<UnlockGraphValidationOutput> {
  if (
    !isPlainObject(input) ||
    !Array.isArray(input.rules) ||
    !Array.isArray(input.missions) ||
    !Array.isArray(input.evidenceItems)
  ) {
    return validationFailure([
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        basePath,
        'UnlockGraphValidationInput must provide rules, missions, and evidenceItems arrays.',
      ),
    ]);
  }

  const issues: ValidationIssue[] = [];
  const validatedRules: UnlockRuleDefinition[] = [];

  const missionIdSet = new Set(input.missions.map((m) => m.id));
  const evidenceIdToCode = new Map<string, string>();
  const evidenceCodeToId = new Map<string, string>();
  for (const ev of input.evidenceItems) {
    evidenceIdToCode.set(ev.id, ev.code);
    evidenceCodeToId.set(ev.code, ev.id);
  }
  const endingIdSet = input.endingIds ? new Set(input.endingIds) : null;

  const seenRuleIds = new Set<string>();
  const seenRuleCodes = new Set<string>();
  const seenTargetKeys = new Set<string>();

  for (let i = 0; i < input.rules.length; i += 1) {
    const rawRule = input.rules[i];
    const rulePath = `${basePath}[${i}]`;

    if (!isPlainObject(rawRule)) {
      issues.push(
        createIssue(
          'INVALID_PLAIN_OBJECT',
          'error',
          rulePath,
          'UnlockRuleDefinition must be a plain object.',
        ),
      );
      continue;
    }

    const idCheck = validateIdentifier(rawRule.id, joinPath(rulePath, 'id'));
    if (!idCheck.valid) issues.push(...idCheck.issues);
    else if (idCheck.value) {
      if (seenRuleIds.has(idCheck.value)) {
        issues.push(
          createIssue(
            'UNLOCK_DUPLICATE_RULE_ID',
            'error',
            joinPath(rulePath, 'id'),
            `Duplicate unlock rule ID "${idCheck.value}".`,
          ),
        );
      }
      seenRuleIds.add(idCheck.value);
    }

    const versionCheck = validateIdentifier(
      rawRule.caseVersionId,
      joinPath(rulePath, 'caseVersionId'),
    );
    if (!versionCheck.valid) issues.push(...versionCheck.issues);

    const codeCheck = validateIdentifier(rawRule.code, joinPath(rulePath, 'code'));
    if (!codeCheck.valid) issues.push(...codeCheck.issues);
    else if (codeCheck.value) {
      if (seenRuleCodes.has(codeCheck.value)) {
        issues.push(
          createIssue(
            'UNLOCK_DUPLICATE_RULE_CODE',
            'error',
            joinPath(rulePath, 'code'),
            `Duplicate unlock rule code "${codeCheck.value}".`,
          ),
        );
      }
      seenRuleCodes.add(codeCheck.value);
    }

    const targetType = rawRule.targetType;
    const validTargetType =
      typeof targetType === 'string' &&
      VALID_TARGET_TYPES.has(targetType as UnlockTargetType);
    if (!validTargetType) {
      issues.push(
        createIssue(
          'UNLOCK_INVALID_TARGET_TYPE',
          'error',
          joinPath(rulePath, 'targetType'),
          `Invalid targetType "${String(targetType)}".`,
        ),
      );
    }

    const targetIdCheck = validateIdentifier(
      rawRule.targetId,
      joinPath(rulePath, 'targetId'),
    );
    if (!targetIdCheck.valid) issues.push(...targetIdCheck.issues);

    if (validTargetType && targetIdCheck.valid && targetIdCheck.value) {
      const tType = targetType as UnlockTargetType;
      const tId = targetIdCheck.value;
      const targetKey = `${tType}:${tId}`;

      if (seenTargetKeys.has(targetKey)) {
        issues.push(
          createIssue(
            'UNLOCK_DUPLICATE_TARGET',
            'error',
            joinPath(rulePath, 'targetId'),
            `Multiple unlock rules target the same ${tType} "${tId}".`,
          ),
        );
      }
      seenTargetKeys.add(targetKey);

      if (tType === 'mission' && !missionIdSet.has(tId)) {
        issues.push(
          createIssue(
            'UNLOCK_UNKNOWN_TARGET',
            'error',
            joinPath(rulePath, 'targetId'),
            `Target mission "${tId}" does not exist in this CaseVersion.`,
          ),
        );
      } else if (tType === 'evidence' && !evidenceIdToCode.has(tId)) {
        issues.push(
          createIssue(
            'UNLOCK_UNKNOWN_TARGET',
            'error',
            joinPath(rulePath, 'targetId'),
            `Target evidence "${tId}" does not exist in this CaseVersion.`,
          ),
        );
      } else if (tType === 'ending' && endingIdSet && !endingIdSet.has(tId)) {
        issues.push(
          createIssue(
            'UNLOCK_UNKNOWN_TARGET',
            'error',
            joinPath(rulePath, 'targetId'),
            `Target ending "${tId}" does not exist in this CaseVersion.`,
          ),
        );
      }
    }

    const condCheck = validateUnlockCondition(
      rawRule.condition,
      joinPath(rulePath, 'condition'),
    );
    if (condCheck.issues.length > 0) {
      issues.push(...condCheck.issues);
    }
    if (!condCheck.valid || !condCheck.value) {
      continue;
    }

    for (const refMissionId of condCheck.value.meta.missionIds) {
      if (!missionIdSet.has(refMissionId)) {
        issues.push(
          createIssue(
            'UNLOCK_UNKNOWN_MISSION_REF',
            'error',
            joinPath(rulePath, 'condition'),
            `UnlockCondition references unknown missionId "${refMissionId}".`,
          ),
        );
      }
    }

    for (const refEvidenceCode of condCheck.value.meta.evidenceCodes) {
      if (!evidenceCodeToId.has(refEvidenceCode)) {
        issues.push(
          createIssue(
            'UNLOCK_UNKNOWN_EVIDENCE_REF',
            'error',
            joinPath(rulePath, 'condition'),
            `UnlockCondition references unknown evidenceCode "${refEvidenceCode}".`,
          ),
        );
      }
    }

    if (
      idCheck.valid &&
      idCheck.value &&
      versionCheck.valid &&
      versionCheck.value &&
      codeCheck.valid &&
      codeCheck.value &&
      validTargetType &&
      targetIdCheck.valid &&
      targetIdCheck.value
    ) {
      validatedRules.push({
        id: idCheck.value,
        caseVersionId: versionCheck.value,
        code: codeCheck.value,
        targetType: targetType as UnlockTargetType,
        targetId: targetIdCheck.value,
        condition: condCheck.value.condition,
        description:
          typeof rawRule.description === 'string' ? rawRule.description : undefined,
      });
    }
  }

  // Build rule map by target key
  const ruleByTargetKey = new Map<string, UnlockRuleDefinition>();
  for (const rule of validatedRules) {
    ruleByTargetKey.set(`${rule.targetType}:${rule.targetId}`, rule);
  }

  // Monotonic fixed-point reachability (properly handles valid any_of alternatives)
  const reachableMissions = new Set<string>();
  const reachableEvidenceIds = new Set<string>();
  const reachableEvidenceCodes = new Set<string>();
  const reachableEndings = new Set<string>();

  // Entities with no unlock rule targeting them are unlocked at start
  for (const mission of input.missions) {
    if (!ruleByTargetKey.has(`mission:${mission.id}`) && mission.unlockRuleId === null) {
      reachableMissions.add(mission.id);
    }
  }
  for (const ev of input.evidenceItems) {
    if (!ruleByTargetKey.has(`evidence:${ev.id}`) && ev.unlockRuleId === null) {
      reachableEvidenceIds.add(ev.id);
      reachableEvidenceCodes.add(ev.code);
    }
  }

  const maxIterations = validatedRules.length + 1;
  for (let iter = 0; iter < maxIterations; iter += 1) {
    let progressed = false;

    for (const rule of validatedRules) {
      if (rule.targetType === 'mission' && !reachableMissions.has(rule.targetId)) {
        if (evaluateCondition(rule.condition, reachableMissions, reachableEvidenceCodes)) {
          reachableMissions.add(rule.targetId);
          progressed = true;
        }
      } else if (
        rule.targetType === 'evidence' &&
        !reachableEvidenceIds.has(rule.targetId)
      ) {
        if (evaluateCondition(rule.condition, reachableMissions, reachableEvidenceCodes)) {
          reachableEvidenceIds.add(rule.targetId);
          const code = evidenceIdToCode.get(rule.targetId);
          if (code) reachableEvidenceCodes.add(code);
          progressed = true;
        }
      } else if (rule.targetType === 'ending' && !reachableEndings.has(rule.targetId)) {
        if (evaluateCondition(rule.condition, reachableMissions, reachableEvidenceCodes)) {
          reachableEndings.add(rule.targetId);
          progressed = true;
        }
      }
    }

    if (!progressed) break;
  }

  // Detect deadlock dependency cycles among unreachable rules only
  const unreachableKeys = new Set<string>();
  for (const rule of validatedRules) {
    const key = `${rule.targetType}:${rule.targetId}`;
    const isReachable =
      (rule.targetType === 'mission' && reachableMissions.has(rule.targetId)) ||
      (rule.targetType === 'evidence' && reachableEvidenceIds.has(rule.targetId)) ||
      (rule.targetType === 'ending' && reachableEndings.has(rule.targetId));
    if (!isReachable) {
      unreachableKeys.add(key);
    }
  }

  if (unreachableKeys.size > 0) {
    const depsMap = new Map<string, Set<string>>();
    for (const key of unreachableKeys) {
      const rule = ruleByTargetKey.get(key);
      if (!rule) continue;
      const deps = new Set<string>();
      collectConditionDependencyKeys(rule.condition, evidenceCodeToId, deps);
      depsMap.set(key, deps);
    }

    const visitState = new Map<string, 'visiting' | 'visited'>();
    const reportedCycleNodes = new Set<string>();

    function detectCycle(nodeKey: string): void {
      visitState.set(nodeKey, 'visiting');
      const deps = depsMap.get(nodeKey);
      if (deps) {
        for (const depKey of deps) {
          if (!unreachableKeys.has(depKey)) continue;
          const state = visitState.get(depKey);
          if (state === 'visiting') {
            if (!reportedCycleNodes.has(nodeKey)) {
              reportedCycleNodes.add(nodeKey);
              issues.push(
                createIssue(
                  'UNLOCK_DEPENDENCY_CYCLE',
                  'error',
                  basePath,
                  `Logical dependency cycle detected involving "${nodeKey}" -> "${depKey}".`,
                ),
              );
            }
          } else if (!state) {
            detectCycle(depKey);
          }
        }
      }
      visitState.set(nodeKey, 'visited');
    }

    for (const key of unreachableKeys) {
      if (!visitState.has(key)) {
        detectCycle(key);
      }
    }
  }

  // Required vs Optional reachability policy
  for (const mission of input.missions) {
    if (!reachableMissions.has(mission.id)) {
      const isOptional = mission.isOptional === true;
      issues.push(
        createIssue(
          isOptional ? 'UNLOCK_OPTIONAL_UNREACHABLE' : 'UNLOCK_REQUIRED_UNREACHABLE',
          isOptional ? 'warning' : 'error',
          `missions.${mission.id}`,
          isOptional
            ? `Optional mission "${mission.id}" is unreachable from initial state.`
            : `Required mission "${mission.id}" is unreachable from initial state.`,
        ),
      );
    }
  }

  for (const ev of input.evidenceItems) {
    if (!reachableEvidenceIds.has(ev.id)) {
      const isOptional = ev.isOptional === true;
      issues.push(
        createIssue(
          isOptional ? 'UNLOCK_OPTIONAL_UNREACHABLE' : 'UNLOCK_REQUIRED_UNREACHABLE',
          isOptional ? 'warning' : 'error',
          `evidence.${ev.code}`,
          isOptional
            ? `Optional evidence "${ev.code}" is unreachable from initial state.`
            : `Required evidence "${ev.code}" is unreachable from initial state.`,
        ),
      );
    }
  }

  // Endings are never optional
  if (endingIdSet) {
    for (const endingId of endingIdSet) {
      if (!reachableEndings.has(endingId)) {
        issues.push(
          createIssue(
            'UNLOCK_ENDING_UNREACHABLE',
            'error',
            `endings.${endingId}`,
            `Ending "${endingId}" is unreachable from initial state.`,
          ),
        );
      }
    }
  }

  if (hasErrors(issues)) {
    return validationFailure(issues);
  }

  return validationSuccess(
    {
      validatedRules,
      reachableMissionIds: reachableMissions,
      reachableEvidenceIds,
      reachableEndingIds: reachableEndings,
    },
    issues,
  );
}

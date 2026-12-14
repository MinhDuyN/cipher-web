import { describe, expect, it } from 'vitest';
import type { UnlockCondition, UnlockRuleDefinition } from '@/types/domain/unlockRule';
import {
  MAX_UNLOCK_DEPTH,
  MAX_UNLOCK_NODES,
  validateUnlockCondition,
  validateUnlockRulesForCaseVersion,
} from '@/validation/unlockRuleValidator';

function makeRule(
  overrides: Partial<UnlockRuleDefinition> &
    Pick<
      UnlockRuleDefinition,
      'id' | 'code' | 'targetType' | 'targetId' | 'condition'
    >,
): UnlockRuleDefinition {
  return {
    caseVersionId: 'case-001-v2-2',
    ...overrides,
  };
}

describe('validateUnlockCondition — operators, bounds, duplicates, and malformed inputs', () => {
  it('1. accepts all five supported operators in a valid tree', () => {
    const cond: UnlockCondition = {
      type: 'all_of',
      conditions: [
        { type: 'initial' },
        {
          type: 'any_of',
          conditions: [
            { type: 'mission_completed', missionId: 'm-01' },
            { type: 'evidence_viewed', evidenceCode: 'EV001' },
          ],
        },
      ],
    };

    const res = validateUnlockCondition(cond);
    expect(res.valid).toBe(true);
    expect(res.issues).toEqual([]);
    expect(res.value?.meta.nodeCount).toBe(5);
    expect(res.value?.meta.maxObservedDepth).toBe(3);
  });

  it('2. rejects malformed logical expressions, unknown operators, and empty composites', () => {
    expect(validateUnlockCondition(null).issues[0]?.code).toBe(
      'UNLOCK_INVALID_CONDITION_NODE',
    );
    expect(validateUnlockCondition('mission_completed').issues[0]?.code).toBe(
      'UNLOCK_INVALID_CONDITION_NODE',
    );
    expect(
      validateUnlockCondition({ type: 'eval_js', code: '1+1' }).issues[0]?.code,
    ).toBe('UNLOCK_UNKNOWN_OPERATOR');
    expect(
      validateUnlockCondition({ type: 'all_of', conditions: 'not-array' }).issues[0]?.code,
    ).toBe('UNLOCK_INVALID_COMPOSITE_CONDITIONS');
    expect(
      validateUnlockCondition({ type: 'all_of', conditions: [] }).issues[0]?.code,
    ).toBe('UNLOCK_EMPTY_COMPOSITE');
    expect(
      validateUnlockCondition({ type: 'any_of', conditions: [] }).issues[0]?.code,
    ).toBe('UNLOCK_EMPTY_COMPOSITE');
    expect(
      validateUnlockCondition({ type: 'mission_completed', missionId: '' }).issues[0]?.code,
    ).toBe('EMPTY_IDENTIFIER');
    expect(
      validateUnlockCondition({ type: 'initial', extra: true }).issues[0]?.code,
    ).toBe('UNEXPECTED_KEY');
  });

  it('3. enforces maximum depth = 5 (root depth = 1)', () => {
    const depth5: UnlockCondition = {
      type: 'all_of',
      conditions: [
        {
          type: 'all_of',
          conditions: [
            {
              type: 'all_of',
              conditions: [
                { type: 'all_of', conditions: [{ type: 'initial' }] },
              ],
            },
          ],
        },
      ],
    };
    const okRes = validateUnlockCondition(depth5);
    expect(okRes.valid).toBe(true);
    expect(okRes.value?.meta.maxObservedDepth).toBe(MAX_UNLOCK_DEPTH);

    const depth6: UnlockCondition = { type: 'all_of', conditions: [depth5] };
    const failRes = validateUnlockCondition(depth6);
    expect(failRes.valid).toBe(false);
    expect(failRes.issues[0]?.code).toBe('UNLOCK_MAX_DEPTH_EXCEEDED');
  });

  it('4. enforces maximum 50 nodes per rule (counting composite + leaf nodes)', () => {
    const exactly50: UnlockCondition = {
      type: 'any_of',
      conditions: Array.from({ length: MAX_UNLOCK_NODES - 1 }, (_, i) => ({
        type: 'mission_completed' as const,
        missionId: `m-${i}`,
      })),
    };
    expect(validateUnlockCondition(exactly50).valid).toBe(true);

    const fiftyOne: UnlockCondition = {
      type: 'any_of',
      conditions: Array.from({ length: MAX_UNLOCK_NODES }, (_, i) => ({
        type: 'mission_completed' as const,
        missionId: `m-${i}`,
      })),
    };
    const failRes = validateUnlockCondition(fiftyOne);
    expect(failRes.valid).toBe(false);
    expect(failRes.issues[0]?.code).toBe('UNLOCK_MAX_NODES_EXCEEDED');
  });

  it('5. emits warning (not error) for duplicate dependencies inside same composite without changing semantics', () => {
    const dupCond: UnlockCondition = {
      type: 'all_of',
      conditions: [
        { type: 'mission_completed', missionId: 'm-01' },
        { type: 'mission_completed', missionId: 'm-01' },
      ],
    };
    const res = validateUnlockCondition(dupCond);
    expect(res.valid).toBe(true);
    expect(res.issues).toHaveLength(1);
    expect(res.issues[0]?.severity).toBe('warning');
    expect(res.issues[0]?.code).toBe('UNLOCK_DUPLICATE_DEPENDENCY');
  });

  it('6. detects circular JavaScript object references in condition tree', () => {
    const circular: Record<string, unknown> = { type: 'all_of', conditions: [] };
    (circular.conditions as unknown[]).push(circular);

    const res = validateUnlockCondition(circular);
    expect(res.valid).toBe(false);
    expect(res.issues[0]?.code).toBe('UNLOCK_CIRCULAR_OBJECT');
  });
});

describe('validateUnlockRulesForCaseVersion — 17-scenario reachability & cycle matrix', () => {
  it('7. linear progression and valid all_of reach all missions, evidence, and ending', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-02', unlockRuleId: 'r-m2' },
      ],
      evidenceItems: [
        { id: 'ev-1', code: 'EV001', unlockRuleId: 'r-ev1' },
        { id: 'ev-2', code: 'EV002', unlockRuleId: 'r-ev2' },
      ],
      endingIds: ['ending-closed'],
      rules: [
        makeRule({ id: 'r-m1', code: 'R_M1', targetType: 'mission', targetId: 'm-01', condition: { type: 'initial' } }),
        makeRule({ id: 'r-ev1', code: 'R_EV1', targetType: 'evidence', targetId: 'ev-1', condition: { type: 'initial' } }),
        makeRule({
          id: 'r-m2',
          code: 'R_M2',
          targetType: 'mission',
          targetId: 'm-02',
          condition: {
            type: 'all_of',
            conditions: [
              { type: 'mission_completed', missionId: 'm-01' },
              { type: 'evidence_viewed', evidenceCode: 'EV001' },
            ],
          },
        }),
        makeRule({ id: 'r-ev2', code: 'R_EV2', targetType: 'evidence', targetId: 'ev-2', condition: { type: 'mission_completed', missionId: 'm-02' } }),
        makeRule({ id: 'r-end', code: 'R_END', targetType: 'ending', targetId: 'ending-closed', condition: { type: 'evidence_viewed', evidenceCode: 'EV002' } }),
      ],
    });
    expect(res.valid).toBe(true);
    expect(res.issues).toEqual([]);
    expect([...(res.value?.reachableMissionIds ?? [])]).toEqual(['m-01', 'm-02']);
    expect([...(res.value?.reachableEvidenceIds ?? [])]).toEqual(['ev-1', 'ev-2']);
    expect([...(res.value?.reachableEndingIds ?? [])]).toEqual(['ending-closed']);
  });

  it('8. any_of with two valid branches passes and reaches target', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-02', unlockRuleId: 'r-m2' },
      ],
      evidenceItems: [{ id: 'ev-1', code: 'EV001', unlockRuleId: 'r-ev1' }],
      rules: [
        makeRule({ id: 'r-m1', code: 'R_M1', targetType: 'mission', targetId: 'm-01', condition: { type: 'initial' } }),
        makeRule({ id: 'r-ev1', code: 'R_EV1', targetType: 'evidence', targetId: 'ev-1', condition: { type: 'initial' } }),
        makeRule({
          id: 'r-m2',
          code: 'R_M2',
          targetType: 'mission',
          targetId: 'm-02',
          condition: {
            type: 'any_of',
            conditions: [
              { type: 'mission_completed', missionId: 'm-01' },
              { type: 'evidence_viewed', evidenceCode: 'EV001' },
            ],
          },
        }),
      ],
    });
    expect(res.valid).toBe(true);
    expect(res.value?.reachableMissionIds.has('m-02')).toBe(true);
  });

  it('9. any_of with one cyclic branch and one valid branch PASSES with zero false-positive deadlock', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-02', unlockRuleId: 'r-m2' },
      ],
      evidenceItems: [],
      rules: [
        makeRule({
          id: 'r-m1',
          code: 'R_M1',
          targetType: 'mission',
          targetId: 'm-01',
          condition: {
            type: 'any_of',
            conditions: [
              { type: 'initial' },
              { type: 'mission_completed', missionId: 'm-02' },
            ],
          },
        }),
        makeRule({
          id: 'r-m2',
          code: 'R_M2',
          targetType: 'mission',
          targetId: 'm-02',
          condition: { type: 'mission_completed', missionId: 'm-01' },
        }),
      ],
    });
    expect(res.valid).toBe(true);
    expect(res.issues).toEqual([]);
    expect(res.value?.reachableMissionIds.has('m-01')).toBe(true);
    expect(res.value?.reachableMissionIds.has('m-02')).toBe(true);
  });

  it('10. any_of where ALL branches are unreachable/cyclic FAILS with cycle + required unreachable', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-02', unlockRuleId: 'r-m2' },
      ],
      evidenceItems: [{ id: 'ev-1', code: 'EV001', unlockRuleId: 'r-ev1' }],
      rules: [
        makeRule({
          id: 'r-m1',
          code: 'R_M1',
          targetType: 'mission',
          targetId: 'm-01',
          condition: {
            type: 'any_of',
            conditions: [
              { type: 'mission_completed', missionId: 'm-02' },
              { type: 'evidence_viewed', evidenceCode: 'EV001' },
            ],
          },
        }),
        makeRule({ id: 'r-m2', code: 'R_M2', targetType: 'mission', targetId: 'm-02', condition: { type: 'mission_completed', missionId: 'm-01' } }),
        makeRule({ id: 'r-ev1', code: 'R_EV1', targetType: 'evidence', targetId: 'ev-1', condition: { type: 'mission_completed', missionId: 'm-01' } }),
      ],
    });
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.code === 'UNLOCK_DEPENDENCY_CYCLE')).toBe(true);
    expect(res.issues.some((i) => i.code === 'UNLOCK_REQUIRED_UNREACHABLE')).toBe(true);
  });

  it('11. self-reference logical cycle (m-01 -> m-01) is detected as deadlock error', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [{ id: 'm-01', unlockRuleId: 'r-m1' }],
      evidenceItems: [],
      rules: [
        makeRule({
          id: 'r-m1',
          code: 'R_M1',
          targetType: 'mission',
          targetId: 'm-01',
          condition: { type: 'mission_completed', missionId: 'm-01' },
        }),
      ],
    });
    expect(res.valid).toBe(false);
    expect(res.issues.map((i) => i.code)).toContain('UNLOCK_DEPENDENCY_CYCLE');
    expect(res.issues.map((i) => i.code)).toContain('UNLOCK_REQUIRED_UNREACHABLE');
  });

  it('12. multi-node 3-node cycle (m-01 -> m-02 -> ev-1 -> m-01) is detected as deadlock error', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-02', unlockRuleId: 'r-m2' },
      ],
      evidenceItems: [{ id: 'ev-1', code: 'EV001', unlockRuleId: 'r-ev1' }],
      rules: [
        makeRule({ id: 'r-m1', code: 'R_M1', targetType: 'mission', targetId: 'm-01', condition: { type: 'evidence_viewed', evidenceCode: 'EV001' } }),
        makeRule({ id: 'r-m2', code: 'R_M2', targetType: 'mission', targetId: 'm-02', condition: { type: 'mission_completed', missionId: 'm-01' } }),
        makeRule({ id: 'r-ev1', code: 'R_EV1', targetType: 'evidence', targetId: 'ev-1', condition: { type: 'mission_completed', missionId: 'm-02' } }),
      ],
    });
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.code === 'UNLOCK_DEPENDENCY_CYCLE')).toBe(true);
  });

  it('13. unrelated cycle does not misclassify reachable mission m-01 as unreachable', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-02', unlockRuleId: 'r-m2' },
        { id: 'm-03', unlockRuleId: 'r-m3' },
      ],
      evidenceItems: [],
      rules: [
        makeRule({ id: 'r-m1', code: 'R_M1', targetType: 'mission', targetId: 'm-01', condition: { type: 'initial' } }),
        makeRule({ id: 'r-m2', code: 'R_M2', targetType: 'mission', targetId: 'm-02', condition: { type: 'mission_completed', missionId: 'm-03' } }),
        makeRule({ id: 'r-m3', code: 'R_M3', targetType: 'mission', targetId: 'm-03', condition: { type: 'mission_completed', missionId: 'm-02' } }),
      ],
    });
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.path === 'missions.m-01')).toBe(false);
    expect(res.issues.some((i) => i.path === 'missions.m-02' && i.code === 'UNLOCK_REQUIRED_UNREACHABLE')).toBe(true);
    expect(res.issues.some((i) => i.path === 'missions.m-03' && i.code === 'UNLOCK_REQUIRED_UNREACHABLE')).toBe(true);
  });

  it('14. distinguishes required unreachable (error) vs optional unreachable (warning) for both missions and evidence', () => {
    const optOnly = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-opt', unlockRuleId: 'r-none', isOptional: true },
      ],
      evidenceItems: [
        { id: 'ev-opt', code: 'EV099', unlockRuleId: 'r-none', isOptional: true },
      ],
      rules: [
        makeRule({ id: 'r-m1', code: 'R_M1', targetType: 'mission', targetId: 'm-01', condition: { type: 'initial' } }),
      ],
    });
    expect(optOnly.valid).toBe(true);
    expect(optOnly.value?.reachableMissionIds.has('m-01')).toBe(true);
    expect(optOnly.value?.reachableMissionIds.has('m-opt')).toBe(false);
    expect(optOnly.value?.reachableEvidenceIds.has('ev-opt')).toBe(false);
    expect(optOnly.issues).toHaveLength(2);
    expect(optOnly.issues.every((i) => i.severity === 'warning' && i.code === 'UNLOCK_OPTIONAL_UNREACHABLE')).toBe(true);

    const reqEvUnreachable = validateUnlockRulesForCaseVersion({
      missions: [{ id: 'm-01', unlockRuleId: 'r-m1' }],
      evidenceItems: [{ id: 'ev-req', code: 'EV010', unlockRuleId: 'r-none' }],
      rules: [
        makeRule({ id: 'r-m1', code: 'R_M1', targetType: 'mission', targetId: 'm-01', condition: { type: 'initial' } }),
      ],
    });
    expect(reqEvUnreachable.valid).toBe(false);
    expect(reqEvUnreachable.issues[0]?.code).toBe('UNLOCK_REQUIRED_UNREACHABLE');
    expect(reqEvUnreachable.issues[0]?.severity).toBe('error');
    expect(reqEvUnreachable.issues[0]?.path).toBe('evidence.EV010');
  });

  it('15. detects missing references and duplicate rule IDs/codes/targets', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [{ id: 'm-01', unlockRuleId: 'r-1' }],
      evidenceItems: [],
      rules: [
        makeRule({ id: 'r-1', code: 'R1', targetType: 'mission', targetId: 'm-01', condition: { type: 'mission_completed', missionId: 'm-999' } }),
        makeRule({ id: 'r-1', code: 'R1', targetType: 'evidence', targetId: 'ev-999', condition: { type: 'evidence_viewed', evidenceCode: 'EV999' } }),
      ],
    });
    expect(res.valid).toBe(false);
    const codes = res.issues.map((i) => i.code);
    expect(codes).toContain('UNLOCK_DUPLICATE_RULE_ID');
    expect(codes).toContain('UNLOCK_DUPLICATE_RULE_CODE');
    expect(codes).toContain('UNLOCK_UNKNOWN_TARGET');
    expect(codes).toContain('UNLOCK_UNKNOWN_MISSION_REF');
    expect(codes).toContain('UNLOCK_UNKNOWN_EVIDENCE_REF');
  });

  it('16. propagates duplicate dependency warning inside graph validation without blocking valid graph', () => {
    const res = validateUnlockRulesForCaseVersion({
      missions: [
        { id: 'm-01', unlockRuleId: 'r-m1' },
        { id: 'm-02', unlockRuleId: 'r-m2' },
      ],
      evidenceItems: [],
      rules: [
        makeRule({ id: 'r-m1', code: 'R_M1', targetType: 'mission', targetId: 'm-01', condition: { type: 'initial' } }),
        makeRule({
          id: 'r-m2',
          code: 'R_M2',
          targetType: 'mission',
          targetId: 'm-02',
          condition: {
            type: 'all_of',
            conditions: [
              { type: 'mission_completed', missionId: 'm-01' },
              { type: 'mission_completed', missionId: 'm-01' },
            ],
          },
        }),
      ],
    });
    expect(res.valid).toBe(true);
    expect(res.value?.reachableMissionIds.has('m-02')).toBe(true);
    expect(res.issues).toHaveLength(1);
    expect(res.issues[0]?.code).toBe('UNLOCK_DUPLICATE_DEPENDENCY');
    expect(res.issues[0]?.severity).toBe('warning');
  });
});

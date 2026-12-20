import { describe, expect, it } from 'vitest';
import { RepositoryError } from '@/services/asyncTypes';
import { caseRepository } from '@/services/caseRepository';
import { playerSessionRepository } from '@/services/playerSessionRepository';
import { mockRoomPreviewRepository } from '@/services/roomPreviewRepository';
import type { MissionSubmissionRequest, SessionBoardState } from '@/types/domain';

describe('R4 — playerSessionRepository.submitMissionAttempt regression', () => {
  it('accepts a valid MissionSubmissionRequest and returns preview confirmation', async () => {
    const bundle = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    const validRequest: MissionSubmissionRequest = {
      clientRequestId: 'req-1735689600-test01',
      sessionId: bundle.session.id,
      caseVersionId: bundle.session.caseVersionId,
      missionId: bundle.session.currentMissionId ?? 'm-02',
      suspectId: bundle.suspectOptions[0].id,
      conclusionId: bundle.conclusionOptions[0].id,
      evidenceIds: ['prev-01', 'prev-03'],
      optionalNote: 'Lập luận kiểm thử.',
    };

    const result = await playerSessionRepository.submitMissionAttempt(validRequest);
    expect(result.outcome).toBe('recorded_preview');
    expect(result.sessionId).toBe(bundle.session.id);
    expect(result.missionId).toBe(validRequest.missionId);
    expect(result.submissionId).toMatch(/^preview-sub-/);
  });

  it('rejects invalid submission requests without creating a result or mutating in-memory session state', async () => {
    const bundleBefore = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    const snapshotBefore = JSON.stringify(bundleBefore.boardState);

    const invalidRequests: unknown[] = [
      {
        clientRequestId: 'req-invalid-1',
        sessionId: bundleBefore.session.id,
        caseVersionId: bundleBefore.session.caseVersionId,
        missionId: 'm-02',
        suspectId: 'suspect-preview-1',
        conclusionId: 'concl-preview-1',
        evidenceIds: [], // invalid: empty
        optionalNote: '',
      },
      {
        clientRequestId: 'req-invalid-2',
        sessionId: bundleBefore.session.id,
        caseVersionId: bundleBefore.session.caseVersionId,
        missionId: 'm-02',
        suspectId: 'suspect-preview-1',
        conclusionId: 'concl-preview-1',
        evidenceIds: ['prev-01'],
        optionalNote: '',
        unexpectedOwnerField: true, // invalid: unknown key
      },
      {
        clientRequestId: '   ', // invalid identifier
        sessionId: bundleBefore.session.id,
        caseVersionId: bundleBefore.session.caseVersionId,
        missionId: 'm-02',
        suspectId: 'suspect-preview-1',
        conclusionId: 'concl-preview-1',
        evidenceIds: ['prev-01'],
        optionalNote: '',
      },
    ];

    for (const invalidReq of invalidRequests) {
      let thrown: unknown = null;
      let returned: unknown = undefined;
      try {
        returned = await playerSessionRepository.submitMissionAttempt(
          invalidReq as MissionSubmissionRequest,
        );
      } catch (err) {
        thrown = err;
      }

      expect(returned).toBeUndefined();
      expect(thrown).toBeInstanceOf(RepositoryError);
      expect((thrown as RepositoryError).kind).toBe('business');
      expect((thrown as RepositoryError).code).toBe('INCOMPLETE_SUBMISSION');
    }

    // Confirm zero side effects on in-memory session boardState
    const bundleAfter = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    expect(JSON.stringify(bundleAfter.boardState)).toBe(snapshotBefore);
  });

  it('honors an aborted AbortSignal before processing and causes zero side effects', async () => {
    const bundleBefore = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    const snapshotBefore = JSON.stringify(bundleBefore.boardState);

    const controller = new AbortController();
    controller.abort();

    let thrown: unknown = null;
    try {
      await playerSessionRepository.submitMissionAttempt(
        {
          clientRequestId: 'req-aborted-01',
          sessionId: bundleBefore.session.id,
          caseVersionId: bundleBefore.session.caseVersionId,
          missionId: 'm-02',
          suspectId: 'suspect-preview-1',
          conclusionId: 'concl-preview-1',
          evidenceIds: ['prev-01'],
          optionalNote: '',
        },
        { signal: controller.signal },
      );
    } catch (err) {
      thrown = err;
    }

    expect(thrown).toBeInstanceOf(RepositoryError);
    expect((thrown as RepositoryError).kind).toBe('cancelled');
    expect((thrown as RepositoryError).code).toBe('REQUEST_ABORTED');

    const bundleAfter = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    expect(JSON.stringify(bundleAfter.boardState)).toBe(snapshotBefore);
  });
});

describe('Stage 1 F-02 / F-03 — board state validation, client unlock block, and slug guards', () => {
  it('blocks client attempts to unlock LOCKED evidence via updateSessionBoardState and preserves state', async () => {
    const bundleBefore = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    await playerSessionRepository.resetPreviewSessionBoard(bundleBefore.session.id);

    const freshBundle = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    const lockedItem = freshBundle.evidenceItems.find((item) => item.status === 'LOCKED');
    expect(lockedItem).toBeDefined();
    if (!lockedItem) return;

    const snapshotBefore = JSON.stringify(freshBundle.boardState);
    const tamperedState: SessionBoardState = {
      ...freshBundle.boardState,
      evidenceStates: {
        ...freshBundle.boardState.evidenceStates,
        [lockedItem.id]: {
          ...freshBundle.boardState.evidenceStates[lockedItem.id],
          status: 'VIEWED',
        },
      },
    };

    let thrown: unknown = null;
    try {
      await playerSessionRepository.updateSessionBoardState(
        freshBundle.session.id,
        tamperedState,
      );
    } catch (err) {
      thrown = err;
    }

    expect(thrown).toBeInstanceOf(RepositoryError);
    expect((thrown as RepositoryError).kind).toBe('business');
    expect((thrown as RepositoryError).code).toBe('FORBIDDEN_EVIDENCE_UNLOCK');

    const bundleAfter = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    expect(JSON.stringify(bundleAfter.boardState)).toBe(snapshotBefore);
    const reloadedLocked = bundleAfter.evidenceItems.find((i) => i.id === lockedItem.id);
    expect(reloadedLocked?.status).toBe('LOCKED');
    expect(reloadedLocked && 'title' in reloadedLocked).toBe(false);
    expect(reloadedLocked && 'contentMarkdown' in reloadedLocked).toBe(false);
  });

  it('rejects invalid sessionId, NaN board coordinates, and invalid connections without mutating state', async () => {
    const bundle = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    const snapshotBefore = JSON.stringify(bundle.boardState);

    await expect(
      playerSessionRepository.updateSessionBoardState('   ', bundle.boardState),
    ).rejects.toMatchObject({ kind: 'business', code: 'INVALID_SESSION_ID' });

    await expect(
      playerSessionRepository.resetPreviewSessionBoard('../bad-session'),
    ).rejects.toMatchObject({ kind: 'business', code: 'INVALID_SESSION_ID' });

    const nanCoordsState: SessionBoardState = {
      ...bundle.boardState,
      evidenceStates: {
        ...bundle.boardState.evidenceStates,
        'prev-01': {
          ...bundle.boardState.evidenceStates['prev-01'],
          boardPosition: { x: Number.NaN, y: 100, rotation: 0 },
        },
      },
    };
    await expect(
      playerSessionRepository.updateSessionBoardState(bundle.session.id, nanCoordsState),
    ).rejects.toMatchObject({ kind: 'business', code: 'INVALID_BOARD_STATE' });

    const selfLinkState: SessionBoardState = {
      ...bundle.boardState,
      connections: [
        ...bundle.boardState.connections,
        {
          id: 'conn-self',
          fromEvidenceId: 'prev-01',
          toEvidenceId: 'prev-01',
          label: 'Tự liên kết',
        },
      ],
    };
    await expect(
      playerSessionRepository.updateSessionBoardState(bundle.session.id, selfLinkState),
    ).rejects.toMatchObject({ kind: 'business', code: 'INVALID_BOARD_STATE' });

    const bundleAfter = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    expect(JSON.stringify(bundleAfter.boardState)).toBe(snapshotBefore);
  });

  it('accepts valid board moves and connection updates, and safely handles malformed slugs & deprecated repository', async () => {
    const bundle = await playerSessionRepository.startOrLoadPreviewSession('case-mau');
    const movedState: SessionBoardState = {
      ...bundle.boardState,
      evidenceStates: {
        ...bundle.boardState.evidenceStates,
        'prev-01': {
          ...bundle.boardState.evidenceStates['prev-01'],
          boardPosition: { x: 240, y: 180, rotation: 0 },
        },
      },
    };
    const saved = await playerSessionRepository.updateSessionBoardState(
      bundle.session.id,
      movedState,
    );
    expect(saved.evidenceStates['prev-01'].boardPosition.x).toBe(240);

    await playerSessionRepository.resetPreviewSessionBoard(bundle.session.id);

    await expect(
      playerSessionRepository.startOrLoadPreviewSession('../invalid/slug'),
    ).rejects.toMatchObject({ kind: 'business', code: 'INVALID_CASE_SLUG' });

    expect(await caseRepository.getCaseBySlug('   ')).toBeNull();
    expect(await caseRepository.getCaseBySlug(null as unknown as string)).toBeNull();

    const legacyRoom = await mockRoomPreviewRepository.loadPreviewRoom();
    const legacyLocked = legacyRoom.initialEvidence.filter((e) => e.status === 'LOCKED');
    expect(legacyLocked.length).toBeGreaterThan(0);
    for (const item of legacyLocked) {
      expect(item.previewContent).toEqual([]);
      expect(item.title).toBe('Chứng cứ chưa mở khóa');
    }
  });
});

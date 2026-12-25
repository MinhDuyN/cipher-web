import { describe, expect, it, vi } from 'vitest';
import {
  mapServerViewToPlayerSessionBundle,
  type ServerView,
} from '@/services/playerSessionRepository';
import { gameApi } from '@/services/gameApi';

describe('server session asset mapping', () => {
  it('sends password unlock and structured conclusion requests to their API routes', async () => {
    const fetchMock = vi.fn().mockImplementation(async () =>
      new Response(JSON.stringify({}), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    try {
      await gameApi.unlock('session-01', 'password-01', 'folder-01');
      await gameApi.submit('session-01', {
        taskId: 'final-task',
        choice: 'answer-b',
        suspectId: 'nv04',
        evidenceIds: ['ev008', 'ev018'],
        optionalNote: 'Đối chiếu lời khai.',
      });

      expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/sessions/session-01/unlock');
      expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string)).toEqual({
        password: 'password-01',
        folderId: 'folder-01',
      });
      expect(fetchMock.mock.calls[1]?.[0]).toBe('/api/sessions/session-01/submit');
      expect(JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string)).toEqual({
        taskId: 'final-task',
        choice: 'answer-b',
        suspectId: 'nv04',
        evidenceIds: ['ev008', 'ev018'],
        optionalNote: 'Đối chiếu lời khai.',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('preserves confrontation statements and maps password-protected folders', () => {
    const statement = {
      index: 2,
      count: 3,
      personId: 'suspect-01',
      text: 'Tôi đã rời khỏi hiện trường trước 21 giờ.',
      source: 'Biên bản lời khai',
    };
    const serverView: ServerView = {
      sessionId: 'session-password',
      stage: 0,
      score: 900,
      done: false,
      board: {},
      stageTitle: 'Mission 1',
      penalty: { wrong: 150, wrongEvidence: 75, hint: 50 },
      case: {
        id: 'case-password',
        code: 'PASS',
        title: 'Password case',
        stageCount: 1,
        intro: [],
        uiAssets: { intro: [], transitions: [], ending: [] },
      },
      folders: [{
        id: 'folder-secret',
        code: 'HS-02',
        title: 'Hồ sơ mật',
        sealed: 2,
        supplement: false,
        requiresPassword: true,
        passwordUnlocked: false,
      }],
      people: [
        { id: 'suspect-01', name: 'Suspect', role: 'Nghi phạm' },
        { id: 'witness-01', name: 'Witness', role: 'Điều tra viên · nhân chứng', suspect: false },
      ],
      progress: { viewed: 0, total: 2 },
      evidence: [],
      task: {
        id: 'confront-01',
        type: 'confront',
        question: 'Đối chiếu lời khai',
        index: 2,
        count: 4,
        options: undefined,
        statement,
        requiresPassword: false,
        passwordUnlocked: false,
        requiresEvidence: false,
        minEvidence: 0,
        requiresSuspect: false,
        hints: [],
        hintsLeft: 1,
      },
      recaps: [],
      ending: null,
    };

    const bundle = mapServerViewToPlayerSessionBundle(serverView);

    expect(bundle.gameFlow?.task?.statement).toEqual(statement);
    expect(bundle.gameFlow?.task).toMatchObject({
      index: 2,
      count: 4,
      wrongPenalty: 75,
      hintPenalty: 50,
    });
    expect(bundle.caseHeader.currentStageLabel).toBe('Chặng 1/1');
    expect(bundle.missions[0]).toMatchObject({ stageLabel: 'Chặng 1', status: 'current' });
    expect(bundle.suspectOptions.map((person) => person.id)).toEqual(['suspect-01']);
    expect(bundle.passwordFolders).toEqual([{
      id: 'folder-secret',
      code: 'HS-02',
      title: 'Hồ sơ mật',
    }]);
  });

  it('keeps the device and app of a document only when the folder is a device', () => {
    const evidence = (id: string, folder: string) => ({
      id, code: id.toUpperCase(), folder, stage: 0, type: 'document', title: id, summary: '',
      documentTypeLabel: '', timestampLabel: '', contentMarkdown: '', isNew: true, app: 'mail', assets: [],
    });
    const bundle = mapServerViewToPlayerSessionBundle({
      sessionId: 's', stage: 0, score: 0, done: false, board: {}, stageTitle: '',
      case: { id: 'c', code: 'C', title: 'C', stageCount: 1, intro: [], uiAssets: { intro: [], transitions: [], ending: [] } },
      folders: [],
      people: [],
      devices: [{ id: 'tb01', code: 'TB-01', title: 'Điện thoại', device: 'phone', locked: false }],
      progress: { viewed: 0, total: 2 },
      evidence: [evidence('ev001', 'tb01'), evidence('ev002', 'hs01')],
      task: null, recaps: [], ending: null,
    } as unknown as ServerView);

    expect(bundle.devices).toHaveLength(1);
    expect(bundle.evidenceItems[0]).toMatchObject({ deviceId: 'tb01', app: 'mail' });
    expect(bundle.evidenceItems[1]).not.toHaveProperty('deviceId');
    expect(bundle.evidenceItems[1]).not.toHaveProperty('app');
  });

  it('preserves API asset references and maps camera evidence into scene cards', () => {
    const expires = Date.now() + 10 * 60 * 1000;
    const expiresAt = new Date(expires).toISOString();
    const assets = [1, 2, 3, 4].map((index) => ({
      assetId: `ev6-${index}`,
      category: 'scene' as const,
      deliveryType: 'private_signed' as const,
      deliveryUrl: `/api/sessions/session-01/assets/ev6-${index}?expires=${expires}&token=${'a'.repeat(64)}`,
      expiresAt,
      altText: `Camera image ${index}`,
    }));
    const serverView: ServerView = {
      sessionId: 'session-01',
      stage: 0,
      score: 1000,
      done: false,
      board: {},
      stageTitle: 'Mission 1',
      case: {
        id: 'case-next',
        code: 'NEXT',
        title: 'Case Next',
        stageCount: 1,
        intro: [],
        uiAssets: { intro: [], transitions: [], ending: [] },
      },
      folders: [],
      people: [],
      progress: { viewed: 0, total: 2 },
      evidence: [
        {
          id: 'evidence-camera',
          code: 'EV06',
          folder: 'records',
          stage: 0,
          type: 'camera',
          title: 'Camera extract',
          template: 'mau-camera-giam-sat',
          summary: 'Camera frames',
          documentTypeLabel: 'Camera',
          timestampLabel: 'Today',
          contentMarkdown: 'Camera images',
          isNew: true,
          assets,
        },
        {
          id: 'character-victim',
          code: 'NV01',
          folder: 'characters',
          stage: 0,
          type: 'character',
          title: 'Victim',
          summary: 'Public profile',
          documentTypeLabel: 'Character profile',
          timestampLabel: 'Today',
          contentMarkdown: 'Profile facts',
          isNew: false,
          isVictim: true,
          assets: [],
        },
      ],
      task: null,
      recaps: [],
      ending: null,
    };

    const bundle = mapServerViewToPlayerSessionBundle(serverView);
    const evidence = bundle.evidenceItems[0];

    expect(evidence?.status).toBe('NEW');
    if (!evidence || evidence.status === 'LOCKED') throw new Error('Expected unlocked camera evidence');
    expect(evidence?.category).toBe('scene_photos');
    expect(evidence.assets).toEqual(assets);
    expect(evidence.assets).not.toBe(assets);
    const character = bundle.evidenceItems[1];
    if (!character || character.status === 'LOCKED') {
      throw new Error('Expected unlocked character evidence');
    }
    expect(character.isVictim).toBe(true);
    expect(bundle.session.caseId).toBe('case-next');
  });
});

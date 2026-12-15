import { describe, expect, it } from 'vitest';
import {
  mapServerViewToPlayerSessionBundle,
  type ServerView,
} from '@/services/playerSessionRepository';

describe('server session asset mapping', () => {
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

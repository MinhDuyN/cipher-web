import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  earliestAssetExpiry,
  mapServerViewToPlayerSessionBundle,
  withRefreshedAssets,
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
    expect(bundle.sealedFolders).toEqual([]);
  });

  it('keeps non-password paper dossier folders sealed and maps progress and stats', () => {
    const serverView: ServerView = {
      sessionId: 's-envelopes',
      stage: 0,
      score: 1000,
      done: false,
      board: {},
      stageTitle: 'Chặng 1',
      stats: { startedAt: 1000, finishedAt: null, wrongCount: 1, hintsUsed: 0 },
      case: {
        id: 'c-env',
        code: 'ENV',
        title: 'Envelope Case',
        stageCount: 2,
        intro: [],
        uiAssets: { intro: [], transitions: [], ending: [] },
      },
      folders: [
        { id: 'characters', code: 'NV', title: 'Nhân vật', sealed: 3, supplement: false, requiresPassword: false, passwordUnlocked: true },
        { id: 'hs01', code: 'HS-01', title: 'Hiện trường', sealed: 4, supplement: true, requiresPassword: false, passwordUnlocked: true },
        { id: 'tb02', code: 'TB-02', title: 'Laptop', device: 'laptop', sealed: 2, supplement: false, requiresPassword: false, passwordUnlocked: true },
        { id: 'hs02', code: 'HS-02', title: 'Túi khóa', sealed: 1, supplement: false, requiresPassword: true, passwordUnlocked: false },
      ],
      people: [],
      progress: { viewed: 2, total: 10 },
      evidence: [],
      task: null,
      recaps: [],
      ending: null,
    };

    const bundle = mapServerViewToPlayerSessionBundle(serverView);
    expect(bundle.sealedFolders).toEqual([
      { id: 'hs01', code: 'HS-01', title: 'Hiện trường', sealed: 4, supplement: true },
    ]);
    expect(bundle.gameFlow?.progress).toEqual({ viewed: 2, total: 10 });
    expect(bundle.gameFlow?.stats).toEqual({ startedAt: 1000, finishedAt: null, wrongCount: 1, hintsUsed: 0 });
  });

  it('maps verdict, timeline, fill, excerpt tasks and forwards structured answer payloads', async () => {
    const fetchMock = vi.fn().mockImplementation(async () =>
      new Response(JSON.stringify({}), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    try {
      await gameApi.answer('s-p2', {
        taskId: 't-verdict',
        verdicts: { c1: 'proven' },
        placements: { s1: 'k1' },
        fields: { item: 'Chìa khóa' },
      });
      expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string)).toEqual({
        taskId: 't-verdict',
        verdicts: { c1: 'proven' },
        placements: { s1: 'k1' },
        fields: { item: 'Chìa khóa' },
      });
    } finally {
      vi.unstubAllGlobals();
    }

    const base: ServerView = {
      sessionId: 's-p2',
      stage: 0,
      score: 1000,
      done: false,
      board: {},
      stageTitle: 'Chặng 1',
      penalty: { wrong: 150, wrongEvidence: 50, hint: 50 },
      case: {
        id: 'c-p2',
        code: 'P2',
        title: 'Phase 2',
        stageCount: 1,
        intro: [],
        uiAssets: { intro: [], transitions: [], ending: [] },
      },
      folders: [],
      people: [],
      progress: { viewed: 0, total: 0 },
      evidence: [],
      task: {
        id: 't-verdict',
        type: 'verdict',
        question: 'Đóng dấu',
        index: 1,
        count: 1,
        verdict: { formCode: 'RS-03', claims: [{ id: 'c1', text: 'A' }] },
        statement: null,
        requiresPassword: false,
        passwordUnlocked: false,
        requiresEvidence: false,
        minEvidence: 0,
        requiresSuspect: false,
        hints: [],
        hintsLeft: 0,
      },
      recaps: [],
      ending: null,
    };

    const bundle = mapServerViewToPlayerSessionBundle(base);
    expect(bundle.gameFlow?.task?.verdict).toEqual({ formCode: 'RS-03', claims: [{ id: 'c1', text: 'A' }] });
    expect(bundle.gameFlow?.task?.wrongPenalty).toBe(50);

    const excerptBundle = mapServerViewToPlayerSessionBundle({
      ...base,
      task: {
        ...base.task!,
        id: 't-excerpt',
        type: 'excerpt',
        verdict: undefined,
        excerpts: [{ id: 'e1', source: 'EV001', quote: 'Câu A' }],
      },
    });
    expect(excerptBundle.gameFlow?.task?.excerpts).toEqual([{ id: 'e1', source: 'EV001', quote: 'Câu A' }]);
    expect(excerptBundle.gameFlow?.task?.wrongPenalty).toBe(150);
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

describe('làm mới địa chỉ ảnh', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  const asset = (assetId: string, expires: number) => ({
    assetId,
    category: 'scene' as const,
    deliveryType: 'private_signed' as const,
    deliveryUrl: `/api/sessions/s1/assets/${assetId}?expires=${expires}&token=${'a'.repeat(64)}`,
    expiresAt: new Date(expires).toISOString(),
    altText: assetId,
  });
  const view = (expires: number, patch: Partial<ServerView> = {}) => ({
    sessionId: 's1', stage: 0, score: 900, done: false, board: {}, stageTitle: 'Chặng một',
    case: {
      id: 'c', code: 'C', title: 'C', stageCount: 1, intro: [],
      uiAssets: { intro: [], transitions: [], ending: [asset('ending-1', expires + 1000)] },
    },
    folders: [], people: [], progress: { viewed: 0, total: 1 },
    evidence: [{
      id: 'ev001', code: 'EV001', folder: 'hs01', stage: 0, type: 'photo', title: 'Ảnh', summary: '',
      documentTypeLabel: '', timestampLabel: '', contentMarkdown: '', isNew: true,
      assets: [asset('ev1-1', expires)],
    }],
    task: null, recaps: [], ending: null,
    ...patch,
  }) as unknown as ServerView;

  it('lấy địa chỉ mới từ máy chủ mà không ghi vào bộ nhớ trình duyệt', async () => {
    const localStorage = { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn() };
    const later = Date.now() + 60 * 60 * 1000;
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(view(later)), { status: 200 }));
    vi.stubGlobal('window', { localStorage });
    vi.stubGlobal('fetch', fetchMock);
    vi.resetModules();
    const { playerSessionRepository } = await import('@/services/playerSessionRepository');

    const fresh = await playerSessionRepository.refreshAssets?.('s1');

    expect(fresh?.sessionId).toBe('s1');
    expect(fresh?.evidence.ev001).toEqual([asset('ev1-1', later)]);
    expect(fresh?.uiAssets.ending).toEqual([asset('ending-1', later + 1000)]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/api/sessions/s1', expect.not.objectContaining({ method: 'POST' }));
    expect(localStorage.setItem).not.toHaveBeenCalled();
    expect(localStorage.removeItem).not.toHaveBeenCalled();
  });

  it('chỉ thay địa chỉ ảnh, bỏ qua khi phiên đã khác', () => {
    const soon = Date.now() + 60_000;
    const later = soon + 60 * 60 * 1000;
    const bundle = mapServerViewToPlayerSessionBundle(view(soon));
    expect(earliestAssetExpiry(bundle)).toBe(soon);

    const fresh = {
      sessionId: 's1',
      evidence: { ev001: [asset('ev1-1', later)] },
      uiAssets: { intro: [], transitions: [], ending: [] },
    };
    const updated = withRefreshedAssets(bundle, fresh);
    const item = updated.evidenceItems[0];
    if (!item || item.status === 'LOCKED') throw new Error('Expected unlocked evidence');
    expect(item.assets).toEqual(fresh.evidence.ev001);
    expect({ ...item, assets: null }).toEqual({ ...bundle.evidenceItems[0], assets: null });
    // Danh sách ảnh kết rỗng không được xóa ảnh kết đang có.
    expect(updated.gameFlow).toEqual(bundle.gameFlow);
    expect(updated.boardState).toBe(bundle.boardState);
    expect(withRefreshedAssets(bundle, { ...fresh, sessionId: 's2' })).toBe(bundle);
  });
});

describe('lỗi mạng', () => {
  afterEach(() => vi.unstubAllGlobals());

  const load = (respond: () => Promise<Response>) => {
    vi.stubGlobal('fetch', vi.fn(respond));
    return gameApi.load('s1').then(
      () => { throw new Error('Đáng lẽ phải lỗi'); },
      (error: unknown) => error,
    );
  };
  const html = (status: number) => async () =>
    new Response('<!DOCTYPE html><html></html>', { status, headers: { 'content-type': 'text/html' } });

  it('mất mạng thì báo bằng tiếng Việt', async () => {
    expect(await load(async () => { throw new TypeError('Failed to fetch'); })).toMatchObject({
      name: 'GameApiError',
      status: 0,
      message: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
    });
  });

  it.each([502, 404])('trang HTML %i có mã 0, để không xóa ván đang lưu', async (status) => {
    expect(await load(html(status))).toMatchObject({
      name: 'GameApiError',
      status: 0,
      message: 'Máy chủ chưa sẵn sàng. Bạn thử lại sau ít phút.',
    });
  });

  it('lỗi 404 dạng JSON giữ mã và câu chữ của máy chủ', async () => {
    expect(
      await load(async () => new Response(JSON.stringify({ error: 'Không tìm thấy phiên chơi' }), { status: 404 })),
    ).toMatchObject({ name: 'GameApiError', status: 404, message: 'Không tìm thấy phiên chơi' });
  });

  it('hủy yêu cầu thì ném lại đúng lỗi hủy, cả khi đang đọc phản hồi', async () => {
    const aborted = new DOMException('Aborted', 'AbortError');
    expect(await load(async () => { throw aborted; })).toBe(aborted);
    expect(
      await load(async () => ({ ok: true, status: 200, json: async () => { throw aborted; } }) as unknown as Response),
    ).toBe(aborted);
  });
});

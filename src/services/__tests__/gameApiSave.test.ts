import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gameApi } from '@/services/gameApi';

const view = (save?: string) => ({ sessionId: 's1', score: 900, case: { id: 'vu-a' }, ...(save ? { save } : {}) });

describe('giữ tiến trình khi máy chủ mất dữ liệu', () => {
  let store: Map<string, string>;
  let calls: string[];
  let replies: [number, unknown][];

  beforeEach(() => {
    store = new Map();
    calls = [];
    replies = [];
    vi.stubGlobal('window', {
      localStorage: {
        get length() { return store.size; },
        key: (index: number) => [...store.keys()][index] ?? null,
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
      },
    });
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      calls.push(`${url} ${typeof init?.body === 'string' ? init.body : ''}`.trim());
      const [status, data] = replies.shift()!;
      return new Response(JSON.stringify(data), { status });
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('gửi lại bản lưu mới nhất rồi làm lại đúng việc vừa rồi', async () => {
    replies = [[200, view('cũ')], [200, view('mới')]];
    await gameApi.load('s1');
    await gameApi.load('s1');
    calls.length = 0;
    replies = [[404, { error: 'Không tìm thấy phiên chơi' }], [200, view('mới')], [200, view('sau')]];
    await gameApi.search('s1', 'nắng mai');
    expect(calls).toEqual([
      '/api/sessions/s1/search {"query":"nắng mai"}',
      '/api/sessions/s1/restore {"save":"mới"}',
      '/api/sessions/s1/search {"query":"nắng mai"}',
    ]);
    expect(store.get('cipher:save:vu-a')).toContain('sau');
  });

  it('không có bản lưu, hoặc bản lưu của ván khác, thì báo mất phiên như cũ', async () => {
    replies = [[200, view('x')], [404, { error: 'Không tìm thấy phiên chơi' }]];
    await gameApi.load('s1');
    await expect(gameApi.load('s2')).rejects.toMatchObject({ status: 404 });
    expect(calls).toHaveLength(2);
  });

  it('bản lưu hỏng thì là mất phiên; máy chủ lỗi thì giữ lại để thử sau', async () => {
    replies = [[200, view('x')], [404, {}], [400, { error: 'Bản lưu không dùng được' }], [404, {}], [500, {}]];
    await gameApi.load('s1');
    await expect(gameApi.load('s1')).rejects.toMatchObject({ status: 404 });
    await expect(gameApi.load('s1')).rejects.toMatchObject({ status: 500 });
    expect(store.size).toBe(1);
  });
});

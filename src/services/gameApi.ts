// Mọi hàm trả về toàn bộ trạng thái mới: FE chỉ cần setState rồi render lại.
async function call<T = GameView>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, body === undefined ? undefined
    : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export interface Page { text?: string; src?: string; messages?: { from: string; time: string; text: string }[] }
export interface Evidence { id: string; code: string; folder: string; type: string; title: string; pages: Page[]; isNew: boolean }
export interface GameView {
  sessionId: string; stage: number; score: number; done: boolean; board: Record<string, unknown>;
  case: { id: string; code: string; title: string; stageCount: number; intro: { speaker: string; text: string }[] };
  people: { id: string; name: string; role: string; victim?: boolean }[];
  folders: { id: string; code: string; title: string; sealed: number; supplement: boolean }[];
  evidence: Evidence[];
  progress: { viewed: number; total: number };
  task: null | {
    id: string; type: 'choice' | 'person' | 'confront'; question: string; index: number; count: number;
    options?: { id: string; label: string }[];
    statement: null | { index: number; count: number; personId: string; text: string; source: string };
    hints: string[]; hintsLeft: number;
  };
  recaps: { title: string; outro: string; explain: string }[];
  ending: null | { title: string; text: string }[];
  result?: { correct: boolean; stageCleared?: number };
}

const s = (id: string) => `/api/sessions/${id}`;
export const gameApi = {
  cases: () => call<{ id: string; code: string; title: string; place: string; cover: string; releaseAt: string | null; open: boolean }[]>('/api/cases'),
  start: (caseId: string) => call('/api/sessions', { caseId }),
  load: (id: string) => call(s(id)),
  open: (id: string, folderId: string) => call(`${s(id)}/open`, { folderId }),
  view: (id: string, evidenceId: string) => call(`${s(id)}/view`, { evidenceId }),
  hint: (id: string) => call(`${s(id)}/hint`, {}),
  answer: (id: string, a: { taskId: string; choice?: string; statement?: number; evidenceId?: string }) => call(`${s(id)}/answer`, a),
  saveBoard: (id: string, board: Record<string, unknown>) => call(`${s(id)}/board`, { board }),
};

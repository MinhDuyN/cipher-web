// Luật chơi. Đáp án chỉ nằm ở server, client chỉ nhận view().
export class GameError extends Error {}
const must = (ok, msg) => { if (!ok) throw new GameError(msg); };

export const newState = (c) => ({ stage: 0, task: 0, statement: 0, score: c.startScore ?? 1000,
  revealed: [], viewed: [], hints: {}, board: {}, passwords: {}, submissions: {}, done: false, lost: false });

const task = (c, s) => c.stages[s.stage].tasks[s.task];
const key = (c, s) => `${task(c, s).id}:${s.statement}`;
const available = (c, s) => c.evidence.filter(e => e.stage <= s.stage);
const people = (c, s) => c.people.filter(p => p.stage <= s.stage);
const deduct = (s, amount) => {
  s.score = Math.max(0, s.score - amount);
  if (s.score === 0) s.lost = true;
};

export function view(c, s) {
  const t = s.done ? null : task(c, s);
  if (s.lost) s.done = false;
  const st = t?.type === 'confront' ? t.statements[s.statement] : null;
  const hints = t ? (st ?? t).hints ?? [] : [];
  const used = t ? s.hints[key(c, s)] ?? 0 : 0;
  return {
    case: { id: c.id, code: c.code, title: c.title, stageCount: c.stages.length, intro: c.intro },
    stage: s.stage, score: s.score, done: s.done, lost: s.lost ?? false, board: s.board,
    people: people(c, s),
    folders: c.folders.map(f => {
      const all = available(c, s).filter(e => e.folder === f.id);
      const sealed = all.filter(e => !s.revealed.includes(e.id)).length;
      return { ...f, sealed, supplement: sealed > 0 && sealed < all.length };
    }).filter(f => f.sealed > 0),
    evidence: available(c, s).filter(e => s.revealed.includes(e.id))
      .map(e => ({ ...e, isNew: !s.viewed.includes(e.id) })),
    progress: { viewed: s.viewed.length, total: available(c, s).length },
    stageTitle: c.stages[s.stage]?.title ?? '',
    stageLeadIn: s.done ? null : (c.stages[s.stage]?.leadIn ?? null),
    task: t && {
      id: t.id, type: t.type, question: t.question, index: s.task + 1, count: c.stages[s.stage].tasks.length,
      options: t.type === 'choice' ? t.options
        : t.type === 'person' ? people(c, s).filter(p => !p.victim).map(p => ({ id: p.id, label: p.name })) : undefined,
      statement: st && { index: s.statement + 1, count: t.statements.length, personId: t.person, text: st.text, source: st.source },
      requiresEvidence: Boolean(t.submitEvidence),
      minEvidence: t.submitEvidence?.min ?? 0,
      hints: hints.slice(0, used), hintsLeft: hints.length - used,
    },
    recaps: c.stages.slice(0, s.done ? c.stages.length : s.stage)
      .map(({ title, outro, explain }) => ({ title, outro, explain })),
    ending: s.done ? c.ending : null,
  };
}

export const actions = {
  unlock(c, s, { password }) {
    const t = task(c, s);
    must(t.password, 'Nhiệm vụ này không yêu cầu mật khẩu');
    must(typeof password === 'string' && password === t.password, 'Mật khẩu không đúng');
    s.passwords[t.id] = true;
    return { unlocked: true };
  },
  open(c, s, { folderId }) {
    for (const e of available(c, s))
      if (e.folder === folderId && !s.revealed.includes(e.id)) s.revealed.push(e.id);
  },
  view(c, s, { evidenceId }) {
    must(s.revealed.includes(evidenceId), 'Tài liệu chưa được mở');
    if (!s.viewed.includes(evidenceId)) s.viewed.push(evidenceId);
  },
  hint(c, s) {
    must(!s.done, 'Vụ án đã kết thúc');
    must(!s.lost, 'Điều tra đã kết thúc do hết điểm');
    const t = task(c, s);
    const list = (t.type === 'confront' ? t.statements[s.statement] : t).hints ?? [];
    const k = key(c, s), used = s.hints[k] ?? 0;
    must(used < list.length, 'Hết gợi ý');
    s.hints[k] = used + 1;
    deduct(s, c.penalty?.hint ?? 100);
    return s.lost ? { lost: true } : {};
  },
  answer(c, s, { taskId, statement, choice, evidenceId }) {
    must(!s.done, 'Vụ án đã kết thúc');
    must(!s.lost, 'Điều tra đã kết thúc do hết điểm');
    const t = task(c, s);
    // chặn bấm đúp / tab cũ trả lời nhầm câu
    must(t.id === taskId && (t.type !== 'confront' || statement === s.statement + 1), 'Câu hỏi đã thay đổi, hãy tải lại');
    must(!t.submitEvidence, 'Nhiệm vụ này yêu cầu nộp đáp án và chứng cứ');
    let correct;
    if (t.type === 'confront') {
      must(s.revealed.includes(evidenceId), 'Tài liệu chưa được mở');
      correct = t.statements[s.statement].answer.includes(evidenceId);
    } else {
      must(typeof choice === 'string', 'Thiếu đáp án');
      correct = t.answer === choice;
    }
    if (!correct) {
      deduct(s, t.type === 'confront' ? c.penalty?.wrongEvidence ?? 50 : c.penalty?.wrong ?? 250);
      const wrongMessage = (t.type === 'confront' ? t.statements[s.statement]?.wrongMessage : t.wrongMessage)
        ?? c.stages[s.stage]?.wrongMessage;
      return {
        correct,
        ...(s.lost ? { lost: true } : {}),
        ...(wrongMessage ? { wrongMessage } : {}),
      };
    }
    s.score += 200;
    if (t.type === 'confront' && ++s.statement < t.statements.length) return { correct };
    s.statement = 0;
    if (++s.task < c.stages[s.stage].tasks.length) return { correct };
    s.task = 0;
    const stageCleared = s.stage;
    if (stageCleared === c.stages.length - 1) s.done = true; else s.stage++;
    return { correct, stageCleared };
  },
  submit(c, s, { taskId, choice, evidenceIds }) {
    must(!s.done, 'Vụ án đã kết thúc');
    must(!s.lost, 'Điều tra đã kết thúc do hết điểm');
    const t = task(c, s);
    must(t.id === taskId && t.submitEvidence, 'Câu hỏi này không yêu cầu nộp chứng cứ');
    if (t.answer !== undefined) must(typeof choice === 'string', 'Thiếu đáp án');
    must(Array.isArray(evidenceIds) && evidenceIds.length <= 2, 'Chỉ được nộp tối đa 2 chứng cứ');
    for (const id of evidenceIds) must(s.revealed.includes(id), 'Tài liệu chưa được mở');
    must(evidenceIds.length >= (t.submitEvidence.min ?? 1), 'Chưa đủ chứng cứ');
    const choiceCorrect = t.answer === undefined || t.answer === choice;
    const evidenceCorrect = (t.submitEvidence.ids ?? []).every(id => evidenceIds.includes(id)) &&
      evidenceIds.length === (t.submitEvidence.ids ?? []).length;
    const correct = choiceCorrect && evidenceCorrect;
    if (!correct) {
      deduct(s, c.penalty?.wrongEvidence ?? 50);
      const wrongMessage = t.wrongMessage ?? c.stages[s.stage]?.wrongMessage;
      return {
        correct,
        ...(s.lost ? { lost: true } : {}),
        ...(wrongMessage ? { wrongMessage } : {}),
      };
    }
    s.submissions[t.id] = evidenceIds;
    s.score += 200;
    s.statement = 0;
    if (++s.task < c.stages[s.stage].tasks.length) return { correct, submitted: true };
    s.task = 0;
    const stageCleared = s.stage;
    if (stageCleared === c.stages.length - 1) s.done = true; else s.stage++;
    return { correct, submitted: true, stageCleared };
  },
  board(c, s, { board }) {
    must(board && typeof board === 'object' && JSON.stringify(board).length < 20000, 'Bàn không hợp lệ');
    s.board = board;
  },
};

// Luật chơi. Đáp án chỉ nằm ở server, client chỉ nhận view().
export class GameError extends Error {}
const must = (ok, msg) => { if (!ok) throw new GameError(msg); };

export const newState = (c) => ({ stage: 0, task: 0, statement: 0, score: c.startScore ?? 1000,
  revealed: [], viewed: [], hints: {}, board: {}, passwords: {}, submissions: {}, done: false, lost: false });

const task = (c, s) => c.stages[s.stage].tasks[s.task];
const key = (c, s) => `${task(c, s).id}:${s.statement}`;
const available = (c, s) => c.evidence.filter(e => e.stage <= s.stage);
// Mức trừ của vụ án, hoặc mức mặc định. Client chỉ dùng để báo trước cho người chơi.
const penaltyOf = (c) => ({
  wrong: c.penalty?.wrong ?? 250,
  wrongEvidence: c.penalty?.wrongEvidence ?? 50,
  hint: c.penalty?.hint ?? 100,
});
const people = (c, s) => c.people.filter(p => p.stage <= s.stage);
const deduct = (s, amount) => {
  s.score = Math.max(0, s.score - amount);
  if (s.score === 0) s.lost = true;
};
const advanceTask = (c, s) => {
  s.statement = 0;
  if (++s.task < c.stages[s.stage].tasks.length) return {};
  s.task = 0;
  const stageCleared = s.stage;
  if (stageCleared === c.stages.length - 1) s.done = true;
  else s.stage++;
  return { stageCleared };
};

// Folder là thiết bị vẫn phải còn sau khi đã mở hết, nên gửi riêng. Case không có thiết bị thì không có field này.
const devicesOf = (c, s) => {
  const devices = c.folders
    .filter(f => f.device && available(c, s).some(e => e.folder === f.id))
    .map(f => ({
      id: f.id, code: f.code, title: f.title, device: f.device,
      ...(f.description ? { description: f.description } : {}),
      locked: Boolean(f.password) && !s.passwords[`folder:${f.id}`],
    }));
  return devices.length > 0 ? { devices } : {};
};

// Đáp án và lời giải thích từng câu. Chỉ gọi cho chặng đã xong.
const reviewsOf = (c, stage, stageIndex) => {
  const evidenceNames = (ids) => ids
    .map(id => c.evidence.find(e => e.id === id && e.stage <= stageIndex))
    .filter(Boolean).map(e => `${e.code} ${e.title}`);
  const personName = (id) => c.people.find(p => p.id === id)?.name;
  return stage.tasks.flatMap(t => {
    if (t.type === 'confront') return t.statements.map(st => {
      const names = evidenceNames(st.answer);
      return {
        question: `${personName(t.person) ?? 'Người khai'} khai: “${st.text}”`,
        conclusion: 'Lời khai này không đúng.',
        ...(names.length > 0 ? { proof: `Bác được bằng${names.length > 1 ? ' một trong các tài liệu' : ''}: ${names.join('; ')}` } : {}),
        explain: st.explain ?? t.explain,
      };
    });
    const choice = t.type === 'person' ? personName(t.answer) : t.options?.find(o => o.id === t.answer)?.label;
    const conclusion = [personName(t.suspectAnswer), choice].filter(Boolean).join(': ');
    const names = evidenceNames(t.submitEvidence?.ids ?? []);
    return [{
      question: t.question,
      ...(conclusion ? { conclusion } : {}),
      ...(names.length > 0 ? { proof: `Chứng cứ: ${names.join('; ')}` } : {}),
      explain: t.explain,
    }];
  });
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
    penalty: penaltyOf(c),
    people: people(c, s),
    folders: c.folders.map(f => {
      const all = available(c, s).filter(e => e.folder === f.id);
      const sealed = all.filter(e => !s.revealed.includes(e.id)).length;
      return {
        id: f.id, code: f.code, title: f.title,
        ...(f.description ? { description: f.description } : {}),
        ...(f.passwordHint ? { passwordHint: f.passwordHint } : {}),
        sealed,
        supplement: sealed > 0 && sealed < all.length,
        requiresPassword: Boolean(f.password),
        ...(f.password ? { passwordLength: f.password.length, lock: f.lock ?? 'keypad' } : {}),
        passwordUnlocked: !f.password || Boolean(s.passwords[`folder:${f.id}`]),
      };
    }).filter(f => f.sealed > 0),
    ...devicesOf(c, s),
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
      requiresPassword: Boolean(t.password) || t.type === 'password',
      passwordUnlocked: Boolean(s.passwords[t.id]),
      requiresEvidence: Boolean(t.submitEvidence),
      // chấm đúng y tập ids nên client phải biết cần nộp mấy chứng cứ, có hỏi nghi phạm không
      minEvidence: t.submitEvidence?.ids?.length ?? t.submitEvidence?.min ?? 0,
      requiresSuspect: t.suspectAnswer !== undefined,
      hints: hints.slice(0, used), hintsLeft: hints.length - used,
    },
    recaps: c.stages.slice(0, s.done ? c.stages.length : s.stage)
      .map((stage, index) => ({
        title: stage.title, outro: stage.outro, explain: stage.explain, reviews: reviewsOf(c, stage, index),
      })),
    ending: s.done ? c.ending : null,
  };
}

export const actions = {
  unlock(c, s, { password, folderId }) {
    if (folderId !== undefined) {
      const folder = c.folders.find(f => f.id === folderId);
      must(folder?.password, 'Hồ sơ này không yêu cầu mật khẩu');
      must(typeof password === 'string' && password === folder.password, 'Mật khẩu không đúng');
      s.passwords[`folder:${folder.id}`] = true;
      return { unlocked: true, folderId };
    }

    must(!s.done && !s.lost, 'Điều tra đã kết thúc');
    const t = task(c, s);
    const expectedPassword = t?.password ?? (t?.type === 'password' ? t.answer : undefined);
    must(typeof expectedPassword === 'string' && expectedPassword.length > 0, 'Nhiệm vụ này không yêu cầu mật khẩu');
    must(typeof password === 'string' && password === expectedPassword, 'Mật khẩu không đúng');
    s.passwords[t.id] = true;
    if (t.type === 'password') {
      s.score += 200;
      return { correct: true, ...advanceTask(c, s) };
    }
    return { unlocked: true };
  },
  open(c, s, { folderId }) {
    const folder = c.folders.find(f => f.id === folderId);
    must(folder, 'Không tìm thấy hồ sơ');
    must(!folder.password || s.passwords[`folder:${folder.id}`], 'Cần nhập mật khẩu để mở hồ sơ');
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
    deduct(s, penaltyOf(c).hint);
    return s.lost ? { lost: true } : {};
  },
  answer(c, s, { taskId, statement, choice, evidenceId }) {
    must(!s.done, 'Vụ án đã kết thúc');
    must(!s.lost, 'Điều tra đã kết thúc do hết điểm');
    const t = task(c, s);
    // chặn bấm đúp / tab cũ trả lời nhầm câu
    must(t.id === taskId && (t.type !== 'confront' || statement === s.statement + 1), 'Câu hỏi đã thay đổi, hãy tải lại');
    must(t.type !== 'password', 'Nhiệm vụ này yêu cầu mật khẩu');
    must(!t.password || s.passwords[t.id], 'Cần mở khóa nhiệm vụ bằng mật khẩu');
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
      deduct(s, t.type === 'confront' ? penaltyOf(c).wrongEvidence : penaltyOf(c).wrong);
      return {
        correct,
        ...(s.lost ? { lost: true } : {}),
      };
    }
    const explain = t.type === 'confront'
      ? (t.statements[s.statement]?.explain ?? t.explain)
      : t.explain;
    s.score += 200;
    if (t.type === 'confront' && ++s.statement < t.statements.length) {
      return { correct, ...(explain ? { explain } : {}) };
    }
    return { correct, ...(explain ? { explain } : {}), ...advanceTask(c, s) };
  },
  submit(c, s, { taskId, choice, suspectId, evidenceIds, optionalNote }) {
    must(!s.done, 'Vụ án đã kết thúc');
    must(!s.lost, 'Điều tra đã kết thúc do hết điểm');
    const t = task(c, s);
    must(t.id === taskId && t.submitEvidence, 'Câu hỏi này không yêu cầu nộp chứng cứ');
    must(!t.password || s.passwords[t.id], 'Cần mở khóa nhiệm vụ bằng mật khẩu');
    if (t.answer !== undefined) must(typeof choice === 'string', 'Thiếu đáp án');
    must(Array.isArray(evidenceIds) && evidenceIds.length <= 2, 'Chỉ được nộp tối đa 2 chứng cứ');
    const suspectCorrect = t.suspectAnswer === undefined ||
      (typeof suspectId === 'string' && suspectId === t.suspectAnswer);
    for (const id of evidenceIds) must(s.revealed.includes(id), 'Tài liệu chưa được mở');
    must(evidenceIds.length >= (t.submitEvidence.min ?? 1), 'Chưa đủ chứng cứ');
    const choiceCorrect = t.answer === undefined || t.answer === choice;
    const evidenceCorrect = (t.submitEvidence.ids ?? []).every(id => evidenceIds.includes(id)) &&
      evidenceIds.length === (t.submitEvidence.ids ?? []).length;
    const correct = choiceCorrect && suspectCorrect && evidenceCorrect;
    if (!correct) {
      deduct(s, penaltyOf(c).wrongEvidence);
      return {
        correct,
        ...(s.lost ? { lost: true } : {}),
      };
    }
    const explain = t.explain;
    s.submissions[t.id] = { choice, suspectId, evidenceIds, optionalNote };
    s.score += 200;
    return { correct, submitted: true, ...(explain ? { explain } : {}), ...advanceTask(c, s) };
  },
  board(c, s, { board }) {
    must(board && typeof board === 'object' && JSON.stringify(board).length < 20000, 'Bàn không hợp lệ');
    s.board = board;
  },
};

// Luật chơi. Đáp án chỉ nằm ở server, client chỉ nhận view().
export class GameError extends Error {}
const must = (ok, msg) => { if (!ok) throw new GameError(msg); };

export const newState = (c) => ({ stage: 0, task: 0, statement: 0, score: c.startScore ?? 1000,
  revealed: [], viewed: [], hints: {}, board: {}, passwords: {}, submissions: {}, done: false, lost: false,
  endingId: null, startedAt: Date.now(), finishedAt: null, wrongCount: 0, hintsUsed: 0 });

const task = (c, s) => c.stages[s.stage].tasks[s.task];
const key = (c, s) => `${task(c, s).id}:${s.statement}`;
const hintsOf = (c, s) => {
  const t = s.done ? null : task(c, s);
  return t ? (t.type === 'confront' ? t.statements[s.statement] : t).hints ?? [] : [];
};
// Gợi ý kiểu mới nằm trong lời người quen hoặc trong một trang tìm được, không phải một dòng chữ.
const isLead = (hint) => typeof hint === 'object';
const openLeads = (c, s) => hintsOf(c, s)
  .map((lead, index) => ({ lead, index }))
  .filter(({ lead, index }) => isLead(lead) && !(s.asked?.[key(c, s)] ?? []).includes(index));
const FILLER = new Set(('anh chi em oi a da vay ha hong khong co la thi ma gi nao sao duoc cai cho toi minh nguoi nay do '
  + 'cua va voi trong tren o ra vo noi biet hoi thu khanh phong nha roi luon cach lam').split(' '));
const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const wordsOf = (text) => [...new Set(plain(text).split(/[^a-z0-9]+/).filter(word => word.length > 1 && !FILLER.has(word)))];
const ASKS_FOR_HELP = /goi y|giup em|chi em voi|chi giup|bi qua/;
/** Phần câu người chơi gõ có mặt trong chữ của gợi ý, từ 0 tới 1. */
const overlap = (typed, text) => {
  const words = wordsOf(typed), target = new Set(wordsOf(text));
  return words.length === 0 ? 0 : words.filter(word => target.has(word)).length / words.length;
};
/** Câu gõ có chứa đúng một trong các cụm chữ này không. */
const says = (typed, phrases = []) => {
  const line = ` ${normalizeFillAnswer(typed)} `;
  return phrases.some(phrase => line.includes(` ${phrase} `));
};
const matchesAsk = (typed, lead) => lead.ask === typed || says(typed, lead.about)
  || (wordsOf(typed).length > 1 && overlap(typed, lead.ask) >= 0.6);
const QUESTION = /\?|\b(gi|sao|ai|dau|hong|khong|chua|nao|may|hay|phai|bao nhieu)\b/;
/** Lời đáp cho câu không dính tới gợi ý: theo chuyện được nhắc, theo chặng, và tránh lặp câu vừa nói. */
const chatBack = (c, s, talk, said, messages) => {
  const lastSaid = line => messages.findLastIndex(message => !message.me && message.text === line);
  const freshest = options => options.reduce((best, option) => (lastSaid(option[0]) < lastSaid(best[0]) ? option : best));
  const line = normalizeFillAnswer(said);
  const known = (c.topics ?? []).filter(topic => talk.says?.[topic.id]
    && (!topic.short || line.split(' ').length <= 6)
    && says((topic.skip ?? []).reduce((text, phrase) => ` ${text} `.replaceAll(` ${phrase} `, ' '), line), topic.match));
  // Gọi tên chính người đang nhắn thì chưa phải là hỏi về họ.
  const topic = known.find(entry => entry.id !== talk.own) ?? known[0];
  if (topic) {
    const open = talk.says[topic.id].filter(option => (option.from ?? 0) <= s.stage);
    const latest = Math.max(...open.map(option => option.from ?? 0));
    const options = open.filter(option => (option.from ?? 0) === latest).map(option => option.say);
    if (options.length > 0) {
      const pick = freshest(options);
      if (topic.social || lastSaid(pick[0]) < 0 || !talk.again) return pick;
      return [freshest(talk.again.map(text => [text]))[0]];
    }
  }
  const pool = QUESTION.test(said.includes('?') ? '?' : line) ? talk.small : talk.nod ?? talk.small;
  return freshest(pool.map(text => [text]));
};
/** free: chưa được mách lần nào. noticed: vừa được mách lần không mất điểm. paid: đã từng mất điểm. */
const leadState = (s) => ((s.hintsUsed ?? 0) > 0 ? 'paid' : s.freeLead ? 'noticed' : 'free');
const takeLead = (c, s, index) => {
  const k = key(c, s);
  s.asked = { ...s.asked, [k]: [...(s.asked?.[k] ?? []), index] };
  // Lần đầu được mách thì chưa trừ, để người chơi kịp biết luật.
  if (leadState(s) === 'free') {
    s.freeLead = true;
    return;
  }
  s.hintsUsed = (s.hintsUsed ?? 0) + 1;
  deduct(s, penaltyOf(c).hint);
};
const talksOf = (c, s) => (c.talk ?? []).filter(talk => talk.stages.includes(s.stage) || s.talk?.[talk.person]);
/** Vài câu gợi sẵn trong ô chat. Câu có ích nằm lẫn giữa mấy câu chuyện trò. */
const chipsOf = (chips = [], asks, messages = []) => {
  // Câu đầu là câu chào, nhắn rồi thì thôi.
  const [first, ...rest] = chips.slice(messages.length > 0 ? 1 : 0).filter(line => !messages.some(message => message.me && message.text === line));
  return [first, ...asks, ...rest].filter(Boolean).slice(0, 3);
};
const samePage = (a, b) => a.title === b.title;
/** Mấy câu nhiều người đang tìm: chuyện chung của chặng này, lẫn với chuyện đang cần biết. */
const searchIdeas = (c, s, leads) => {
  const seen = s.found ?? [];
  const [first, ...rest] = (c.web ?? []).filter(page => page.answers && page.stage === s.stage && !seen.some(entry => samePage(entry, page))).map(page => page.query);
  return [first, ...leads.filter(({ lead }) => lead.via === 'search').map(({ lead }) => lead.query), ...rest].filter(Boolean).slice(0, 4);
};
// Giờ của máy ở chặng này, cộng thêm mỗi tin một phút.
const clockAt = (c, s, extra) => {
  const clocks = c.folders.find(folder => folder.desktop)?.desktop.clocks ?? [];
  const [day = '', time = '00:00'] = (clocks[s.stage] ?? clocks.at(-1) ?? '').split(' ');
  const [hour, minute] = time.split(':').map(Number);
  const total = Math.min(hour * 60 + minute + extra, 23 * 60 + 59);
  return `${day} ${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
const available = (c, s) => c.evidence.filter(e => (e.epilogue ? Boolean(s.done) : e.stage <= s.stage));
// Mức trừ của vụ án, hoặc mức mặc định. Client chỉ dùng để báo trước cho người chơi.
const penaltyOf = (c) => ({
  wrong: c.penalty?.wrong ?? 250,
  wrongEvidence: c.penalty?.wrongEvidence ?? 50,
  hint: c.penalty?.hint ?? 100,
});
// Danh bạ chỉ biết những cuộc gọi đã xảy ra tới chặng hiện tại.
const withContact = (e, s) => {
  const { contact, ...rest } = e;
  if (!contact) return rest;
  const calls = (contact.calls ?? []).filter(call => call.stage <= s.stage).map(({ stage, ...call }) => call);
  const { phone, name, note } = contact;
  return { ...rest, templateData: { contact: { phone, ...(name ? { name } : {}), ...(note ? { note } : {}), calls } } };
};
const people = (c, s) => c.people.filter(p => p.stage <= s.stage);
// Điểm chỉ có trừ, trả lời đúng không được cộng.
const deduct = (s, amount) => {
  s.score = Math.max(0, s.score - amount);
};
const advanceTask = (c, s) => {
  s.statement = 0;
  if (++s.task < c.stages[s.stage].tasks.length) return {};
  s.task = 0;
  const stageCleared = s.stage;
  if (stageCleared === c.stages.length - 1) {
    s.done = true;
    s.finishedAt = Date.now();
    for (const e of c.evidence) {
      if (e.epilogue && !s.revealed.includes(e.id)) s.revealed.push(e.id);
    }
  } else {
    s.stage++;
  }
  return { stageCleared };
};

// Màn hình Windows chỉ được biết thông báo và việc cần làm của những chặng đã tới.
const desktopOf = (c, s, desktop) => {
  const clocks = desktop.clocks ?? [];
  const clock = clocks[s.done ? c.stages.length : s.stage] ?? clocks.at(-1);
  const goals = s.done ? [] : c.stages[s.stage]?.goals ?? [];
  return {
    user: desktop.user,
    ...(desktop.wallpaper ? { wallpaper: desktop.wallpaper } : {}),
    ...(clock ? { clock } : {}),
    goals,
    stage: s.stage,
    ...(desktop.chatUser ? { chatUser: desktop.chatUser } : {}),
    // Tài khoản của chủ cũ: chưa trả lời ra tên thì không gửi tên.
    ...(!s.done && s.stage === 0 && desktop.oldChat ? {
      oldChat: { name: s.task > 0 ? desktop.oldChat.name : desktop.oldChat.hidden, text: desktop.oldChat.text },
    } : {}),
    notices: (desktop.notices ?? []).filter(notice => notice.stage <= s.stage),
  };
};

// Folder là thiết bị vẫn phải còn sau khi đã mở hết, nên gửi riêng. Case không có thiết bị thì không có field này.
const devicesOf = (c, s) => {
  const hasItems = id => available(c, s).some(e => e.folder === id);
  const devices = c.folders
    // Mục nằm trong một máy khác thì hiện biểu tượng khóa từ đầu, dù chặng sau mới có đồ bên trong.
    .filter(f => f.device && (hasItems(f.id) || (f.within && hasItems(f.within))))
    .map(f => ({
      id: f.id, code: f.code, title: f.title, device: f.device,
      ...(f.description ? { description: f.description } : {}),
      locked: Boolean(f.password) && !s.passwords[`folder:${f.id}`],
      ...(f.within ? { within: f.within, app: f.app, ...(hasItems(f.id) ? {} : { pending: true }) } : {}),
      ...(f.desktop ? { desktop: desktopOf(c, s, f.desktop) } : {}),
    }));
  return devices.length > 0 ? { devices } : {};
};

const VERDICT_VALUES = new Set(['proven', 'refuted', 'unproven']);
const VERDICT_LABEL = {
  proven: 'Đã chứng minh',
  refuted: 'Bị bác bỏ',
  unproven: 'Chưa đủ căn cứ',
};
const PLAIN_VERDICT_LABEL = { proven: 'Chắc rồi', refuted: 'Không đúng', unproven: 'Chưa chắc' };

/** Chuẩn hóa câu trả lời điền tự do tiếng Việt: bỏ dấu, chữ thường, chuyển đ→d, gom khoảng trắng. */
export function normalizeFillAnswer(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Chuẩn hóa mật khẩu chữ/OSINT: bỏ dấu, chữ thường, bỏ khoảng trắng và dấu gạch. */
export function normalizePassword(value) {
  return normalizeFillAnswer(value).replace(/\s+/g, '');
}

const DEFAULT_ENDING_LABELS = {
  secret: 'Kết thúc bí mật',
  true: 'Kết thúc thật',
  bittersweet: 'Kết thúc dang dở',
  bad: 'Kết thúc xấu',
};

function getEndingEntries(c, endingId) {
  if (!endingId || !c.endings) return null;
  const raw = Array.isArray(c.endings)
    ? c.endings.find(item => item.id === endingId)
    : c.endings[endingId];
  if (!raw) return null;
  if (Array.isArray(raw)) return { id: endingId, label: DEFAULT_ENDING_LABELS[endingId] ?? endingId, tone: endingId, entries: raw };
  return {
    id: raw.id ?? endingId,
    label: raw.label ?? DEFAULT_ENDING_LABELS[endingId] ?? endingId,
    tone: raw.tone ?? endingId,
    entries: raw.entries ?? [],
  };
}

function resolveEndingId(c, s, t, { suspectCorrect, evidenceCorrect, choiceCorrect }) {
  if (!c.endings) return null;
  if (!suspectCorrect) return 'bad';
  const maxWrong = c.trueEndingMaxWrong ?? 3;
  if (!evidenceCorrect || !choiceCorrect || (s.wrongCount ?? 0) > maxWrong) return 'bittersweet';
  if (c.secretEndingFolder && s.passwords[`folder:${c.secretEndingFolder}`]) return 'secret';
  return 'true';
}

// Đáp án và lời giải thích từng câu. Chỉ gọi cho chặng đã xong.
const reviewsOf = (c, stage, stageIndex) => {
  // Vụ chơi trọn trong laptop kể theo lời một người thường, không dùng chữ của hồ sơ điều tra.
  const plain = c.folders.some(folder => folder.desktop);
  const verdictLabel = plain ? PLAIN_VERDICT_LABEL : VERDICT_LABEL;
  const evidenceNames = (ids) => ids
    .map(id => c.evidence.find(e => e.id === id && e.stage <= stageIndex))
    .filter(Boolean).map(e => (plain ? e.title : `${e.code} ${e.title}`));
  const personName = (id) => c.people.find(p => p.id === id)?.name;
  return stage.tasks.flatMap(t => {
    if (t.type === 'confront') return t.statements.map(st => {
      const names = evidenceNames(st.answer);
      return {
        question: `${personName(t.person) ?? 'Người khai'} ${plain ? 'nói' : 'khai'}: “${st.text}”`,
        conclusion: plain ? 'Câu này không đúng.' : 'Lời khai này không đúng.',
        ...(names.length > 0 ? { proof: `${plain ? 'Biết được nhờ' : 'Bác được bằng'}${names.length > 1 ? ' một trong các tài liệu' : ''}: ${names.join('; ')}` } : {}),
        explain: st.explain ?? t.explain,
      };
    });
    if (t.type === 'verdict') {
      return [{
        question: t.question,
        conclusion: t.claims.map(cl => `${cl.text} → ${verdictLabel[cl.answer] ?? cl.answer}`).join(' · '),
        explain: t.explain,
      }];
    }
    if (t.type === 'timeline') {
      return [{
        question: t.question,
        conclusion: t.slots
          .map(sl => `${sl.time}: ${t.cards.find(cd => cd.id === sl.answer)?.label ?? sl.answer}`)
          .join(' · '),
        explain: t.explain,
      }];
    }
    if (t.type === 'fill') {
      return [{
        question: t.question,
        conclusion: t.fields.map(f => `${f.label}: ${f.accept?.[0] ?? ''}`).join(' · '),
        explain: t.explain,
      }];
    }
    if (t.type === 'excerpt') {
      const ex = t.excerpts.find(item => item.id === t.answer);
      return [{
        question: t.question,
        ...(ex ? { conclusion: `${ex.source}: “${ex.quote}”` } : {}),
        explain: t.explain,
      }];
    }
    const choice = t.type === 'person' ? personName(t.answer) : t.options?.find(o => o.id === t.answer)?.label;
    const conclusion = [personName(t.suspectAnswer), choice].filter(Boolean).join(': ');
    const names = evidenceNames(t.submitEvidence?.ids ?? []);
    return [{
      question: t.question,
      ...(conclusion ? { conclusion } : {}),
      ...(names.length > 0 ? { proof: `${plain ? 'Dựa vào' : 'Chứng cứ'}: ${names.join('; ')}` } : {}),
      explain: t.explain,
    }];
  });
};

export function view(c, s) {
  const t = s.done ? null : task(c, s);
  const st = t?.type === 'confront' ? t.statements[s.statement] : null;
  const hints = hintsOf(c, s).filter(hint => !isLead(hint));
  const leads = openLeads(c, s);
  const used = t ? s.hints[key(c, s)] ?? 0 : 0;
  return {
    case: {
      id: c.id, code: c.code, title: c.title, stageCount: c.stages.length, intro: c.intro,
      ...(c.topRankTitle ? { topRankTitle: c.topRankTitle } : {}),
      ...(c.fictionNotice ? { fictionNotice: c.fictionNotice } : {}),
    },
    stage: s.stage, score: s.score, done: s.done, lost: false, board: s.board,
    penalty: penaltyOf(c),
    stats: {
      startedAt: s.startedAt ?? null,
      finishedAt: s.finishedAt ?? null,
      wrongCount: s.wrongCount ?? 0,
      hintsUsed: s.hintsUsed ?? 0,
    },
    people: people(c, s),
    folders: c.folders.map(f => {
      const all = available(c, s).filter(e => e.folder === f.id);
      const sealed = all.filter(e => !s.revealed.includes(e.id)).length;
      return {
        id: f.id, code: f.code, title: f.title,
        ...(f.device ? { device: f.device } : {}),
        ...(f.description ? { description: f.description } : {}),
        ...(f.passwordHint ? { passwordHint: f.passwordHint } : {}),
        sealed,
        supplement: sealed > 0 && sealed < all.length,
        requiresPassword: Boolean(f.password),
        ...(f.password ? {
          lock: f.lock ?? 'keypad',
          ...(f.lock === 'password' ? {} : { passwordLength: f.password.length }),
        } : {}),
        passwordUnlocked: !f.password || Boolean(s.passwords[`folder:${f.id}`]),
      };
    }).filter(f => f.sealed > 0),
    ...devicesOf(c, s),
    evidence: available(c, s).filter(e => s.revealed.includes(e.id))
      .map(e => ({ ...withContact(e, s), isNew: !s.viewed.includes(e.id) })),
    progress: { viewed: s.viewed.length, total: available(c, s).length },
    stageTitle: c.stages[s.stage]?.title ?? '',
    stageLeadIn: s.done ? null : (c.stages[s.stage]?.leadIn ?? null),
    ...(!s.done && c.stages[s.stage]?.film ? { stageFilm: c.stages[s.stage].film } : {}),
    // Các đoạn phim đã xem, để mở lại được.
    films: c.stages.slice(0, s.done ? undefined : s.stage + 1).flatMap((entry, stage) => entry.film ? [{ stage, title: entry.title, lines: entry.film }] : []),
    ...(c.talk ? {
      leads: { cost: penaltyOf(c).hint, state: leadState(s) },
      talk: talksOf(c, s).map(({ person, name, stages, evidence, chips, opening }) => ({
        person, name, evidence,
        canReply: !s.done && stages.includes(s.stage),
        // Chỉ gửi câu để hỏi, chưa gửi câu trả lời.
        suggestions: stages.includes(s.stage) && !s.done
          ? chipsOf(chips, leads.filter(({ lead }) => lead.via === 'chat' && lead.person === person).map(({ lead }) => lead.ask), s.talk?.[person]) : [],
        messages: [...(opening ?? []).map(({ at, text }) => ({ me: false, at, text })), ...(s.talk?.[person] ?? [])],
      })),
      search: {
        suggestions: s.done ? [] : searchIdeas(c, s, leads),
        recent: s.searches ?? [],
        found: s.found ?? [],
        // Tin thường ngày, mới nhất trước; không dính tới vụ án.
        news: (c.web ?? []).filter(page => page.body && page.stage <= s.stage).map(({ stage, ...page }) => page).reverse(),
      },
    } : {}),
    task: t && {
      id: t.id, type: t.type, question: t.question, index: s.task + 1, count: c.stages[s.stage].tasks.length,
      options: t.type === 'choice' ? t.options
        : t.type === 'person' ? people(c, s).filter(p => !p.victim).map(p => ({ id: p.id, label: p.name })) : undefined,
      ...(t.type === 'verdict' ? {
        verdict: {
          ...(t.formCode ? { formCode: t.formCode } : {}),
          claims: t.claims.map(({ id, text }) => ({ id, text })),
        },
      } : {}),
      ...(t.type === 'timeline' ? {
        timeline: {
          ...(t.subtitle ? { subtitle: t.subtitle } : {}),
          slots: t.slots.map(({ id, time, source }) => ({ id, time, ...(source ? { source } : {}) })),
          cards: t.cards.map(({ id, label, detail, personId, icon }) => ({
            id, label, ...(detail ? { detail } : {}), ...(personId ? { personId } : {}), ...(icon ? { icon } : {}),
          })),
        },
      } : {}),
      ...(t.type === 'fill' ? {
        fill: {
          ...(t.formCode ? { formCode: t.formCode } : {}),
          fields: t.fields.map(({ id, label, placeholder }) => ({
            id, label, ...(placeholder ? { placeholder } : {}),
          })),
        },
      } : {}),
      ...(t.type === 'excerpt' ? {
        excerpts: t.excerpts.map(({ id, source, quote }) => ({ id, source, quote })),
      } : {}),
      statement: st && { index: s.statement + 1, count: t.statements.length, personId: t.person, text: st.text, source: st.source },
      requiresPassword: Boolean(t.password) || t.type === 'password',
      passwordUnlocked: Boolean(s.passwords[t.id]),
      requiresEvidence: Boolean(t.submitEvidence),
      // chấm đúng y tập ids nên client phải biết cần nộp mấy chứng cứ, có hỏi nghi phạm không
      minEvidence: t.submitEvidence?.ids?.length ?? t.submitEvidence?.min ?? 0,
      requiresSuspect: t.suspectAnswer !== undefined,
      ...(t.finalDecision ? { finalDecision: true } : {}),
      hints: hints.slice(0, used), hintsLeft: hints.length - used,
      ...(leads.length > 0 ? { leadsLeft: leads.length } : {}),
    },
    // Câu xếp giờ có sa bàn: chỉ gửi khi đã trả lời đúng, vì sa bàn chính là đáp án.
    ...(() => {
      const mapped = c.stages.flatMap((stage, at) => stage.tasks
        .filter((entry, order) => entry.nightMap && (s.done || at < s.stage || (at === s.stage && order < s.task)))).at(0);
      return mapped ? { nightMap: {
        ...(mapped.subtitle ? { title: mapped.subtitle } : {}),
        events: mapped.slots.map(({ time, answer }) => {
          const card = mapped.cards.find(entry => entry.id === answer);
          return { time, label: card.label, ...(card.icon ? { icon: card.icon } : {}) };
        }),
      } } : {};
    })(),
    recaps: c.stages.slice(0, s.done ? c.stages.length : s.stage)
      .map((stage, index) => ({
        title: stage.title, outro: stage.outro, explain: stage.explain, reviews: reviewsOf(c, stage, index),
      })),
    ...(s.done && s.endingId && c.endings
      ? (() => {
          const resolved = getEndingEntries(c, s.endingId);
          return resolved
            ? {
                ending: resolved.entries,
                endingMeta: { id: resolved.id, label: resolved.label, tone: resolved.tone },
              }
            : { ending: c.ending ?? null };
        })()
      : { ending: s.done ? c.ending : null }),
  };
}

export const actions = {
  unlock(c, s, { password, folderId }) {
    if (folderId !== undefined) {
      const folder = c.folders.find(f => f.id === folderId);
      must(folder?.password, 'Hồ sơ này không yêu cầu mật khẩu');
      const matches = folder.lock === 'password'
        ? typeof password === 'string' && normalizePassword(password).length > 0 && normalizePassword(password) === normalizePassword(folder.password)
        : typeof password === 'string' && password === folder.password;
      must(matches, 'Mật khẩu không đúng');
      s.passwords[`folder:${folder.id}`] = true;
      return { unlocked: true, folderId };
    }

    must(!s.done, 'Điều tra đã kết thúc');
    const t = task(c, s);
    const expectedPassword = t?.password ?? (t?.type === 'password' ? t.answer : undefined);
    must(typeof expectedPassword === 'string' && expectedPassword.length > 0, 'Nhiệm vụ này không yêu cầu mật khẩu');
    const matches = t?.lock === 'password'
      ? typeof password === 'string' && normalizePassword(password).length > 0 && normalizePassword(password) === normalizePassword(expectedPassword)
      : typeof password === 'string' && password === expectedPassword;
    must(matches, 'Mật khẩu không đúng');
    s.passwords[t.id] = true;
    if (t.type === 'password') {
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
    const list = hintsOf(c, s).filter(hint => !isLead(hint));
    const k = key(c, s), used = s.hints[k] ?? 0;
    must(used < list.length, 'Hết gợi ý');
    s.hints[k] = used + 1;
    s.hintsUsed = (s.hintsUsed ?? 0) + 1;
    deduct(s, penaltyOf(c).hint);
    return {};
  },
  /** Nhắn cho một người quen. Hỏi trúng chuyện đang tìm thì họ mách, còn không thì chỉ nói chuyện thường. */
  message(c, s, { person, text }) {
    must(!s.done, 'Vụ án đã kết thúc');
    const talk = (c.talk ?? []).find(entry => entry.person === person && entry.stages.includes(s.stage));
    must(talk, 'Chưa nhắn được cho người này');
    must(typeof text === 'string' && text.trim().length > 0 && text.length <= 300, 'Tin nhắn trống hoặc quá dài');
    const said = text.trim();
    const mine = openLeads(c, s).filter(({ lead }) => lead.via === 'chat' && lead.person === person);
    const hit = mine.find(({ lead }) => matchesAsk(said, lead)) ?? (ASKS_FOR_HELP.test(plain(said)) ? mine[0] : undefined);
    const told = !hit && hintsOf(c, s).some(lead => isLead(lead) && lead.via === 'chat' && lead.person === person && matchesAsk(said, lead));
    const messages = s.talk?.[person] ?? [];
    const now = clockAt(c, s, messages.filter(message => message.me && message.stage === s.stage).length);
    const reply = hit ? hit.lead.reply
      : told && talk.again ? chatBack(c, s, { small: talk.again }, said, messages)
      : chatBack(c, s, talk, said, messages);
    if (hit) takeLead(c, s, hit.index);
    s.talk = {
      ...s.talk,
      [person]: [
        ...messages,
        { me: true, text: said, at: now, stage: s.stage },
        ...reply.map(line => ({ me: false, text: line, at: now, stage: s.stage })),
      ].slice(-200),
    };
    return {};
  },
  /** Tìm trên trình duyệt. Trang nào trúng chuyện đang tìm thì được giữ lại để đọc. */
  search(c, s, { query }) {
    must(typeof query === 'string' && query.trim().length > 0 && query.length <= 120, 'Câu tìm trống hoặc quá dài');
    const typed = query.trim();
    s.searches = [typed, ...(s.searches ?? []).filter(line => plain(line) !== plain(typed))].slice(0, 12);
    const matches = page => page.query === typed || (wordsOf(typed).length > 1 && overlap(typed, `${page.query} ${page.title}`) >= 0.6);
    const keep = page => {
      if (!(s.found ?? []).some(entry => samePage(entry, page))) s.found = [...(s.found ?? []), page];
    };
    // Trang chuyện chung thì đọc thoải mái, không tính là được mách.
    for (const { stage, ...page } of c.web ?? []) if (stage <= s.stage && matches(page)) keep(page);
    const hit = openLeads(c, s).find(({ lead }) => lead.via === 'search' && matches(lead));
    if (!hit) return {};
    const { via, ...page } = hit.lead;
    takeLead(c, s, hit.index);
    keep(page);
    return {};
  },
  answer(c, s, { taskId, statement, choice, evidenceId, verdicts, placements, fields }) {
    must(!s.done, 'Vụ án đã kết thúc');
    const t = task(c, s);
    // chặn bấm đúp / tab cũ trả lời nhầm câu
    must(t.id === taskId && (t.type !== 'confront' || statement === s.statement + 1), 'Câu hỏi đã thay đổi, hãy tải lại');
    must(t.type !== 'password', 'Nhiệm vụ này yêu cầu mật khẩu');
    must(!t.password || s.passwords[t.id], 'Cần mở khóa nhiệm vụ bằng mật khẩu');
    must(!t.submitEvidence, 'Nhiệm vụ này yêu cầu nộp đáp án và chứng cứ');
    let correct;
    let penaltyAmount = penaltyOf(c).wrong;
    let wrongMessage;

    if (t.type === 'confront') {
      must(s.revealed.includes(evidenceId), 'Tài liệu chưa được mở');
      correct = t.statements[s.statement].answer.includes(evidenceId);
      penaltyAmount = penaltyOf(c).wrongEvidence;
      if (!correct) {
        wrongMessage = t.statements[s.statement]?.wrongFeedback?.[evidenceId]
          ?? t.statements[s.statement]?.wrongMessage
          ?? t.wrongMessage;
      }
    } else if (t.type === 'verdict') {
      must(verdicts && typeof verdicts === 'object', 'Hãy đóng dấu đủ mọi nhận định');
      for (const cl of t.claims) {
        must(VERDICT_VALUES.has(verdicts[cl.id]), 'Hãy đóng dấu đủ mọi nhận định');
      }
      const wrongClaim = t.claims.find(cl => verdicts[cl.id] !== cl.answer);
      correct = !wrongClaim;
      penaltyAmount = penaltyOf(c).wrongEvidence;
      if (!correct) {
        wrongMessage = (wrongClaim && t.wrongFeedback?.[wrongClaim.id]) ?? t.wrongMessage;
      }
    } else if (t.type === 'timeline') {
      must(placements && typeof placements === 'object', 'Hãy đặt đủ thẻ vào các khung giờ');
      const cardIds = new Set(t.cards.map(cd => cd.id));
      const usedCards = new Set();
      for (const sl of t.slots) {
        const cardId = placements[sl.id];
        must(typeof cardId === 'string' && cardIds.has(cardId), 'Hãy đặt đủ thẻ vào các khung giờ');
        must(!usedCards.has(cardId), 'Mỗi thẻ chỉ đặt vào một khung giờ');
        usedCards.add(cardId);
      }
      const wrongSlot = t.slots.find(sl => placements[sl.id] !== sl.answer);
      correct = !wrongSlot;
      penaltyAmount = penaltyOf(c).wrongEvidence;
      if (!correct) {
        wrongMessage = (wrongSlot && t.wrongFeedback?.[wrongSlot.id]) ?? t.wrongMessage;
      }
    } else if (t.type === 'fill') {
      must(fields && typeof fields === 'object', 'Hãy điền đủ các mục trên phiếu');
      for (const f of t.fields) {
        must(typeof fields[f.id] === 'string' && fields[f.id].trim().length > 0, 'Hãy điền đủ các mục trên phiếu');
      }
      const matches = (f) => {
        const norm = normalizeFillAnswer(fields[f.id]);
        if (!norm) return false;
        return (f.accept ?? []).some((accepted) => {
          const target = normalizeFillAnswer(accepted);
          if (!target) return false;
          return f.match === 'includes' ? norm.includes(target) : norm === target;
        });
      };
      const wrongField = t.fields.find(f => !matches(f));
      correct = !wrongField;
      penaltyAmount = penaltyOf(c).wrongEvidence;
      if (!correct) {
        wrongMessage = (wrongField && t.wrongFeedback?.[wrongField.id]) ?? t.wrongMessage;
      }
    } else if (t.type === 'excerpt') {
      must(typeof choice === 'string' && t.excerpts.some(ex => ex.id === choice), 'Thiếu trích đoạn');
      correct = t.answer === choice;
      penaltyAmount = penaltyOf(c).wrong;
      if (!correct) wrongMessage = t.wrongFeedback?.[choice] ?? t.wrongMessage;
    } else {
      must(typeof choice === 'string', 'Thiếu đáp án');
      correct = t.answer === choice;
      penaltyAmount = penaltyOf(c).wrong;
      if (!correct) wrongMessage = t.wrongFeedback?.[choice] ?? t.wrongMessage;
    }
    if (!correct) {
      s.wrongCount = (s.wrongCount ?? 0) + 1;
      deduct(s, penaltyAmount);
      return {
        correct,
        ...(wrongMessage ? { wrongMessage } : {}),
      };
    }
    const explain = t.type === 'confront'
      ? (t.statements[s.statement]?.explain ?? t.explain)
      : t.explain;
    if (t.type === 'confront' && ++s.statement < t.statements.length) {
      return { correct, ...(explain ? { explain } : {}) };
    }
    return { correct, ...(explain ? { explain } : {}), ...advanceTask(c, s) };
  },
  submit(c, s, { taskId, choice, suspectId, evidenceIds, optionalNote, confirmFinal }) {
    must(!s.done, 'Vụ án đã kết thúc');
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
    if (t.finalDecision && confirmFinal === true && c.endings) {
      s.submissions[t.id] = { choice, suspectId, evidenceIds, optionalNote, confirmFinal: true };
      s.endingId = resolveEndingId(c, s, t, { suspectCorrect, evidenceCorrect, choiceCorrect });
      if (!correct) s.wrongCount = (s.wrongCount ?? 0) + 1;
      const explain = t.explain;
      s.done = true;
      s.finishedAt = Date.now();
      for (const e of c.evidence) {
        if (e.epilogue && !s.revealed.includes(e.id)) s.revealed.push(e.id);
      }
      return {
        correct,
        submitted: true,
        endingId: s.endingId,
        stageCleared: s.stage,
        ...(explain ? { explain } : {}),
      };
    }
    if (!correct) {
      s.wrongCount = (s.wrongCount ?? 0) + 1;
      deduct(s, penaltyOf(c).wrongEvidence);
      const wrongMessage =
        (!suspectCorrect && t.wrongSuspectMessage) ||
        (!evidenceCorrect && t.wrongEvidenceMessage) ||
        t.wrongFeedback?.[choice] ||
        t.wrongMessage;
      return {
        correct,
        ...(wrongMessage ? { wrongMessage } : {}),
      };
    }
    const explain = t.explain;
    s.submissions[t.id] = { choice, suspectId, evidenceIds, optionalNote };
    const adv = advanceTask(c, s);
    if (s.done && c.endings && !s.endingId) {
      s.endingId = resolveEndingId(c, s, t, { suspectCorrect, evidenceCorrect, choiceCorrect });
    }
    return {
      correct,
      submitted: true,
      ...(s.endingId ? { endingId: s.endingId } : {}),
      ...(explain ? { explain } : {}),
      ...adv,
    };
  },
  board(c, s, { board }) {
    must(board && typeof board === 'object' && JSON.stringify(board).length < 20000, 'Bàn không hợp lệ');
    s.board = board;
  },
};

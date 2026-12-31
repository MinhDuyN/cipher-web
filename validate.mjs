import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import {
  listCaseAssets,
  listCaseMediaAssets,
  normalizeAssetCode,
} from './server/assets.mjs';

const root = resolve(import.meta.dirname);
// Có thể truyền thư mục khác để soát case nháp: node validate.mjs <thư-mục>
const caseDir = process.argv[2] ? resolve(process.argv[2]) : resolve(root, 'server', 'cases');
const publicDir = resolve(root, 'public');
const filesDir = resolve(root, 'server', 'files');
const contentDir = resolve(root, 'content');
const rendererFile = resolve(root, 'src', 'features', 'room-preview', 'EvidenceTemplateDocument.tsx');
const errors = [];
const warnings = [];
const parsedCases = [];
const sourceCache = new Map();
const MEDIA_EXTENSION = /\.(?:png|jpe?g|webp|mp3|wav|ogg|m4a|mp4|webm)$/i;
const INTRO_SCENES = ['room', 'voice', 'desktop', 'photo', 'chat'];
const FILM_STEPS = ['click', 'open', 'toast', 'call', 'note', 'burst', 'audio', 'look', 'blur', 'wait', 'lens', 'contact'];
const MEDIA_FIELD = /(?:src|url|path|asset|cover|image|audio|video|file)/i;
const rendererSource = readFileSync(rendererFile, 'utf8');
const RENDERER_TEMPLATES = new Set(
  [...rendererSource.matchAll(/\bitem\.template\s*===\s*['"]([^'"]+)['"]/g)]
    .map(([, template]) => template),
);

// Thiết bị mở được trong game và ứng dụng nằm trong đó.
const DEVICE_KINDS = ['phone', 'laptop', 'dvr', 'drive', 'mailbox'];
const DEVICE_APPS = ['social', 'mail', 'keyboard', 'settings', 'photos', 'chat', 'bank', 'camera', 'files', 'web'];

const isRecord = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const addError = (file, message) => errors.push(`${file}: ${message}`);
const addWarning = (file, message) => warnings.push(`${file}: ${message}`);
const inside = (base, target) => target === base || target.startsWith(`${base}${sep}`);
const mediaRefs = (value, label, refs = []) => {
  if (typeof value === 'string') {
    if (MEDIA_EXTENSION.test(value.split(/[?#]/, 1)[0]) &&
      (/[\\/]/.test(value) || MEDIA_FIELD.test(label.split('.').at(-1) ?? ''))) {
      refs.push({ value, label });
    }
    return refs;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => mediaRefs(entry, `${label}[${index}]`, refs));
    return refs;
  }
  if (isRecord(value)) {
    for (const [key, entry] of Object.entries(value)) {
      mediaRefs(entry, label ? `${label}.${key}` : key, refs);
    }
  }
  return refs;
};

function validateMediaPath(file, label, value, caseIds, caseId) {
  const mediaPath = value.split(/[?#]/, 1)[0];
  if (/^https?:\/\//i.test(mediaPath)) {
    addError(file, `${label}: media URL bên ngoài không được server phân phối (${value})`);
    return;
  }
  if (/^\/files\//i.test(mediaPath)) {
    let decodedPath;
    try {
      decodedPath = decodeURIComponent(mediaPath.slice('/files/'.length));
    } catch {
      addError(file, `${label}: đường dẫn media có URL encoding không hợp lệ (${value})`);
      return;
    }
    const target = resolve(filesDir, decodedPath);
    const reasons = [];
    if (!inside(filesDir, target)) reasons.push('đường dẫn thoát khỏi server/files');
    else if (!statSync(target, { throwIfNoEntry: false })?.isFile()) reasons.push(`không tìm thấy file ${relative(root, target)}`);
    const firstPathSegment = decodedPath.split(/[\\/]/, 1)[0];
    if (caseIds.has(firstPathSegment)) {
      reasons.push(`/files/${firstPathSegment}/ bị server từ chối vì trùng ID case`);
    }
    if (reasons.length) addError(file, `${label}: ${value} (${reasons.join('; ')})`);
    return;
  }

  if (mediaPath.startsWith('/')) {
    // Ảnh dùng chung trong public/, ví dụ /thamtu.jpg
    const target = resolve(publicDir, `.${mediaPath}`);
    if (inside(publicDir, target) && statSync(target, { throwIfNoEntry: false })?.isFile()) return;
  }

  const contentRelativePath = mediaPath.replace(/\\/g, '/');
  if (/^(?:images|audio|video)\//i.test(contentRelativePath)) {
    const caseContentDir = resolve(contentDir, caseId);
    const target = resolve(caseContentDir, contentRelativePath);
    if (!inside(caseContentDir, target)) {
      addError(file, `${label}: đường dẫn media thoát khỏi content/${caseId} (${value})`);
      return;
    }
    if (!statSync(target, { throwIfNoEntry: false })?.isFile()) {
      addError(file, `${label}: không tìm thấy file ${relative(root, target)}`);
      return;
    }
    const resolvedAssets = [
      ...listCaseAssets(contentDir, caseId),
      ...listCaseMediaAssets(contentDir, caseId),
    ];
    if (!resolvedAssets.some(asset => resolve(asset.filePath) === target)) {
      addError(file, `${label}: file tồn tại nhưng tên không khớp quy ước phân giải của server (${value})`);
    }
    return;
  }

  addError(file, `${label}: đường dẫn media không theo route server (${value})`);
}

function readSourceJson(file, source, label) {
  if (typeof source !== 'string' || source.length === 0) {
    addError(file, `${label}: data.source phải là đường dẫn JSON tương đối`);
    return null;
  }
  const sourcePath = resolve(root, source);
  if (!inside(root, sourcePath)) {
    addError(file, `${label}: data.source thoát khỏi thư mục project (${source})`);
    return null;
  }
  if (!existsSync(sourcePath) || !statSync(sourcePath).isFile()) {
    addError(file, `${label}: không tìm thấy data.source ${source}`);
    return null;
  }
  if (!sourcePath.toLowerCase().endsWith('.json')) {
    addError(file, `${label}: data.source phải trỏ tới file .json (${source})`);
    return null;
  }
  if (!sourceCache.has(sourcePath)) {
    try {
      sourceCache.set(sourcePath, JSON.parse(readFileSync(sourcePath, 'utf8')));
    } catch (error) {
      sourceCache.set(sourcePath, null);
      addError(file, `${label}: JSON trong data.source không hợp lệ (${source}): ${error.message}`);
    }
  }
  return sourceCache.get(sourcePath);
}

function registerIds(items, kind, file, ids, { optional = false } = {}) {
  for (const [index, item] of items.entries()) {
    const label = `${kind}[${index}]`;
    if (!isRecord(item)) {
      addError(file, `${label} phải là object`);
      continue;
    }
    if (optional && item.id === undefined) continue;
    if (typeof item.id !== 'string' || item.id.length === 0) {
      addError(file, `${label}.id phải là chuỗi không rỗng`);
      continue;
    }
    const previous = ids.get(item.id);
    if (previous) addError(file, `${label}.id "${item.id}" bị trùng với ${previous}`);
    else ids.set(item.id, label);
  }
}

/** Giờ chụp màn hình phải đúng dạng và không sớm hơn bất kỳ mốc nào trên máy, vì game tính "Hôm qua" từ đó. */
function checkCaptured(file, label, sourceData) {
  const key = (day, month, year, clock) => `${year}${month.padStart(2, '0')}${day.padStart(2, '0')}${clock.padStart(5, '0')}`;
  for (const part of [sourceData, ...(sourceData?.parts ?? [])]) {
    const phone = part?.data?.chat ?? part?.data;
    if (phone?.captured === undefined) {
      if (['mau-tin-nhan-chat', 'mau-cuoc-goi-sms'].includes(part?.mau) && part.data) {
        addError(file, `${label}: ${part.mau} thiếu captured (lúc chụp màn hình), ví dụ "13/12/2026 09:12"`);
      }
      continue;
    }
    const match = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}:\d{2})$/.exec(phone.captured);
    if (!match) {
      addError(file, `${label}: captured phải có dạng "13/12/2026 09:12"`);
      continue;
    }
    const [, day, month, year, clock] = match;
    const captured = key(day, month, year, clock);
    const checkMoment = (dateText, time) => {
      const found = /(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/.exec(dateText ?? '');
      if (!found) {
        addError(file, `${label}: có captured thì mốc "${dateText}" phải ghi ngày`);
      } else if (key(found[1], found[2], found[3] ?? year, time ?? '00:00') > captured) {
        addError(file, `${label}: captured ${phone.captured} sớm hơn mốc ${found[0]} ${time ?? ''}`);
      }
    };
    let date;
    for (const block of phone.blocks ?? []) {
      if (block.t === 'day') checkMoment(date = block.text);
      else if (date && block.time) checkMoment(date, block.time);
    }
    for (const [time] of phone.call ?? []) checkMoment(time, /\d{1,2}:\d{2}/.exec(time)?.[0]);
    for (const [time, sender] of phone.sms ?? []) checkMoment(sender, time);
  }
}

function validateStageNumber(value, label, stageCount, file) {
  if (!Number.isInteger(value) || value < 0 || value >= stageCount) {
    addError(file, `${label} phải là chỉ số stage 0–${Math.max(stageCount - 1, 0)}`);
  }
}

function checkReference(file, label, value, knownIds) {
  if (typeof value !== 'string' || !knownIds.has(value)) {
    addError(file, `${label} tham chiếu ID không tồn tại: ${JSON.stringify(value)}`);
  }
}

const isText = value => typeof value === 'string' && value.trim().length > 0;

function requireTextEntries(file, label, entries, fields) {
  if (!Array.isArray(entries) || entries.length === 0) {
    addError(file, `${label} phải là array không rỗng`);
    return;
  }
  entries.forEach((entry, index) => {
    for (const field of fields) {
      if (!isText(entry?.[field])) addError(file, `${label}[${index}].${field} phải là chuỗi không rỗng`);
    }
  });
}

const jsonFiles = readdirSync(caseDir)
  .filter(name => name.toLowerCase().endsWith('.json'))
  .sort();
if (jsonFiles.length === 0) addError('server/cases', 'không tìm thấy file .json nào');

for (const name of jsonFiles) {
  const file = `server/cases/${name}`;
  try {
    const value = JSON.parse(readFileSync(resolve(caseDir, name), 'utf8'));
    if (!isRecord(value)) {
      addError(file, 'case phải là JSON object');
      continue;
    }
    parsedCases.push({ name, file, value });
  } catch (error) {
    addError(file, `JSON không hợp lệ: ${error.message}`);
  }
}

const caseIds = new Set();
for (const { file, value: c } of parsedCases) {
  if (typeof c.id !== 'string' || c.id.length === 0) {
    addError(file, 'thiếu case.id');
  } else if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(c.id)) {
    addError(file, `case.id không hợp lệ cho quy ước asset: "${c.id}"`);
  } else if (caseIds.has(c.id)) {
    addError(file, `case.id "${c.id}" bị trùng trong server/cases`);
  } else {
    caseIds.add(c.id);
  }
}

for (const { name, file, value: c } of parsedCases) {
  if (isText(c.id) && name !== `${c.id}.json`) {
    addError(file, `tên file phải là ${c.id}.json để khớp case.id`);
  }
  if (!isText(c.title)) addError(file, 'title phải là chuỗi không rỗng');
  if (!isRecord(c.public)) addError(file, 'thiếu public (thông tin hiện ở danh mục vụ án)');
  requireTextEntries(file, 'intro', c.intro, ['text']);
  if (c.endings !== undefined) {
    if (!isRecord(c.endings) || Object.keys(c.endings).length === 0) {
      addError(file, 'endings phải là object không rỗng');
    } else {
      for (const [endingId, endingVal] of Object.entries(c.endings)) {
        const entries = Array.isArray(endingVal) ? endingVal : endingVal?.entries;
        requireTextEntries(file, `endings.${endingId}`, entries, ['title', 'text']);
      }
    }
  } else {
    requireTextEntries(file, 'ending', c.ending, ['title', 'text']);
    for (const [index, entry] of (Array.isArray(c.ending) ? c.ending : []).entries()) {
      if (entry?.images !== undefined && !(Array.isArray(entry.images) && entry.images.every(id => /^(ending|transition)-\d+$/.test(id)))) {
        addError(file, `ending[${index}].images phải là các tên dạng "ending-1" hoặc "transition-4"`);
      }
      if (entry?.shots !== undefined && !(Array.isArray(entry.shots) && entry.shots.every(shot =>
        typeof shot?.from === 'string' && shot.from && String(entry.text).split(shot.from).length === 2 && /^(ending|transition)-\d+$/.test(shot.image)))) {
        addError(file, `ending[${index}].shots: "from" phải là đoạn chữ có đúng một lần trong lời kể, "image" dạng "ending-1"`);
      }
      if (entry?.coda !== undefined && entry.coda !== true) addError(file, `ending[${index}].coda chỉ nhận true`);
      if (entry?.read !== undefined && !c.evidence?.some(item => item?.id === entry.read && item.epilogue)) {
        addError(file, `ending[${index}].read phải là tài liệu chỉ mở ở màn kết`);
      }
    }
  }

  const collections = {};
  for (const key of ['people', 'folders', 'evidence', 'stages']) {
    if (!Array.isArray(c[key])) {
      addError(file, `${key} phải là array`);
      collections[key] = [];
    } else {
      collections[key] = c[key];
    }
  }

  const ids = new Map();
  registerIds(collections.people, 'people', file, ids);
  registerIds(collections.folders, 'folders', file, ids);
  registerIds(collections.evidence, 'evidence', file, ids);
  registerIds(collections.stages, 'stages', file, ids, { optional: true });

  const taskEntries = [];
  for (const [stageIndex, stage] of collections.stages.entries()) {
    if (!isRecord(stage)) {
      addError(file, `stages[${stageIndex}] phải là object`);
      continue;
    }
    if (!Array.isArray(stage.tasks) || stage.tasks.length === 0) {
      addError(file, `stages[${stageIndex}].tasks phải là array không rỗng`);
      continue;
    }
    for (const [taskIndex, task] of stage.tasks.entries()) {
      taskEntries.push({ task, stageIndex, taskIndex });
    }
  }
  registerIds(taskEntries.map(entry => entry.task), 'tasks', file, ids);

  const peopleIds = new Set(collections.people.filter(isRecord).map(person => person.id));
  const folderIds = new Set(collections.folders.filter(isRecord).map(folder => folder.id));
  const evidenceIds = new Set(collections.evidence.filter(isRecord).map(evidence => evidence.id));
  const characterCodes = new Set(collections.people
    .filter(isRecord)
    .map(person => normalizeAssetCode(person.id)));

  const peopleById = new Map(collections.people.filter(isRecord).map(person => [person.id, person]));
  const evidenceById = new Map(collections.evidence.filter(isRecord).map(evidence => [evidence.id, evidence]));
  // ID không tồn tại đã được checkReference báo, ở đây chỉ soát ID có thật nhưng dùng không được.
  const checkPersonUsable = (label, id, stageIndex) => {
    const person = peopleById.get(id);
    if (!person) return;
    if (person.victim) addError(file, `${label}: "${id}" là nạn nhân nên không có trong danh sách chọn`);
    if (person.stage > stageIndex) {
      addError(file, `${label}: "${id}" tới stage ${person.stage} mới xuất hiện, câu hỏi ở stage ${stageIndex}`);
    }
  };
  const evidenceProblem = (id, stageIndex) => {
    const evidence = evidenceById.get(id);
    if (!evidence) return null;
    if (evidence.type === 'character') return `"${id}" là hồ sơ nhân vật nên không chọn được`;
    if (evidence.epilogue) return `"${id}" là hồ sơ hậu truyện (chỉ mở sau khi phá án) nên không chọn được`;
    if (evidence.stage > stageIndex) {
      return `"${id}" tới stage ${evidence.stage} mới mở, câu hỏi ở stage ${stageIndex}`;
    }
    return null;
  };

  const checkDesktop = (folder, label) => {
    const { desktop } = folder;
    if (folder.device !== 'laptop' || folder.password !== undefined) {
      addError(file, `${label}.desktop chỉ dùng cho laptop không khóa`);
    }
    if (!isText(desktop?.user)) addError(file, `${label}.desktop.user phải là chuỗi không rỗng`);
    if (desktop?.chatUser !== undefined && !isText(desktop.chatUser)) addError(file, `${label}.desktop.chatUser phải là chuỗi không rỗng`);
    if (desktop?.oldChat !== undefined && !['hidden', 'name', 'text'].every(key => isText(desktop.oldChat?.[key]))) {
      addError(file, `${label}.desktop.oldChat cần hidden, name và text`);
    }
    if (desktop?.wallpaper !== undefined) {
      validateMediaPath(file, `${label}.desktop.wallpaper`, desktop.wallpaper, caseIds, c.id);
    }
    const clock = /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/;
    for (const value of desktop?.clocks ?? []) {
      if (!clock.test(value)) addError(file, `${label}.desktop.clocks phải có dạng "13/12/2026 09:12"`);
    }
    for (const [index, notice] of (desktop?.notices ?? []).entries()) {
      const name = `${label}.desktop.notices[${index}]`;
      validateStageNumber(notice?.stage, `${name}.stage`, collections.stages.length, file);
      if (!DEVICE_APPS.includes(notice?.app)) addError(file, `${name}.app phải là một trong: ${DEVICE_APPS.join(', ')}`);
      if (!isText(notice?.title) || !isText(notice?.text)) addError(file, `${name} cần title và text`);
      if (!clock.test(notice?.at)) addError(file, `${name}.at phải có dạng "13/12/2026 09:12"`);
      if (notice?.evidence !== undefined) {
        checkReference(file, `${name}.evidence`, notice.evidence, evidenceIds);
        const problem = evidenceProblem(notice.evidence, notice.stage);
        if (problem) addError(file, `${name}.evidence: ${problem}`);
      }
    }
  };

  for (const [index, evidence] of collections.evidence.entries()) {
    if (evidence?.contact === undefined) continue;
    const label = `evidence[${index}].contact`;
    if (evidence.type !== 'character') addError(file, `${label} chỉ dùng cho hồ sơ nhân vật`);
    if (!isText(evidence.contact?.phone)) addError(file, `${label}.phone phải là chuỗi không rỗng`);
    for (const [order, call] of (evidence.contact?.calls ?? []).entries()) {
      const name = `${label}.calls[${order}]`;
      validateStageNumber(call?.stage, `${name}.stage`, collections.stages.length, file);
      if (!['in', 'out', 'missed'].includes(call?.kind)) addError(file, `${name}.kind phải là in, out hoặc missed`);
      if (!/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(call?.at)) addError(file, `${name}.at phải có dạng "13/12/2026 09:12"`);
    }
  }

  // Người quen nhắn tin được, và gợi ý nằm trong lời họ hoặc trong trang tìm được.
  const talks = Array.isArray(c.talk) ? c.talk : [];
  for (const [index, talk] of talks.entries()) {
    const label = `talk[${index}]`;
    if (!collections.people.some(person => person?.id === talk?.person)) addError(file, `${label}.person không tồn tại`);
    for (const line of talk?.opening ?? []) {
      if (!isText(line?.text) || !/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(line?.at)) addError(file, `${label}.opening cần text và at dạng "13/12/2026 09:12"`);
    }
    if (!isText(talk?.name)) addError(file, `${label}.name phải là chuỗi không rỗng`);
    if (!Array.isArray(talk?.small) || talk.small.length === 0 || !talk.small.every(isText)) addError(file, `${label}.small cần ít nhất một câu`);
    for (const [topic, options] of Object.entries(talk?.says ?? {})) {
      if (!(c.topics ?? []).some(entry => entry.id === topic)) addError(file, `${label}.says.${topic} không có trong topics`);
      if (!Array.isArray(options) || !options.length || !options.every(option => option?.say?.length && option.say.every(isText))) addError(file, `${label}.says.${topic} cần các câu dạng { say: [...] }`);
    }
    for (const stage of talk?.stages ?? []) validateStageNumber(stage, `${label}.stages`, collections.stages.length, file);
    for (const id of talk?.evidence ?? []) checkReference(file, `${label}.evidence`, id, evidenceIds);
  }
  for (const [index, topic] of (c.topics ?? []).entries()) {
    if (!isText(topic?.id) || !topic.match?.length || !topic.match.every(line => /^[a-z0-9 ]+$/.test(line))) addError(file, `topics[${index}] cần id và match là chữ thường không dấu`);
  }
  for (const [index, page] of (c.web ?? []).entries()) {
    const label = `web[${index}]`;
    validateStageNumber(page?.stage, `${label}.stage`, collections.stages.length, file);
    if (!isText(page?.query) || !isText(page?.title) || !isText(page?.site)) addError(file, `${label} cần query, title và site`);
    if (!page?.answers?.length === !page?.body?.length) addError(file, `${label} cần đúng một trong hai: answers hoặc body`);
  }
  for (const [stage, entry] of collections.stages.entries()) {
    for (const task of entry?.tasks ?? []) {
      for (const lead of [task, ...(task?.statements ?? [])].flatMap(part => part?.hints ?? [])) {
        if (typeof lead !== 'object') continue;
        const label = `${task.id}.hints`;
        if (lead.via === 'chat') {
          if (!talks.some(talk => talk.person === lead.person && talk.stages?.includes(stage))) addError(file, `${label}: ${lead.person} chưa nhắn được ở chặng ${stage}`);
          if (!isText(lead.ask) || !Array.isArray(lead.reply) || !lead.reply.length || !lead.reply.every(isText)) addError(file, `${label}: cần ask và reply`);
          if (lead.about && !lead.about.every(line => /^[a-z0-9 ]+$/.test(line))) addError(file, `${label}: about phải là chữ thường không dấu`);
        } else if (lead.via === 'search') {
          if (!isText(lead.query) || !isText(lead.title) || !(lead.answers ?? []).length || !lead.answers.every(answer => answer.length === 2 && answer.every(isText))) {
            addError(file, `${label}: cần query, title và answers dạng [tên, câu trả lời]`);
          }
        } else addError(file, `${label}.via phải là chat hoặc search`);
      }
    }
  }

  // Lời dẫn dựng như phim: cảnh nào cần ảnh hay người gửi thì phải trỏ đúng chỗ.
  const films = [
    { name: 'intro', lines: c.intro, stage: 0 },
    ...collections.stages.map((stage, index) => ({ name: `stages[${index}].film`, lines: stage?.film, stage: index })),
  ];
  for (const film of films) {
    for (const [index, line] of (Array.isArray(film.lines) ? film.lines : []).entries()) {
      if (line?.scene === undefined) continue;
      const label = `${film.name}[${index}]`;
      if (!INTRO_SCENES.includes(line.scene)) addError(file, `${label}.scene phải là một trong: ${INTRO_SCENES.join(', ')}`);
      if (typeof line.text !== 'string' || !line.text.trim()) addError(file, `${label}.text không được rỗng`);
      if (!collections.folders.some(folder => folder?.desktop)) addError(file, `${label}.scene chỉ dùng cho vụ có folder desktop`);
      if (line.at !== undefined && !/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(line.at)) {
        addError(file, `${label}.at phải có dạng "13/12/2026 09:12"`);
      }
      if (line.scene === 'photo') {
        checkReference(file, `${label}.evidence`, line.evidence, evidenceIds);
        const problem = evidenceProblem(line.evidence, film.stage);
        if (problem) addError(file, `${label}.evidence: ${problem}`);
        if (!(Number.isInteger(line.photo) && line.photo > 0)) addError(file, `${label}.photo phải là số nguyên từ 1`);
      }
      if (['voice', 'chat'].includes(line.scene) && !c.people?.some(person => person?.id === line.person)) {
        addError(file, `${label}.person phải là ID trong people`);
      }
      if (line.scene === 'chat' && !(Array.isArray(line.messages) && line.messages.length > 0)) {
        addError(file, `${label}.messages phải có ít nhất một tin`);
      }
      for (const message of Array.isArray(line.messages) ? line.messages : []) {
        const written = typeof message === 'string' ? message : message?.me;
        if (!(typeof written === 'string' && written.trim()) && !(Number.isInteger(message?.missed) && message.missed > 0)) {
          addError(file, `${label}.messages: mỗi tin là một câu, {"me": câu} hoặc {"missed": số cuộc}`);
        }
      }
      if (line.shot !== undefined && !(Array.isArray(line.shot) && line.shot.length === 6 && line.shot.every(Number.isFinite))) {
        addError(file, `${label}.shot phải có 6 số: x, y, độ phóng lúc đầu rồi lúc cuối`);
      }
      if (line.place !== undefined && !(Number.isInteger(line.place) && line.place > 0)) addError(file, `${label}.place phải là số nguyên từ 1`);
      if (line.snap !== undefined && !(Number.isFinite(line.snap) && line.snap > 0)) addError(file, `${label}.snap phải là số mili giây`);
      for (const step of Array.isArray(line.act) ? line.act : []) {
        const kind = FILM_STEPS.find(name => step?.[name] !== undefined);
        if (!kind || Object.keys(step).length !== 1) addError(file, `${label}.act: mỗi việc phải là một trong: ${FILM_STEPS.join(', ')}`);
        if (kind === 'open' || kind === 'burst') {
          checkReference(file, `${label}.act.${kind}`, step[kind], evidenceIds);
          const problem = evidenceProblem(step[kind], film.stage);
          if (problem) addError(file, `${label}.act.${kind}: ${problem}`);
        }
        if (kind === 'lens' || kind === 'contact') {
          if (!c.people?.some(person => person?.id === step[kind]?.person)) addError(file, `${label}.act.${kind}.person phải là ID trong people`);
          if (kind === 'lens' && !/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(step.lens?.to ?? '')) addError(file, `${label}.act.lens cần "to" dạng "13/12/2026 09:12"`);
        }
        if (kind === 'call' && !c.people?.some(person => person?.id === step.call)) addError(file, `${label}.act.call phải là ID trong people`);
      }
    }
  }

  for (const [index, folder] of collections.folders.entries()) {
    if (!isRecord(folder)) continue;
    const label = `folders[${index}]`;
    if (folder.device !== undefined && !DEVICE_KINDS.includes(folder.device)) {
      addError(file, `${label}.device phải là một trong: ${DEVICE_KINDS.join(', ')}`);
    }
    if (folder.within !== undefined) {
      const host = collections.folders.find(item => item?.id === folder.within);
      if (!host?.desktop) addError(file, `${label}.within phải là ID của folder có desktop`);
      if (!folder.device || !DEVICE_APPS.includes(folder.app)) {
        addError(file, `${label} nằm trong máy khác nên cần device và app (${DEVICE_APPS.join(', ')})`);
      }
      if (folder.lock === 'dial') addError(file, `${label}: mục nằm trong máy không dùng khóa "dial"`);
    }
    if (folder.desktop !== undefined) checkDesktop(folder, label);
    if (folder.password === undefined) {
      if (folder.lock !== undefined) addError(file, `${label}.lock chỉ dùng khi có password`);
      continue;
    }
    if (folder.lock !== undefined && !['keypad', 'dial', 'password'].includes(folder.lock)) {
      addError(file, `${label}.lock phải là "keypad", "dial" hoặc "password"`);
    }
    if (folder.lock === 'password') {
      if (typeof folder.password !== 'string' || folder.password.trim().length === 0) {
        addError(file, `${label}.password phải là chuỗi không rỗng khi lock là "password"`);
      }
    } else if (typeof folder.password !== 'string' || !/^\d{1,8}$/.test(folder.password)) {
      addError(file, `${label}.password phải là chuỗi 1–8 chữ số (bàn phím mở khóa chỉ có số)`);
    }
    if (folder.lock === 'dial' && String(folder.password).length !== 4) {
      addError(file, `${label}: khóa "dial" chỉ dùng được với mã 4 chữ số`);
    }
  }

  for (const [index, person] of collections.people.entries()) {
    if (!isRecord(person)) continue;
    validateStageNumber(person.stage, `people[${index}].stage`, collections.stages.length, file);
    if (person.suspect !== undefined && typeof person.suspect !== 'boolean') {
      addError(file, `people[${index}].suspect phải là boolean`);
    }
  }

  const deviceFolderIds = new Set(collections.folders.filter(folder => folder?.device).map(folder => folder.id));
  for (const [index, evidence] of collections.evidence.entries()) {
    if (!isRecord(evidence)) continue;
    const label = `evidence[${index}] (${evidence.code ?? evidence.id})`;
    const inDevice = deviceFolderIds.has(evidence.folder);
    if (evidence.app !== undefined && !DEVICE_APPS.includes(evidence.app)) {
      addError(file, `${label}.app phải là một trong: ${DEVICE_APPS.join(', ')}`);
    } else if (inDevice && evidence.app === undefined) {
      addError(file, `${label} nằm trong thiết bị nên cần field app`);
    } else if (!inDevice && evidence.app !== undefined) {
      addError(file, `${label}.app chỉ dùng khi folder có device`);
    }
  }

  const sourceDataByEvidence = new Map();
  for (const [index, evidence] of collections.evidence.entries()) {
    if (!isRecord(evidence)) continue;
    const label = `evidence[${index}]`;
    checkReference(file, `${label}.folder`, evidence.folder, folderIds);
    if (evidence.epilogue !== undefined && typeof evidence.epilogue !== 'boolean') {
      addError(file, `${label}.epilogue phải là boolean`);
    }
    if (!evidence.epilogue || evidence.stage !== undefined) {
      validateStageNumber(evidence.stage, `${label}.stage`, collections.stages.length, file);
    }
    if (evidence.type !== 'character' && !evidence.template) {
      addError(file, `${evidence.code ?? evidence.id}: thiếu template`);
    }
    if (evidence.template && !RENDERER_TEMPLATES.has(evidence.template)) {
      addWarning(file, `${evidence.code ?? evidence.id}: template "${evidence.template}" chưa có renderer riêng; sẽ dùng generic renderer`);
    }
    if (evidence.type === 'character' && evidence.code &&
      !characterCodes.has(normalizeAssetCode(evidence.code))) {
      addError(file, `${label}.code "${evidence.code}" không khớp people[].id`);
    }

    const source = evidence.data?.source;
    if (source !== undefined) {
      sourceDataByEvidence.set(evidence, readSourceJson(file, source, `${label} (${evidence.code ?? evidence.id})`));
    }

    if (evidence.data?.source) {
      const sourceData = sourceDataByEvidence.get(evidence);
      for (const ref of mediaRefs(sourceData, `${label}.data.source`)) {
        validateMediaPath(file, ref.label, ref.value, caseIds, c.id);
      }
      checkCaptured(file, `${label} (${evidence.code})`, sourceData);
      const flash = sourceData?.data?.chat?.flash;
      if (flash !== undefined) {
        if (evidence.app !== 'social') {
          addError(file, `${label} (${evidence.code}): chat.flash chỉ dùng trong app social`);
        } else if (![flash?.sender, flash?.text].every(value => typeof value === 'string' && value.trim())) {
          addError(file, `${label} (${evidence.code}): chat.flash cần sender và text`);
        }
      }
    }
  }

  for (const { task, stageIndex, taskIndex } of taskEntries) {
    if (!isRecord(task)) continue;
    const label = `stages[${stageIndex}].tasks[${taskIndex}]`;
    if (!['choice', 'person', 'confront', 'password', 'verdict', 'timeline', 'fill', 'excerpt'].includes(task.type)) {
      addError(file, `${label}.type không được hỗ trợ: ${JSON.stringify(task.type)}`);
    }
    if (typeof task.question !== 'string' || task.question.length === 0) {
      addError(file, `${label}.question phải là chuỗi không rỗng`);
    }

    if (task.type === 'choice') {
      if (!Array.isArray(task.options) || task.options.length === 0) {
        addError(file, `${label}.options phải là array không rỗng`);
      } else {
        const optionIds = new Set();
        for (const [optionIndex, option] of task.options.entries()) {
          if (!isRecord(option) || typeof option.id !== 'string' || !option.id) {
            addError(file, `${label}.options[${optionIndex}].id phải là chuỗi không rỗng`);
          } else if (optionIds.has(option.id)) {
            addError(file, `${label}.options có ID trùng: "${option.id}"`);
          } else {
            optionIds.add(option.id);
          }
        }
        if (task.answer !== undefined && !optionIds.has(task.answer)) {
          addError(file, `${label}.answer không khớp options[].id: ${JSON.stringify(task.answer)}`);
        }
      }
      if (task.answer === undefined && !task.submitEvidence) {
        addError(file, `${label}.answer là bắt buộc nếu task không có submitEvidence`);
      }
    } else if (task.type === 'person') {
      checkReference(file, `${label}.answer`, task.answer, peopleIds);
      checkPersonUsable(`${label}.answer`, task.answer, stageIndex);
    } else if (task.type === 'confront') {
      checkReference(file, `${label}.person`, task.person, peopleIds);
      if (!Array.isArray(task.statements) || task.statements.length === 0) {
        addError(file, `${label}.statements phải là array không rỗng`);
      } else {
        task.statements.forEach((statement, statementIndex) => {
          const statementLabel = `${label}.statements[${statementIndex}]`;
          if (!isRecord(statement) || !Array.isArray(statement.answer) || statement.answer.length === 0) {
            addError(file, `${statementLabel}.answer phải là array evidence ID không rỗng`);
            return;
          }
          statement.answer.forEach((id, answerIndex) =>
            checkReference(file, `${statementLabel}.answer[${answerIndex}]`, id, evidenceIds));
          // Mỗi ID là một đáp án thay thế, nên chỉ kẹt khi không ID nào chọn được.
          const problems = statement.answer.map(id => evidenceProblem(id, stageIndex));
          if (problems.every(Boolean)) {
            addError(file, `${statementLabel}.answer không thể trả lời: ${problems.join('; ')}`);
          }
          if (!isText(statement.text)) addError(file, `${statementLabel}.text phải là chuỗi không rỗng`);
          else {
            // Câu khai đem đối chất phải có nguyên văn trong tài liệu ghi ở source, nếu không người chơi tìm không ra.
            const code = String(statement.source ?? '').match(/^EV\d+/i)?.[0].toLowerCase();
            const quoted = evidenceById.get(code)?.data?.source;
            const path = isText(quoted) ? resolve(root, quoted) : null;
            if (path?.startsWith(root + sep) && existsSync(path) &&
              !readFileSync(path, 'utf8').includes(JSON.stringify(statement.text).slice(1, -1))) {
              addError(file, `${statementLabel}.text không có nguyên văn trong ${code.toUpperCase()}: "${statement.text}"`);
            }
          }
        });
      }
    } else if (task.type === 'verdict') {
      if (!Array.isArray(task.claims) || task.claims.length === 0) {
        addError(file, `${label}.claims phải là array không rỗng`);
      } else {
        const claimIds = new Set();
        task.claims.forEach((claim, claimIndex) => {
          const claimLabel = `${label}.claims[${claimIndex}]`;
          if (!isRecord(claim) || !isText(claim.id)) {
            addError(file, `${claimLabel}.id phải là chuỗi không rỗng`);
          } else if (claimIds.has(claim.id)) {
            addError(file, `${claimLabel}.id bị trùng: "${claim.id}"`);
          } else {
            claimIds.add(claim.id);
          }
          if (!isText(claim?.text)) {
            addError(file, `${claimLabel}.text phải là chuỗi không rỗng`);
          }
          if (!['proven', 'refuted', 'unproven'].includes(claim?.answer)) {
            addError(file, `${claimLabel}.answer phải là "proven", "refuted" hoặc "unproven"`);
          }
        });
      }
    } else if (task.type === 'timeline') {
      const cardIds = new Set();
      if (!Array.isArray(task.cards) || task.cards.length === 0) {
        addError(file, `${label}.cards phải là array không rỗng`);
      } else {
        task.cards.forEach((card, cardIndex) => {
          const cardLabel = `${label}.cards[${cardIndex}]`;
          if (!isRecord(card) || !isText(card.id)) {
            addError(file, `${cardLabel}.id phải là chuỗi không rỗng`);
          } else if (cardIds.has(card.id)) {
            addError(file, `${cardLabel}.id bị trùng: "${card.id}"`);
          } else {
            cardIds.add(card.id);
          }
          if (!isText(card?.label)) {
            addError(file, `${cardLabel}.label phải là chuỗi không rỗng`);
          }
          if (card?.icon !== undefined && !['message', 'phone', 'car', 'boat', 'home'].includes(card.icon)) {
            addError(file, `${cardLabel}.icon phải là message, phone, car, boat hoặc home`);
          }
          if (card?.personId !== undefined) {
            checkReference(file, `${cardLabel}.personId`, card.personId, peopleIds);
            const person = peopleById.get(card.personId);
            if (person && person.stage > stageIndex) {
              addError(file, `${cardLabel}.personId: "${card.personId}" tới stage ${person.stage} mới xuất hiện, câu hỏi ở stage ${stageIndex}`);
            }
          }
        });
      }
      if (!Array.isArray(task.slots) || task.slots.length === 0) {
        addError(file, `${label}.slots phải là array không rỗng`);
      } else {
        const slotIds = new Set();
        const usedAnswers = new Set();
        task.slots.forEach((slot, slotIndex) => {
          const slotLabel = `${label}.slots[${slotIndex}]`;
          if (!isRecord(slot) || !isText(slot.id)) {
            addError(file, `${slotLabel}.id phải là chuỗi không rỗng`);
          } else if (slotIds.has(slot.id)) {
            addError(file, `${slotLabel}.id bị trùng: "${slot.id}"`);
          } else {
            slotIds.add(slot.id);
          }
          if (!isText(slot?.time)) {
            addError(file, `${slotLabel}.time phải là chuỗi không rỗng`);
          }
          if (!isText(slot?.answer) || !cardIds.has(slot.answer)) {
            addError(file, `${slotLabel}.answer phải tham chiếu cards[].id hợp lệ`);
          } else if (usedAnswers.has(slot.answer)) {
            addError(file, `${slotLabel}.answer bị trùng với khung giờ khác: "${slot.answer}"`);
          } else {
            usedAnswers.add(slot.answer);
          }
        });
      }
      if (task.nightMap !== undefined && (task.nightMap !== true || task.slots?.length !== 5 || task.slots.some(slot => !/^\d\d:\d\d$/.test(slot?.time)))) {
        addError(file, `${label}.nightMap cần đúng 5 khung giờ dạng "19:05"`);
      }
    } else if (task.type === 'fill') {
      if (!Array.isArray(task.fields) || task.fields.length === 0) {
        addError(file, `${label}.fields phải là array không rỗng`);
      } else {
        const fieldIds = new Set();
        task.fields.forEach((field, fieldIndex) => {
          const fieldLabel = `${label}.fields[${fieldIndex}]`;
          if (!isRecord(field) || !isText(field.id)) {
            addError(file, `${fieldLabel}.id phải là chuỗi không rỗng`);
          } else if (fieldIds.has(field.id)) {
            addError(file, `${fieldLabel}.id bị trùng: "${field.id}"`);
          } else {
            fieldIds.add(field.id);
          }
          if (!isText(field?.label)) {
            addError(file, `${fieldLabel}.label phải là chuỗi không rỗng`);
          }
          if (!Array.isArray(field?.accept) || field.accept.length === 0 || !field.accept.every(isText)) {
            addError(file, `${fieldLabel}.accept phải là array chuỗi không rỗng`);
          }
          if (field?.match !== undefined && !['exact', 'includes'].includes(field.match)) {
            addError(file, `${fieldLabel}.match phải là "exact" hoặc "includes"`);
          }
        });
      }
    } else if (task.type === 'excerpt') {
      if (!Array.isArray(task.excerpts) || task.excerpts.length === 0) {
        addError(file, `${label}.excerpts phải là array không rỗng`);
      } else {
        const excerptIds = new Set();
        task.excerpts.forEach((excerpt, excerptIndex) => {
          const excerptLabel = `${label}.excerpts[${excerptIndex}]`;
          if (!isRecord(excerpt) || !isText(excerpt.id)) {
            addError(file, `${excerptLabel}.id phải là chuỗi không rỗng`);
          } else if (excerptIds.has(excerpt.id)) {
            addError(file, `${excerptLabel}.id bị trùng: "${excerpt.id}"`);
          } else {
            excerptIds.add(excerpt.id);
          }
          if (!isText(excerpt?.source)) addError(file, `${excerptLabel}.source phải là chuỗi không rỗng`);
          if (!isText(excerpt?.quote)) addError(file, `${excerptLabel}.quote phải là chuỗi không rỗng`);
        });
        if (!isText(task.answer) || !excerptIds.has(task.answer)) {
          addError(file, `${label}.answer phải khớp excerpts[].id`);
        }
      }
    } else if (task.type === 'password' &&
      typeof task.password !== 'string' && typeof task.answer !== 'string') {
      addError(file, `${label}: task password cần password hoặc answer`);
    }

    if (task.suspectAnswer !== undefined) {
      checkReference(file, `${label}.suspectAnswer`, task.suspectAnswer, peopleIds);
      checkPersonUsable(`${label}.suspectAnswer`, task.suspectAnswer, stageIndex);
      if (peopleById.get(task.suspectAnswer)?.suspect === false) {
        addError(file, `${label}.suspectAnswer: "${task.suspectAnswer}" có suspect: false nên không có trong danh sách chọn`);
      }
      if (task.submitEvidence === undefined) {
        addError(file, `${label}.suspectAnswer chỉ được chấm khi có submitEvidence`);
      }
    }
    if (task.submitEvidence !== undefined) {
      if (!isRecord(task.submitEvidence)) {
        addError(file, `${label}.submitEvidence phải là object`);
      } else {
        const requiredEvidence = task.submitEvidence.ids;
        if (!['choice', 'person'].includes(task.type)) {
          addError(file, `${label}.submitEvidence chỉ dùng được với task choice hoặc person`);
        }
        if (!Array.isArray(requiredEvidence) || requiredEvidence.length < 1 || requiredEvidence.length > 2) {
          addError(file, `${label}.submitEvidence.ids phải có 1 hoặc 2 evidence ID (server chỉ nhận tối đa 2)`);
        } else {
          const uniqueEvidenceIds = new Set();
          requiredEvidence.forEach((id, evidenceIndex) => {
            checkReference(file, `${label}.submitEvidence.ids[${evidenceIndex}]`, id, evidenceIds);
            if (uniqueEvidenceIds.has(id)) addError(file, `${label}.submitEvidence.ids có ID trùng: "${id}"`);
            uniqueEvidenceIds.add(id);
            const problem = evidenceProblem(id, stageIndex);
            if (problem) addError(file, `${label}.submitEvidence.ids[${evidenceIndex}]: ${problem}`);
          });
        }
        if (task.submitEvidence.min !== undefined &&
          (!Number.isInteger(task.submitEvidence.min) || task.submitEvidence.min < 0)) {
          addError(file, `${label}.submitEvidence.min phải là số nguyên không âm`);
        }
        if (Array.isArray(requiredEvidence) && Number.isInteger(task.submitEvidence.min) &&
          task.submitEvidence.min !== requiredEvidence.length) {
          addError(file, `${label}.submitEvidence.min phải bằng số evidence ID được khai báo (${requiredEvidence.length})`);
        }
      }
    }
  }

  for (const [index, evidence] of collections.evidence.entries()) {
    if (!isRecord(evidence) || !evidence.code) continue;
    const directMedia = mediaRefs(evidence, `evidence[${index}]`);
    const sourceData = sourceDataByEvidence.get(evidence);
    const sourceMedia = mediaRefs(sourceData, `evidence[${index}].data.source`);
    if (directMedia.length || sourceMedia.length) continue;

    let requiredKind = null;
    if (['photo', 'camera'].includes(evidence.type) ||
      ['mau-anh-hien-truong', 'mau-camera-giam-sat'].includes(evidence.template)) {
      requiredKind = 'image';
    } else if (evidence.type === 'audio' || evidence.template === 'mau-ghi-am-video') {
      const record = sourceData?.m ?? sourceData?.data?.m ?? sourceData?.data ?? sourceData;
      requiredKind = evidence.type === 'video' || record?.kind === 'video' ? 'video' : 'audio';
    } else if (evidence.type === 'video') {
      requiredKind = 'video';
    }
    if (!requiredKind) continue;

    const resolvedAssets = [
      ...listCaseAssets(contentDir, c.id),
      ...listCaseMediaAssets(contentDir, c.id),
    ].filter(asset => normalizeAssetCode(asset.code) === normalizeAssetCode(evidence.code));
    const expectedAssets = resolvedAssets.filter(asset => asset.mediaKind === requiredKind);
    // Vụ mới dựng chưa có ảnh hay ghi âm thật thì ghi pendingMedia, người chơi đọc phần tả bằng chữ.
    if (expectedAssets.length === 0 && evidence.pendingMedia === true) {
      addWarning(file, `${evidence.code}: còn chờ ${requiredKind} thật (pendingMedia)`);
    } else if (expectedAssets.length === 0) {
      const mediaDir = { image: 'images', audio: 'audio', video: 'video' }[requiredKind];
      addError(
        file,
        `${evidence.code}: không tìm thấy ${requiredKind} theo quy ước content/${c.id}/${mediaDir}/${c.id}_${evidence.code}_01.<ext>`,
      );
    }
  }

  for (const asset of [
    ...listCaseAssets(contentDir, c.id),
    ...listCaseMediaAssets(contentDir, c.id),
  ]) {
    if (!statSync(asset.filePath, { throwIfNoEntry: false })?.isFile()) {
      addError(file, `media không tồn tại hoặc không phải file: ${relative(root, asset.filePath)}`);
    }
  }

  for (const ref of mediaRefs(c, 'case')) {
    validateMediaPath(file, ref.label, ref.value, caseIds, c.id);
  }
}

if (warnings.length) {
  console.warn(`\nCảnh báo (${warnings.length}):\n${warnings.map(item => `- ${item}`).join('\n')}`);
}
if (errors.length) {
  console.error(`\nLỗi (${errors.length}):\n${errors.map(item => `- ${item}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`validate: ok (${parsedCases.length} case, ${warnings.length} cảnh báo)`);
}

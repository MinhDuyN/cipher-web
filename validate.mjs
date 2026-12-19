import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import {
  listCaseAssets,
  listCaseMediaAssets,
  normalizeAssetCode,
} from './server/assets.mjs';

const root = resolve(import.meta.dirname);
const caseDir = resolve(root, 'server', 'cases');
const filesDir = resolve(root, 'server', 'files');
const contentDir = resolve(root, 'content');
const rendererFile = resolve(root, 'src', 'features', 'room-preview', 'EvidenceTemplateDocument.tsx');
const errors = [];
const warnings = [];
const parsedCases = [];
const sourceCache = new Map();
const MEDIA_EXTENSION = /\.(?:png|jpe?g|webp|mp3|wav|ogg|m4a|mp4|webm)$/i;
const MEDIA_FIELD = /(?:src|url|path|asset|cover|image|audio|video|file)/i;
const rendererSource = readFileSync(rendererFile, 'utf8');
const RENDERER_TEMPLATES = new Set(
  [...rendererSource.matchAll(/\bitem\.template\s*===\s*['"]([^'"]+)['"]/g)]
    .map(([, template]) => template),
);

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

for (const { file, value: c } of parsedCases) {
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

  for (const [index, person] of collections.people.entries()) {
    if (!isRecord(person)) continue;
    validateStageNumber(person.stage, `people[${index}].stage`, collections.stages.length, file);
    if (person.suspect !== undefined && typeof person.suspect !== 'boolean') {
      addError(file, `people[${index}].suspect phải là boolean`);
    }
  }

  const sourceDataByEvidence = new Map();
  for (const [index, evidence] of collections.evidence.entries()) {
    if (!isRecord(evidence)) continue;
    const label = `evidence[${index}]`;
    checkReference(file, `${label}.folder`, evidence.folder, folderIds);
    validateStageNumber(evidence.stage, `${label}.stage`, collections.stages.length, file);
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
    }
  }

  for (const { task, stageIndex, taskIndex } of taskEntries) {
    if (!isRecord(task)) continue;
    const label = `stages[${stageIndex}].tasks[${taskIndex}]`;
    if (!['choice', 'person', 'confront', 'password'].includes(task.type)) {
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
        });
      }
    } else if (task.type === 'password' &&
      typeof task.password !== 'string' && typeof task.answer !== 'string') {
      addError(file, `${label}: task password cần password hoặc answer`);
    }

    if (task.suspectAnswer !== undefined) {
      checkReference(file, `${label}.suspectAnswer`, task.suspectAnswer, peopleIds);
    }
    if (task.submitEvidence !== undefined) {
      if (!isRecord(task.submitEvidence)) {
        addError(file, `${label}.submitEvidence phải là object`);
      } else {
        const requiredEvidence = task.submitEvidence.ids;
        if (requiredEvidence !== undefined && !Array.isArray(requiredEvidence)) {
          addError(file, `${label}.submitEvidence.ids phải là array`);
        } else if (Array.isArray(requiredEvidence)) {
          const uniqueEvidenceIds = new Set();
          requiredEvidence.forEach((id, evidenceIndex) => {
            checkReference(file, `${label}.submitEvidence.ids[${evidenceIndex}]`, id, evidenceIds);
            if (uniqueEvidenceIds.has(id)) addError(file, `${label}.submitEvidence.ids có ID trùng: "${id}"`);
            uniqueEvidenceIds.add(id);
          });
        }
        if (task.submitEvidence.min !== undefined &&
          (!Number.isInteger(task.submitEvidence.min) || task.submitEvidence.min < 0)) {
          addError(file, `${label}.submitEvidence.min phải là số nguyên không âm`);
        }
        if (Array.isArray(requiredEvidence) && Number.isInteger(task.submitEvidence.min) &&
          task.submitEvidence.min > requiredEvidence.length) {
          addError(file, `${label}.submitEvidence.min lớn hơn số evidence ID được khai báo`);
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
    if (expectedAssets.length === 0) {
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

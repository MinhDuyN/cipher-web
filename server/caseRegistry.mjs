import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function ensureCharacterDossiers(caseData) {
  const people = Array.isArray(caseData?.people) ? caseData.people : [];
  const publicCharacters = Array.isArray(caseData?.public?.publicCharacters)
    ? caseData.public.publicCharacters
    : [];
  const evidence = Array.isArray(caseData?.evidence) ? caseData.evidence : [];
  const folders = Array.isArray(caseData?.folders) ? caseData.folders : [];

  if (
    people.length === 0 ||
    publicCharacters.length === 0 ||
    evidence.some((item) => item?.type === 'character')
  ) {
    return caseData;
  }

  const publicById = new Map(publicCharacters.map((item) => [item.id, item]));
  const hasCharactersFolder = folders.some((folder) => folder?.id === 'characters');
  const nextFolders = hasCharactersFolder
    ? folders
    : [{ id: 'characters', code: 'NV', title: 'Hồ sơ nhân vật' }, ...folders];

  const synthesizedCharacters = people.map((person) => {
    const pub = publicById.get(person.id);
    const code = pub?.code ?? String(person.id).toUpperCase();
    const role = person.role ?? pub?.publicRole ?? 'Nhân vật liên quan';
    const note = pub?.publicNote ?? '';
    return {
      id: `char-${person.id}`,
      code,
      folder: 'characters',
      stage: Number.isInteger(person.stage) ? person.stage : 0,
      type: 'character',
      title: person.victim ? `${person.name} · Nạn nhân` : person.name,
      summary: note || role,
      documentTypeLabel: 'Hồ sơ nhân vật',
      timestampLabel: 'Hồ sơ công khai',
      contentMarkdown: [person.name, role, note].filter(Boolean).join('\n\n'),
      assets: [],
    };
  });

  return {
    ...caseData,
    folders: nextFolders,
    evidence: [...synthesizedCharacters, ...evidence],
  };
}

export function loadCases(casesDirectory) {
  return new Map(
    readdirSync(casesDirectory)
      .filter((filename) => filename.endsWith('.json'))
      .map((filename) => {
        const rawCase = JSON.parse(
          readFileSync(join(casesDirectory, filename), 'utf8'),
        );
        const caseData = ensureCharacterDossiers(rawCase);
        return [caseData.id, caseData];
      }),
  );
}

export function isCaseAvailable(caseData, now = Date.now()) {
  return caseData.hidden !== true &&
    (!caseData.releaseAt || Date.parse(caseData.releaseAt) <= now);
}

/** Vụ vẫn hiện trong danh mục nhưng không vào chơi được. */
export const isCasePaused = caseData => caseData.public?.status === 'paused';

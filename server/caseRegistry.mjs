import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function loadCases(casesDirectory) {
  return new Map(
    readdirSync(casesDirectory)
      .filter((filename) => filename.endsWith('.json'))
      .map((filename) => {
        const caseData = JSON.parse(
          readFileSync(join(casesDirectory, filename), 'utf8'),
        );
        return [caseData.id, caseData];
      }),
  );
}

export function isCaseAvailable(caseData, now = Date.now()) {
  return caseData.hidden !== true &&
    (!caseData.releaseAt || Date.parse(caseData.releaseAt) <= now);
}

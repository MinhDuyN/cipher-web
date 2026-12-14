import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname);
const caseDir = join(root, 'server', 'cases');
const filesDir = join(root, 'server', 'files');
const failures = [];
for (const file of readdirSync(caseDir).filter(f => f.endsWith('.json'))) {
  const c = JSON.parse(readFileSync(join(caseDir, file), 'utf8'));
  if (!c.id || !Array.isArray(c.evidence) || !Array.isArray(c.stages)) failures.push(`${file}: cấu trúc case không hợp lệ`);
  for (const e of c.evidence ?? []) {
    if (c.id !== 'demo' && e.type !== 'character' && !e.template) failures.push(`${file}/${e.code}: thiếu template`);
    if (e.assets) for (const a of e.assets) {
      const rel = a.deliveryUrl?.replace(/^\/files\//, '');
      if (!rel || !statSync(join(filesDir, rel), { throwIfNoEntry: false })) failures.push(`${file}/${e.code}: thiếu asset ${a.deliveryUrl}`);
    }
  }
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log('validate: ok');

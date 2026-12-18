import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { actions as a, newState, view } from './engine.mjs';
import {
  getCaseAssetsForCode,
  getCaseMediaAssetsForCode,
  getPublicCaseAsset,
  listCaseAssets,
  listCaseMediaAssets,
} from './assets.mjs';
import { isCaseAvailable, loadCases } from './caseRegistry.mjs';

test('danh mục backend nhận case mới được thêm khi server vẫn đang chạy', () => {
  const casesDirectory = mkdtempSync(join(tmpdir(), 'cipher-cases-'));
  try {
    writeFileSync(join(casesDirectory, 'case-one.json'), JSON.stringify({ id: 'case-one' }));
    const initialCases = loadCases(casesDirectory);

    writeFileSync(join(casesDirectory, 'case-two.json'), JSON.stringify({ id: 'case-two' }));
    const refreshedCases = loadCases(casesDirectory);

    assert.deepEqual([...initialCases.keys()], ['case-one']);
    assert.deepEqual([...refreshedCases.keys()].sort(), ['case-one', 'case-two']);
  } finally {
    rmSync(casesDirectory, { recursive: true, force: true });
  }
});

test('case ẩn không được công khai hoặc mở phiên chơi', () => {
  assert.equal(isCaseAvailable({ id: 'public-case' }), true);
  assert.equal(isCaseAvailable({ id: 'hidden-case', hidden: true }), false);
  assert.equal(
    isCaseAvailable({ id: 'scheduled-case', releaseAt: '2027-01-01T00:00:00Z' }, Date.parse('2026-12-15T00:00:00Z')),
    false,
  );
});

test('chơi hết vụ demo, không lộ đáp án', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/demo.json', import.meta.url)));
  const s = newState(c);
  assert.doesNotMatch(JSON.stringify(view(c, s)), /"answer"|"explain"|Camera đầu hẻm/);
  a.open(c, s, { folderId: 'hs1' });
  assert.equal(a.answer(c, s, { taskId: 't1', choice: 'break' }).correct, false);
  assert.equal(a.answer(c, s, { taskId: 't1', choice: 'key' }).stageCleared, 0);
  assert.equal(view(c, s).folders.find(f => f.id === 'hs1').supplement, true);
  a.answer(c, s, { taskId: 't2', choice: 'nam' });
  a.open(c, s, { folderId: 'hs1' });
  a.hint(c, s);
  a.answer(c, s, { taskId: 't3', statement: 1, evidenceId: 's2' });
  assert.equal(view(c, s).done, true);
  assert.equal(s.score, 1250);
});

test('khi điểm về 0 thì vụ án chuyển sang trạng thái thua', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/demo.json', import.meta.url)));
  c.startScore = 250;
  c.penalty = { wrong: 250 };
  const s = newState(c);
  const result = a.answer(c, s, { taskId: 't1', choice: 'break' });
  assert.equal(result.correct, false);
  assert.equal(result.lost, true);
  assert.equal(s.score, 0);
  assert.equal(view(c, s).lost, true);
});

test('case mới mở đúng chứng cứ theo mission và chỉ chấm đáp án trên server', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/case-002-test.json', import.meta.url)));
  const s = newState(c);
  const initialView = view(c, s);

  assert.equal(initialView.case.title, 'Đêm ở Trạm Sương');
  assert.equal(initialView.stageTitle, c.stages[0].title);
  assert.doesNotMatch(JSON.stringify(initialView), /"answer"|"submitEvidence"|"explain"/);
  a.open(c, s, { folderId: 'characters' });
  a.open(c, s, { folderId: 'initial' });
  assert.deepEqual(view(c, s).evidence.map((item) => item.code), [
    'NV01', 'NV02', 'NV03', 'NV04', 'NV05', 'EV001', 'EV002', 'EV003', 'EV004', 'EV005',
  ]);

  assert.equal(a.answer(c, s, { taskId: 'm1-cause', choice: 'weather' }).correct, false);
  assert.equal(s.stage, 0);
  assert.equal(a.answer(c, s, { taskId: 'm1-cause', choice: 'support' }).stageCleared, 0);
  assert.deepEqual(view(c, s).evidence.map((item) => item.code), [
    'NV01', 'NV02', 'NV03', 'NV04', 'NV05', 'EV001', 'EV002', 'EV003', 'EV004', 'EV005',
  ]);
  a.open(c, s, { folderId: 'timeline' });
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV006'));
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV007'));
  assert.ok(!view(c, s).evidence.some((item) => item.code === 'EV008'));

  assert.equal(a.answer(c, s, { taskId: 'm2-timeline', choice: 'mai' }).correct, false);
  assert.equal(a.answer(c, s, { taskId: 'm2-timeline', choice: 'khai' }).stageCleared, 1);
  a.open(c, s, { folderId: 'final' });
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV008'));
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV009'));

  const incorrectSubmission = a.submit(c, s, {
    taskId: 'm3-evidence',
    choice: 'mai',
    evidenceIds: ['ev006', 'ev009'],
  });
  assert.equal(incorrectSubmission.correct, false);
  assert.equal(s.done, false);
  const finalSubmission = a.submit(c, s, {
    taskId: 'm3-evidence',
    choice: 'khai',
    evidenceIds: ['ev009', 'ev006'],
  });
  assert.equal(finalSubmission.correct, true);
  assert.equal(s.done, true);
  assert.equal(view(c, s).ending[0].title, c.ending[0].title);
});

test('case assets resolve by case/code and only presentation art is public', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/case-002-test.json', import.meta.url)));
  const contentDir = resolve(fileURLToPath(new URL('../content', import.meta.url)));
  const assets = listCaseAssets(contentDir, c.id);
  const publicCharacterCodes = c.public.publicCharacters.map((character) => character.code);

  assert.equal(assets.length, 18);
  for (const code of publicCharacterCodes) {
    assert.equal(getCaseAssetsForCode(contentDir, c.id, code).length, 1);
  }
  assert.equal(getCaseAssetsForCode(contentDir, c.id, 'EV005').length, 2);
  assert.equal(getCaseAssetsForCode(contentDir, c.id, 'EV007').length, 5);
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'intro-1', publicCharacterCodes));
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'transition-1', publicCharacterCodes));
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'ending-1', publicCharacterCodes));
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'nv1-1', publicCharacterCodes));
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'ev5-1', publicCharacterCodes), null);
});

test('vụ án Bữa cơm cuối cùng giữ kín NV07/EV tương lai và phân giải đủ 18 ảnh + 1 audio', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/case-001-buacomcuoicung.json', import.meta.url)));
  const contentDir = resolve(fileURLToPath(new URL('../content', import.meta.url)));
  const assets = listCaseAssets(contentDir, c.id);
  const mediaAssets = listCaseMediaAssets(contentDir, c.id);
  const publicCharacterCodes = c.public.publicCharacters.map((character) => character.code);

  assert.equal(assets.length, 18);
  assert.equal(mediaAssets.length, 1);
  assert.equal(getCaseAssetsForCode(contentDir, c.id, 'EV006').length, 4);
  assert.equal(getCaseMediaAssetsForCode(contentDir, c.id, 'EV008')[0]?.filename, 'case-001-buacomcuoicung_EV008_01.mp3');
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'nv7-1', publicCharacterCodes), null);
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'ev6-1', publicCharacterCodes), null);
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'ev8-1', publicCharacterCodes), null);

  const s = newState(c);
  const initialView = view(c, s);
  assert.equal(initialView.stageTitle, c.stages[0].title);
  assert.equal(initialView.stageLeadIn, c.stages[0].leadIn);
  assert.ok(!initialView.people.some((person) => person.id === 'nv07'));
  assert.doesNotMatch(JSON.stringify(initialView), /"answer"|"submitEvidence"|"explain"|Đỗ Minh Khang/);

  a.open(c, s, { folderId: 'chars' });
  a.open(c, s, { folderId: 'm1' });
  assert.ok(!view(c, s).evidence.some((item) => item.code === 'NV07'));
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV008'));

  const wrongM1 = a.answer(c, s, { taskId: 'm1-q1', choice: 'A' });
  assert.equal(wrongM1.correct, false);
  assert.equal(wrongM1.wrongMessage, c.stages[0].wrongMessage);
  assert.equal(a.answer(c, s, { taskId: 'm1-q1', choice: 'B' }).stageCleared, 0);

  a.open(c, s, { folderId: 'm2' });
  assert.equal(a.submit(c, s, { taskId: 'm2-q1', choice: 'C', evidenceIds: ['ev010', 'ev011'] }).stageCleared, 1);

  a.open(c, s, { folderId: 'm3' });
  assert.equal(a.answer(c, s, { taskId: 'm3-q1', choice: 'C' }).stageCleared, 2);

  a.open(c, s, { folderId: 'chars' });
  a.open(c, s, { folderId: 'm4' });
  const m4View = view(c, s);
  assert.ok(m4View.people.some((person) => person.id === 'nv07'));
  assert.ok(m4View.evidence.some((item) => item.code === 'NV07'));
  assert.equal(a.submit(c, s, { taskId: 'm4-q1', choice: 'C', evidenceIds: ['ev008', 'ev018'] }).stageCleared, 3);
  assert.equal(view(c, s).done, true);
  assert.equal(view(c, s).ending.length, 6);
});

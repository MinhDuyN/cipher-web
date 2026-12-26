import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const CASE_ID = 'case-002-con-cua-me';
const original = readFileSync(join(root, 'server', 'cases', `${CASE_ID}.json`), 'utf8');

function validate(mutate = () => {}, filename = `${CASE_ID}.json`) {
  const directory = mkdtempSync(join(tmpdir(), 'cipher-validate-'));
  try {
    const c = JSON.parse(original);
    mutate(c);
    writeFileSync(join(directory, filename), JSON.stringify(c));
    const run = spawnSync(process.execPath, [join(root, 'validate.mjs'), directory], { encoding: 'utf8' });
    return { code: run.status, output: run.stdout + run.stderr };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

const tasks = c => c.stages.flatMap(stage => stage.tasks);
const find = (c, type) => tasks(c).find(task => task.type === type);
const final = c => tasks(c).find(task => task.submitEvidence);
const lateEvidence = c => c.evidence.find(e => e.stage === c.stages.length - 1 && e.type !== 'character');

test('case thật không có lỗi', () => {
  const { code, output } = validate();
  assert.equal(code, 0, output);
});

const broken = [
  ['chứng cứ đối chất ở chặng sau', c => {
    const task = c.stages[0].tasks[0];
    task.type = 'confront'; delete task.options; delete task.answer;
    task.person = c.people.find(p => p.suspect).id;
    task.statements = [{ text: 'Câu khai', source: 'EV', answer: [lateEvidence(c).id] }];
  }, /không thể trả lời/],
  ['câu khai không có nguyên văn trong lời khai', c => {
    const task = c.stages[0].tasks[0];
    task.type = 'confront'; delete task.options; delete task.answer;
    task.person = c.people.find(p => p.suspect).id;
    task.statements = [{ text: 'Câu này không ai khai.', source: 'EV004 · Lời khai', answer: ['ev001'] }];
  }, /không có nguyên văn trong EV004/],
  ['chứng cứ nộp là hồ sơ nhân vật', c => {
    const used = c.evidence.find(e => e.id === final(c).submitEvidence.ids[0]);
    used.type = 'character'; used.code = 'NV02';
  }, /là hồ sơ nhân vật/],
  ['nộp 3 chứng cứ', c => {
    final(c).submitEvidence = { ids: c.evidence.filter(e => e.type !== 'character').slice(0, 3).map(e => e.id), min: 3 };
  }, /tối đa 2/],
  ['kiểu thiết bị lạ', c => { c.folders[1].device = 'tivi'; }, /device phải là một trong/],
  ['ứng dụng lạ trong thiết bị', c => {
    c.folders[1].device = 'phone';
    for (const e of c.evidence) if (e.folder === c.folders[1].id) e.app = 'tro-choi';
  }, /app phải là một trong/],
  ['tài liệu trong thiết bị thiếu app', c => { c.folders[1].device = 'phone'; }, /cần field app/],
  ['tài liệu giấy lại khai app', c => {
    c.evidence.find(e => e.type !== 'character').app = 'mail';
  }, /chỉ dùng khi folder có device/],
  ['bình luận biến mất nằm ngoài app mạng xã hội', c => {
    c.folders[1].device = 'phone';
    for (const e of c.evidence) if (e.folder === c.folders[1].id) e.app = 'chat';
    c.evidence.find(e => e.app === 'chat').data.source = 'content/case-003-vang-mot/docs/EV004.json';
  }, /chat\.flash chỉ dùng trong app social/],
  ['ảnh chụp chat thiếu giờ chụp', c => {
    c.evidence.find(e => e.type !== 'character').data.source = 'content/case-mau/docs/EV006.json';
  }, /mau-tin-nhan-chat thiếu captured/],
  ['ảnh chụp cuộc gọi thiếu giờ chụp', c => {
    c.evidence.find(e => e.type !== 'character').data.source = 'content/case-mau/docs/EV007.json';
  }, /mau-cuoc-goi-sms thiếu captured/],
  ['ids rỗng', c => { final(c).submitEvidence = { ids: [], min: 0 }; }, /1 hoặc 2 evidence ID/],
  ['min khác số ids', c => {
    final(c).submitEvidence = { ids: c.evidence.filter(e => e.type !== 'character').slice(0, 2).map(e => e.id), min: 1 };
  }, /min phải bằng/],
  ['chứng cứ nộp ở chặng chưa mở', c => {
    const task = c.stages[0].tasks[0];
    task.submitEvidence = { ids: [lateEvidence(c).id], min: 1 };
  }, /mới mở, câu hỏi ở stage 0/],
  ['nghi phạm có suspect: false', c => { final(c).suspectAnswer = c.people.find(p => p.suspect === false && !p.victim).id; }, /suspect: false/],
  ['đáp án person là nạn nhân', c => {
    const task = c.stages[0].tasks[0];
    task.type = 'person'; delete task.options;
    task.answer = c.people.find(p => p.victim).id;
  }, /là nạn nhân/],
  ['suspectAnswer không kèm submitEvidence', c => { delete final(c).submitEvidence; }, /chỉ được chấm khi có submitEvidence/],
  ['thiếu title', c => { delete c.title; }, /title phải/],
  ['thiếu public', c => { delete c.public; }, /thiếu public/],
  ['thiếu intro', c => { delete c.intro; }, /intro phải/],
  ['thiếu ending', c => { delete c.ending; }, /ending phải/],
  ['mã khóa có chữ', c => { c.folders.find(f => f.password).password = 'ab12'; }, /chữ số/],
  ['khóa xoay với mã 6 số', c => { c.folders.find(f => f.password).password = '181299'; }, /4 chữ số/],
  ['ảnh public không tồn tại', c => {
    c.public.publicCharacters.find(p => p.portraitAssetUrl).portraitAssetUrl = '/khong-co.jpg';
  }, /không theo route server/],
];
for (const [name, mutate, message] of broken) {
  test(`bắt lỗi: ${name}`, () => {
    const { code, output } = validate(mutate);
    assert.equal(code, 1);
    assert.match(output, message);
  });
}

test('bắt lỗi: tên file khác case.id', () => {
  assert.match(validate(undefined, 'ten-khac.json').output, /tên file phải là/);
});

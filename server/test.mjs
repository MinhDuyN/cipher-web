import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { actions as a, newState, view } from './engine.mjs';
import {
  assetExpiresAt,
  fileEtag,
  getCaseAssetsForCode,
  getCaseMediaAssetsForCode,
  getPublicCaseAsset,
  isEvidenceAssetUnlocked,
  listCaseAssets,
  listCaseMediaAssets,
  matchesEtag,
} from './assets.mjs';
import { isCaseAvailable, isCasePaused, loadCases } from './caseRegistry.mjs';
import { resolveWebFile, serveWebApp } from './webApp.mjs';

function createSupplementEngineFixture() {
  return {
    id: 'fixture-supplement',
    title: 'Vụ kiểm thử bổ sung hồ sơ',
    startScore: 900,
    penalty: { wrong: 200, wrongEvidence: 100, hint: 50 },
    people: [
      { id: 'nam', name: 'Trần Văn Nam', role: 'Bảo vệ ca đêm', suspect: true, stage: 0 },
    ],
    folders: [{ id: 'hs1', code: 'HS-01', title: 'Hồ sơ hiện trường' }],
    evidence: [
      { id: 's1', code: 'EV01', folder: 'hs1', stage: 0, type: 'document', title: 'Biên bản N1' },
      { id: 's2', code: 'EV02', folder: 'hs1', stage: 1, type: 'camera', title: 'Camera đầu hẻm' },
    ],
    stages: [
      {
        title: 'Chặng 1',
        tasks: [
          {
            id: 't1',
            type: 'choice',
            question: 'Cửa kho mở bằng cách nào?',
            options: [
              { id: 'break', label: 'Cạy phá ổ khóa' },
              { id: 'key', label: 'Mở bằng chìa khóa dự phòng' },
            ],
            answer: 'key',
          },
        ],
        explain: 'Ổ khóa còn nguyên, không có vết cạy.',
      },
      {
        title: 'Chặng 2',
        tasks: [
          {
            id: 't2',
            type: 'choice',
            question: 'Ai giữ chìa dự phòng?',
            options: [{ id: 'nam', label: 'Trần Văn Nam' }],
            answer: 'nam',
          },
          {
            id: 't3',
            type: 'confront',
            person: 'nam',
            question: 'Đối chất lời khai của Nam',
            statements: [
              {
                text: 'Khóa cửa xong tôi về nhà và không quay lại.',
                source: 'Biên bản N1',
                answer: ['s2'],
                hints: ['Mở bổ sung HS-01 để xem camera.'],
              },
            ],
          },
        ],
      },
    ],
    ending: [{ title: 'Kết thúc', text: 'Đã làm rõ vụ việc.' }],
  };
}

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
    isCaseAvailable(
      { id: 'scheduled-case', releaseAt: '2027-01-01T00:00:00Z' },
      Date.parse('2026-12-15T00:00:00Z'),
    ),
    false,
  );
});

test('chơi hết fixture bổ sung hồ sơ, không lộ đáp án', () => {
  const c = createSupplementEngineFixture();
  const s = newState(c);
  assert.doesNotMatch(JSON.stringify(view(c, s)), /"answer"|"explain"|Camera đầu hẻm/);
  a.open(c, s, { folderId: 'hs1' });
  assert.equal(a.answer(c, s, { taskId: 't1', choice: 'break' }).correct, false);
  assert.equal(a.answer(c, s, { taskId: 't1', choice: 'key' }).stageCleared, 0);
  assert.equal(view(c, s).folders.find((f) => f.id === 'hs1').supplement, true);
  a.answer(c, s, { taskId: 't2', choice: 'nam' });
  a.open(c, s, { folderId: 'hs1' });
  a.hint(c, s);
  assert.deepEqual(view(c, s).task.statement, {
    index: 1,
    count: 1,
    personId: 'nam',
    text: 'Khóa cửa xong tôi về nhà và không quay lại.',
    source: 'Biên bản N1',
  });
  a.answer(c, s, { taskId: 't3', statement: 1, evidenceId: 's2' });
  assert.equal(view(c, s).done, true);
  assert.equal(s.score, 650);
});

test('lời giải thích từng câu chỉ gửi khi đã xong chặng, không nhắc tài liệu chặng sau', () => {
  const c = createSupplementEngineFixture();
  c.stages[0].tasks[0].explain = 'Ổ khóa không có vết cạy.';
  c.stages[1].tasks[1].statements[0].explain = 'Camera quay được Nam quay lại.';
  c.stages[1].tasks[1].statements[0].answer = ['s2', 's1'];
  const s = newState(c);
  a.open(c, s, { folderId: 'hs1' });
  assert.deepEqual(view(c, s).recaps, []);
  a.answer(c, s, { taskId: 't1', choice: 'key' });
  assert.deepEqual(view(c, s).recaps.map(r => r.reviews), [[{
    question: 'Cửa kho mở bằng cách nào?',
    conclusion: 'Mở bằng chìa khóa dự phòng',
    explain: 'Ổ khóa không có vết cạy.',
  }]]);
  a.answer(c, s, { taskId: 't2', choice: 'nam' });
  assert.equal(view(c, s).recaps.length, 1);
  assert.doesNotMatch(JSON.stringify(view(c, s)), /Camera quay được Nam/);
  a.open(c, s, { folderId: 'hs1' });
  a.answer(c, s, { taskId: 't3', statement: 1, evidenceId: 's2' });
  assert.deepEqual(view(c, s).recaps[1].reviews[1], {
    question: 'Trần Văn Nam khai: “Khóa cửa xong tôi về nhà và không quay lại.”',
    conclusion: 'Lời khai này không đúng.',
    proof: 'Bác được bằng một trong các tài liệu: EV02 Camera đầu hẻm; EV01 Biên bản N1',
    explain: 'Camera quay được Nam quay lại.',
  });
});

test('mật khẩu khóa nhiệm vụ và hồ sơ, task password tiến sang chặng kế tiếp', () => {
  const c = {
    id: 'password-case',
    startScore: 1000,
    people: [],
    folders: [{ id: 'sealed', code: 'HS-02', title: 'Hồ sơ kín', password: 'folder-key' }],
    evidence: [
      {
        id: 'ev-sealed',
        code: 'EV01',
        folder: 'sealed',
        stage: 0,
        type: 'document',
        title: 'Tài liệu mật',
        summary: '',
        documentTypeLabel: '',
        timestampLabel: '',
        contentMarkdown: '',
      },
    ],
    stages: [
      {
        title: 'Mở khóa',
        tasks: [
          {
            id: 'gated-choice',
            type: 'choice',
            question: 'Câu hỏi có mật khẩu',
            password: 'task-key',
            options: [{ id: 'correct', label: 'Đáp án' }],
            answer: 'correct',
          },
          {
            id: 'password-task',
            type: 'password',
            question: 'Nhập mật khẩu cuối chặng',
            password: 'next-key',
          },
        ],
      },
      {
        title: 'Hoàn tất',
        tasks: [
          {
            id: 'last-task',
            type: 'choice',
            question: 'Câu cuối',
            options: [{ id: 'done', label: 'Xong' }],
            answer: 'done',
          },
        ],
      },
    ],
    ending: [{ title: 'Kết thúc', text: 'Đã phá án.' }],
  };
  const s = newState(c);

  assert.equal(view(c, s).task.requiresPassword, true);
  assert.equal(view(c, s).folders[0].passwordUnlocked, false);
  assert.equal('password' in view(c, s).folders[0], false);
  assert.throws(() => a.open(c, s, { folderId: 'sealed' }), /mật khẩu/i);
  assert.throws(() => a.unlock(c, s, { password: 'wrong' }), /Mật khẩu không đúng/);
  assert.deepEqual(a.unlock(c, s, { password: 'task-key' }), { unlocked: true });
  assert.equal(view(c, s).task.passwordUnlocked, true);
  assert.equal(a.answer(c, s, { taskId: 'gated-choice', choice: 'correct' }).correct, true);
  assert.equal(view(c, s).task.type, 'password');
  assert.deepEqual(a.unlock(c, s, { password: 'next-key' }), { correct: true, stageCleared: 0 });
  assert.equal(view(c, s).stage, 1);
  assert.deepEqual(a.unlock(c, s, { folderId: 'sealed', password: 'folder-key' }), {
    unlocked: true,
    folderId: 'sealed',
  });
  a.open(c, s, { folderId: 'sealed' });
  assert.equal(view(c, s).evidence[0].id, 'ev-sealed');
});

test('view gửi mức điểm trừ của vụ án, thiếu thì dùng đúng mức mặc định khi chấm', () => {
  const c = createSupplementEngineFixture();
  assert.deepEqual(view(c, newState(c)).penalty, { wrong: 200, wrongEvidence: 100, hint: 50 });

  delete c.penalty;
  const s = newState(c);
  const { penalty, score } = view(c, s);
  assert.deepEqual(penalty, { wrong: 250, wrongEvidence: 50, hint: 100 });
  a.answer(c, s, { taskId: 't1', choice: 'break' });
  assert.equal(s.score, score - penalty.wrong);
});

test('khi điểm về 0 thì dừng ở sàn 0 và vẫn chơi tiếp được', () => {
  const c = createSupplementEngineFixture();
  c.startScore = 250;
  c.penalty = { wrong: 250, wrongEvidence: 100, hint: 50 };
  c.stages[0].tasks[0].hints = ['Gợi ý kiểm thử'];
  const s = newState(c);
  const result = a.answer(c, s, { taskId: 't1', choice: 'break' });
  assert.equal(result.correct, false);
  assert.equal(result.lost, undefined);
  assert.equal(s.score, 0);
  assert.equal(view(c, s).lost, false);

  a.hint(c, s);
  assert.equal(s.score, 0);
  assert.equal(view(c, s).stats.hintsUsed, 1);

  const ok = a.answer(c, s, { taskId: 't1', choice: 'key' });
  assert.equal(ok.correct, true);
  assert.equal(ok.stageCleared, 0);
  assert.equal(s.score, 0);
});

test('trả về wrongMessage khi sai mà không lộ trong view, đồng thời ghi nhận stats', () => {
  const c = createSupplementEngineFixture();
  c.folders[0].device = 'phone';
  c.stages[0].tasks[0].wrongMessage = 'Chưa đúng hướng.';
  c.stages[0].tasks[0].wrongFeedback = { break: 'Ổ khóa không hề có vết cạy.' };
  c.stages[1].tasks[1].statements[0].wrongMessage = 'Biên bản này không bác được câu khai.';
  c.stages[1].tasks[1].statements[0].wrongFeedback = { s1: 'Biên bản N1 chỉ ghi lại lời khai cũ.' };
  c.stages[1].tasks[0].submitEvidence = { ids: ['s2'], min: 1 };
  c.stages[1].tasks[0].wrongEvidenceMessage = 'Thiếu chứng cứ trực tiếp.';

  const s = newState(c);
  assert.equal(view(c, s).folders[0].device, 'phone');
  assert.doesNotMatch(JSON.stringify(view(c, s)), /wrongMessage|wrongFeedback|Ổ khóa không hề|Thiếu chứng cứ trực tiếp/);

  a.open(c, s, { folderId: 'hs1' });
  assert.equal(a.answer(c, s, { taskId: 't1', choice: 'break' }).wrongMessage, 'Ổ khóa không hề có vết cạy.');
  assert.equal(a.answer(c, s, { taskId: 't1', choice: 'other' }).wrongMessage, 'Chưa đúng hướng.');
  assert.equal(view(c, s).stats.wrongCount, 2);
  assert.equal(typeof view(c, s).stats.startedAt, 'number');
  assert.equal(view(c, s).stats.finishedAt, null);

  a.answer(c, s, { taskId: 't1', choice: 'key' });
  a.open(c, s, { folderId: 'hs1' });
  assert.equal(a.submit(c, s, { taskId: 't2', choice: 'nam', evidenceIds: ['s1'] }).wrongMessage, 'Thiếu chứng cứ trực tiếp.');
  a.submit(c, s, { taskId: 't2', choice: 'nam', evidenceIds: ['s2'] });
  assert.equal(
    a.answer(c, s, { taskId: 't3', statement: 1, evidenceId: 's1' }).wrongMessage,
    'Biên bản N1 chỉ ghi lại lời khai cũ.',
  );
  a.hint(c, s);
  a.answer(c, s, { taskId: 't3', statement: 1, evidenceId: 's2' });

  const finalView = view(c, s);
  assert.equal(finalView.done, true);
  assert.equal(finalView.stats.wrongCount, 4);
  assert.equal(finalView.stats.hintsUsed, 1);
  assert.equal(typeof finalView.stats.finishedAt, 'number');
  assert.ok(finalView.stats.finishedAt >= finalView.stats.startedAt);
});

test('hỗ trợ 4 kiểu nhiệm vụ mới (verdict, timeline, fill, excerpt), không lộ đáp án và chấm đúng', () => {
  const c = {
    id: 'phase2-fixture',
    title: 'Kiểm thử 4 cơ chế mới',
    startScore: 1000,
    penalty: { wrong: 100, wrongEvidence: 50, hint: 50 },
    people: [
      { id: 'nv1', name: 'Trần Minh', role: 'Nghi phạm', suspect: true, stage: 0 },
      { id: 'nv2', name: 'Lê Hà', role: 'Nhân chứng', suspect: true, stage: 0 },
    ],
    folders: [],
    evidence: [],
    stages: [
      {
        title: 'Chặng tổng hợp',
        tasks: [
          {
            id: 't-verdict',
            type: 'verdict',
            formCode: 'RS-03',
            question: 'Đóng dấu từng nhận định sau',
            claims: [
              { id: 'c1', text: 'Cửa bị cạy từ ngoài.', answer: 'refuted' },
              { id: 'c2', text: 'Đèn tắt lúc 22:00.', answer: 'proven' },
              { id: 'c3', text: 'Minh đi một mình.', answer: 'unproven' },
            ],
            wrongFeedback: { c1: 'Kiểm tra lại bản ảnh ổ khóa.' },
            wrongMessage: 'Có dấu chưa khớp.',
            explain: 'Chỉ có mốc 22:00 được xác thực.',
          },
          {
            id: 't-timeline',
            type: 'timeline',
            subtitle: 'Đêm 24/12',
            question: 'Xếp đúng thẻ vào khung giờ',
            slots: [
              { id: 's1', time: '21:30', source: 'EV01' },
              { id: 's2', time: '22:00', source: 'EV02' },
            ],
            cards: [
              { id: 'card-a', label: 'Trần Minh rời phòng', personId: 'nv1' },
              { id: 'card-b', label: 'Lê Hà nghe tiếng động', personId: 'nv2' },
            ],
            wrongFeedback: { s1: 'Mốc 21:30 chưa đúng người.' },
            explain: 'Minh rời đi trước khi Hà nghe tiếng động.',
          },
          {
            id: 't-fill',
            type: 'fill',
            formCode: 'ĐN-XM',
            question: 'Điền phiếu đề nghị xác minh',
            fields: [
              { id: 'item', label: 'Vật bị mất', accept: ['Đồng hồ vàng'], placeholder: 'Ghi tên vật...' },
              { id: 'who', label: 'Người giữ chìa', accept: ['Tran Minh'], match: 'includes' },
            ],
            wrongFeedback: { item: 'Xem lại biên bản kiểm kê.' },
            explain: 'Chiếc đồng hồ vàng bị cất bởi Trần Minh.',
          },
          {
            id: 't-excerpt',
            type: 'excerpt',
            question: 'Chọn trích đoạn mâu thuẫn',
            excerpts: [
              { id: 'e1', source: 'EV01', quote: 'Tôi ngủ say từ 21 giờ.' },
              { id: 'e2', source: 'EV02', quote: 'Tôi ra sân lúc 21 giờ 30.' },
            ],
            answer: 'e2',
            wrongFeedback: { e1: 'Câu này khớp với nhân chứng khác.' },
            explain: 'Lời khai ra sân lúc 21:30 tự mâu thuẫn với camera.',
          },
        ],
      },
    ],
    ending: [{ title: 'Kết', text: 'Hoàn tất.' }],
  };
  c.stages[0].tasks[1].slots[0].answer = 'card-a';
  c.stages[0].tasks[1].slots[1].answer = 'card-b';

  const s = newState(c);
  // 1. verdict
  const v1 = JSON.stringify(view(c, s));
  assert.doesNotMatch(v1, /"refuted"|"proven"|"unproven"|"wrongFeedback"/);
  assert.throws(() => a.answer(c, s, { taskId: 't-verdict', verdicts: { c1: 'refuted' } }), /đóng dấu đủ/);
  const r1Bad = a.answer(c, s, { taskId: 't-verdict', verdicts: { c1: 'proven', c2: 'proven', c3: 'unproven' } });
  assert.equal(r1Bad.correct, false);
  assert.equal(r1Bad.wrongMessage, 'Kiểm tra lại bản ảnh ổ khóa.');
  assert.equal(s.score, 950);
  assert.equal(a.answer(c, s, { taskId: 't-verdict', verdicts: { c1: 'refuted', c2: 'proven', c3: 'unproven' } }).correct, true);

  // 2. timeline
  const v2 = JSON.stringify(view(c, s));
  assert.doesNotMatch(v2, /"answer"/);
  assert.throws(() => a.answer(c, s, { taskId: 't-timeline', placements: { s1: 'card-a', s2: 'card-a' } }), /một khung giờ/);
  const r2Bad = a.answer(c, s, { taskId: 't-timeline', placements: { s1: 'card-b', s2: 'card-a' } });
  assert.equal(r2Bad.correct, false);
  assert.equal(r2Bad.wrongMessage, 'Mốc 21:30 chưa đúng người.');
  c.stages[0].tasks[1].nightMap = true;
  assert.equal(view(c, s).nightMap, undefined, 'sa bàn là đáp án, chưa trả lời thì không gửi');
  assert.equal(a.answer(c, s, { taskId: 't-timeline', placements: { s1: 'card-a', s2: 'card-b' } }).correct, true);
  assert.deepEqual(view(c, s).nightMap.events.map(({ time }) => time), c.stages[0].tasks[1].slots.map(({ time }) => time));

  // 3. fill
  const v3 = JSON.stringify(view(c, s));
  assert.doesNotMatch(v3, /"accept"|Đồng hồ vàng/);
  assert.throws(() => a.answer(c, s, { taskId: 't-fill', fields: { item: '  ', who: 'Minh' } }), /điền đủ/);
  const r3Bad = a.answer(c, s, { taskId: 't-fill', fields: { item: 'nhẫn bạc', who: 'Trần Minh' } });
  assert.equal(r3Bad.correct, false);
  assert.equal(r3Bad.wrongMessage, 'Xem lại biên bản kiểm kê.');
  assert.equal(a.answer(c, s, { taskId: 't-fill', fields: { item: '  đồng  hồ  vang ', who: 'Ông Trần Minh' } }).correct, true);

  // 4. excerpt
  const v4 = JSON.stringify(view(c, s));
  assert.doesNotMatch(v4, /"answer"/);
  const r4Bad = a.answer(c, s, { taskId: 't-excerpt', choice: 'e1' });
  assert.equal(r4Bad.correct, false);
  assert.equal(r4Bad.wrongMessage, 'Câu này khớp với nhân chứng khác.');
  assert.equal(a.answer(c, s, { taskId: 't-excerpt', choice: 'e2' }).stageCleared, 0);

  const finalView = view(c, s);
  assert.equal(finalView.done, true);
  assert.equal(finalView.recaps[0].reviews.length, 4);
  assert.match(finalView.recaps[0].reviews[0].conclusion, /Bị bác bỏ/);
  assert.match(finalView.recaps[0].reviews[1].conclusion, /21:30: Trần Minh rời phòng/);
  assert.match(finalView.recaps[0].reviews[2].conclusion, /Vật bị mất: Đồng hồ vàng/);
  assert.match(finalView.recaps[0].reviews[3].conclusion, /EV02/);
});

test('bộ mẫu content/case-mau mở đúng chứng cứ theo stage, password, confront và chỉ chấm đáp án trên server', () => {
  const c = JSON.parse(readFileSync(new URL('../content/case-mau/case.json', import.meta.url)));
  const s = newState(c);
  const initialView = view(c, s);

  assert.equal(initialView.case.title, 'Đêm ở Trạm Quan Trắc Mẫu');
  assert.equal(initialView.stageTitle, c.stages[0].title);
  assert.equal(initialView.stageLeadIn, c.stages[0].leadIn);
  assert.ok(!initialView.people.some((person) => person.id === 'nv06'));
  assert.doesNotMatch(JSON.stringify(initialView), /"answer"|"submitEvidence"|"explain"|Ngô Gia Huy/);

  a.open(c, s, { folderId: 'characters' });
  a.open(c, s, { folderId: 'initial' });
  assert.deepEqual(view(c, s).evidence.map((item) => item.code), [
    'NV01', 'NV02', 'NV03', 'NV04', 'NV05', 'EV001', 'EV002', 'EV003', 'EV012',
  ]);

  const wrongM1 = a.answer(c, s, { taskId: 'm1-cause', choice: 'weather' });
  assert.equal(wrongM1.correct, false);
  assert.equal(wrongM1.wrongMessage, undefined); // không để lộ manh mối ngoài phần Gợi ý
  assert.equal(a.answer(c, s, { taskId: 'm1-cause', choice: 'unbolted' }).stageCleared, 0);

  a.open(c, s, { folderId: 'timeline' });
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV004'));
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV006'));
  assert.ok(!view(c, s).evidence.some((item) => item.code === 'EV008'));

  assert.equal(
    a.answer(c, s, { taskId: 'm2-confront', statement: 1, evidenceId: 'ev006' }).correct,
    true,
  );
  assert.equal(a.answer(c, s, { taskId: 'm2-timeline', choice: 'mai' }).correct, false);
  assert.equal(a.answer(c, s, { taskId: 'm2-timeline', choice: 'khai' }).stageCleared, 1);

  a.open(c, s, { folderId: 'characters' });
  a.open(c, s, { folderId: 'timeline' });
  assert.ok(view(c, s).people.some((person) => person.id === 'nv06'));
  assert.ok(view(c, s).evidence.some((item) => item.code === 'NV06'));
  assert.ok(view(c, s).evidence.some((item) => item.code === 'EV011'));

  assert.throws(() => a.open(c, s, { folderId: 'sealed' }), /mật khẩu/i);
  a.unlock(c, s, { folderId: 'sealed', password: '2408' });
  a.open(c, s, { folderId: 'sealed' });

  const incorrectSuspect = a.submit(c, s, {
    taskId: 'm3-conclusion',
    choice: 'khai-theft',
    suspectId: 'nv02',
    evidenceIds: ['ev010', 'ev011'],
  });
  assert.equal(incorrectSuspect.correct, false);

  const finalSubmission = a.submit(c, s, {
    taskId: 'm3-conclusion',
    choice: 'khai-theft',
    suspectId: 'nv03',
    evidenceIds: ['ev011', 'ev010'],
    optionalNote: 'Khớp bản đối chiếu trong tủ mã số và ghi âm bộ đàm.',
  });
  assert.equal(finalSubmission.correct, true);
  assert.equal(s.done, true);
  assert.equal(s.submissions['m3-conclusion'].suspectId, 'nv03');
  assert.equal(view(c, s).ending[0].title, c.ending[0].title);
});

test('case case-002-con-cua-me không chứa case-mau và chơi thông suốt từ đầu đến kết luận', () => {
  const casesDirectory = resolve(fileURLToPath(new URL('./cases', import.meta.url)));
  const runtimeCases = loadCases(casesDirectory);
  assert.equal(runtimeCases.has('case-mau'), false);

  const c = runtimeCases.get('case-002-con-cua-me');
  assert.equal(isCaseAvailable(c), true);
  const s = newState(c);
  assert.doesNotMatch(JSON.stringify(view(c, s)), /"answer"|"submitEvidence"|"explain"|1812/);

  a.open(c, s, { folderId: 'characters' });
  a.open(c, s, { folderId: 'hs01' });
  assert.equal(a.answer(c, s, { taskId: 't0-1', choice: 'duoi-ao' }).correct, true);
  assert.equal(a.answer(c, s, { taskId: 't0-2', choice: 'dem-hai-noi' }).stageCleared, 0);

  a.open(c, s, { folderId: 'hs02' });
  assert.equal(a.answer(c, s, { taskId: 't1-1', choice: 'trong-trap' }).correct, true);
  assert.equal(a.answer(c, s, { taskId: 't1-2', choice: 'chi-hoa' }).stageCleared, 1);

  a.open(c, s, { folderId: 'hs03' });
  a.unlock(c, s, { folderId: 'hs04', password: '1812' });
  a.open(c, s, { folderId: 'hs04' });
  assert.equal(a.answer(c, s, { taskId: 't2-1', choice: 'ban-truoc' }).correct, true);
  assert.equal(
    a.submit(c, s, {
      taskId: 't2-2',
      choice: 'bi-quen',
      suspectId: 'nv02',
      evidenceIds: ['ev017'],
    }).correct,
    true,
  );
  assert.equal(view(c, s).done, true);
});

test('case assets resolve by case/code and only presentation art is public', () => {
  const c = JSON.parse(readFileSync(new URL('../content/case-mau/case.json', import.meta.url)));
  const contentDir = resolve(fileURLToPath(new URL('../content', import.meta.url)));
  const assets = listCaseAssets(contentDir, c.id);
  const publicCharacterCodes = c.public.publicCharacters.map((character) => character.code);

  assert.equal(assets.length, 15);
  for (const code of publicCharacterCodes) {
    assert.equal(getCaseAssetsForCode(contentDir, c.id, code).length, 1);
  }
  assert.equal(getCaseAssetsForCode(contentDir, c.id, 'EV003').length, 1);
  assert.equal(getCaseAssetsForCode(contentDir, c.id, 'EV005').length, 2);
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'cover-1', publicCharacterCodes));
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'intro-1', publicCharacterCodes));
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'transition-1', publicCharacterCodes));
  // ảnh kết chỉ gửi qua URL ký theo phiên sau khi phá án
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'ending-1', publicCharacterCodes), null);
  assert.ok(getPublicCaseAsset(contentDir, c.id, 'nv1-1', publicCharacterCodes));
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'ev3-1', publicCharacterCodes), null);
});

test('phân giải đủ media audio riêng tư và giữ kín nhân vật ở stage tương lai', () => {
  const c = JSON.parse(readFileSync(new URL('../content/case-mau/case.json', import.meta.url)));
  const contentDir = resolve(fileURLToPath(new URL('../content', import.meta.url)));
  const mediaAssets = listCaseMediaAssets(contentDir, c.id);
  const publicCharacterCodes = c.public.publicCharacters.map((character) => character.code);

  assert.equal(mediaAssets.length, 1);
  assert.equal(
    getCaseMediaAssetsForCode(contentDir, c.id, 'EV011')[0]?.filename,
    'case-mau_EV011_01.mp3',
  );
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'nv6-1', publicCharacterCodes), null);
  assert.equal(getPublicCaseAsset(contentDir, c.id, 'ev11-1', publicCharacterCodes), null);
});

test('view báo số chứng cứ cần nộp và có hỏi nghi phạm không, không lộ đáp án', () => {
  const c = createSupplementEngineFixture();
  const task = c.stages[0].tasks[0];
  assert.equal(view(c, newState(c)).task.requiresSuspect, false);
  assert.equal(view(c, newState(c)).task.minEvidence, 0);

  task.suspectAnswer = 'nam';
  task.submitEvidence = { ids: ['s1'], min: 1 };
  const shown = view(c, newState(c)).task;
  assert.equal(shown.requiresSuspect, true);
  assert.equal(shown.minEvidence, 1);
  assert.doesNotMatch(JSON.stringify(shown), /suspectAnswer|submitEvidence|"s1"/);
});

test('bản build chỉ phục vụ file trong dist, không ra tới file case', () => {
  const project = mkdtempSync(join(tmpdir(), 'cipher-dist-'));
  try {
    const dist = join(project, 'dist');
    mkdirSync(join(dist, 'assets'), { recursive: true });
    writeFileSync(join(project, 'case.json'), '{}');
    writeFileSync(join(dist, 'index.html'), '<div id="root"></div>');
    writeFileSync(join(dist, 'assets', 'app.js'), '');

    assert.equal(resolveWebFile(dist, '/'), join(dist, 'index.html'));
    assert.equal(resolveWebFile(dist, '/cases/case-001'), join(dist, 'index.html'));
    assert.equal(resolveWebFile(dist, '/assets/app.js'), join(dist, 'assets', 'app.js'));
    for (const path of ['/case.json', '/../case.json', '/%2e%2e/case.json', '/..%5ccase.json', '/%00', '/%'])
      assert.equal(resolveWebFile(dist, path), null, path);
    assert.equal(resolveWebFile(join(project, 'chua-build'), '/'), null);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});

test('hạn địa chỉ ảnh giữ nguyên trong cùng cửa sổ và luôn còn từ 6 tới 12 giờ', () => {
  const hour = 60 * 60 * 1000;
  const start = Math.floor(Date.UTC(2026, 11, 26, 5) / (6 * hour)) * 6 * hour;
  assert.equal(assetExpiresAt(start), assetExpiresAt(start + 6 * hour - 1));
  assert.notEqual(assetExpiresAt(start), assetExpiresAt(start + 6 * hour));
  for (let offset = 0; offset < 12 * hour; offset += 7 * 60 * 1000) {
    const left = assetExpiresAt(start + offset) - (start + offset);
    assert.ok(left >= 6 * hour && left <= 12 * hour, `còn ${left} ms`);
  }
});

test('ETag giữ nguyên khi file không đổi, khác khi đổi kích thước hoặc giờ sửa', () => {
  const file = { size: 1200, mtimeMs: 1_790_000_000_000.25 };
  const etag = fileEtag(file);
  assert.match(etag, /^"[^"]+"$/);
  assert.equal(fileEtag({ ...file }), etag);
  assert.notEqual(fileEtag({ ...file, size: 1201 }), etag);
  assert.notEqual(fileEtag({ ...file, mtimeMs: file.mtimeMs + 1000 }), etag);

  assert.equal(matchesEtag(etag, etag), true);
  assert.equal(matchesEtag(`"khac", W/${etag}`, etag), true);
  assert.equal(matchesEtag('"khac"', etag), false);
  assert.equal(matchesEtag(undefined, etag), false);
});

test('bản build trả 304 khi trình duyệt đã có đúng file, vẫn đủ header bảo mật', () => {
  const dist = mkdtempSync(join(tmpdir(), 'cipher-etag-'));
  try {
    mkdirSync(join(dist, 'audio'));
    mkdirSync(join(dist, 'assets'));
    writeFileSync(join(dist, 'index.html'), '<div id="root"></div>');
    writeFileSync(join(dist, 'audio', 'sfx.mp3'), 'tieng');
    writeFileSync(join(dist, 'assets', 'app.js'), '');
    const request = (path, ifNoneMatch, method = 'HEAD') => {
      const out = {};
      const res = {
        writeHead(status, headers) { Object.assign(out, { status, headers }); return res; },
        end(body) { out.body = body; },
      };
      assert.equal(serveWebApp({ method, headers: { 'if-none-match': ifNoneMatch } }, res, dist, path), true);
      return out;
    };

    const first = request('/audio/sfx.mp3');
    assert.equal(first.status, 200);
    assert.equal(first.headers.etag, fileEtag(statSync(join(dist, 'audio', 'sfx.mp3'))));
    assert.equal(first.headers['cache-control'], 'private, max-age=86400');
    assert.equal(request('/').headers['cache-control'], 'no-cache');
    assert.equal(request('/assets/app.js').headers['cache-control'], 'public, max-age=31536000, immutable');

    const again = request('/audio/sfx.mp3', first.headers.etag, 'GET');
    assert.equal(again.status, 304);
    assert.equal(again.body, undefined);
    assert.equal(again.headers.etag, first.headers.etag);
    for (const name of ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'x-frame-options', 'permissions-policy'])
      assert.equal(again.headers[name], first.headers[name], name);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});

test('hồ sơ khóa báo kiểu khóa và số chữ số, không lộ mã', () => {
  const c = createSupplementEngineFixture();
  c.folders[0].password = '1812';
  assert.equal(view(c, newState(c)).folders[0].lock, 'keypad');
  c.folders[0].lock = 'dial';
  const folder = view(c, newState(c)).folders[0];
  assert.equal(folder.lock, 'dial');
  assert.equal(folder.passwordLength, 4);
  assert.doesNotMatch(JSON.stringify(folder), /1812/);
});

test('thiết bị báo khóa hay mở, giữ kín nội dung cho tới khi mở, không lộ mã', () => {
  const c = createSupplementEngineFixture();
  assert.equal('devices' in view(c, newState(c)), false);

  Object.assign(c.folders[0], { device: 'phone', password: '1405', passwordHint: 'Ngày chụp hình' });
  c.evidence[0].app = 'mail';
  const s = newState(c);
  const locked = view(c, s);
  assert.deepEqual(locked.devices, [
    { id: 'hs1', code: 'HS-01', title: 'Hồ sơ hiện trường', device: 'phone', locked: true },
  ]);
  assert.equal(locked.evidence.some(e => e.id === 's1'), false);
  assert.equal(JSON.stringify(locked).includes('1405'), false);

  a.unlock(c, s, { password: '1405', folderId: 'hs1' });
  if (view(c, s).folders.length > 0) a.open(c, s, { folderId: 'hs1' });
  const opened = view(c, s);
  assert.equal(opened.devices[0].locked, false);
  assert.equal(opened.evidence.find(e => e.id === 's1').app, 'mail');
});

test('hồ sơ hậu truyện (epilogue) ẩn trước khi phá án và tự mở khi done === true', () => {
  const c = createSupplementEngineFixture();
  c.evidence.push({
    id: 'ev_epi',
    code: 'EV99',
    folder: 'hs1',
    epilogue: true,
    type: 'document',
    title: 'Lời khai bổ sung hậu truyện',
  });
  const s = newState(c);
  const initialView = view(c, s);
  assert.equal(initialView.progress.total, 1);
  assert.equal(initialView.evidence.some(e => e.id === 'ev_epi'), false);
  assert.equal(initialView.folders.find(f => f.id === 'hs1').sealed, 1);
  assert.doesNotMatch(JSON.stringify(initialView), /ev_epi|Lời khai bổ sung hậu truyện/);
  assert.equal(isEvidenceAssetUnlocked(s, 'ev_epi'), false);

  a.open(c, s, { folderId: 'hs1' });
  a.answer(c, s, { taskId: 't1', choice: 'key' });
  assert.equal(view(c, s).progress.total, 2);
  assert.equal(isEvidenceAssetUnlocked(s, 'ev_epi'), false);

  a.answer(c, s, { taskId: 't2', choice: 'nam' });
  a.open(c, s, { folderId: 'hs1' });
  a.answer(c, s, { taskId: 't3', statement: 1, evidenceId: 's2' });

  const finalView = view(c, s);
  assert.equal(finalView.done, true);
  assert.equal(finalView.progress.total, 3);
  assert.equal(finalView.evidence.find(e => e.id === 'ev_epi')?.epilogue, true);
  assert.equal(isEvidenceAssetUnlocked(s, 'ev_epi'), true);
});

test('intro-audio tách biệt khỏi ảnh intro-1 và phục vụ công khai qua getPublicCaseAsset', () => {
  const contentDir = mkdtempSync(join(tmpdir(), 'cipher-intro-audio-'));
  try {
    mkdirSync(join(contentDir, 'demo', 'images'), { recursive: true });
    mkdirSync(join(contentDir, 'demo', 'audio'), { recursive: true });
    writeFileSync(join(contentDir, 'demo', 'images', 'demo_intro_01.jpg'), 'img');
    writeFileSync(join(contentDir, 'demo', 'audio', 'demo_intro_01.mp3'), 'aud');

    const images = listCaseAssets(contentDir, 'demo');
    const media = listCaseMediaAssets(contentDir, 'demo');
    assert.equal(images[0].assetId, 'intro-1');
    assert.equal(media[0].assetId, 'intro-audio-1');
    assert.equal(media[0].code, 'intro-audio');
    assert.equal(media[0].mediaKind, 'audio');

    const publicImage = getPublicCaseAsset(contentDir, 'demo', 'intro-1');
    const publicAudio = getPublicCaseAsset(contentDir, 'demo', 'intro-audio-1');
    assert.equal(publicImage?.mediaKind, 'image');
    assert.equal(publicAudio?.mediaKind, 'audio');
    assert.equal(getCaseMediaAssetsForCode(contentDir, 'demo', 'intro-audio').length, 1);
  } finally {
    rmSync(contentDir, { recursive: true, force: true });
  }
});

function createMultiEndingFixture() {
  return {
    id: 'fixture-multi-ending',
    title: 'Kiểm thử multi-ending và khóa chữ OSINT',
    startScore: 1000,
    trueEndingMaxWrong: 2,
    secretEndingFolder: 'secretBox',
    people: [
      { id: 'nv01', name: 'Nạn nhân', role: 'Nạn nhân', victim: true, suspect: false, stage: 0 },
      { id: 'nv04', name: 'Nghi phạm giả', role: 'Shipper', suspect: true, stage: 0 },
      { id: 'nv06', name: 'Hung thủ thật', role: 'Cán bộ', suspect: true, stage: 0 },
    ],
    folders: [
      { id: 'hs1', code: 'HS-01', title: 'Hồ sơ gốc' },
      { id: 'osint', code: 'LP-01', title: 'Laptop', lock: 'password', password: 'CANHCHUACALINH', passwordHint: 'Món ăn cuối cùng?' },
      { id: 'secretBox', code: 'MB-01', title: 'Hộp kỷ niệm', lock: 'password', password: 'TAMHANH', passwordHint: 'Tên ghép ba má?' },
    ],
    evidence: [
      { id: 'ev1', code: 'EV01', folder: 'hs1', stage: 0, type: 'document', title: 'Ảnh giả' },
      { id: 'ev2', code: 'EV02', folder: 'osint', stage: 0, type: 'document', title: 'Camera gốc' },
      { id: 'ev3', code: 'EV03', folder: 'secretBox', stage: 0, type: 'document', title: 'Thư tay của mẹ' },
    ],
    stages: [
      {
        title: 'Hồi cuối',
        tasks: [
          {
            id: 'final',
            type: 'choice',
            question: 'Chọn hung thủ, vị trí giải cứu và nộp 2 chứng cứ chốt.',
            options: [
              { id: 'tb02', label: 'TB-02' },
              { id: 'sai', label: 'Bến phà cũ' },
            ],
            answer: 'tb02',
            suspectAnswer: 'nv06',
            submitEvidence: { ids: ['ev1', 'ev2'], min: 2 },
            finalDecision: true,
          },
        ],
      },
    ],
    endings: {
      secret: { label: 'Kết thúc bí mật', tone: 'secret', entries: [{ title: 'Ánh đèn', text: 'Bí mật được mở.' }] },
      true: { label: 'Kết thúc thật', tone: 'true', entries: [{ title: 'Trước triều đứng', text: 'Cứu kịp.' }] },
      bittersweet: { label: 'Kết thúc dang dở', tone: 'bittersweet', entries: [{ title: 'Chậm một con nước', text: 'Cứu trễ.' }] },
      bad: { label: 'Kết thúc xấu', tone: 'bad', entries: [{ title: 'Hồ sơ đóng lại', text: 'Bắt oan.' }] },
    },
  };
}

test('khóa mật khẩu chữ OSINT chuẩn hóa dấu tiếng Việt, hoa/thường và dấu cách', () => {
  const c = createMultiEndingFixture();
  const s = newState(c);
  assert.equal(view(c, s).folders.find((f) => f.id === 'osint').passwordLength, undefined);
  assert.equal(view(c, s).folders.find((f) => f.id === 'osint').lock, 'password');
  assert.throws(() => a.unlock(c, s, { folderId: 'osint', password: 'bún riêu' }));
  assert.equal(a.unlock(c, s, { folderId: 'osint', password: '  canh chua cá linh  ' }).unlocked, true);
  a.open(c, s, { folderId: 'osint' });
  assert.ok(s.revealed.includes('ev2'));
});

test('multi-ending rẽ đúng 4 nhánh secret, true, bittersweet, bad', () => {
  // bad: sai nghi phạm sau khi xác nhận khóa hồ sơ
  const c = createMultiEndingFixture();
  const sBad = newState(c);
  a.open(c, sBad, { folderId: 'hs1' });
  a.unlock(c, sBad, { folderId: 'osint', password: 'canhchuacalinh' });
  a.open(c, sBad, { folderId: 'osint' });
  assert.equal(view(c, sBad).ending, null);
  const badRes = a.submit(c, sBad, { taskId: 'final', choice: 'tb02', suspectId: 'nv04', evidenceIds: ['ev1', 'ev2'], confirmFinal: true });
  assert.equal(badRes.endingId, 'bad');
  assert.equal(view(c, sBad).endingMeta.id, 'bad');

  // bittersweet: đúng nghi phạm nhưng sai vị trí giải cứu
  const sBitter = newState(c);
  a.open(c, sBitter, { folderId: 'hs1' });
  a.unlock(c, sBitter, { folderId: 'osint', password: 'canhchuacalinh' });
  a.open(c, sBitter, { folderId: 'osint' });
  const bitterRes = a.submit(c, sBitter, { taskId: 'final', choice: 'sai', suspectId: 'nv06', evidenceIds: ['ev1', 'ev2'], confirmFinal: true });
  assert.equal(bitterRes.endingId, 'bittersweet');

  // true: đúng toàn bộ, ít sai sót, chưa mở secretBox
  const sTrue = newState(c);
  a.open(c, sTrue, { folderId: 'hs1' });
  a.unlock(c, sTrue, { folderId: 'osint', password: 'canhchuacalinh' });
  a.open(c, sTrue, { folderId: 'osint' });
  const trueRes = a.submit(c, sTrue, { taskId: 'final', choice: 'tb02', suspectId: 'nv06', evidenceIds: ['ev1', 'ev2'], confirmFinal: true });
  assert.equal(trueRes.endingId, 'true');

  // secret: đúng toàn bộ + đã mở secretBox
  const sSecret = newState(c);
  a.open(c, sSecret, { folderId: 'hs1' });
  a.unlock(c, sSecret, { folderId: 'osint', password: 'canhchuacalinh' });
  a.open(c, sSecret, { folderId: 'osint' });
  a.unlock(c, sSecret, { folderId: 'secretBox', password: 'Tâm Hạnh' });
  const secretRes = a.submit(c, sSecret, { taskId: 'final', choice: 'tb02', suspectId: 'nv06', evidenceIds: ['ev1', 'ev2'], confirmFinal: true });
  assert.equal(secretRes.endingId, 'secret');
  assert.equal(view(c, sSecret).endingMeta.tone, 'secret');
});

test('mục nằm trong máy Windows khóa riêng, và máy không báo trước chuyện của chặng sau', () => {
  const c = createSupplementEngineFixture();
  c.folders[0].device = 'laptop';
  c.folders[0].desktop = {
    user: 'Thư', clocks: ['07/12/2026 21:35', '11/12/2026 20:50'],
    notices: [
      { stage: 0, app: 'photos', at: '05/12/2026 21:14', title: 'A', text: 'a' },
      { stage: 1, app: 'photos', at: '08/12/2026 21:20', title: 'B', text: 'b' },
    ],
  };
  c.stages[0].goals = ['Việc một'];
  c.folders.push({ id: 'nm', code: 'NM', title: 'Nắng Mai', device: 'laptop', within: 'hs1', app: 'files', password: '1806', passwordHint: 'Gợi ý' });
  c.evidence.push({ id: 's3', code: 'EV03', folder: 'nm', stage: 1, type: 'document', title: 'Sổ' });
  c.evidence.push({ id: 'nv', code: 'NV01', folder: 'hs1', stage: 0, type: 'character', title: 'Khôi', contact: { phone: '0900', calls: [
    { stage: 0, at: '05/12/2026 14:05', kind: 'out' }, { stage: 1, at: '11/12/2026 20:16', kind: 'missed' },
  ] } });
  const s = newState(c);
  s.revealed.push('nv');
  const contactOf = () => view(c, s).evidence.find(e => e.id === 'nv').templateData.contact;
  assert.deepEqual(contactOf().calls, [{ at: '05/12/2026 14:05', kind: 'out' }]);
  const [host, nested] = view(c, s).devices;
  assert.deepEqual(host.desktop, { user: 'Thư', clock: '07/12/2026 21:35', goals: ['Việc một'], stage: 0, notices: [c.folders[0].desktop.notices[0]] });
  assert.deepEqual([nested.within, nested.app, nested.locked, nested.pending], ['hs1', 'files', true, true]);
  // Chưa tới lúc thì chưa cho biết gợi ý mật khẩu.
  assert.equal(JSON.stringify(view(c, s)).includes('Gợi ý'), false);
  s.stage = 1;
  assert.equal(contactOf().calls.length, 2);
  const later = view(c, s).devices;
  assert.equal(later[0].desktop.notices.length, 2);
  assert.equal(later[0].desktop.clock, '11/12/2026 20:50');
  assert.equal('pending' in later[1], false);
});

test('gợi ý đến từ người quen và trang tìm được, và chỉ lộ sau khi hỏi', () => {
  const c = createSupplementEngineFixture();
  c.penalty = { wrong: 100, wrongEvidence: 50, hint: 50 };
  c.talk = [{ person: 'nv06', name: 'Khôi', stages: [0], evidence: [], small: ['Anh chịu á em'] }];
  c.stages[0].tasks[0].hints = [
    { via: 'chat', person: 'nv06', ask: 'Trang trình duyệt bị tắt mở lại được hông anh?', reply: ['Được chớ', 'Bấm khôi phục'] },
    { via: 'search', query: 'ảnh cưới của ai', title: 'Tìm chủ ảnh cưới', answers: [['Ba Khía', 'Phóng to phông nền']] },
  ];
  const s = newState(c), start = s.score;
  const before = JSON.stringify(view(c, s));
  assert.equal(before.includes('Bấm khôi phục') || before.includes('Phóng to'), false);
  assert.equal(view(c, s).task.leadsLeft, 2);
  assert.throws(() => a.hint(c, s), /Hết gợi ý/);

  a.message(c, s, { person: 'nv06', text: 'chào anh' });
  assert.equal(s.score, start);
  assert.equal(view(c, s).talk[0].messages.at(-1).text, 'Anh chịu á em');
  a.message(c, s, { person: 'nv06', text: 'trình duyệt tắt rồi mở lại sao' });
  // Lần đầu được mách không mất điểm, chỉ báo luật; từ lần sau mới trừ.
  assert.equal(s.score, start);
  assert.deepEqual(view(c, s).leads, { cost: 50, state: 'noticed' });
  assert.equal(view(c, s).stats.hintsUsed, 0);
  assert.deepEqual(view(c, s).talk[0].messages.slice(-2).map(m => m.text), ['Được chớ', 'Bấm khôi phục']);
  assert.deepEqual(view(c, s).talk[0].suggestions, []);
  assert.throws(() => a.message(c, s, { person: 'nv01', text: 'alo' }), /Chưa nhắn được/);

  a.search(c, s, { query: 'thời tiết hôm nay' });
  assert.equal(view(c, s).search.found.length, 0);
  a.search(c, s, { query: 'ảnh cưới của ai' });
  a.search(c, s, { query: 'ảnh cưới của ai' });
  assert.equal(view(c, s).search.found.length, 1);
  assert.deepEqual(view(c, s).search.recent, ['ảnh cưới của ai', 'thời tiết hôm nay']);
  assert.equal(s.score, start - 50);
  assert.equal(view(c, s).leads.state, 'paid');
  assert.equal('leadsLeft' in view(c, s).task, false);
});

test('nhân vật đáp theo câu người chơi gõ, không lặp và không mất điểm', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/case-005-may-cu.json', import.meta.url)));
  const s = newState(c), start = s.score;
  const ask = text => {
    const before = s.talk?.nv06?.length ?? 0;
    a.message(c, s, { person: 'nv06', text });
    return s.talk.nv06.slice(before + 1).map(message => message.text);
  };
  const says = (topic, reply) => c.talk[0].says[topic].some(option => option.say[0] === reply[0]);
  const hello = ask('Alo anh trai');
  assert.ok(says('greet', hello));
  assert.ok(says('doing', ask('Anh đang làm gì đó')));
  assert.ok(says('ask', ask('Em hỏi anh 1 xíu được không')));
  assert.ok(says('return', ask('Em trả lại laptop cho anh nha')));
  assert.notDeepEqual(ask('Alo'), hello);
  const vague = [1, 2, 3, 4].map(() => ask('vũ trụ có mấy hành tinh?')[0]);
  assert.equal(new Set(vague).size, 4);
  // “Kế toán” không phải là hỏi về anh Toàn.
  assert.equal(says('toan', ask('kế toán đó giỏi không')), false);
  assert.equal(s.score, start);
  a.search(c, s, { query: c.web[0].query });
  assert.equal(s.score, start);
  assert.equal(view(c, s).search.found[0].site, c.web[0].site);
  ask('trình duyệt mở lên không có gì hết');
  assert.equal(s.score, start);
  assert.equal(view(c, s).leads.state, 'noticed');
  assert.ok(c.talk[0].again.includes(ask('trình duyệt mở sao')[0]));
});

test('tài khoản của chủ cũ hiện ở chặng 1, trả lời ra tên rồi mới ghi tên', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/case-005-may-cu.json', import.meta.url), 'utf8'));
  const s = newState(c);
  const oldChat = () => view(c, s).devices.find(device => device.desktop).desktop.oldChat;
  assert.equal(oldChat().name, 'Tài khoản của chủ cũ');
  assert.equal(JSON.stringify(view(c, s).devices).includes('Trần Khánh Thư'), false);
  s.task = 1;
  assert.equal(oldChat().name, 'Trần Khánh Thư');
  s.stage = 1; s.task = 0;
  assert.equal(oldChat(), undefined);
});

test('phim chuyển chặng chỉ gửi của chặng đang chơi, giọng đọc nhận theo số chặng', () => {
  const c = JSON.parse(readFileSync(new URL('./cases/case-005-may-cu.json', import.meta.url), 'utf8'));
  const state = newState(c);
  assert.equal(view(c, state).stageFilm, undefined);
  state.stage = 1;
  assert.deepEqual(view(c, state).stageFilm, c.stages[1].film);
  assert.deepEqual(view(c, state).films.map(film => film.stage), [1], 'chưa tới chặng sau thì chưa có phim của nó');
  assert.ok(c.stages.slice(1).every(stage => stage.film.length > 3));

  const contentDir = mkdtempSync(join(tmpdir(), 'cipher-stage-audio-'));
  try {
    mkdirSync(join(contentDir, 'demo', 'audio'), { recursive: true });
    writeFileSync(join(contentDir, 'demo', 'audio', 'demo_stage2_03.mp3'), 'aud');
    const [voice] = getCaseMediaAssetsForCode(contentDir, 'demo', 'stage2');
    assert.equal(voice.assetId, 'stage2-3');
    assert.equal(getPublicCaseAsset(contentDir, 'demo', 'stage2-3'), null);
    writeFileSync(join(contentDir, 'demo', 'audio', 'demo_ending_01.mp3'), 'aud');
    assert.equal(getCaseMediaAssetsForCode(contentDir, 'demo', 'ending-audio')[0].assetId, 'ending-audio-1');
    assert.equal(getPublicCaseAsset(contentDir, 'demo', 'ending-audio-1'), null, 'lời kết không được lấy công khai');
  } finally {
    rmSync(contentDir, { recursive: true, force: true });
  }
});

test('vụ tạm ngưng vẫn trong danh mục nhưng bị coi là đang ngưng', () => {
  assert.equal(isCasePaused({ public: { status: 'paused' } }), true);
  assert.equal(isCaseAvailable({ public: { status: 'paused' } }), true);
  assert.equal(isCasePaused({ public: { status: 'available' } }), false);
  assert.equal(isCasePaused({}), false);
});

test('ảnh bản đồ đêm vỡ đê đọc được theo thứ tự và không lấy công khai', () => {
  const contentDir = mkdtempSync(join(tmpdir(), 'cipher-night-'));
  try {
    mkdirSync(join(contentDir, 'demo', 'images'), { recursive: true });
    for (const order of [2, 1]) writeFileSync(join(contentDir, 'demo', 'images', `demo_night_0${order}.webp`), 'anh');
    assert.deepEqual(getCaseAssetsForCode(contentDir, 'demo', 'night').map(asset => asset.assetId), ['night-1', 'night-2']);
    assert.equal(getPublicCaseAsset(contentDir, 'demo', 'night-1'), null);
  } finally {
    rmSync(contentDir, { recursive: true, force: true });
  }
});

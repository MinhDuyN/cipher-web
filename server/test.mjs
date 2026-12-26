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
  listCaseAssets,
  listCaseMediaAssets,
  matchesEtag,
} from './assets.mjs';
import { isCaseAvailable, loadCases } from './caseRegistry.mjs';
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
  assert.equal(s.score, 1250);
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

test('khi điểm về 0 thì vụ án chuyển sang trạng thái thua', () => {
  const c = createSupplementEngineFixture();
  c.startScore = 250;
  c.penalty = { wrong: 250 };
  const s = newState(c);
  const result = a.answer(c, s, { taskId: 't1', choice: 'break' });
  assert.equal(result.correct, false);
  assert.equal(result.lost, true);
  assert.equal(s.score, 0);
  assert.equal(view(c, s).lost, true);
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

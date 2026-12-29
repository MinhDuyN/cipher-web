import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EvidenceTemplateDocument } from '../EvidenceTemplateDocument';

const sampleDocsDir = join(import.meta.dirname, '../../../../content/case-mau/docs');

describe('EvidenceTemplateDocument rendering', () => {
  it('prints every page number and renders stamp metadata as a round seal, not a signer', () => {
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          templateData: {
            data: {
              pages: [
                [{
                  t: 'sign',
                  who: ['Bác sĩ Nguyễn A (đã ký)', 'Dấu tròn bệnh viện hư cấu', 'Trang 1/2'],
                }],
                [{
                  t: 'sign',
                  who: ['Bác sĩ Nguyễn A (đã ký)', 'Dấu tròn bệnh viện hư cấu', 'Trang 2/2'],
                }],
              ],
            },
          },
        },
      }),
    );

    expect(markup.match(/Trang 1\/2/g)).toHaveLength(1);
    expect(markup.match(/Trang 2\/2/g)).toHaveLength(1);
    expect(markup.match(/aria-hidden="true"/g)).toHaveLength(2);
    expect(markup).toContain('aria-label="Dấu tròn bệnh viện hư cấu"');
    expect(markup).toContain('BỆNH VIỆN HƯ CẤU');
  });

  const render = (template: string, data: unknown) =>
    renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, { item: { template, templateData: { data } } }),
    );
  const official = (sign: object) => ({
    pages: [
      [{ t: 'letterhead', left: ['CÔNG AN KHU MẪU (HƯ CẤU)', 'ĐỘI KỸ THUẬT', 'Số: 1/BB'] }],
      [{ t: 'sign', who: ['Cán bộ: Trần A', 'Chủ trì: Lê B'], ...sign }],
    ],
  });

  it('seals official papers with the agency name unless the sign block opts out', () => {
    const sealed = render('mau-giay-to-co-quan', official({}));
    expect(sealed.match(/class="ev-seal/g)).toHaveLength(1);
    expect(sealed).toContain('aria-label="Dấu tròn ĐỘI KỸ THUẬT"');
    expect(sealed).toContain('>CÔNG AN KHU MẪU<');
    expect(sealed.indexOf('ev-seal')).toBeGreaterThan(sealed.indexOf('Trần A'));

    expect(render('mau-giay-to-co-quan', official({ stamp: false }))).not.toContain('ev-seal');
    expect(render('mau-hoa-don-bien-nhan', official({}))).not.toContain('ev-seal');
    expect(render('mau-giay-to-co-quan', { pages: [[{ t: 'sign', who: ['Người viết đơn'] }]] })).not.toContain('ev-seal');
  });

  it('keeps state papers white and ages every other paper', () => {
    expect(render('mau-giay-to-co-quan', official({}))).not.toContain('ev-aged');
    expect(render('mau-giay-to-co-quan', { pages: [[{ t: 'p', text: 'Đơn xin nghỉ' }]] })).toContain('ev-aged');
    expect(
      render('mau-giay-to-co-quan', { pages: [[{ t: 'letterhead', left: ['CÔNG TY MẪU'] }]] }),
    ).toContain('ev-aged');
    expect(render('mau-hoa-don-bien-nhan', official({}))).toContain('ev-aged');
    expect(render('mau-thuoc-tinh-tep', { pages: [[{ t: 'p', text: 'Tệp' }]] })).not.toContain('ev-aged');
  });

  it('seals medical papers with the clinic name found in the title', () => {
    const markup = render('mau-don-thuoc-benh-an', {
      pages: [[{ t: 'title', text: 'PHIẾU KHÁM', sub: 'Phòng khám Mẫu · Mã 1' }, { t: 'sign', who: ['Bác sĩ: A'] }]],
    });
    expect(markup).toContain('aria-label="Dấu tròn Phòng khám Mẫu"');
  });

  it('renders every chat block listed in mau-tin-nhan-chat', () => {
    const markup = render('mau-tin-nhan-chat', {
      chat: {
        title: 'Zalo · Văn B',
        me: 'Nguyễn A',
        blocks: [
          { t: 'sys', text: 'Cuộc gọi thoại' },
          { t: 'reply', from: 'me', quote: 'Câu gốc', text: 'Câu trả lời', time: '20:52', edited: true },
          { t: 'recall', from: 'them', time: '22:03' },
          { t: 'voice', from: 'them', dur: '0:14', time: '21:20' },
          { t: 'file', from: 'me', name: 'so.xlsx', size: '84 KB', time: '22:10' },
        ],
      },
    });
    for (const text of ['Cuộc gọi thoại', 'Câu gốc', 'Câu trả lời', 'Đã chỉnh sửa', 'Tin nhắn đã được thu hồi', '0:14', 'so.xlsx', '84 KB']) {
      expect(markup).toContain(text);
    }
  });

  it('renders every conversation in the multi-part chat payload from case-mau', () => {
    const templateData = JSON.parse(readFileSync(join(sampleDocsDir, 'EV006.json'), 'utf8'));
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-tin-nhan-chat',
          templateData,
        },
      }),
    );

    expect(markup).toContain('Chụp màn hình từ máy: Đào Minh Tùng');
    expect(markup).toContain('Chụp màn hình từ máy: Phan Ngọc Mai');
    expect(markup).toContain('Phạm Quốc Khải');
    expect(markup).toContain('Lê Thu Hạnh');
    expect(markup).toContain('cụm cảm biến S-14');
  });

  it('renders the SMS and call-log template payload from case-mau', () => {
    const templateData = JSON.parse(readFileSync(join(sampleDocsDir, 'EV007.json'), 'utf8'));
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-cuoc-goi-sms',
          templateData,
        },
      }),
    );

    expect(markup).toContain('Điện thoại cá nhân · Đào Minh Tùng');
    expect(markup).toContain('Phan Ngọc Mai');
    expect(markup).toContain('HỆ THỐNG TRẠM');
    expect(markup).toContain('22/11/2026');
  });

  it('renders testimony records as paginated question-and-answer documents', () => {
    const templateData = JSON.parse(readFileSync(join(sampleDocsDir, 'EV001.json'), 'utf8'));
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-bien-ban-loi-khai',
          templateData,
        },
      }),
    );

    expect(markup).toContain('BIÊN BẢN GHI LỜI KHAI');
    expect(markup).toContain('Phan Ngọc Mai');
    expect(markup).toContain('18:05');
    expect(markup).toContain('Trang 1/1');
  });

  it('renders official report, scene photo, system log, and camera templates from case-mau', () => {
    const report = JSON.parse(readFileSync(join(sampleDocsDir, 'EV002.json'), 'utf8'));
    const photo = JSON.parse(readFileSync(join(sampleDocsDir, 'EV003.json'), 'utf8'));
    const systemLog = JSON.parse(readFileSync(join(sampleDocsDir, 'EV004.json'), 'utf8'));
    const camera = JSON.parse(readFileSync(join(sampleDocsDir, 'EV005.json'), 'utf8'));

    const reportMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-giay-to-co-quan', templateData: report, assets: [] },
      }),
    );
    const photoMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-anh-hien-truong', templateData: photo, assets: [] },
      }),
    );
    const cameraMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-camera-giam-sat', templateData: camera, assets: [] },
      }),
    );
    const logMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-nhat-ky-he-thong', templateData: systemLog },
      }),
    );

    expect(reportMarkup).toContain('BIÊN BẢN KHÁM NGHIỆM HIỆN TRƯỜNG SƠ BỘ');
    expect(reportMarkup).toContain('Trang 2/2');
    expect(photoMarkup).toContain('Giá đỡ thiết bị R-02');
    // Số và ghi chú trên ảnh không hiện: người chơi tự nhìn.
    expect(photoMarkup).not.toContain('Đai ốc giá đỡ R-02 còn nguyên ren');
    expect(cameraMarkup).toContain('C02 · Hành lang cửa dịch vụ D02');
    expect(cameraMarkup).toContain('22:36');
    expect(cameraMarkup).toContain('không ghi âm thanh');
    expect(logMarkup).toContain('KX-4 · Nhật ký kiểm soát cửa từ');
    expect(logMarkup).toContain('Thẻ K-03 · Phạm Quốc Khải');
  });

  it('renders audio transcript, bank statement, handwritten notes, email, and medical generic templates from case-mau', () => {
    const bankDoc = JSON.parse(readFileSync(join(sampleDocsDir, 'EV008.json'), 'utf8'));
    const notesDoc = JSON.parse(readFileSync(join(sampleDocsDir, 'EV009.json'), 'utf8'));
    const emailDoc = JSON.parse(readFileSync(join(sampleDocsDir, 'EV010.json'), 'utf8'));
    const audioDoc = JSON.parse(readFileSync(join(sampleDocsDir, 'EV011.json'), 'utf8'));
    const medicalDoc = JSON.parse(readFileSync(join(sampleDocsDir, 'EV012.json'), 'utf8'));

    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    const audioMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-ghi-am-video',
          templateData: audioDoc,
          assets: [
            {
              assetId: 'ev11-1',
              category: 'audio',
              deliveryType: 'private_signed',
              deliveryUrl: `/api/sessions/s1/assets/ev11-1?expires=${Date.now() + 60_000}&token=${'a'.repeat(64)}`,
              expiresAt,
              altText: 'EV011 audio',
            },
          ],
        },
      }),
    );
    const statementMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-sao-ke-ngan-hang', templateData: bankDoc },
      }),
    );
    const notesMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-thu-tay-so-ghi-chep', templateData: notesDoc },
      }),
    );
    const emailMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-email', templateData: emailDoc },
      }),
    );
    const medicalMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-don-thuoc-benh-an', templateData: medicalDoc },
      }),
    );

    expect(audioMarkup).toContain('<audio');
    expect(audioMarkup).toContain('00:09');
    expect(audioMarkup).toContain('Anh đưa biên bản kiểm kê đây cho em');
    expect(statementMarkup).toContain('SAO KÊ TÀI KHOẢN THANH TOÁN');
    expect(statementMarkup).toContain('18.000.000');
    expect(notesMarkup).toContain('2408');
    expect(notesMarkup).toContain('Đào Minh Tùng');
    expect(emailMarkup).toContain('Bản nháp biên bản bàn giao thiếu hụt thiết bị S-14');
    expect(medicalMarkup).toContain('PHIẾU KHÁM SỨC KHỎE ĐỊNH KỲ');
  });

  it('distinguishes regular SMS logs from Zalo screenshots and identifies the captured device', () => {
    const caseDir = join(import.meta.dirname, '../../../../content/case-002-con-cua-me/docs');
    const smsDoc = JSON.parse(readFileSync(join(caseDir, 'EV014.json'), 'utf8'));
    const zaloDoc = JSON.parse(readFileSync(join(caseDir, 'EV015.json'), 'utf8'));

    const smsMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-cuoc-goi-sms', templateData: smsDoc },
      }),
    );
    const zaloMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-tin-nhan-chat', templateData: zaloDoc },
      }),
    );

    expect(smsMarkup).toContain('Tin nhắn SMS');
    expect(smsMarkup).not.toContain('Zalo');

    expect(zaloMarkup).toContain('Ảnh chụp màn hình từ điện thoại Trần Thị Hoa');
    expect(zaloMarkup).toContain('Bà ra sau rồi');
  });

  it('skips an empty part instead of crashing the whole document', () => {
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-giay-to-co-quan',
          templateData: { parts: [null, { data: { pages: [[{ t: 'p', text: 'Phần còn lại' }]] } }] },
        },
      }),
    );
    expect(markup).toContain('Phần còn lại');
  });

  it('shows a missing photo as missing, not as the photo of another part', () => {
    const expires = Date.now() + 60_000;
    const deliveryUrl = `/api/sessions/s1/assets/ev1-1?expires=${expires}&token=${'a'.repeat(64)}`;
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        assetUrl: deliveryUrl,
        item: {
          template: 'mau-anh-hien-truong',
          templateData: { parts: [{ data: { desc: 'Ảnh cổng trước' } }, { data: { desc: 'Ảnh cổng sau' } }] },
          assets: [
            { assetId: 'ev1-1', category: 'evidence', deliveryType: 'private_signed', deliveryUrl, expiresAt: new Date(expires).toISOString(), altText: 'Ảnh' },
          ],
        },
      }),
    );
    expect(markup.match(/<img[^>]*assets\/ev1-1/g)).toHaveLength(1);
    expect(markup).toContain('Ảnh cổng sau');
  });

  it('renders mau-bang-tinh spreadsheet and mau-bai-bao newspaper with zero controls in preview', async () => {
    const { DocumentPreview } = await import('../DocumentPreview');
    const sheetData = {
      sheet: {
        fileName: 'so-quy.xlsx',
        sheetName: 'Thang 12',
        activeCell: 'B2',
        formula: '=15000000',
        columns: ['Ngày', 'Số tiền'],
        rows: [['24/12', '15.000.000']],
        highlightCells: ['B2'],
        note: 'Bản gốc từ máy kế toán',
      },
    };
    const sheetMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { code: 'EV20', template: 'mau-bang-tinh', templateData: sheetData },
      }),
    );
    expect(sheetMarkup).toContain('so-quy.xlsx');
    expect(sheetMarkup).toContain('=15000000');
    expect(sheetMarkup).toContain('data-cell="B2"');
    expect(sheetMarkup).toContain('ring-paper-stamp/60');
    expect(sheetMarkup).toContain('tabular-nums');

    const sheetPreview = renderToStaticMarkup(
      createElement(DocumentPreview, {
        item: { id: 'ev20', code: 'EV20', title: 'Sổ quỹ', template: 'mau-bang-tinh', templateData: sheetData, assets: [] } as never,
      }),
    );
    expect(sheetPreview).not.toMatch(/<(button|input|select|textarea|audio|video|a)[\s>]/);

    const newsData = {
      article: {
        paperName: 'BÁO ĐÊM MẪU',
        date: '12/04/2018',
        issue: 'Số 88',
        headline: 'Vụ mất điện bí ẩn tại trạm bơm số 3',
        paragraphs: ['Đoạn mở đầu bài báo.', 'Đoạn thứ hai của bài báo.'],
      },
    };
    const newsMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { code: 'EV21', template: 'mau-bai-bao', templateData: newsData },
      }),
    );
    expect(newsMarkup).toContain('ev-newsprint');
    expect(newsMarkup).toContain('BÁO ĐÊM MẪU');
    expect(newsMarkup).toContain('sm:columns-2');

    const newsPreview = renderToStaticMarkup(
      createElement(DocumentPreview, {
        item: { id: 'ev21', code: 'EV21', title: 'Báo cũ', template: 'mau-bai-bao', templateData: newsData, assets: [] } as never,
      }),
    );
    expect(newsPreview).not.toMatch(/<(button|input|select|textarea|audio|video|a)[\s>]/);
  });

  it('supports handwriting variants, spiral notebook, paper fold creases, and page-1 paperclip', () => {
    const noteMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-thu-tay-so-ghi-chep',
          templateData: {
            pages: [
              { paper: 'spiral', hand: 'neat', blocks: [{ t: 'text', text: 'Chữ nắn nót' }] },
              { paper: 'ruled', hand: 'rushed', blocks: [{ t: 'text', text: 'Chữ vội' }] },
              { paper: 'plain', hand: 'slant', blocks: [{ t: 'text', text: 'Chữ nghiêng' }] },
            ],
          },
        },
      }),
    );
    expect(noteMarkup).toContain('ev-spiral-paper');
    expect(noteMarkup).toContain('font-handwriting');
    expect(noteMarkup).toContain('-skew-x-3');
    expect(noteMarkup).toContain('-skew-x-6');
    expect(noteMarkup).not.toContain('<button');

    const folded = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-giay-to-co-quan',
          templateData: {
            fold: 'tri',
            pages: [[{ t: 'p', text: 'Trang 1' }], [{ t: 'p', text: 'Trang 2' }]],
          },
        },
      }),
    );
    expect(folded.match(/ev-paperclip/g)).toHaveLength(1);
    expect(folded.match(/ev-fold-tri/g)).toHaveLength(2);
    expect(folded.indexOf('ev-paperclip')).toBeLessThan(folded.indexOf('Trang 2'));
  });

  it('exposes FloorPlan fit toggle on desktop and AudioVideoTranscript waveform controls outside preview', async () => {
    const { DocumentPreview } = await import('../DocumentPreview');
    const planData = { plan: { title: 'Mặt bằng tầng 1', size: [10, 8], rooms: [{ name: 'Sảnh', x: 1, y: 1, w: 4, h: 4 }] } };
    const planMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, { item: { template: 'mau-so-do-mat-bang', templateData: planData } }),
    );
    expect(planMarkup).toContain('Vừa khung');
    expect(planMarkup).not.toContain('sm:hidden!');

    const planPreview = renderToStaticMarkup(
      createElement(DocumentPreview, {
        item: { id: 'p1', code: 'EV30', title: 'Sơ đồ', template: 'mau-so-do-mat-bang', templateData: planData, assets: [] } as never,
      }),
    );
    expect(planPreview).not.toMatch(/<(button|input|select|textarea|audio|video|a)[\s>]/);

    const expires = Date.now() + 60_000;
    const audioAsset = {
      assetId: 'ev11-1',
      category: 'audio' as const,
      deliveryType: 'private_signed' as const,
      deliveryUrl: `/api/sessions/s1/assets/ev11-1?expires=${expires}&token=${'a'.repeat(64)}`,
      expiresAt: new Date(expires).toISOString(),
      altText: 'EV011 audio',
    };
    const audioData = { m: { title: 'Ghi âm thử', dur: '00:42', lines: [['00:05', 'Nam', 'Alo']] } };
    const audioMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-ghi-am-video', templateData: audioData, assets: [audioAsset] },
      }),
    );
    expect(audioMarkup).toContain('<audio');
    expect(audioMarkup).toContain('aria-label="Phát ghi âm"');
    expect(audioMarkup).toContain('aria-label="Tua đoạn ghi âm"');
    expect(audioMarkup).toContain('aria-label="Tốc độ phát"');

    // Bản nghe đã cắt bớt: mốc giờ vẫn là của tệp gốc, kèm lời báo cho người chơi.
    const cutMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-ghi-am-video',
          templateData: { m: { ...audioData.m, clipNote: 'Bản nghe đã cắt', lines: [['20:10', 'Nam', 'Qua cầu', '', 12.5]] } },
          assets: [audioAsset],
        },
      }),
    );
    expect(cutMarkup).toContain('Bản nghe đã cắt');
    expect(cutMarkup).toContain('aria-label="Phát từ 20:10"');
    expect(cutMarkup).not.toContain('12.5');

    const audioPreview = renderToStaticMarkup(
      createElement(DocumentPreview, {
        item: { id: 'a1', code: 'EV11', title: 'Ghi âm', template: 'mau-ghi-am-video', templateData: audioData, assets: [audioAsset] } as never,
      }),
    );
    expect(audioPreview).not.toMatch(/<(button|input|select|textarea|audio|video|a)[\s>]/);
  });
});

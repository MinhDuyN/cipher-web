import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EvidenceTemplateDocument } from '../EvidenceTemplateDocument';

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
    expect(markup).toContain('DẤU TRÒN');
  });

  it('renders every conversation in the backend chat-parts payload', () => {
    const templateData = JSON.parse(
      readFileSync(
        join(import.meta.dirname, '../../../../content/case-001/docs/EV004.json'),
        'utf8',
      ),
    );
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-tin-nhan-chat',
          templateData,
        },
      }),
    );

    expect(markup).toContain('Huy (con)');
    expect(markup).toContain('Thu Hà (phòng 2)');
    expect(markup).toContain('Minh Khoa (phòng 3)');
    expect(markup).toContain('Chú Tín (phòng 1)');
    expect(markup).toContain('Mẹ vừa uống ly sữa đậu nành nóng');
  });

  it('renders the backend SMS and call-log template payload', () => {
    const templateData = JSON.parse(
      readFileSync(
        join(import.meta.dirname, '../../../../content/case-001/docs/EV007.json'),
        'utf8',
      ),
    );
    const markup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-cuoc-goi-sms',
          templateData,
        },
      }),
    );

    expect(markup).toContain('Điện thoại · Trần Thị Mai');
    expect(markup).toContain('Huy (con)');
    expect(markup).toContain('DIENLUC.SH');
    expect(markup).toContain('14/10/2026');
  });

  it('renders the new case testimony as paginated question-and-answer records', () => {
    const templateData = JSON.parse(
      readFileSync(
        join(import.meta.dirname, '../../../../content/case-002-test/docs/EV001.json'),
        'utf8',
      ),
    );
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
    expect(markup).toContain('Tôi tới khoảng 17 giờ 20');
    expect(markup).toContain('Trang 1/1');
  });

  it('renders all report/photo parts and the timeline/camera system details', () => {
    const caseDir = join(import.meta.dirname, '../../../../content/case-002-test/docs');
    const report = JSON.parse(readFileSync(join(caseDir, 'EV005.json'), 'utf8'));
    const camera = JSON.parse(readFileSync(join(caseDir, 'EV007.json'), 'utf8'));
    const systemLog = JSON.parse(readFileSync(join(caseDir, 'EV006.json'), 'utf8'));
    const chats = JSON.parse(readFileSync(join(caseDir, 'EV008.json'), 'utf8'));
    const reportMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-giay-to-co-quan', templateData: report, assets: [] },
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
    const chatMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-tin-nhan-chat', templateData: chats },
      }),
    );

    expect(reportMarkup).toContain('Ảnh hiện trường 1/2');
    expect(reportMarkup).toContain('Ảnh hiện trường 2/2');
    expect(reportMarkup).toContain('Trang 2/2');
    expect(cameraMarkup).toContain('C02 · Cửa dịch vụ D02');
    expect(cameraMarkup).toContain('22:36');
    expect(cameraMarkup).toContain('Không có âm thanh.');
    expect(logMarkup).toContain('KX-4 · Nhật ký kiểm soát ra vào');
    expect(logMarkup).toContain('Thẻ K-05 · Phạm Quốc Khải');
    expect(chatMarkup).toContain('Bản trích xuất trên máy Đào Minh Tùng');
    expect(chatMarkup).toContain('Bản trích xuất trên máy Phạm Quốc Khải');
    expect(chatMarkup).toContain('Đừng gửi trước khi nghe em giải thích.');
  });

  it('renders audio transcript, bank statements, handwritten notes, and email parts', () => {
    const caseDir = join(import.meta.dirname, '../../../../content/case-001-buacomcuoicung/docs');
    const audioDoc = JSON.parse(readFileSync(join(caseDir, 'EV008.json'), 'utf8'));
    const statementsDoc = JSON.parse(readFileSync(join(caseDir, 'EV011.json'), 'utf8'));
    const notesDoc = JSON.parse(readFileSync(join(caseDir, 'EV015.json'), 'utf8'));
    const emailAndChatDoc = JSON.parse(readFileSync(join(caseDir, 'EV016.json'), 'utf8'));

    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    const audioMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: {
          template: 'mau-ghi-am-video',
          templateData: audioDoc,
          assets: [
            {
              assetId: 'ev8-1',
              category: 'audio',
              deliveryType: 'private_signed',
              deliveryUrl: `/api/sessions/s1/assets/ev8-1?expires=${Date.now() + 60_000}&token=${'a'.repeat(64)}`,
              expiresAt,
              altText: 'EV008 audio',
            },
          ],
        },
      }),
    );
    const statementMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-sao-ke-ngan-hang', templateData: statementsDoc },
      }),
    );
    const notesMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-thu-tay-so-ghi-chep', templateData: notesDoc },
      }),
    );
    const emailMarkup = renderToStaticMarkup(
      createElement(EvidenceTemplateDocument, {
        item: { template: 'mau-email', templateData: emailAndChatDoc },
      }),
    );

    expect(audioMarkup).toContain('<audio');
    expect(audioMarkup).toContain('01:09');
    expect(audioMarkup).toContain('Tôi đã đối chiếu lại ba lần chuyển');
    expect(statementMarkup).toContain('SAO KÊ TÀI KHOẢN — PHẦN A');
    expect(statementMarkup).toContain('420.000.000');
    expect(statementMarkup).toContain('580.000.000');
    expect(notesMarkup).toContain('Đừng hỏi khách là ai');
    expect(notesMarkup).toContain('Vĩnh, 06/12.');
    expect(emailMarkup).toContain('Những điều không thể gọi là công việc');
    expect(emailMarkup).toContain('Em hiểu. Nếu sau này thành hôn thì đó là quyết định của em.');
  });

  it('distinguishes regular SMS logs from Zalo phone screenshots and shows which character device captured each Zalo screenshot', () => {
    const caseDir = join(import.meta.dirname, '../../../../content/case-002-chuyen-tau-dem/docs');
    const smsDoc = JSON.parse(readFileSync(join(caseDir, 'EV010.json'), 'utf8'));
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

    expect(zaloMarkup).toContain('Chụp màn hình từ máy: Vũ Hoàng Sơn');
    expect(zaloMarkup).toContain('Chụp màn hình từ máy: Ngô Minh Triết');
    expect(zaloMarkup).toContain('Chụp màn hình từ máy: Phan Thanh Thảo');
    expect(zaloMarkup).toContain('Trần Quốc Bách');
  });
});

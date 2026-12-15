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
});

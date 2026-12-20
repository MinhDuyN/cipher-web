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
    expect(markup).toContain('DẤU TRÒN');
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
    expect(photoMarkup).toContain('Đai ốc giá đỡ R-02 còn nguyên ren');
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

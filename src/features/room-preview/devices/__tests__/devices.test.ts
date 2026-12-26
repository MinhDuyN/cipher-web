import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { EvidenceTemplateDocument } from '../../EvidenceTemplateDocument';
import { BankApp } from '../BankApp';
import { CameraArchive } from '../CameraArchive';
import { ChatDesktopApp } from '../ChatDesktopApp';
import { DeviceDock } from '../DeviceDock';
import { DeviceModal } from '../DeviceModal';
import { PhoneLockScreen } from '../PhoneLockScreen';
import {
  eventAt,
  readCameraArchive,
  readKeyboard,
  readMailbox,
  readSocialPosts,
  searchMails,
  suggestNext,
} from '../deviceData';

const mailbox = {
  data: {
    m: {
      app: 'Hộp thư thử',
      mails: [
        { subject: 'Có bình luận mới', from: 'Vòng Bạn <a@b.example>', date: '06/06/2016 20:12', body: ['Học chung một học kỳ.'] },
        { subject: 'Nạp thẻ', from: 'Siêu Thị Sim', date: '08/06/2016 10:00', body: ['Tặng 50%.'] },
      ],
    },
  },
};

const camera = {
  data: {
    cam: {
      app: 'Kho camera',
      blocks: [
        { t: 'frame', cam: 'C01', time: '06/08/2016 22:47', corner: 'Người đội mũ đi ra.' },
        { t: 'frame', cam: 'ATM', time: '11/07/2016 21:26', corner: 'Người đeo khẩu trang.' },
        { t: 'log', cam: 'C01', date: '06/08/2016', title: 'Chuyển động', rows: [['19:20', 'Bàn ghi danh'], ['22:47', 'Cửa sau']] },
        {
          t: 'log', cam: 'ATM', title: 'Giao dịch',
          rows: [['04/07/2016 21:18', 'Rút 5 lần', 'Hết số dư'], ['11/07/2016 21:26', 'Rút 4 lần']],
          note: 'Chỉ còn một đêm có hình.' },
      ],
    },
  },
};

describe('device data', () => {
  it('finds mail without Vietnamese accents and returns everything for an empty query', () => {
    const { mails } = readMailbox(mailbox);
    expect(searchMails(mails, 'hoc ky').map((mail) => mail.subject)).toEqual(['Có bình luận mới']);
    expect(searchMails(mails, '  ')).toHaveLength(2);
    expect(searchMails(mails, 'không có')).toEqual([]);
  });

  it('groups comments under the post they follow, newest post first', () => {
    const { bio, posts } = readSocialPosts({
      data: {
        chat: {
          me: 'Hoài Lâm',
          blocks: [
            { t: 'sys', text: 'Khóa 1993–1996' },
            { t: 'day', text: 'Chủ nhật, 05/06/2016' },
            { t: 'msg', from: 'me', time: '19:30', text: 'Bài một', post: true },
            { t: 'msg', from: 'them', sender: 'Hà', time: '20:05', text: 'Chia buồn' },
            { t: 'day', text: 'Thứ bảy, 06/08/2016' },
            { t: 'msg', from: 'me', time: '20:00', text: 'Bài hai', post: true },
          ],
        },
      },
    });
    expect(bio).toBe('Khóa 1993–1996');
    expect(posts.map((post) => post.text)).toEqual(['Bài hai', 'Bài một']);
    expect(posts[1]).toMatchObject({ author: 'Hoài Lâm', day: '05/06/2016' });
    expect(posts[1]?.comments.map((comment) => comment.author)).toEqual(['Hà']);
  });

  it('merges frames and motion logs of the same camera and day into one timeline', () => {
    const { channels } = readCameraArchive(camera);
    expect(channels.map((channel) => channel.name)).toEqual(['C01', 'ATM']);
    const evening = channels[0]?.days[0];
    expect(evening?.events.map((event) => [event.clock, event.frame])).toEqual([['19:20', undefined], ['22:47', 0]]);
    expect(channels[1]?.days.map((day) => day.date)).toEqual(['04/07/2016', '11/07/2016']);
    // Khung hình không được đè mất dòng nhật ký cùng phút.
    expect(channels[1]?.days[1]?.events[0]).toMatchObject({ frame: 1, text: 'Rút 4 lần', scene: 'Người đeo khẩu trang.' });
    expect(eventAt(evening?.events ?? [], 19 * 60)).toBe(-1);
    expect(eventAt(evening?.events ?? [], 21 * 60)).toBe(0);
  });

  it('walks the predictive keyboard and falls back to the first suggestions', () => {
    const keyboard = readKeyboard({
      data: { pages: [[{ t: 'table', rows: [['Cụm từ', 'Máy đoán tiếp'], ['(mở đầu)', 'Các, Cô'], ['Các', 'em, bạn']] }]] },
    })!;
    expect(suggestNext(keyboard, [])).toEqual(['Các', 'Cô']);
    expect(suggestNext(keyboard, ['Các'])).toEqual(['em', 'bạn']);
    expect(suggestNext(keyboard, ['Các', 'em'])).toEqual(['Các', 'Cô']);
    expect(readKeyboard({ data: { pages: [] } })).toBeNull();
  });
});

describe('device screens', () => {
  const phone = { id: 'tb01', code: 'TB-01', title: 'Điện thoại trên ghế', device: 'phone' as const, locked: false };
  const mail = {
    id: 'ev005', code: 'EV005', title: 'Hộp thư', status: 'NEW', app: 'mail', deviceId: 'tb01',
    template: 'mau-email', templateData: mailbox, assets: [],
  } as unknown as UnlockedPlayerEvidenceDTO;
  const modal = (overrides: Partial<Parameters<typeof DeviceModal>[0]>) =>
    renderToStaticMarkup(
      createElement(DeviceModal, {
        sessionId: 's1', device: phone, items: [mail], openItem: null, isUnread: () => true, isPinned: () => false,
        lockScreen: 'NHẬP MÃ', onOpenItem: () => undefined, onTogglePin: () => undefined,
        onReadPrinted: () => undefined, onClose: () => undefined, onSeal: () => undefined,
        onRemoveSeal: () => undefined, ...overrides,
      }),
    );

  it('names each device with its state on the dock', () => {
    const markup = renderToStaticMarkup(
      createElement(DeviceDock, {
        devices: [
          { ...phone, locked: true, unread: 0, isNew: true },
          { ...phone, id: 'tb02', title: 'Máy tính', device: 'laptop', unread: 2, isNew: false },
        ],
        onOpen: () => undefined,
      }),
    );
    expect(markup).toContain('aria-label="Điện thoại trên ghế, đang khóa"');
    expect(markup).toContain('aria-label="Máy tính, 2 mục chưa mở"');
  });

  it('shows only the lock screen while the device is locked', () => {
    const markup = modal({ device: { ...phone, locked: true } });
    expect(markup).toContain('NHẬP MÃ');
    expect(markup).not.toContain('Hộp thư');
  });

  it('keeps the vanishing comment out of the first view and out of the printed copy', () => {
    const templateData = {
      data: {
        chat: {
          me: 'Hoài Lâm', title: 'Hoài Lâm', sub: 'Trang cá nhân',
          flash: { sender: 'Tùng', text: 'Ai đang cầm máy?' },
          blocks: [{ t: 'msg', from: 'me', time: '19:30', text: 'Bài một', post: true }],
        },
      },
    };
    expect(readSocialPosts(templateData).flash).toEqual({ author: 'Tùng', text: 'Ai đang cầm máy?' });
    expect(readSocialPosts({ data: { chat: { blocks: [] } } }).flash).toBeNull();

    const page = { ...mail, app: 'social', template: 'mau-tin-nhan-chat', templateData } as UnlockedPlayerEvidenceDTO;
    const app = modal({ openItem: page });
    expect(app).toContain('Bài một');
    expect(app).not.toContain('Ai đang cầm máy?');
    const printed = renderToStaticMarkup(createElement(EvidenceTemplateDocument, { item: page }));
    expect(printed).toContain('Bài một');
    expect(printed).not.toContain('Ai đang cầm máy?');
  });

  it('opens an app from the home screen and offers pin and printed copy', () => {
    expect(modal({})).toContain('aria-label="Thư, Hộp thư, chưa mở"');
    const app = modal({ openItem: mail });
    expect(app).toContain('Tìm trong thư');
    expect(app).toContain('Ghim lên bảng');
    expect(app).toContain('Đọc bản in');
  });

  it('asks for the passcode on the phone itself and announces a wrong one', () => {
    const lock = (error: string | null, value = '') =>
      renderToStaticMarkup(
        createElement(PhoneLockScreen, {
          value, length: 4, hint: 'Ngày chụp hình.', error, busy: false,
          onChange: () => undefined, onCancel: () => undefined,
        }),
      );
    expect(lock(null)).toContain('Ngày chụp hình.');
    expect(lock(null)).toContain('Hủy');
    expect(lock(null, '14')).toContain('Xóa');
    expect(lock('Sai mã')).toContain('role="alert"');
  });

  it('keeps every message and system line in the computer chat', () => {
    const markup = renderToStaticMarkup(
      createElement(ChatDesktopApp, {
        data: { chat: { title: 'Chị Mận', me: 'Hà', blocks: [
          { t: 'msg', from: 'them', text: 'Chào em.', time: '22:14' },
          { t: 'msg', from: 'me', text: 'Dạ chị.', time: '22:15' },
          { t: 'sys', text: 'Tài khoản đã tắt nhận tin.' },
        ] } },
      }),
    );
    for (const text of ['Chị Mận', 'Chào em.', 'Dạ chị.', '22:14', 'Tài khoản đã tắt nhận tin.']) {
      expect(markup).toContain(text);
    }
  });

  it('shows the running balance after each bank transaction', () => {
    const markup = renderToStaticMarkup(
      createElement(BankApp, {
        data: { st: { bank: 'Ngân hàng thử', open: 1000000, rows: [['19/06', 'gop quy', 500000], ['20/06', 'rut', -300000]] } },
      }),
    );
    expect(markup).toContain('+500.000đ');
    expect(markup).toContain('Còn 1.500.000đ');
    expect(markup).toContain('−300.000đ');
    expect(markup).toContain('Còn 1.200.000đ');
  });

  it('starts the camera archive before the first event', () => {
    const markup = renderToStaticMarkup(
      createElement(CameraArchive, { data: camera, assets: [], isPinned: false, onSaveFrame: () => undefined }),
    );
    expect(markup).toContain('Chưa có chuyển động.');
    expect(markup).toContain('Cửa sau');
    expect(markup).not.toContain('Người đội mũ đi ra.');
    expect(markup).not.toContain('Lưu khung');
  });
});

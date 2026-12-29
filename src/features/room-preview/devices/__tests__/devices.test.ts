import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { EvidenceTemplateDocument } from '../../EvidenceTemplateDocument';
import { BankApp } from '../BankApp';
import { CameraArchive } from '../CameraArchive';
import { ChatDesktopApp } from '../ChatDesktopApp';
import { ContactsApp, readContact } from '../ContactsApp';
import { DeviceDock } from '../DeviceDock';
import { DeviceModal } from '../DeviceModal';
import { PhoneLockScreen } from '../PhoneLockScreen';
import { readPhotos, WindowsNotes, WindowsWeb } from '../WindowsApps';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { isCinematicIntro, readingMs, voiceForLine } from '../LaptopIntro';
import { WindowsLock } from '../WindowsDesktop';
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

describe('Windows laptop', () => {
  const setup = {
    user: 'Khánh Thư',
    clock: '07/12/2026 21:35',
    goals: ['Mở được sổ ghi chú'],
    stage: 0,
    notices: [{ stage: 0, app: 'photos' as const, at: '05/12/2026 21:14', title: 'Ảnh mới', text: '1 ảnh', evidence: 'ev1' }],
  };
  const laptop = { id: 'may', code: 'MAY', title: 'Laptop cũ', device: 'laptop' as const, locked: false, desktop: setup };
  const mailLock = { id: 'thu', code: 'THU', title: 'Hộp thư', device: 'laptop' as const, locked: true, within: 'may', app: 'mail' as const };
  const folderLock = { ...mailLock, id: 'nm', title: 'Nắng Mai', app: 'files' as const, pending: true };
  const photo = {
    id: 'ev1', code: 'EV001', title: 'Ảnh mới', app: 'photos', deviceId: 'may', template: 'mau-anh-hien-truong', assets: [],
    templateData: { parts: [{ data: { title: 'Ly cà phê', desc: 'Ly cà phê.\n• Tường: có bùn' } }, { data: { title: 'Xe đò' } }] },
  } as unknown as UnlockedPlayerEvidenceDTO;
  const web = { ...photo, id: 'ev2', title: 'Giấy tìm người', app: 'web', template: 'mau-giay-to-co-quan',
    templateData: { url: 'trang.example/a', data: { pages: [[{ t: 'title', text: 'Tìm người' }]] } } } as unknown as UnlockedPlayerEvidenceDTO;
  const show = (openItem: UnlockedPlayerEvidenceDTO | null, extra = {}) =>
    renderToStaticMarkup(createElement(DeviceModal, {
      sessionId: 's', device: laptop, items: [photo, web], openItem, isUnread: () => true, isPinned: () => false,
      lockScreen: null, nested: [mailLock, folderLock], onOpenItem: () => {}, onTogglePin: () => {}, onReadPrinted: () => {},
      onClose: () => {}, onSeal: () => {}, onRemoveSeal: () => {}, ...extra,
    }));

  it('shows apps, locked items, goals and the clock on the desktop', () => {
    const markup = show(null, { mission: { label: 'Câu 1/4', question: 'Tiền đi đâu?', onAnswer: () => {} } });
    for (const seen of ['Ảnh, 1 mục chưa mở', 'Thư, đang khóa', 'Nắng Mai, đang khóa', 'Mở được sổ ghi chú', '21:35', 'Câu 1/4', 'Tiền đi đâu?', 'Thông báo, 1 chưa xem']) {
      expect(markup).toContain(seen);
    }
  });

  it('opens web pages with their address, and asks for a code in the same window', () => {
    expect(show(web)).toContain('trang.example/a');
    const lockScreen = createElement(WindowsLock, {
      folder: mailLock, length: 4, hint: 'Năm nước cao nhất', value: '', error: null, busy: false, onChange: () => {}, onSubmit: () => {},
    });
    const markup = show(null, { activeLockId: 'thu', lockScreen });
    expect(markup).toContain('Mã PIN, 4 chữ số');
    expect(markup).toContain('Năm nước cao nhất');
  });

  it('reads every photo of an album and keeps details for the text fallback', () => {
    expect(readPhotos(photo).map((entry) => entry.title)).toEqual(['Ly cà phê', 'Xe đò']);
    expect(show(photo)).toContain('Xe đò');
  });

  it('prints notes by day and every kind of web page', () => {
    const notes = renderToStaticMarkup(createElement(WindowsNotes, { data: { data: { pages: [{ blocks: [{ t: 'dt', text: '05/11/2025' }, { t: 'text', text: 'Gỡ rồi.' }] }] } } }));
    expect(notes).toContain('05/11/2025');
    expect(notes).toContain('Gỡ rồi.');
    const log = renderToStaticMarkup(createElement(WindowsWeb, { data: { url: 'phuong.example/so', data: { app: 'Sổ trực', rows: [['Giờ', 'Nơi'], ['21:55', 'Kinh Ba']], foot: 'Hết ca' } } }));
    for (const seen of ['Sổ trực', '21:55', 'Kinh Ba', 'Hết ca']) expect(log).toContain(seen);
  });
});

describe('vụ chơi trọn trong laptop', () => {
  const setup = { user: 'Khánh Thư', clock: '07/12/2026 21:35', goals: ['Tìm Thư'], stage: 0, notices: [] };
  const laptop = { id: 'may', code: 'MAY', title: 'Laptop cũ', device: 'laptop' as const, locked: false, desktop: setup };
  const person = {
    id: 'char-nv06', code: 'NV06', title: 'Phan Đình Khôi', category: 'character', app: 'people', deviceId: 'may', assets: [],
    contentMarkdown: 'Phan Đình Khôi · Chủ tiệm máy cũ · 27 tuổi',
  } as unknown as UnlockedPlayerEvidenceDTO;
  const shell = {
    talk: [], onSendMessage: async () => {}, onSearchWeb: async () => {}, notebookCount: 2, onOpenNotebook: () => {}, volume: 0.5, onVolumeChange: () => {},
    task: { label: 'Câu 1/4', question: 'Tiền đi đâu?', action: 'Trả lời', onAction: () => {} },
  };
  const show = (openItem: UnlockedPlayerEvidenceDTO | null) =>
    renderToStaticMarkup(createElement(DeviceModal, {
      sessionId: 's', device: laptop, items: [person], openItem, isUnread: () => false, isPinned: () => false, lockScreen: null,
      onOpenItem: () => {}, onTogglePin: () => {}, onReadPrinted: () => {}, onClose: () => {}, onSeal: () => {}, onRemoveSeal: () => {}, shell,
    }));

  it('đưa câu hỏi, điểm, sổ tay và danh bạ vào máy, không còn nút của bảng', () => {
    const home = show(null);
    for (const seen of ['Tiền đi đâu?', 'Trả lời', 'Danh bạ', 'Âm lượng']) expect(home).toContain(seen);
    for (const gone of ['Đóng thiết bị', 'Ghi chú của tôi', 'Tìm Thư']) expect(home).not.toContain(gone);
    expect(home.split('Tiền đi đâu?')).toHaveLength(2);
    const contact = show(person);
    expect(contact).toContain('Chủ tiệm máy cũ');
    expect(contact).not.toContain('Ghim lên bảng');
  });

  it('ghép giọng đọc theo số trong tên tệp, thiếu tệp nào thì câu đó chạy bằng chữ', () => {
    const audio = [{ assetId: 'intro-audio-4' }, { assetId: 'intro-audio-12' }] as unknown as PublicPlayerAssetRef[];
    expect(voiceForLine(audio, 3)?.assetId).toBe('intro-audio-4');
    expect(voiceForLine(audio, 11)?.assetId).toBe('intro-audio-12');
    expect(voiceForLine(audio, 0)).toBeUndefined();
    expect(readingMs('Một câu rất dài '.repeat(6))).toBeGreaterThan(readingMs('Ngắn'));
    expect(isCinematicIntro([{ speaker: 'A', text: 'B' }])).toBe(false);
  });
});

describe('danh bạ và ảnh trong tin nhắn', () => {
  const contact = {
    contact: {
      phone: '0900 000 022',
      calls: [
        { at: '05/12/2026 21:42', kind: 'missed' },
        { at: '07/12/2026 15:52', kind: 'in', minutes: 1 },
        { at: '05/12/2026 22:31', kind: 'out' },
      ],
    },
  };

  it('xếp cuộc gọi mới nhất lên đầu và ghi rõ chiều gọi', () => {
    expect(readContact(contact).calls.map((call) => call.at.slice(0, 2))).toEqual(['07', '05', '05']);
    const markup = renderToStaticMarkup(
      createElement(ContactsApp, {
        item: { id: 'char-nv02', title: 'Đặng Văn Phong', contentMarkdown: 'Đặng Văn Phong · Thợ điện nước', assets: [], templateData: contact } as unknown as UnlockedPlayerEvidenceDTO,
      }),
    );
    for (const seen of ['0900 000 022', 'Cuộc gọi đến', '1 phút', 'Không ai nghe', 'Cuộc gọi nhỡ']) expect(markup).toContain(seen);
  });

  it('mỗi tin có ảnh lấy đúng tấm của mình', () => {
    const photo = (name: string) => ({ assetId: name, deliveryType: 'public_static', expiresAt: null, deliveryUrl: `https://anh.example/${name}.png`, category: 'scene', altText: name }) as unknown as PublicPlayerAssetRef;
    const markup = renderToStaticMarkup(
      createElement(ChatDesktopApp, {
        bare: true,
        assets: [photo('mot'), photo('hai')],
        data: { chat: { title: 'Phong', blocks: [
          { t: 'msg', from: 'me', time: '21:42', text: 'tấm đầu', attachmentEvidenceId: 'ev007', attachmentIndex: 0 },
          { t: 'msg', from: 'me', time: '21:33', text: 'tấm sau', attachmentEvidenceId: 'ev027', attachmentIndex: 0 },
        ] } },
      }),
    );
    expect(markup.indexOf('mot.png')).toBeGreaterThan(markup.indexOf('tấm đầu'));
    expect(markup.indexOf('hai.png')).toBeGreaterThan(markup.indexOf('tấm sau'));
  });

  it('nhắn tiếp nối sau đoạn chat cũ, và hiện câu muốn hỏi', () => {
    const markup = renderToStaticMarkup(
      createElement(ChatDesktopApp, {
        bare: true,
        onSend: async () => {},
        thread: {
          person: 'nv06', name: 'Khôi', evidence: [], canReply: true, suggestions: ['Mở lại được hông anh?'],
          messages: [
            { me: true, text: 'hỏi hôm trước', at: '05/12/2026 21:20' },
            { me: false, text: 'trả lời hôm sau', at: '15/12/2026 21:50' },
          ],
        },
        data: { chat: { title: 'Khôi', captured: '11/12/2026 20:40', blocks: [{ t: 'msg', from: 'them', time: '19:06', text: 'chat cũ', paper: { title: 'Giấy mượn tiền', lines: ['Tôi tên Vy'], sign: 'Vy', hand: 'vy' } }] } },
      }),
    );
    const order = ['Thứ Bảy', 'hỏi hôm trước', 'chat cũ', 'trả lời hôm sau', 'Mở lại được hông anh?'].map((text) => markup.slice(markup.indexOf('<section')).indexOf(text));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(markup).toContain('paper-sheet-ruled');
  });
});

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { TalkThread } from '@/services/gameApi';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { closeTab, EMPTY_BROWSER, goTo, placeOf, showNewPages, step } from '../browserTabs';
import { mergeTalk, partLabel, readConversations } from '../conversations';
import { DeviceModal } from '../DeviceModal';
import { addMinutes } from '../laptopClock';
import { readFolders, readLaptopFiles, trailTo } from '../laptopFiles';
import { matchesWords, searchLaptop } from '../laptopSearch';
import { MailApp } from '../MailApp';
import { readAlbums } from '../WindowsPhotos';
import { closeWin, defaultRect, EMPTY_WINS, fitRect, focusWin, minimizeWin, openWin, placeWin, resizeRect, setView, snapAt, toggleWin, topWin } from '../windowManager';

const evidence = (id: string, app: string, title: string, templateData: unknown, template = 'x') =>
  ({ id, app, title, template, timestampLabel: '10/11/2025', assets: [], templateData }) as unknown as UnlockedPlayerEvidenceDTO;
const chat = (id: string, title: string, me: string, captured: string, blocks: unknown[]) =>
  evidence(id, 'chat', id, { data: { chat: { title, me, captured, blocks } } });
const msg = (time: string, text: string, extra = {}) => ({ t: 'msg', from: 'them', time, text, ...extra });

const le1 = chat('le1', 'Chị Lệ', 'Yên', '10/12/2026 21:00', [{ t: 'day', text: 'Thứ ba, 08/12/2026' }, msg('09:00', 'một'), { t: 'day', text: 'Thứ năm, 10/12/2026' }, msg('20:00', 'hai', { file: 'Don.pdf', fileEvidence: 'don' })]);
const le2 = chat('le2', 'Chị Lệ', 'Yên', '15/12/2026 21:45', [{ t: 'day', text: 'Thứ ba, 15/12/2026' }, msg('21:00', 'ba', { photo: 'cười' })]);
const map = chat('map', 'Mập', 'Thư', '05/12/2026 21:52', [{ t: 'day', text: 'Thứ bảy, 05/12/2026' }, msg('08:00', 'chào')]);
const letter = evidence('don', 'files', 'Đơn', { saved: { folder: 'Tải xuống', name: 'Don.pdf' }, data: { pages: [] } });
const album = evidence('cuoi', 'photos', 'Nhà mình', { parts: [{ label: 'a', data: { title: 'IMG_cưới.jpg', time: 'Đồng bộ 06/12/2026 21:30 · Ngày trong tệp: 03/12/2026' } }] });
const phone = evidence('dt', 'photos', 'Điện thoại của Thư, 13/12', { parts: [{ label: 'Tờ 01', data: {} }] });
const items = [le2, le1, map, letter, album, phone];
const thread: TalkThread = { person: 'nv03', name: 'Chị Lệ', evidence: ['le1', 'le2'], canReply: true, suggestions: [], messages: [
  { me: true, text: 'ở giữa', at: '11/12/2026 20:50' }, { me: false, text: 'ở cuối', at: '16/12/2026 02:15' },
] };

describe('cửa sổ của laptop', () => {
  const three = ['a', 'b', 'c'].reduce((state, id) => openWin(state, id, 'pdf', { kind: 'file', id }), EMPTY_WINS);

  it('mở nhiều cửa sổ, cửa sổ mở sau nằm trên', () => {
    expect(three.wins).toHaveLength(3);
    expect(topWin(three)?.id).toBe('c');
    expect(topWin(focusWin(three, 'a'))?.id).toBe('a');
  });

  it('thu nhỏ rồi mở lại vẫn đúng chỗ đang xem', () => {
    let state = setView(openWin(three, 'photos', 'photos', { kind: 'photos', album: null, photo: null }), 'photos', { kind: 'photos', album: 'x', photo: 'x-1' });
    state = toggleWin(state, 'photos');
    expect(topWin(state)?.id).toBe('c');
    state = toggleWin(state, 'photos');
    expect(topWin(state)?.view).toEqual({ kind: 'photos', album: 'x', photo: 'x-1' });
  });

  it('đóng rồi mở lại thì nhớ cỡ cũ', () => {
    const rect = { x: 10, y: 20, w: 500, h: 400 };
    const state = openWin(closeWin(placeWin(three, 'c', rect), 'c'), 'd', 'pdf', { kind: 'file', id: 'd' });
    expect(topWin(state)?.rect).toEqual(rect);
    expect(topWin(['a', 'b', 'c'].reduce(minimizeWin, three))).toBeNull();
  });

  it('cửa sổ mới chừa chỗ cho câu hỏi, và luôn nằm trong màn hình', () => {
    const area = { w: 1440, h: 762 };
    for (const slot of [0, 1, 2, 3]) {
      const rect = defaultRect(slot, area);
      expect(rect.x + rect.w).toBeLessThanOrEqual(1440 - 336);
      expect(rect.y + rect.h).toBeLessThanOrEqual(area.h);
    }
    expect(fitRect({ x: 5000, y: 5000, w: 9000, h: 9000 }, area)).toEqual({ x: 1320, y: 718, w: 1440, h: 762 });
    expect(resizeRect({ x: 100, y: 100, w: 600, h: 400 }, 'nw', 9999, 9999, area)).toEqual({ x: 280, y: 200, w: 420, h: 300 });
    expect([snapAt(2, 300, area), snapAt(1438, 300, area), snapAt(700, 0, area), snapAt(700, 300, area)]).toEqual(['left', 'right', 'max', null]);
  });
});

describe('kho tệp chung và ô tìm', () => {
  const files = readLaptopFiles(items);
  const folders = readFolders(files, [{ id: 'nm', title: 'Nắng Mai' }]);
  const find = (query: string) => searchLaptop(query, {
    apps: [{ app: 'photos', name: 'Ảnh' }], folders, files, talks: readConversations(items, []), items, settings: [{ id: 'wifi', name: 'Wi-Fi' }],
    notes: [{ id: 'g', part: 1, title: 'mua đồ' }],
  }).map((hit) => hit.title);

  it('ảnh cũng nằm trong thư mục, tệp tải về ghi ngày tải', () => {
    expect(files.find((file) => file.id === 'don')?.at).toBe('10/12/2026 20:00');
    expect(files.find((file) => file.id === 'cuoi-0')).toMatchObject({ folder: 'Nhà mình', album: 'cuoi', at: '06/12/2026 21:30' });
    expect(trailTo('Nhà mình', folders)).toEqual(['Hình ảnh', 'Nhà mình']);
    expect(folders.find((folder) => folder.name === 'Nắng Mai')).toEqual({ name: 'Nắng Mai', parent: 'Màn hình chính', lock: 'nm' });
    expect(readAlbums(files).map((entry) => entry.title)).toEqual(['Tải xuống', 'Nhà mình', 'Điện thoại của Thư, 13/12']);
  });

  it('tìm không cần dấu, gạch nối hay gạch dưới', () => {
    expect(matchesWords('ghi am', 'Ghi_am_121125_2009.m4a')).toBe(true);
    expect(find('cuoi')).toContain('IMG_cưới.jpg');
    expect(find('wifi')).toEqual(['Wi-Fi']);
    expect(find('tai xuong')).toContain('Tải xuống');
    expect(find('mua do')).toEqual(['mua đồ']);
    expect(find('le')).toContain('Chị Lệ');
    expect(find('khong co gi')).toEqual([]);
  });
});

describe('tin nhắn và trình duyệt trong laptop', () => {
  it('hai đoạn với một người là một cuộc trò chuyện, tin nhắn thêm nằm đúng ngày', () => {
    const talks = readConversations(items, [thread]);
    expect(talks.map((talk) => [talk.name, talk.parts.map((part) => part.id)])).toEqual([['Chị Lệ', ['le1', 'le2']], ['Mập', ['map']]]);
    expect(talks[0]!.last.text).toBe('ở cuối');
    expect(partLabel(le1)).toBe('08 tới 10/12');
    const { blocks, starts } = mergeTalk([le1, le2].map((part) => ({ id: part.id, data: part.templateData, assets: [] })), thread.messages);
    expect(blocks.filter((block) => block.t === 'msg').map((block) => block.text)).toEqual(['một', 'hai', 'ở giữa', 'ba', 'ở cuối']);
    expect(blocks[starts.le2!].text).toContain('15/12/2026');
  });

  it('trang của vụ án là thẻ thường: tự hiện một lần, đóng được, lùi được', () => {
    const opened = showNewPages(EMPTY_BROWSER, ['p1', 'p2']);
    expect(opened.tabs.map(placeOf)).toEqual([{ kind: 'page', id: 'p1' }, { kind: 'page', id: 'p2' }]);
    const closed = closeTab(opened, '1');
    expect(showNewPages(closed, ['p1', 'p2']).tabs).toHaveLength(1);
    const back = step(goTo(closed, '2', { kind: 'results', query: 'x' }), '2', -1);
    expect(placeOf(back.tabs[0]!)).toEqual({ kind: 'page', id: 'p2' });
  });

  it('chỉ thư mới tới gần đây là chưa đọc', () => {
    const mails = [{ subject: 'mới', from: 'A', to: 'x@y.example', date: '05/12/2026 21:58', body: [] }, { subject: 'cũ', from: 'B', to: 'x@y.example', date: '08/11/2025 09:12', body: [] }];
    const markup = renderToStaticMarkup(createElement(MailApp, { data: { m: { mails } }, wide: true, storeKey: 'k' }));
    expect(markup).toContain('1 thư chưa đọc');
    expect(markup).toContain('Đã gửi');
  });
});

describe('laptop khi mở tài liệu', () => {
  const setup = { user: 'khánh thư', clock: '07/12/2026 21:35', goals: [], stage: 0, notices: [] };
  const show = (openItem: UnlockedPlayerEvidenceDTO | null, sealable = false) => renderToStaticMarkup(createElement(DeviceModal, {
    sessionId: 's', device: { id: 'may', code: 'MAY', title: 'Laptop', device: 'laptop', locked: false, desktop: setup }, items, openItem,
    isUnread: () => false, isPinned: () => false, lockScreen: null, onOpenItem: () => {}, onTogglePin: () => {}, onReadPrinted: () => {}, onClose: () => {},
    onSeal: () => {}, onRemoveSeal: () => {}, sealTargetFor: () => (sealable ? { slot: 0, count: 2, usedSlot: null, filled: false } : null),
    shell: { talk: [thread], onSendMessage: async () => {}, onSearchWeb: async () => {}, volume: 0, onVolumeChange: () => {}, task: { label: 'Câu 1/4', question: 'Đâu?', action: 'Trả lời', onAction: () => {} } },
  }));

  it('câu hỏi vẫn còn khi đang mở cửa sổ, và không có sổ tay', () => {
    const markup = show(le1);
    expect(markup).toContain('Đâu?');
    expect(markup).toContain('Tin nhắn: Chị Lệ');
    expect(markup).not.toContain('Sổ tay');
    expect(markup).not.toContain('Tệp, đang khóa');
  });

  it('nộp tin nhắn của chị Lệ thì chọn được đúng đoạn', () => {
    const markup = show(le1, true);
    expect(markup).toContain('08 tới 10/12');
    expect(markup).toContain('Ngày 15/12');
    expect(show(map, true)).not.toContain('Chọn đoạn tin nhắn');
  });

  it('không nhắn được cho Mập thì nói rõ vì sao, không vẽ ô nhập giả', () => {
    const markup = show(map);
    expect(markup).toContain('Tài khoản Thư đã hết phiên đăng nhập');
    expect(markup).not.toContain('Nhập tin nhắn tới');
  });

  it('đồng hồ cộng phút mà không sang ngày khác', () => {
    expect(addMinutes('16/12/2026 02:15', 25)).toBe('16/12/2026 02:40');
    expect(addMinutes('05/12/2026 23:50', 25)).toBe('05/12/2026 23:59');
  });
});

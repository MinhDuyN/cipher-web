import { describe, expect, it } from 'vitest';
import { readSocialPosts } from '../devices/deviceData';
import { readPhoneClock } from '../evidence-templates/phoneDates';

describe('readPhoneClock', () => {
  const phone = readPhoneClock('13/12/2026 16:05')!;

  it('labels days the way phone apps do, counted back from the capture', () => {
    expect(phone.note).toBe('Chụp lúc 16:05, Chủ Nhật 13/12/2026');
    expect(
      ['13/12/2026', 'Thứ Bảy, 12/12/2026', '11/12/2026', '09/12/2026', '07/12/2026', '06/12/2026', '22/11/2026'].map(phone.dayLabel),
    ).toEqual(['Hôm nay', 'Hôm qua', 'Thứ Sáu', 'Thứ Tư', 'Thứ Hai', '06/12/2026', '22/11/2026']);
    expect(phone.inline('12/12 09:05')).toBe('Hôm qua 09:05');
  });

  it('counts across a year boundary and keeps text it cannot place', () => {
    expect(readPhoneClock('01/01/2027 08:00')!.dayLabel('31/12/2026')).toBe('Hôm qua');
    expect(phone.dayLabel('14/12/2026')).toBe('14/12/2026');
    expect(phone.dayLabel('Tuần trước')).toBe('Tuần trước');
  });

  it('keeps full dates for recovered messages and without a capture time', () => {
    expect(readPhoneClock('13/12/2026 16:05', true)!.dayLabel('Thứ Bảy, 12/12/2026 · đã thu hồi')).toBe(
      'Thứ Bảy, 12/12/2026 · đã thu hồi',
    );
    expect(readPhoneClock(undefined)).toBeNull();
    expect(readPhoneClock('sáng 13/12')).toBeNull();
  });

  it('dates social posts from the capture too', () => {
    const { captured, posts } = readSocialPosts({
      data: {
        chat: {
          me: 'Lâm',
          captured: '08/08/2016 08:12',
          blocks: [
            { t: 'day', text: 'Chủ nhật, 26/06/2016' },
            { t: 'msg', from: 'me', time: '21:05', text: 'Cũ', post: true },
            { t: 'day', text: 'Thứ bảy, 06/08/2016' },
            { t: 'msg', from: 'me', time: '20:00', text: 'Mới', post: true },
          ],
        },
      },
    });
    expect(captured).toBe('Chụp lúc 08:12, Thứ Hai 08/08/2016');
    expect(posts.map((post) => post.day)).toEqual(['Thứ Bảy', '26/06/2016']);
  });
});

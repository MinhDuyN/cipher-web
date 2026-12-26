/*
 * Mốc ngày trong ảnh chụp điện thoại, tính lùi từ giờ chụp như ứng dụng thật:
 * hôm nay, hôm qua, thứ trong tuần, và từ 7 ngày trở lên mới ghi ngày tháng năm.
 * Dữ liệu vụ án luôn ghi ngày đầy đủ, không ghi sẵn "Hôm qua".
 */
const DATE = /(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/;
const CAPTURED = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}:\d{2})$/;
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const DAY_MS = 86_400_000;

const pad = (value: number) => String(value).padStart(2, '0');

export interface PhoneClock {
  /** Giờ trên thanh trạng thái. */
  readonly clock: string;
  /** Dòng ghi chú để người chơi tự suy ra ngày, ví dụ "Chụp lúc 09:12, Chủ Nhật 13/12/2026". */
  readonly note: string;
  /** Đổi một mốc ngày; không đọc được ngày, hoặc ngày sau lúc chụp, thì giữ nguyên chữ gốc. */
  readonly dayLabel: (text: string) => string;
  /** Đổi phần ngày nằm trong một dòng, ví dụ "12/12 09:05" thành "Hôm qua 09:05". */
  readonly inline: (text: string) => string;
}

/** `captured` có dạng "13/12/2026 09:12". Thiếu hoặc sai dạng thì trả null và giữ ngày như dữ liệu ghi. */
export function readPhoneClock(captured: unknown, fullDates = false): PhoneClock | null {
  const match = CAPTURED.exec(String(captured ?? ''));
  if (!match) return null;
  const [, date, month, year, clock] = match;
  const today = Date.UTC(Number(year), Number(month) - 1, Number(date));
  const weekday = (time: number) => WEEKDAYS[new Date(time).getUTCDay()]!;

  const dayLabel = (text: string) => {
    const found = DATE.exec(text);
    if (!found || fullDates) return text;
    const time = Date.UTC(Number(found[3] ?? year), Number(found[2]) - 1, Number(found[1]));
    const daysAgo = Math.round((today - time) / DAY_MS);
    if (daysAgo < 0) return text;
    if (daysAgo === 0) return 'Hôm nay';
    if (daysAgo === 1) return 'Hôm qua';
    if (daysAgo < 7) return weekday(time);
    const day = new Date(time);
    return `${pad(day.getUTCDate())}/${pad(day.getUTCMonth() + 1)}/${day.getUTCFullYear()}`;
  };
  return {
    clock: clock!,
    note: `Chụp lúc ${clock}, ${weekday(today)} ${date}/${month}/${year}`,
    dayLabel,
    inline: (text) => text.replace(DATE, (found) => dayLabel(found)),
  };
}

import { createContext } from 'react';
import type { Mail } from './deviceData';

/** Một lần bấm "Quên mật khẩu": câu gợi ý của mục đó được gửi vào hộp thư trong máy. */
export interface PasswordMail {
  readonly folderId: string;
  readonly app: string;
  readonly at: string;
  readonly hint: string;
}

export const PasswordMailContext = createContext<readonly PasswordMail[]>([]);

const keyOf = (sessionId: string) => `cipher:quen-mat-khau:${sessionId}`;

export function readPasswordMails(sessionId: string): readonly PasswordMail[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(keyOf(sessionId)) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function savePasswordMails(sessionId: string, mails: readonly PasswordMail[]): void {
  try {
    window.localStorage.setItem(keyOf(sessionId), JSON.stringify(mails));
  } catch (error) {
    console.error('Không thể lưu thư gợi ý mật khẩu.', error);
  }
}

/** Thư mới nằm trên cùng. Ứng dụng nào đã có sẵn thư gợi ý trong hộp thì gửi lại đúng thư đó. */
export function withPasswordMails(mails: readonly Mail[], sent: readonly PasswordMail[]): readonly Mail[] {
  const to = mails[0]?.to;
  const fresh = sent.map(({ app, at, hint }): Mail => {
    const first = mails.find((mail) => mail.from?.toLowerCase() === app.toLowerCase());
    if (first) return { ...first, date: at };
    return {
      subject: `Gợi ý mật khẩu · ${app}`,
      from: app,
      to,
      date: at,
      body: ['Có người vừa bấm "Quên mật khẩu" trên máy tính này. Đây là câu gợi ý do bạn tự đặt:', `"${hint}"`, 'Nếu không phải bạn, hãy bỏ qua thư này.'],
    };
  });
  return [...fresh.reverse(), ...mails];
}

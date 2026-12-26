import type { ReactNode } from 'react';
import { PhoneHomeBar, PhoneStatusBar } from '../evidence-templates/Messages';

/** Thân điện thoại, cùng kiểu với các ảnh chụp màn hình Zalo, SMS và cuộc gọi. */
export function PhoneBody({
  clock,
  battery,
  /** Màu nền và màu chữ của thanh trạng thái và vạch vuốt, theo ứng dụng đang mở. */
  chromeClass,
  screenClass = '',
  children,
}: {
  clock?: string;
  battery?: string;
  chromeClass: string;
  screenClass?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-0 flex-1 px-1 pb-1 md:h-[min(844px,calc(100dvh-40px))] md:flex-none md:p-0">
      <span className="absolute top-32 -left-[5px] hidden h-14 w-1 rounded-l-sm bg-[#565a60] md:block" aria-hidden="true" />
      <span className="absolute top-52 -left-[5px] hidden h-14 w-1 rounded-l-sm bg-[#565a60] md:block" aria-hidden="true" />
      <span className="absolute top-44 -right-[5px] hidden h-20 w-1 rounded-r-sm bg-[#565a60] md:block" aria-hidden="true" />
      <div
        className={`flex h-full flex-col overflow-hidden rounded-[40px] [scrollbar-color:rgb(120_120_128/0.55)_transparent] [&_*]:[scrollbar-width:thin] border-[7px] border-[#0b0b0c] md:rounded-[52px] md:border-[10px] ${screenClass}`}
        style={{ boxShadow: '0 0 0 2px #565a60, 0 24px 60px rgb(0 0 0 / 0.55)' }}
      >
        <PhoneStatusBar clock={clock} battery={battery} className={chromeClass} />
        {children}
        <PhoneHomeBar className={chromeClass} />
      </div>
    </div>
  );
}

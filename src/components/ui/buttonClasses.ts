export type ButtonVariant = 'primary' | 'seal' | 'secondary' | 'danger' | 'ghost' | 'icon';

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md text-[15px] leading-5 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS: Record<ButtonVariant, string> = {
  // Thao tác chính của màn hình, tối đa một nút.
  primary: 'border border-accent bg-accent px-5 py-2.5 text-on-accent enabled:hover:bg-accent-soft [a&]:hover:bg-accent-soft',
  // Quyết định không quay lại: gửi câu trả lời, kết luận.
  seal: 'border border-seal bg-seal px-5 py-2.5 text-on-seal enabled:hover:bg-seal-hover [a&]:hover:bg-seal-hover',
  secondary:
    'border border-control bg-transparent px-5 py-2.5 text-ink-primary enabled:hover:border-accent enabled:hover:bg-slate-hover [a&]:hover:border-accent [a&]:hover:bg-slate-hover',
  danger: 'border border-danger/60 bg-transparent px-4 py-2.5 text-danger enabled:hover:bg-danger/10',
  ghost: 'px-4 py-2.5 text-ink-secondary enabled:hover:bg-slate-hover enabled:hover:text-ink-primary',
  icon: 'min-w-11 shrink-0 text-ink-secondary enabled:hover:bg-slate-hover enabled:hover:text-ink-primary',
};

/** Dùng cho `<Link>`; nút thật thì dùng component `Button`. */
export const buttonClasses = (variant: ButtonVariant = 'primary', className = ''): string =>
  `${BASE} ${VARIANTS[variant]} ${className}`.trim();

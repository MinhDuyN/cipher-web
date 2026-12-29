import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'article' | 'aside' | 'div' | 'section';
  /** Thẻ bấm được thì đổi viền và nhấc nhẹ khi rê chuột. */
  interactive?: boolean;
}

export function Card({ as: Tag = 'div', interactive = false, className = '', ...rest }: CardProps) {
  return (
    <Tag
      className={[
        'rounded-[10px] border border-hairline bg-charcoal shadow-card',
        interactive
          ? 'transition duration-150 hover:border-accent motion-safe:hover:-translate-y-0.5'
          : '',
        className,
      ].join(' ')}
      {...rest}
    />
  );
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  /** `h1` cho tên trang, `h2` cho tên phần. */
  as?: 'h1' | 'h2';
}

export function SectionHeader({ title, description, as: Heading = 'h2' }: SectionHeaderProps) {
  return (
    <div className="max-w-[68ch]">
      <Heading
        className={`font-serif font-semibold text-balance text-ink-primary ${
          Heading === 'h1' ? 'text-[28px] leading-9' : 'text-[22px] leading-[30px]'
        }`}
      >
        {title}
      </Heading>
      {description && (
        <p className="mt-2 text-base leading-[26px] text-ink-secondary">{description}</p>
      )}
    </div>
  );
}

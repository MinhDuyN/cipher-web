interface SectionHeaderProps {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.18em] text-brass uppercase">
        {index && (
          <>
            <span>{index}</span>
            <span className="h-px w-6 bg-brass/40" aria-hidden="true" />
          </>
        )}
        <span>{eyebrow}</span>
      </div>
      <h2 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-ink-primary sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

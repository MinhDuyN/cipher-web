import { SectionHeader } from '@/components/ui/SectionHeader';
import type { HowToPlayStep } from '@/types/case';

interface HowToPlaySectionProps {
  steps: readonly HowToPlayStep[];
}

export function HowToPlaySection({ steps }: HowToPlaySectionProps) {
  return (
    <section id="how-to-play" className="scroll-mt-16 border-t border-hairline bg-charcoal py-16 sm:py-24">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <SectionHeader title="Cách chơi" />
        <ol className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.stepNumber} className="rounded-[10px] border border-hairline bg-obsidian p-5">
              <span className="evidence-marker" aria-hidden="true">
                {Number(step.stepNumber)}
              </span>
              <h3 className="mt-5 font-display text-xl leading-7 font-semibold text-balance text-ink-primary">
                {step.title}
              </h3>
              <p className="mt-2 text-base leading-[26px] text-ink-secondary">{step.description}</p>
              <p className="mt-3 text-sm leading-[22px] text-ink-muted">{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

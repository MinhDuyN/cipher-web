import { SectionHeader } from '@/components/ui/SectionHeader';
import type { HowToPlayStep } from '@/types/case';

interface HowToPlaySectionProps {
  steps: readonly HowToPlayStep[];
}

export function HowToPlaySection({ steps }: HowToPlaySectionProps) {
  return (
    <section id="how-to-play" className="scroll-mt-16 border-t border-hairline bg-charcoal py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="Cách chơi" />
        <ol className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {steps.map((step) => (
            <li key={step.stepNumber} className="flex gap-4 border-t border-hairline pt-5">
              <span className="font-mono text-lg leading-[26px] text-brass" aria-hidden="true">
                {step.stepNumber}
              </span>
              <div>
                <h3 className="font-serif text-lg leading-[26px] font-semibold text-ink-primary">
                  {step.title}
                </h3>
                <p className="mt-1 text-base leading-[26px] text-ink-secondary">{step.description}</p>
                <p className="mt-2 text-sm leading-[22px] text-ink-muted">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

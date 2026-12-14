import { SectionHeader } from '@/components/ui/SectionHeader';
import type { HowToPlayStep } from '@/types/case';

interface HowToPlaySectionProps {
  steps: HowToPlayStep[];
}

export function HowToPlaySection({ steps }: HowToPlaySectionProps) {
  return (
    <section id="how-to-play" className="bg-charcoal/40 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="03"
          eyebrow="Quy trình điều tra"
          title="Cách điều tra một vụ án trên Cipher"
          description="Quy trình điều tra được xây dựng mạch lạc để người chơi tập trung hoàn toàn vào việc đọc chứng cứ, đối chiếu dữ kiện và suy luận."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <article
              key={step.stepNumber}
              className="flex flex-col justify-between rounded-lg border border-hairline bg-charcoal p-6 transition-colors hover:border-hairline-strong"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg font-semibold tracking-wider text-brass">
                    {step.stepNumber}
                  </span>
                  <span className="h-px flex-1 bg-hairline ml-4" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-serif text-lg font-semibold text-ink-primary">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {step.description}
                </p>
              </div>

              <p className="mt-5 border-t border-hairline pt-4 text-xs leading-relaxed text-ink-muted">
                {step.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

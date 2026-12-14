import { HeroSection } from '@/features/home/HeroSection';
import { HowToPlaySection } from '@/features/home/HowToPlaySection';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';

export function HomePage() {
  const { state, retry } = useAsyncQuery((signal) => caseRepository.getHowToPlaySteps({ signal }), [], { errorMessage: 'Không thể tải hướng dẫn lúc này. Vui lòng thử lại.' });
  return <><HeroSection />{state.status === 'loading' && <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 lg:px-8" aria-live="polite"><p className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">Đang tải hướng dẫn...</p></section>}{state.status === 'error' && <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6" role="alert"><p className="text-sm text-ink-secondary">{state.error.userMessage}</p><button type="button" onClick={retry} className="mt-5 inline-flex items-center rounded border border-brass/70 bg-charcoal px-4 py-2 text-xs font-semibold text-brass-soft transition-colors hover:border-brass hover:bg-slate-panel">Thử lại</button></section>}{state.status === 'success' && <HowToPlaySection steps={state.data} />}</>;
}

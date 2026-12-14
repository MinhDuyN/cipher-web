import { ArrowLeft, FileWarning } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CaseBriefSection } from '@/features/case-detail/CaseBriefSection';
import { CaseDetailHero } from '@/features/case-detail/CaseDetailHero';
import { InvestigationStartPanel } from '@/features/case-detail/InvestigationStartPanel';
import { PublicCharactersSection } from '@/features/case-detail/PublicCharactersSection';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';

export function CaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { state, retry } = useAsyncQuery(
    async (signal) => {
      if (!slug) return null;
      return caseRepository.getCaseBySlug(slug, { signal });
    },
    [slug],
    {
      isEmpty: (data) => data === null,
      errorMessage: 'Không thể tải thông tin hồ sơ vụ án lúc này. Vui lòng thử lại.',
    },
  );

  if (state.status === 'loading') {
    return (
      <section
        className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6"
        aria-live="polite"
      >
        <p className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
          Đang tải hồ sơ vụ án...
        </p>
      </section>
    );
  }

  if (state.status === 'error') {
    return (
      <section
        className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6"
        role="alert"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-charcoal text-brass">
          <FileWarning className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-6 font-serif text-2xl font-semibold text-ink-primary sm:text-3xl">
          Đã xảy ra lỗi
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">{state.error.userMessage}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 rounded border border-brass bg-brass px-5 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-brass-soft"
          >
            Thử lại
          </button>
          <Link
            to="/cases"
            className="inline-flex items-center gap-2 rounded border border-hairline-strong bg-charcoal px-5 py-2.5 text-sm font-medium text-ink-primary transition-colors hover:border-brass/60"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Về danh mục vụ án
          </Link>
        </div>
      </section>
    );
  }

  if (state.status === 'empty' || !state.data) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-charcoal text-brass">
          <FileWarning className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-6 font-serif text-2xl font-semibold text-ink-primary sm:text-3xl">
          Không tìm thấy hồ sơ vụ án
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">
          Mã hồ sơ bạn yêu cầu không tồn tại trong danh mục công khai hoặc chưa được phát hành.
        </p>
        <Link
          to="/cases"
          className="mt-8 inline-flex items-center gap-2 rounded border border-brass bg-brass px-5 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-brass-soft"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Về danh mục vụ án
        </Link>
      </section>
    );
  }

  const caseDetail = state.data;

  return (
    <div className="bg-obsidian">
      <CaseDetailHero caseDetail={caseDetail} />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-14 lg:col-span-8">
            <CaseBriefSection caseDetail={caseDetail} />
            <PublicCharactersSection characters={caseDetail.publicCharacters} />
          </div>

          <div className="lg:col-span-4">
            <InvestigationStartPanel caseDetail={caseDetail} />
          </div>
        </div>
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { CaseBriefSection } from '@/features/case-detail/CaseBriefSection';
import { CaseDetailHero } from '@/features/case-detail/CaseDetailHero';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';
import { findSavedProgress } from '@/services/playerSessionRepository';

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-[28px] leading-9 font-semibold text-ink-primary">{title}</h1>
      {children}
    </section>
  );
}

export function CaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { state, retry } = useAsyncQuery(
    async (signal) => {
      const caseDetail = slug ? await caseRepository.getCaseBySlug(slug, { signal }) : null;
      return (
        caseDetail && {
          caseDetail,
          progress: await findSavedProgress([caseDetail.slug], { signal }),
        }
      );
    },
    [slug],
    {
      isEmpty: (data) => data === null,
      errorMessage: 'Không thể tải hồ sơ vụ án lúc này. Vui lòng thử lại.',
    },
  );

  if (state.status === 'loading') {
    return (
      <p className="px-4 py-24 text-center text-sm text-ink-secondary" role="status">
        Đang tải hồ sơ vụ án…
      </p>
    );
  }

  if (state.status === 'error') {
    return (
      <Notice title="Chưa mở được hồ sơ">
        <p className="mt-3 text-base text-ink-secondary" role="alert">
          {state.error.userMessage}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={retry}>Thử lại</Button>
          <Link to="/cases" className={buttonClasses('secondary')}>
            Về danh mục vụ án
          </Link>
        </div>
      </Notice>
    );
  }

  if (state.status === 'empty' || !state.data) {
    return (
      <Notice title="Không tìm thấy vụ án">
        <p className="mt-3 text-base text-ink-secondary">
          Vụ án này không có trong danh mục hoặc chưa được phát hành.
        </p>
        <Link to="/cases" className={buttonClasses('primary', 'mt-6')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Về danh mục vụ án
        </Link>
      </Notice>
    );
  }

  return (
    <>
      <CaseDetailHero {...state.data} />
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <CaseBriefSection caseDetail={state.data.caseDetail} />
      </div>
    </>
  );
}

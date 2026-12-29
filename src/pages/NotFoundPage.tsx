import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonClasses';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-[28px] leading-9 font-semibold text-ink-primary">
        Không tìm thấy trang
      </h1>
      <p className="mt-3 text-base leading-[26px] text-ink-secondary">
        Đường dẫn này không có trên Cipher.
      </p>
      <Link to="/" className={buttonClasses('primary', 'mt-6')}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Về trang chủ
      </Link>
    </section>
  );
}

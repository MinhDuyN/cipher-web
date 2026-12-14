import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs tracking-[0.2em] text-brass uppercase">404 · Không tìm thấy trang</p>
      <h1 className="mt-4 font-serif text-3xl font-semibold text-ink-primary sm:text-4xl">
        Trang không tồn tại
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        Đường dẫn bạn truy cập không thuộc phạm vi hồ sơ công khai của Cipher.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded border border-brass bg-brass px-5 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-brass-soft"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay về trang chủ
      </Link>
    </section>
  );
}
